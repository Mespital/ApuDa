import {
  buildFAQSourceSnapshot,
  fingerprintFAQItem,
  isReviewableFAQItem,
  type FAQCancerSlug,
  type FAQDocument,
  type FAQReviewItem
} from "@/lib/faq-review";

export type FAQReviewRegistryCancer = {
  slug?: string;
  specialist?: string;
  faqApproval?: string;
};

export type FAQReviewRegistry = {
  humanApproval?: string;
  cancers?: FAQReviewRegistryCancer[] | Record<string, FAQReviewRegistryCancer>;
};

export type FAQReviewAdminRecord = {
  user_id: string;
  is_active: boolean;
  credential_verified_at: string | null;
};

export type FAQReviewAssignmentRecord = {
  cancer_slug: string;
  reviewer_user_id: string;
  assignment_role: "primary" | "secondary";
  active: boolean;
};

export type FAQReviewEventRecord = {
  id?: string;
  cancer_slug: string;
  faq_item_id: string;
  content_sha256: string;
  decision: "approved" | "changes_requested" | "rejected" | "deferred";
  reviewer_user_id: string;
  created_at: string;
};

export type FAQReviewReadinessInput = {
  slugs: readonly FAQCancerSlug[];
  documents: Partial<Record<FAQCancerSlug, FAQDocument | null>>;
  registry: FAQReviewRegistry | null;
  reviewers: FAQReviewAdminRecord[];
  assignments: FAQReviewAssignmentRecord[];
  events: FAQReviewEventRecord[];
};

const REVIEW_STATUSES = [
  "approved",
  "pending",
  "stale",
  "changes_requested",
  "rejected",
  "deferred",
  "invalid",
  "source_issue",
  "unassigned"
] as const;

type ReviewStatus = (typeof REVIEW_STATUSES)[number];

function increment(target: Record<string, number>, key: string, amount = 1) {
  target[key] = (target[key] || 0) + amount;
}

function getRegistryRecords(registry: FAQReviewRegistry | null) {
  if (!registry || !registry.cancers) {
    return { valid: false, bySlug: new Map<string, FAQReviewRegistryCancer>() };
  }

  const records = Array.isArray(registry.cancers)
    ? registry.cancers
    : typeof registry.cancers === "object"
      ? Object.values(registry.cancers)
      : [];

  const bySlug = new Map<string, FAQReviewRegistryCancer>();
  for (const record of records) {
    if (!record || typeof record.slug !== "string" || !record.slug.trim()) continue;
    if (bySlug.has(record.slug)) {
      return { valid: false, bySlug: new Map<string, FAQReviewRegistryCancer>() };
    }
    bySlug.set(record.slug, record);
  }

  return { valid: bySlug.size > 0, bySlug };
}

function specialistIsAssigned(value: unknown): boolean {
  if (typeof value !== "string") return false;
  const normalized = value.trim().toLocaleLowerCase("ko-KR");
  return Boolean(
    normalized &&
      !["배정 대기", "unassigned", "pending", "미배정"].includes(normalized)
  );
}

function latestEventMap(events: FAQReviewEventRecord[]) {
  const result = new Map<string, FAQReviewEventRecord>();
  for (const event of events) {
    const key = [
      event.cancer_slug,
      event.faq_item_id,
      event.reviewer_user_id
    ].join("|");
    const current = result.get(key);
    const nextTime = Date.parse(event.created_at);
    const currentTime = current ? Date.parse(current.created_at) : Number.NEGATIVE_INFINITY;
    if (
      !current ||
      nextTime > currentTime ||
      (nextTime === currentTime && String(event.id || "") > String(current.id || ""))
    ) {
      result.set(key, event);
    }
  }
  return result;
}

function getItemStatus(args: {
  slug: FAQCancerSlug;
  item: FAQReviewItem;
  document: FAQDocument;
  sourcesValid: boolean;
  linkOnly: boolean;
  activeAssignments: FAQReviewAssignmentRecord[];
  primaryAssignmentCount: number;
  verifiedReviewerIds: Set<string>;
  latestEvents: Map<string, FAQReviewEventRecord>;
  contentSha256: string;
}): ReviewStatus {
  const {
    slug,
    item,
    sourcesValid,
    activeAssignments,
    primaryAssignmentCount,
    verifiedReviewerIds,
    latestEvents,
    contentSha256
  } = args;

  if (!isReviewableFAQItem(slug, item)) return "invalid";
  if (!sourcesValid) return "source_issue";
  if (
    activeAssignments.length === 0 ||
    primaryAssignmentCount !== 1 ||
    activeAssignments.some((assignment) => !verifiedReviewerIds.has(assignment.reviewer_user_id))
  ) {
    return "unassigned";
  }

  const decisions: FAQReviewEventRecord["decision"][] = [];
  let missing = false;
  let stale = false;

  for (const assignment of activeAssignments) {
    const key = [slug, item.review?.id || "", assignment.reviewer_user_id].join("|");
    const event = latestEvents.get(key);
    if (!event) {
      missing = true;
      continue;
    }
    if (event.content_sha256 !== contentSha256) {
      stale = true;
      continue;
    }
    decisions.push(event.decision);
  }

  if (stale) return "stale";
  if (decisions.includes("rejected")) return "rejected";
  if (decisions.includes("changes_requested")) return "changes_requested";
  if (decisions.includes("deferred")) return "deferred";
  if (missing || decisions.length !== activeAssignments.length) return "pending";
  return "approved";
}

export function buildFAQReviewReadiness(input: FAQReviewReadinessInput) {
  const registry = getRegistryRecords(input.registry);
  const reviewersById = new Map(
    input.reviewers.map((reviewer) => [reviewer.user_id, reviewer])
  );
  const verifiedReviewerIds = new Set(
    input.reviewers
      .filter(
        (reviewer) =>
          reviewer.is_active &&
          typeof reviewer.credential_verified_at === "string" &&
          reviewer.credential_verified_at.trim()
      )
      .map((reviewer) => reviewer.user_id)
  );
  const latestEvents = latestEventMap(input.events);
  const globalBlockers: Record<string, number> = {};

  const cancers = input.slugs.map((slug) => {
    const document = input.documents[slug] || null;
    const registryRecord = registry.bySlug.get(slug);
    const cancerBlockers: Record<string, number> = {};
    const itemBlockers: Record<string, number> = {};
    const statusCounts: Record<ReviewStatus, number> = {
      approved: 0,
      pending: 0,
      stale: 0,
      changes_requested: 0,
      rejected: 0,
      deferred: 0,
      invalid: 0,
      source_issue: 0,
      unassigned: 0
    };

    const activeAssignments = input.assignments.filter(
      (assignment) => assignment.cancer_slug === slug && assignment.active
    );
    const primaryAssignments = activeAssignments.filter(
      (assignment) => assignment.assignment_role === "primary"
    );

    if (!document) increment(cancerBlockers, "faq_document_missing");
    if (!registry.valid) increment(cancerBlockers, "review_registry_unavailable");
    if (registry.valid && !registryRecord) increment(cancerBlockers, "review_registry_record_missing");
    if (input.registry?.humanApproval !== "approved") {
      increment(cancerBlockers, "registry_human_approval_pending");
    }
    if (document && document.clinicalApproval !== "approved") {
      increment(cancerBlockers, "document_clinical_approval_pending");
    }
    if (!document || document.editorialApproval?.status !== "approved") {
      increment(cancerBlockers, "editorial_approval_missing");
    }
    if (registryRecord && registryRecord.faqApproval !== "approved") {
      increment(cancerBlockers, "cancer_faq_approval_pending");
    }
    if (registryRecord && !specialistIsAssigned(registryRecord.specialist)) {
      increment(cancerBlockers, "specialist_unassigned");
    }
    if (primaryAssignments.length === 0) {
      increment(cancerBlockers, "primary_reviewer_unassigned");
    } else if (primaryAssignments.length > 1) {
      increment(cancerBlockers, "primary_assignment_conflict");
    }

    let unverifiedAssignmentCount = 0;
    for (const assignment of activeAssignments) {
      const reviewer = reviewersById.get(assignment.reviewer_user_id);
      if (
        !reviewer ||
        !reviewer.is_active ||
        !verifiedReviewerIds.has(assignment.reviewer_user_id)
      ) {
        unverifiedAssignmentCount += 1;
      }
    }
    if (unverifiedAssignmentCount) {
      increment(cancerBlockers, "reviewer_unverified", unverifiedAssignmentCount);
    }

    const items = document?.items || [];
    let reviewReadyItems = 0;
    let patientRetrievalReadyItems = 0;

    for (const item of items) {
      if (!item || typeof item !== "object") {
        increment(statusCounts, "invalid");
        increment(itemBlockers, "invalid_faq_item");
        continue;
      }

      const reviewable = isReviewableFAQItem(slug, item as FAQReviewItem);
      const { sources, allValid } = document
        ? buildFAQSourceSnapshot(document, item as FAQReviewItem)
        : { sources: [], allValid: false };
      const hasLinkOnlySource = sources.some((source) => source.link_only);
      const contentSha256 = document
        ? fingerprintFAQItem(slug, item as FAQReviewItem, sources)
        : "";

      const status = !document
        ? "invalid"
        : getItemStatus({
            slug,
            item: item as FAQReviewItem,
            document,
            sourcesValid: allValid,
            linkOnly: hasLinkOnlySource,
            activeAssignments,
            primaryAssignmentCount: primaryAssignments.length,
            verifiedReviewerIds,
            latestEvents,
            contentSha256
          });

      increment(statusCounts, status);
      if (status === "approved") {
        reviewReadyItems += 1;
      } else {
        increment(itemBlockers, status);
      }

      if (!reviewable) increment(itemBlockers, "invalid_faq_item");
      if (!allValid) increment(itemBlockers, "source_reference_invalid");
      if (hasLinkOnlySource) increment(itemBlockers, "nccn_link_only");

      const itemReleaseReady = Boolean(
        status === "approved" &&
          !hasLinkOnlySource &&
          document?.clinicalApproval === "approved" &&
          document.editorialApproval?.status === "approved" &&
          item.review?.clinicalApproval === "approved" &&
          input.registry?.humanApproval === "approved" &&
          registryRecord?.faqApproval === "approved" &&
          specialistIsAssigned(registryRecord?.specialist)
      );

      if (itemReleaseReady) {
        patientRetrievalReadyItems += 1;
      } else {
        if (!document || document.clinicalApproval !== "approved") {
          increment(itemBlockers, "document_clinical_approval_pending");
        }
        if (item.review?.clinicalApproval !== "approved") {
          increment(itemBlockers, "item_clinical_approval_pending");
        }
        if (input.registry?.humanApproval !== "approved") {
          increment(itemBlockers, "registry_human_approval_pending");
        }
        if (registryRecord?.faqApproval !== "approved") {
          increment(itemBlockers, "cancer_faq_approval_pending");
        }
        if (!specialistIsAssigned(registryRecord?.specialist)) {
          increment(itemBlockers, "specialist_unassigned");
        }
      }
    }

    const totalItems = items.length;
    const reviewReady = Boolean(
      document &&
        totalItems > 0 &&
        reviewReadyItems === totalItems &&
        primaryAssignments.length === 1 &&
        activeAssignments.length > 0 &&
        unverifiedAssignmentCount === 0
    );
    const patientRetrievalReady = Boolean(
      reviewReady &&
        patientRetrievalReadyItems === totalItems &&
        totalItems > 0 &&
        !Object.keys(cancerBlockers).length
    );

    const blockers: Record<string, number> = { ...cancerBlockers };
    for (const [reason, count] of Object.entries(itemBlockers)) {
      increment(blockers, reason, count);
      increment(globalBlockers, reason, count);
    }
    for (const [reason, count] of Object.entries(cancerBlockers)) {
      increment(globalBlockers, reason, count);
    }

    return {
      slug,
      name: document?.name || slug,
      totalItems,
      reviewReadyItems,
      patientRetrievalReadyItems,
      reviewReady,
      patientRetrievalReady,
      activeReviewerCount: activeAssignments.length,
      verifiedReviewerCount: activeAssignments.length - unverifiedAssignmentCount,
      primaryReviewerCount: primaryAssignments.length,
      statuses: statusCounts,
      blockers
    };
  });

  const totalItems = cancers.reduce((sum, cancer) => sum + cancer.totalItems, 0);
  const reviewReadyItems = cancers.reduce((sum, cancer) => sum + cancer.reviewReadyItems, 0);
  const patientRetrievalReadyItems = cancers.reduce(
    (sum, cancer) => sum + cancer.patientRetrievalReadyItems,
    0
  );
  const totalStatuses = Object.fromEntries(
    REVIEW_STATUSES.map((status) => [
      status,
      cancers.reduce((sum, cancer) => sum + cancer.statuses[status], 0)
    ])
  ) as Record<ReviewStatus, number>;

  return {
    generatedAt: new Date().toISOString(),
    mode: "read-only-audit" as const,
    totalCancerTypes: cancers.length,
    totalItems,
    reviewReadyCancerTypes: cancers.filter((cancer) => cancer.reviewReady).length,
    reviewReadyItems,
    patientRetrievalReadyCancerTypes: cancers.filter((cancer) => cancer.patientRetrievalReady).length,
    patientRetrievalReadyItems,
    globalHumanApproval: input.registry?.humanApproval || "missing",
    globalReleaseReady:
      cancers.length === input.slugs.length &&
      cancers.length > 0 &&
      cancers.every((cancer) => cancer.patientRetrievalReady),
    statuses: totalStatuses,
    blockedByReason: globalBlockers,
    cancers
  };
}
