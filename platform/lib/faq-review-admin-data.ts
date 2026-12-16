import "server-only";

import {
  FAQ_CANCER_SLUGS,
  fetchFAQDocument,
  fetchFAQReviewRegistry,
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
import { readCompleteLedger } from "./faq-review-ledger";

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

  const [reviewers, assignments, registryResult] = await Promise.all([
    readCompleteLedger<FAQReviewAdminRecord>((from, to) => admin
      .from("faq_clinician_reviewers")
      .select("user_id,is_active,credential_verified_at", { count: "exact" })
      .order("user_id", { ascending: true }).range(from, to), (row) => row.user_id, "reviewer_ledger_unavailable", 10000),
    readCompleteLedger<FAQReviewAssignmentRecord>((from, to) => admin
      .from("faq_clinician_assignments")
      .select("id,cancer_slug,reviewer_user_id,assignment_role,active,assigned_at,ended_at", { count: "exact" })
      .order("id", { ascending: true }).range(from, to), (row) => row.id, "assignment_ledger_unavailable", 10000),
    fetchFAQReviewRegistry().catch(() => null)
  ]);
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

  const events = await readCompleteLedger<FAQReviewEventRecord>((from, to) => admin
    .from("faq_review_events")
    .select("id,cancer_slug,faq_item_id,content_sha256,decision,reviewer_user_id,created_at", { count: "exact" })
    .order("id", { ascending: true }).range(from, to), (row) => row.id || "", "review_event_ledger_unavailable", 50000);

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

