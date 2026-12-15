import assert from "node:assert/strict";
import testRunner from "node:test";

import {
  buildFAQSourceSnapshot,
  fingerprintFAQItem,
  stableJsonStringify,
  isFAQCancerSlug,
  isReviewableFAQItem,
  type FAQDocument,
  type FAQReviewItem
} from "../lib/faq-review";

function fixture(sourceUrl = "https://www.cancer.gov/example"): {
  document: FAQDocument;
  item: FAQReviewItem;
} {
  const item: FAQReviewItem = {
    n: 1,
    q: "유방암 검사 결과는 어떻게 확인하나요?",
    a: "검사 결과와 다음 진료 질문을 정리합니다.",
    review: {
      id: "faq.breast.001",
      version: "v1",
      sourceRefs: ["nci"],
      scope: "검사 결과의 기본 의미와 진료 질문"
    }
  };
  const document: FAQDocument = {
    slug: "breast",
    name: "유방암",
    revision: "test-revision",
    items: [item],
    sources: {
      nci: {
        title: "NCI patient guidance",
        organization: "National Cancer Institute",
        url: sourceUrl,
        checkedAt: "2026-12-01",
        scope: "환자용 검사 안내",
        evidenceType: "primary-official-medical-source"
      }
    }
  };
  return { document, item };
}

testRunner("FAQ cancer allowlist accepts only registered slugs", () => {
  assert.equal(isFAQCancerSlug("breast"), true);
  assert.equal(isFAQCancerSlug("pcnsl"), true);
  assert.equal(isFAQCancerSlug("../breast"), false);
  assert.equal(isFAQCancerSlug("unknown"), false);
});

testRunner("reviewable FAQ item must match cancer slug and three-digit item number", () => {
  const { item } = fixture();
  assert.equal(isReviewableFAQItem("breast", item), true);
  assert.equal(
    isReviewableFAQItem("lung", item),
    false,
    "an item ID from another cancer must not be reviewed in this queue"
  );
  assert.equal(
    isReviewableFAQItem("breast", { ...item, a: " " }),
    false,
    "empty answer must not be approvable"
  );
  assert.equal(
    isReviewableFAQItem("breast", { ...item, n: 101 }),
    false,
    "item number outside the 100-item corpus must not be approvable"
  );
});

testRunner("checked HTTPS source produces a valid source snapshot", () => {
  const { document, item } = fixture();
  const result = buildFAQSourceSnapshot(document, item);
  assert.equal(result.allValid, true);
  assert.equal(result.sources.length, 1);
  assert.equal(result.sources[0].valid, true);
  assert.equal(result.sources[0].link_only, false);
  assert.equal(result.sources[0].scope, "환자용 검사 안내");
});

testRunner("HTTP or incomplete source metadata blocks approval", () => {
  const { document, item } = fixture("http://www.cancer.gov/example");
  const result = buildFAQSourceSnapshot(document, item);
  assert.equal(result.allValid, false);
  assert.equal(result.sources[0].valid, false);
  assert.equal(result.sources[0].url, null);
});

testRunner("NCCN references expose only link metadata", () => {
  const { document, item } = fixture("https://www.nccn.org/patients/guidelines");
  document.sources!.nci!.title = "NCCN patient guideline";
  document.sources!.nci!.organization = "NCCN";
  const result = buildFAQSourceSnapshot(document, item);
  assert.equal(result.allValid, true);
  assert.equal(result.sources[0].link_only, true);
  assert.equal(result.sources[0].url, "https://www.nccn.org/patients/guidelines");
  assert.equal(result.sources[0].scope, null);
  assert.equal(result.sources[0].evidence_type, null);
});

testRunner("missing source references fail closed", () => {
  const { document, item } = fixture();
  item.review!.sourceRefs = ["not-present"];
  const result = buildFAQSourceSnapshot(document, item);
  assert.equal(result.allValid, false);
  assert.equal(result.sources[0].valid, false);
  assert.equal(result.sources[0].url, null);
});

testRunner("content fingerprint is deterministic and changes with reviewed content", () => {
  const { document, item } = fixture();
  const sources = buildFAQSourceSnapshot(document, item).sources;
  const first = fingerprintFAQItem("breast", item, sources);
  const second = fingerprintFAQItem("breast", item, sources);
  assert.equal(first, second);
  assert.match(first, /^[a-f0-9]{64}$/);

  const changed = { ...item, a: item.a + " 추가 문장" };
  assert.notEqual(fingerprintFAQItem("breast", changed, sources), first);
});

testRunner("canonical JSON hash input is independent of object key order", () => {
  const first = stableJsonStringify({
    candidate: "A",
    nested: { z: 2, a: 1 },
    items: [{ version: "v1", id: "faq.breast.001" }]
  });
  const second = stableJsonStringify({
    items: [{ id: "faq.breast.001", version: "v1" }],
    nested: { a: 1, z: 2 },
    candidate: "A"
  });
  assert.equal(first, second);
});
