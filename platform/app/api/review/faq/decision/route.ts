import { NextResponse } from "next/server";
import type { Json } from "@/lib/database.types";
import {
  buildFAQSourceSnapshot,
  fetchFAQDocument,
  type FAQDocument,
  fingerprintFAQItem,
  getFAQItemVersion,
  isFAQCancerSlug,
  isReviewableFAQItem
} from "@/lib/faq-review";
import { reviewCycleStart } from "@/lib/faq-review-cycle";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const NO_STORE = { "Cache-Control": "no-store", Vary: "Cookie" };
const DECISIONS = new Set(["approved", "changes_requested", "rejected", "deferred"]);

function errorResponse(error: string, status: number) {
  return NextResponse.json({ error }, { status, headers: NO_STORE });
}

export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  try {
    if (!origin || new URL(origin).origin !== new URL(request.url).origin) {
      return errorResponse("same_origin_required", 403);
    }
  } catch {
    return errorResponse("same_origin_required", 403);
  }

  const supabase = await createClient();
  const {
    data: { user },
    error: authError
  } = await supabase.auth.getUser();

  if (authError || !user) return errorResponse("unauthorized", 401);

  const { data: reviewer, error: reviewerError } = await supabase
    .from("faq_clinician_reviewers")
    .select("user_id,is_active,credential_verified_at")
    .eq("user_id", user.id)
    .maybeSingle();

  if (reviewerError) return errorResponse("reviewer_lookup_failed", 500);
  if (!reviewer?.is_active) return errorResponse("reviewer_access_required", 403);

  const incoming = await request.json().catch(() => null);
  if (!incoming || typeof incoming !== "object" || Array.isArray(incoming)) {
    return errorResponse("invalid_request", 400);
  }

  const cancerSlug = typeof incoming.cancerSlug === "string" ? incoming.cancerSlug : "";
  const faqItemId = typeof incoming.faqItemId === "string" ? incoming.faqItemId : "";
  const itemVersion = typeof incoming.itemVersion === "string" ? incoming.itemVersion : "";
  const contentSha256 = typeof incoming.contentSha256 === "string" ? incoming.contentSha256 : "";
  const decision = typeof incoming.decision === "string" ? incoming.decision : "";
  const reviewerNote = typeof incoming.reviewerNote === "string" ? incoming.reviewerNote.trim() : "";

  const clinicalAccuracyConfirmed = incoming.clinicalAccuracyConfirmed === true;
  const sourceRefsVerified = incoming.sourceRefsVerified === true;
  const safetyReviewConfirmed = incoming.safetyReviewConfirmed === true;
  const koreaContextConfirmed = incoming.koreaContextConfirmed === true;

  if (!isFAQCancerSlug(cancerSlug)) return errorResponse("invalid_cancer_slug", 400);
  if (!/^faq\.[a-z0-9]+\.[0-9]{3}$/.test(faqItemId)) return errorResponse("invalid_faq_item_id", 400);
  if (!itemVersion || itemVersion.length > 120) return errorResponse("invalid_item_version", 400);
  if (!/^[a-f0-9]{64}$/.test(contentSha256)) return errorResponse("invalid_content_fingerprint", 400);
  if (!DECISIONS.has(decision)) return errorResponse("invalid_decision", 400);
  if (reviewerNote.length > 2000) return errorResponse("review_note_too_long", 400);

  if (decision !== "approved" && !reviewerNote) {
    return errorResponse("review_note_required", 422);
  }

  if (
    decision === "approved" &&
    !(
      clinicalAccuracyConfirmed &&
      sourceRefsVerified &&
      safetyReviewConfirmed &&
      koreaContextConfirmed
    )
  ) {
    return errorResponse("approval_checks_required", 422);
  }

  const { data: assignment, error: assignmentError } = await supabase
    .from("faq_clinician_assignments")
    .select("id,active,assigned_at,ended_at")
    .eq("reviewer_user_id", user.id)
    .eq("cancer_slug", cancerSlug)
    .eq("active", true)
    .limit(1)
    .maybeSingle();

  if (assignmentError) return errorResponse("assignment_lookup_failed", 500);
  if (!assignment) return errorResponse("cancer_not_assigned", 403);
  const initialCycle = reviewCycleStart(assignment, reviewer);
  if (initialCycle === null) return errorResponse("reviewer_credential_or_assignment_invalid", 403);

  let document: FAQDocument;
  try {
    document = await fetchFAQDocument(cancerSlug);
  } catch {
    return errorResponse("faq_content_unavailable", 503);
  }

  const item = document.items.find((candidate) => candidate.review?.id === faqItemId);
  if (!item) return errorResponse("faq_item_not_found", 404);
  if (!isReviewableFAQItem(cancerSlug, item)) return errorResponse("faq_item_invalid", 422);

  const version = getFAQItemVersion(item);
  if (version !== itemVersion) return errorResponse("faq_item_version_changed", 409);

  const { sources, allValid } = buildFAQSourceSnapshot(document, item);
  const currentFingerprint = fingerprintFAQItem(cancerSlug, item, sources);
  if (currentFingerprint !== contentSha256) {
    return errorResponse("faq_content_changed_reload_required", 409);
  }

  if (decision === "approved" && !allValid) {
    return errorResponse("source_reference_invalid", 422);
  }

  const sourceSnapshot = JSON.parse(JSON.stringify(sources)) as Json;
  let admin;
  try {
    admin = createAdminClient();
  } catch {
    return errorResponse("review_write_service_unavailable", 503);
  }

  // Re-check reviewer status and assignment immediately before the privileged
  // insert. Authenticated clients have SELECT-only access to the event ledger.
  const { data: currentReviewer, error: currentReviewerError } = await admin
    .from("faq_clinician_reviewers")
    .select("is_active,credential_verified_at")
    .eq("user_id", user.id)
    .maybeSingle();

  const { data: currentAssignment, error: currentAssignmentError } = await admin
    .from("faq_clinician_assignments")
    .select("id,active,assigned_at,ended_at")
    .eq("reviewer_user_id", user.id)
    .eq("cancer_slug", cancerSlug)
    .eq("active", true)
    .limit(1)
    .maybeSingle();

  if (
    currentReviewerError ||
    currentAssignmentError ||
    !currentReviewer?.is_active ||
    !currentAssignment ||
    currentAssignment.id !== assignment.id ||
    currentAssignment.assigned_at !== assignment.assigned_at ||
    currentReviewer.credential_verified_at !== reviewer.credential_verified_at ||
    reviewCycleStart(currentAssignment, currentReviewer) !== initialCycle
  ) {
    return errorResponse("reviewer_assignment_no_longer_active", 403);
  }

  const { data: saved, error: insertError } = await admin
    .from("faq_review_events")
    .insert({
      cancer_slug: cancerSlug,
      faq_item_id: faqItemId,
      item_number: item.n,
      item_version: version,
      content_sha256: currentFingerprint,
      source_snapshot: sourceSnapshot,
      decision: decision as "approved" | "changes_requested" | "rejected" | "deferred",
      clinical_accuracy_confirmed: clinicalAccuracyConfirmed,
      source_refs_verified: sourceRefsVerified,
      safety_review_confirmed: safetyReviewConfirmed,
      korea_context_confirmed: koreaContextConfirmed,
      reviewer_note: reviewerNote,
      reviewer_user_id: user.id
    })
    .select("id,decision,created_at")
    .single();

  if (insertError || !saved) {
    return errorResponse("review_decision_not_saved", 500);
  }

  return NextResponse.json(
    {
      status: "recorded_not_published",
      eventId: saved.id,
      decision: saved.decision,
      reviewedAt: saved.created_at,
      note: "검토 기록은 저장되었지만 환자용 FAQ 또는 AI 검색에는 아직 반영되지 않았습니다."
    },
    { headers: NO_STORE }
  );
}

