import "server-only";

import {
  FAQ_CANCER_SLUGS,
  buildFAQSourceSnapshot,
  fetchFAQDocument,
  fetchFAQReviewRegistry,
  fingerprintFAQItem,
  type FAQCancerSlug,
  type FAQDocument
} from "@/lib/faq-review";
import {
  buildFAQReviewReadiness,
  type FAQReviewAdminRecord,
  type FAQReviewAssignmentRecord,
  type FAQReviewEventRecord,
  type FAQReviewRegistry
} from "@/lib/faq-review-readiness";
import { createAdminClient } from "@/lib/supabase/admin";

async function mapWithConcurrency<T, R>(
  values: readonly T[],
  concurrency: number,
  mapper: (value: T) => Promise<R>
): Promise<R[]> {
  const output: R[] = new Array(values.length);
  for (let start = 0; start < values.length; start += concurrency) {
    const batch = values.slice(start, start + concurrency);
    const mapped = await Promise.all(batch.map(mapper));
    mapped.forEach((value, index) => {
      output[start + index] = value;
    });
  }
  return output;
}

export async function loadFAQReviewAdminSnapshot() {
  const admin = createAdminClient();

  const [reviewersResult, assignmentsResult, registryResult] = await Promise.all([
    admin
      .from("faq_clinician_reviewers")
      .select("user_id,is_active,credential_verified_at"),
    admin
      .from("faq_clinician_assignments")
      .select("cancer_slug,reviewer_user_id,assignment_role,active"),
    fetchFAQReviewRegistry().catch(() => null)
  ]);

  if (reviewersResult.error) throw new Error("reviewer_ledger_unavailable");
  if (assignmentsResult.error) throw new Error("assignment_ledger_unavailable");

  const reviewers = (reviewersResult.data || []) as FAQReviewAdminRecord[];
  const assignments = (assignmentsResult.data || []) as FAQReviewAssignmentRecord[];
  const registry = (registryResult || null) as FAQReviewRegistry | null;

  const documentPairs = await mapWithConcurrency(
    FAQ_CANCER_SLUGS,
    5,
    async (slug) => {
      try {
        return [slug, await fetchFAQDocument(slug)] as const;
      } catch {
        return [slug, null] as const;
      }
    }
  );

  const documents: Partial<Record<FAQCancerSlug, FAQDocument | null>> =
    Object.fromEntries(documentPairs);

  const events: FAQReviewEventRecord[] = [];
  const pageSize = 1000;
  const maxEvents = 50000;
  for (let offset = 0; offset < maxEvents; offset += pageSize) {
    const { data, error } = await admin
      .from("faq_review_events")
      .select("id,cancer_slug,faq_item_id,content_sha256,decision,reviewer_user_id,created_at")
      .order("created_at", { ascending: true })
      .range(offset, offset + pageSize - 1);

    if (error) throw new Error("review_event_ledger_unavailable");
    const page = (data || []) as FAQReviewEventRecord[];
    events.push(...page);
    if (page.length < pageSize) break;
    if (events.length >= maxEvents) {
      const { data: overflow, error: overflowError } = await admin
        .from("faq_review_events")
        .select("id")
        .range(maxEvents, maxEvents);
      if (overflowError) throw new Error("review_event_ledger_unavailable");
      if (overflow?.length) throw new Error("review_event_ledger_limit_exceeded");
      break;
    }
  }

  const report = buildFAQReviewReadiness({
    slugs: FAQ_CANCER_SLUGS,
    documents,
    registry,
    reviewers,
    assignments,
    events
  });

  const candidateResult = await admin
    .from("faq_review_release_candidates")
    .select("id,candidate_code,status,cancer_count,item_count,manifest_sha256,created_at")
    .order("created_at", { ascending: false })
    .limit(10);

  return {
    report,
    documents,
    registry,
    reviewers,
    assignments,
    events,
    recentCandidates: candidateResult.error ? [] : candidateResult.data || [],
    candidateHistoryAvailable: !candidateResult.error
  };
}
