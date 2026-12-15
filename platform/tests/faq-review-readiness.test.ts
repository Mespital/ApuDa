import assert from "node:assert/strict";
import testRunner from "node:test";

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
