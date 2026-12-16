import assert from "node:assert/strict";
import testRunner from "node:test";
import { readCompleteLedger } from "../lib/faq-review-ledger";

import {
  buildFAQSourceSnapshot,
  fingerprintFAQItem,
  type FAQDocument,
  type FAQReviewItem
} from "../lib/faq-review";
import {
  buildFAQReviewReadiness,
  type FAQReviewAdminRecord,
  type FAQReviewAssignmentRecord,
  type FAQReviewEventRecord,
  type FAQReviewRegistry
} from "../lib/faq-review-readiness";

function fixture(sourceUrl = "https://www.cancer.gov/example") {
  const item: FAQReviewItem = {
    n: 1,
    q: "유방암 검사 결과는 어떻게 확인하나요?",
    a: "검사 결과와 다음 진료 질문을 정리합니다.",
    review: {
      id: "faq.breast.001",
      version: "v1",
      sourceRefs: ["nci"],
      scope: "검사 결과의 기본 의미",
      clinicalApproval: "approved"
    }
  };
  const document: FAQDocument = {
    slug: "breast",
    name: "유방암",
    clinicalApproval: "approved",
    editorialApproval: { status: "approved" },
    items: [item],
    sources: {
      nci: {
        title: "NCI patient guidance",
        organization: "National Cancer Institute",
        url: sourceUrl,
        checkedAt: "2026-12-01",
        scope: "환자용 검사 안내"
      }
    }
  };
  const registry: FAQReviewRegistry = {
    humanApproval: "approved",
    cancers: [
      {
        slug: "breast",
        specialist: "유방외과 전문의",
        faqApproval: "approved"
      }
    ]
  };
  const reviewers: FAQReviewAdminRecord[] = [
    {
      user_id: "reviewer-primary",
      is_active: true,
      credential_verified_at: "2026-11-01T00:00:00Z"
    }
  ];
  const assignments: FAQReviewAssignmentRecord[] = [
    {
      id: "assignment-primary-1",
      assigned_at: "2026-11-03T00:00:00Z",
      ended_at: null,
      cancer_slug: "breast",
      reviewer_user_id: "reviewer-primary",
      assignment_role: "primary",
      active: true
    }
  ];
  const sources = buildFAQSourceSnapshot(document, item).sources;
  const hash = fingerprintFAQItem("breast", item, sources);
  const events: FAQReviewEventRecord[] = [
    {
      id: "event-primary-1",
      cancer_slug: "breast",
      faq_item_id: "faq.breast.001",
      content_sha256: hash,
      decision: "approved",
      reviewer_user_id: "reviewer-primary",
      created_at: "2026-12-01T00:00:00Z"
    }
  ];
  return { item, document, registry, reviewers, assignments, events };
}

function report(data: ReturnType<typeof fixture>) {
  return buildFAQReviewReadiness({
    slugs: ["breast"],
    documents: { breast: data.document },
    registry: data.registry,
    reviewers: data.reviewers,
    assignments: data.assignments,
    events: data.events
  });
}

testRunner("fully reviewed current content passes both readiness gates", () => {
  const result = report(fixture());
  assert.equal(result.reviewReadyItems, 1);
  assert.equal(result.patientRetrievalReadyItems, 1);
  assert.equal(result.cancers[0].reviewReady, true);
  assert.equal(result.cancers[0].patientRetrievalReady, true);
  assert.equal(result.globalReleaseReady, true);
});

testRunner("stale content fingerprint blocks clinical review readiness", () => {
  const data = fixture();
  data.events[0].content_sha256 = "0".repeat(64);
  const result = report(data);
  assert.equal(result.cancers[0].reviewReady, false);
  assert.equal(result.cancers[0].statuses.stale, 1);
  assert.equal(result.blockedByReason.stale, 1);
});

testRunner("every active assigned reviewer must approve the current content", () => {
  const data = fixture();
  data.reviewers.push({
    user_id: "reviewer-secondary",
    is_active: true,
    credential_verified_at: "2026-11-02T00:00:00Z"
  });
  data.assignments.push({
    id: "assignment-secondary-1",
    assigned_at: "2026-11-03T00:00:00Z",
    ended_at: null,
    cancer_slug: "breast",
    reviewer_user_id: "reviewer-secondary",
    assignment_role: "secondary",
    active: true
  });
  const result = report(data);
  assert.equal(result.cancers[0].reviewReady, false);
  assert.equal(result.cancers[0].statuses.pending, 1);
  assert.equal(result.blockedByReason.pending, 1);
});

testRunner("NCCN link-only sources may be clinically reviewed but cannot enter retrieval", () => {
  const data = fixture("https://www.nccn.org/patients/guidelines");
  const result = report(data);
  assert.equal(result.cancers[0].reviewReady, true);
  assert.equal(result.cancers[0].patientRetrievalReady, false);
  assert.equal(result.blockedByReason.nccn_link_only, 1);
});

testRunner("global human approval remains a separate release gate", () => {
  const data = fixture();
  data.registry.humanApproval = "pending";
  const result = report(data);
  assert.equal(result.cancers[0].reviewReady, true);
  assert.equal(result.cancers[0].patientRetrievalReady, false);
  assert.equal(result.blockedByReason.registry_human_approval_pending, 2);
});

testRunner("missing document-level clinical approval blocks retrieval but not reviewer completion", () => {
  const data = fixture();
  data.document.clinicalApproval = "pending";
  const result = report(data);
  assert.equal(result.cancers[0].reviewReady, true);
  assert.equal(result.cancers[0].patientRetrievalReady, false);
  assert.equal(result.blockedByReason.document_clinical_approval_pending, 2);
});

testRunner("missing primary reviewer assignment marks the item unassigned", () => {
  const data = fixture();
  data.assignments = [];
  const result = report(data);
  assert.equal(result.cancers[0].statuses.unassigned, 1);
  assert.equal(result.cancers[0].reviewReady, false);
});

testRunner("unverified reviewer credentials block review readiness", () => {
  const data = fixture();
  data.reviewers[0].credential_verified_at = null;
  const result = report(data);
  assert.equal(result.cancers[0].statuses.unassigned, 1);
  assert.equal(result.blockedByReason.reviewer_unverified, 1);
});

testRunner("invalid source metadata blocks review readiness", () => {
  const data = fixture("http://www.cancer.gov/example");
  const result = report(data);
  assert.equal(result.cancers[0].statuses.source_issue, 1);
  assert.equal(result.cancers[0].reviewReady, false);
});

testRunner("latest non-approval decision overrides an older approval", () => {
  const data = fixture();
  data.events.push({
    id: "event-primary-2",
    cancer_slug: "breast",
    faq_item_id: "faq.breast.001",
    content_sha256: data.events[0].content_sha256,
    decision: "changes_requested",
    reviewer_user_id: "reviewer-primary",
    created_at: "2026-12-02T00:00:00Z"
  });
  const result = report(data);
  assert.equal(result.cancers[0].statuses.changes_requested, 1);
  assert.equal(result.cancers[0].reviewReady, false);
});

testRunner("missing cancer registry approval blocks retrieval independently", () => {
  const data = fixture();
  data.registry.cancers = [
    { slug: "breast", specialist: "유방외과 전문의", faqApproval: "pending" }
  ];
  const result = report(data);
  assert.equal(result.cancers[0].reviewReady, true);
  assert.equal(result.cancers[0].patientRetrievalReady, false);
  assert.equal(result.blockedByReason.cancer_faq_approval_pending, 2);
});

testRunner("reassignment makes a prior approval stale even when content is unchanged", () => {
  const data = fixture();
  data.assignments[0].id = "assignment-primary-2";
  data.assignments[0].assigned_at = "2026-12-02T00:00:00Z";
  const result = report(data);
  assert.equal(result.cancers[0].statuses.stale, 1);
  assert.deepEqual(result.cancers[0].actions, [{itemNumber: 1, status: "stale"}]);
  assert.equal(result.globalReleaseReady, false);
});

testRunner("credential reverification requires a new decision", () => {
  const data = fixture();
  data.reviewers[0].credential_verified_at = "2026-12-02T00:00:00Z";
  assert.equal(report(data).cancers[0].statuses.stale, 1);
});

testRunner("fresh approval after reassignment clears the stale state", () => {
  const data = fixture();
  data.assignments[0].assigned_at = "2026-12-02T00:00:00Z";
  data.events.push({ ...data.events[0], id: "event-primary-2", created_at: "2026-12-03T00:00:00Z" });
  assert.equal(report(data).globalReleaseReady, true);
});

testRunner("missing or invalid assignment timestamps fail closed", () => {
  const data = fixture();
  data.assignments[0].assigned_at = "";
  assert.equal(report(data).cancers[0].statuses.unassigned, 1);
  data.assignments[0].assigned_at = "invalid";
  assert.equal(report(data).globalReleaseReady, false);
});

testRunner("contradictory simultaneous decisions cannot resolve to approval", () => {
  const data = fixture();
  data.events.push({ ...data.events[0], id: "000", decision: "changes_requested" });
  assert.equal(report(data).cancers[0].statuses.changes_requested, 1);
  assert.equal(report(data).globalReleaseReady, false);
});

testRunner("invalid event timestamps never count as approval", () => {
  const data = fixture();
  data.events[0].created_at = "invalid";
  assert.equal(report(data).cancers[0].statuses.stale, 1);
});

testRunner("ended assignment reported active fails closed", () => {
  const data = fixture();
  data.assignments[0].ended_at = "2026-12-02T00:00:00Z";
  assert.equal(report(data).cancers[0].statuses.unassigned, 1);
});

testRunner("assignment operations view excludes clinician identities and review notes", () => {
  const data = fixture();
  data.assignments.push({ ...data.assignments[0], id: "old-assignment", active: false, ended_at: "2026-11-02T00:00:00Z" });
  const cancer = report(data).cancers[0];
  assert.equal(cancer.totalAssignmentRecords, 2);
  assert.equal(cancer.assignmentHistory.length, 2);
  assert.equal(cancer.assignmentHistory[0].currentCycleValid, true);
  assert.equal(cancer.assignmentHistory[1].currentCycleValid, false);
  assert.equal(JSON.stringify(cancer.assignmentHistory).includes("reviewer-primary"), false);
});

testRunner("approval simultaneous with assignment or credential start requires new review", () => {
  const data = fixture();
  data.assignments[0].assigned_at = data.events[0].created_at;
  assert.equal(report(data).cancers[0].statuses.stale, 1);
});

testRunner("missing assignment ID fails closed", () => {
  const data = fixture();
  data.assignments[0].id = "";
  assert.equal(report(data).cancers[0].statuses.unassigned, 1);
});

testRunner("complete ledger reads all pages without dropping rows", async () => {
  const rows = [{id:"a"}, {id:"b"}, {id:"c"}];
  const result = await readCompleteLedger(async (from,to) => ({ data: rows.slice(from,to+1), error:null, count:rows.length }), row=>row.id, "ledger", 4, 2);
  assert.deepEqual(result, rows);
});

testRunner("server page limit or truncated page fails closed", async () => {
  await assert.rejects(readCompleteLedger(async () => ({data:[{id:"a"}], error:null, count:3}), row=>row.id, "ledger", 4, 2), /incomplete_page/);
});

testRunner("ledger count change fails closed", async () => {
  await assert.rejects(readCompleteLedger(async (from) => from === 0 ?
    {data:[{id:"a"},{id:"b"}],error:null,count:3} :
    {data:[{id:"c"}],error:null,count:4}, row=>row.id, "ledger", 4, 2), /count_changed/);
});

testRunner("duplicate ledger key fails closed", async () => {
  await assert.rejects(readCompleteLedger(async () => ({data:[{id:"a"},{id:"a"}],error:null,count:2}), row=>row.id, "ledger", 4, 2), /duplicate/);
});

testRunner("ledger overflow fails closed even if first page is complete", async () => {
  await assert.rejects(readCompleteLedger(async () => ({data:[{id:"a"},{id:"b"}],error:null,count:5}), row=>row.id, "ledger", 4, 2), /limit/);
});

