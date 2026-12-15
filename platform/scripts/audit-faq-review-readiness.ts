import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

import {
  FAQ_CANCER_SLUGS,
  buildFAQSourceSnapshot,
  fingerprintFAQItem,
  isReviewableFAQItem,
  type FAQCancerSlug,
  type FAQDocument,
  type FAQReviewItem
} from "../lib/faq-review";

type RegistryCancer = {
  slug?: string;
  specialist?: string;
  faqApproval?: string;
};

type ReviewRegistry = {
  humanApproval?: string;
  cancers?: RegistryCancer[] | Record<string, RegistryCancer>;
};

type ReviewerRecord = {
  user_id: string;
  is_active: boolean;
  credential_verified_at: string | null;
};

type AssignmentRecord = {
  cancer_slug: string;
  reviewer_user_id: string;
  assignment_role: "primary" | "secondary";
  active: boolean;
};

type ReviewEvent = {
  cancer_slug: string;
  faq_item_id: string;
  content_sha256: string;
  decision: string;
  reviewer_user_id: string;
  created_at: string;
};

export type ReadinessInput = {
  slugs: readonly FAQCancerSlug[];
  documents: Record<string, FAQDocument | null>;
  registry: ReviewRegistry | null;
  reviewers: ReviewerRecord[];
  assignments: AssignmentRecord[];
  events: ReviewEvent[];
};

function registryRecords(registry: ReviewRegistry | null) {
  if (!registry || !registry.cancers) return { valid: false, bySlug: new Map<string, RegistryCancer>() };

  const records = Array.isArray(registry.cancers)
    ? registry.cancers
    : typeof registry.cancers === "object"
      ? Object.values(registry.cancers)
      : [];

  const bySlug = new Map<string, RegistryCancer>();
  for (const record of records) {
    if (!record || typeof record.slug !== "string") continue;
    if (bySlug.has(record.slug)) return { valid: false, bySlug: new Map<string, RegistryCancer>() };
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

function increment(target: Record<string, number>, key: string) {
  target[key] = (target[key] || 0) + 1;
}


export function buildReadinessReport(input: ReadinessInput) {
  const registry = registryRecords(input.registry);
  const reviewersById = new Map(input.reviewers.map((reviewer) => [reviewer.user_id, reviewer]));
  const latestEventsByReviewerItem = new Map<string, ReviewEvent>();
  for (const event of input.events) {
    const key = event.cancer_slug + "|" + event.faq_item_id + "|" + event.reviewer_user_id;
    const current = latestEventsByReviewerItem.get(key);
    if (!current || Date.parse(event.created_at) > Date.parse(current.created_at)) {
      latestEventsByReviewerItem.set(key, event);
    }
  }
  const globalBlockers: Record<string, number> = {};
  const cancers = input.slugs.map((slug) => {
    const document = input.documents[slug] || null;
    const registryRecord = registry.bySlug.get(slug);
    const cancerBlockers: Record<string, number> = {};
    const activeAssignments = input.assignments.filter(
      (assignment) => assignment.cancer_slug === slug && assignment.active
    );
    const primaryAssignments = activeAssignments.filter(
      (assignment) => assignment.assignment_role === "primary"
    );

    if (!document) increment(cancerBlockers, "faq_document_missing");
    if (!registry.valid) increment(cancerBlockers, "review_registry_unavailable");
    if (registry.valid && !registryRecord) increment(cancerBlockers, "review_registry_record_missing");
    if (input.registry?.humanApproval !== "approved") increment(cancerBlockers, "registry_human_approval_pending");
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
    if (!primaryAssignments.length) increment(cancerBlockers, "primary_reviewer_unassigned");
    if (primaryAssignments.length > 1) increment(cancerBlockers, "primary_assignment_conflict");

    const assignmentReviewers = activeAssignments.map((assignment) => {
      const reviewer = reviewersById.get(assignment.reviewer_user_id);
      const verified = Boolean(
        reviewer &&
        reviewer.is_active &&
        typeof reviewer.credential_verified_at === "string" &&
        reviewer.credential_verified_at.trim()
      );
      if (!verified) increment(cancerBlockers, "reviewer_unverified");
      return { assignment, reviewer, verified };
    });

    const items = document?.items || [];
    let reviewReadyItems = 0;
    let patientRetrievalReadyItems = 0;
    const itemBlockers: Record<string, number> = {};

    for (const item of items) {
      if (!item || typeof item !== "object") {
        increment(itemBlockers, "invalid_faq_item");
        continue;
      }

      const reviewBlockers = new Set<string>();
      const retrievalBlockers = new Set<string>();
      if (!document || !isReviewableFAQItem(slug, item as FAQReviewItem)) {
        reviewBlockers.add("invalid_faq_item");
      }

      const { sources, allValid } = document
        ? buildFAQSourceSnapshot(document, item as FAQReviewItem)
        : { sources: [], allValid: false };

      if (!allValid) reviewBlockers.add("source_reference_invalid");
      if (sources.some((source) => source.link_only)) retrievalBlockers.add("nccn_link_only");

      if (!activeAssignments.length || !primaryAssignments.length || primaryAssignments.length > 1) {
        reviewBlockers.add("reviewer_assignment_incomplete");
      }

      const itemId = typeof item.review?.id === "string" ? item.review.id : "";
      const currentHash = document
        ? fingerprintFAQItem(slug, item as FAQReviewItem, sources)
        : "";

      for (const entry of assignmentReviewers) {
        if (!entry.verified) {
          reviewBlockers.add("reviewer_unverified");
          continue;
        }
        const key = slug + "|" + itemId + "|" + entry.assignment.reviewer_user_id;
        const event = latestEventsByReviewerItem.get(key);
        if (!event) {
          reviewBlockers.add("review_event_missing");
        } else if (event.content_sha256 !== currentHash) {
          reviewBlockers.add("review_event_stale");
        } else if (event.decision !== "approved") {
          reviewBlockers.add("review_not_approved");
        }
      }

      const reviewReady = reviewBlockers.size === 0;
      if (reviewReady) reviewReadyItems += 1;

      const releaseGateReady = Boolean(
        reviewReady &&
        retrievalBlockers.size === 0 &&
        document?.clinicalApproval === "approved" &&
        document.editorialApproval?.status === "approved" &&
        item.review?.clinicalApproval === "approved" &&
        input.registry?.humanApproval === "approved" &&
        registryRecord?.faqApproval === "approved" &&
        specialistIsAssigned(registryRecord?.specialist)
      );

      if (releaseGateReady) {
        patientRetrievalReadyItems += 1;
      } else {
        for (const blocker of reviewBlockers) increment(itemBlockers, blocker);
        for (const blocker of retrievalBlockers) increment(itemBlockers, blocker);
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
      assignmentReviewers.every((entry) => entry.verified)
    );
    const patientRetrievalReady = Boolean(
      reviewReady &&
      patientRetrievalReadyItems === totalItems &&
      !Object.keys(cancerBlockers).length
    );

    for (const [reason, count] of Object.entries(cancerBlockers)) {
      globalBlockers[reason] = (globalBlockers[reason] || 0) + count;
    }
    for (const [reason, count] of Object.entries(itemBlockers)) {
      globalBlockers[reason] = (globalBlockers[reason] || 0) + count;
    }

    const combinedBlockers = { ...cancerBlockers };
    for (const [reason, count] of Object.entries(itemBlockers)) {
      combinedBlockers[reason] = (combinedBlockers[reason] || 0) + count;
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
      blockers: combinedBlockers
    };
  });

  const totalItems = cancers.reduce((sum, cancer) => sum + cancer.totalItems, 0);
  const reviewReadyItems = cancers.reduce((sum, cancer) => sum + cancer.reviewReadyItems, 0);
  const patientRetrievalReadyItems = cancers.reduce(
    (sum, cancer) => sum + cancer.patientRetrievalReadyItems,
    0
  );

  return {
    generatedAt: new Date().toISOString(),
    mode: "read-only-audit",
    totalCancerTypes: cancers.length,
    totalItems,
    reviewReadyCancerTypes: cancers.filter((cancer) => cancer.reviewReady).length,
    reviewReadyItems,
    patientRetrievalReadyCancerTypes: cancers.filter((cancer) => cancer.patientRetrievalReady).length,
    patientRetrievalReadyItems,
    globalHumanApproval: input.registry?.humanApproval || "missing",
    globalReleaseReady: cancers.length > 0 && cancers.every((cancer) => cancer.patientRetrievalReady),
    blockedByReason: globalBlockers,
    cancers
  };
}

async function readJson<T>(filePath: string, fallback: T): Promise<T> {
  try {
    return JSON.parse(await readFile(filePath, "utf8")) as T;
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return fallback;
    throw error;
  }
}

function argument(name: string): string | undefined {
  const index = process.argv.indexOf(name);
  return index >= 0 ? process.argv[index + 1] : undefined;
}

async function main() {
  const faqDir = path.resolve(argument("--faq-dir") || "../public-site/library/faq/data");
  const registryPath = path.resolve(
    argument("--registry-file") || "../public-site/library/review/registry.json"
  );
  const eventsPath = argument("--events-file") ? path.resolve(argument("--events-file")!) : null;
  const reviewersPath = argument("--reviewers-file") ? path.resolve(argument("--reviewers-file")!) : null;
  const assignmentsPath = argument("--assignments-file") ? path.resolve(argument("--assignments-file")!) : null;
  const outputPath = path.resolve(argument("--out") || "./artifacts/faq-review-readiness.json");

  const [registry, events, reviewers, assignments] = await Promise.all([
    readJson<ReviewRegistry | null>(registryPath, null),
    eventsPath ? readJson<ReviewEvent[]>(eventsPath, []) : Promise.resolve([]),
    reviewersPath ? readJson<ReviewerRecord[]>(reviewersPath, []) : Promise.resolve([]),
    assignmentsPath ? readJson<AssignmentRecord[]>(assignmentsPath, []) : Promise.resolve([])
  ]);

  const documents: Record<string, FAQDocument | null> = {};
  for (const slug of FAQ_CANCER_SLUGS) {
    documents[slug] = await readJson<FAQDocument | null>(
      path.join(faqDir, slug + ".json"),
      null
    );
  }

  const report = buildReadinessReport({
    slugs: FAQ_CANCER_SLUGS,
    documents,
    registry,
    reviewers,
    assignments,
    events
  });

  await mkdir(path.dirname(outputPath), { recursive: true });
  await writeFile(outputPath, JSON.stringify(report, null, 2) + "\n", "utf8");

  console.log("ApuDa FAQ review readiness audit");
  console.log("Cancer types:", report.totalCancerTypes);
  console.log("FAQ items:", report.totalItems);
  console.log("Clinically review-ready:", report.reviewReadyItems);
  console.log("Patient retrieval ready:", report.patientRetrievalReadyItems);
  console.log("Global release ready:", report.globalReleaseReady ? "YES" : "NO");
  console.log("Report:", outputPath);
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url))) {
  main().catch((error) => {
    console.error("FAQ review readiness audit failed:", error instanceof Error ? error.message : "unknown_error");
    process.exitCode = 1;
  });
}
