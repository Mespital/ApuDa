import { NextResponse } from "next/server";
import { chooseLatestReviewEvent, isReviewEventCurrent, reviewCycleStart } from "@/lib/faq-review-cycle";
import { readCompleteLedger } from "@/lib/faq-review-ledger";
import { createClient } from "@/lib/supabase/server";
import {
  buildFAQSourceSnapshot,
  fetchFAQDocument,
  fingerprintFAQItem,
  getFAQItemVersion,
  isFAQCancerSlug,
  isReviewableFAQItem,
  type FAQDocument,
  type FAQReviewItem
} from "@/lib/faq-review";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const NO_STORE = { "Cache-Control": "no-store", Vary: "Cookie" };

function errorResponse(error: string, status: number) {
  return NextResponse.json({ error }, { status, headers: NO_STORE });
}

const ALLOWED_FILTERS = new Set([
  "all", "pending", "approved", "changes_requested", "rejected", "deferred", "stale", "invalid"
]);

export async function GET(request: Request) {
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

  const { data: assignments, error: assignmentError } = await supabase
    .from("faq_clinician_assignments")
    .select("id,cancer_slug,assignment_role,active,assigned_at,ended_at")
    .eq("reviewer_user_id", user.id)
    .eq("active", true)
    .order("cancer_slug", { ascending: true });

  if (assignmentError) return errorResponse("assignment_lookup_failed", 500);
  if (!assignments?.length) return errorResponse("no_active_assignment", 403);

  const url = new URL(request.url);
  const cancerSlug = url.searchParams.get("cancerSlug") || "";
  if (!isFAQCancerSlug(cancerSlug)) return errorResponse("invalid_cancer_slug", 400);
  const assignment = assignments.find((entry) => entry.cancer_slug === cancerSlug);
  if (!assignment) return errorResponse("cancer_not_assigned", 403);
  const cycle = reviewCycleStart(assignment, reviewer);
  if (cycle === null) return errorResponse("reviewer_credential_or_assignment_invalid", 403);

  const statusFilter = url.searchParams.get("status") || "all";
  if (!ALLOWED_FILTERS.has(statusFilter)) return errorResponse("invalid_status_filter", 400);

  const query = (url.searchParams.get("q") || "").trim().toLocaleLowerCase("ko-KR").slice(0, 100);
  const limitValue = Number(url.searchParams.get("limit") || "20");
  const offsetValue = Number(url.searchParams.get("offset") || "0");
  const limit = Number.isInteger(limitValue) ? Math.min(Math.max(limitValue, 1), 50) : 20;
  const offset = Number.isInteger(offsetValue) ? Math.min(Math.max(offsetValue, 0), 100) : 0;

  let document: FAQDocument;
  try {
    document = await fetchFAQDocument(cancerSlug);
  } catch {
    return errorResponse("faq_content_unavailable", 503);
  }

  type QueueEvent = {
    id: string; cancer_slug: string; faq_item_id: string; item_number: number;
    item_version: string; content_sha256: string; decision: "approved" | "changes_requested" | "rejected" | "deferred";
    reviewer_note: string; created_at: string;
  };
  let events: QueueEvent[];
  try {
    events = await readCompleteLedger<QueueEvent>((from, to) => supabase
      .from("faq_review_events")
      .select("id,cancer_slug,faq_item_id,item_number,item_version,content_sha256,decision,reviewer_note,created_at", { count: "exact" })
      .eq("cancer_slug", cancerSlug)
      .eq("reviewer_user_id", user.id)
      .order("id", { ascending: true })
      .range(from, to), (row) => row.id, "review_history_unavailable", 10000);
  } catch {
    return errorResponse("review_history_unavailable", 503);
  }

  const latestByItem = new Map<string, NonNullable<typeof events>[number]>();
  for (const event of events || []) {
    latestByItem.set(event.faq_item_id, chooseLatestReviewEvent(latestByItem.get(event.faq_item_id), event));
  }

  const mapped = document.items.map((item: FAQReviewItem) => {
    const itemIsValid = isReviewableFAQItem(cancerSlug, item);
    const itemId = typeof item.review?.id === "string" ? item.review.id : "";
    const version = getFAQItemVersion(item);
    const { sources, allValid } = buildFAQSourceSnapshot(document, item);
    const contentSha256 = fingerprintFAQItem(cancerSlug, item, sources);
    const latest = itemIsValid && itemId ? latestByItem.get(itemId) : undefined;
    const status = !itemIsValid
      ? "invalid"
      : !latest
        ? "pending"
        : !isReviewEventCurrent(latest, contentSha256, cycle)
          ? "stale"
          : latest.decision;

    return {
      id: itemId,
      itemNumber: item.n,
      version,
      question: typeof item.q === "string" ? item.q : "",
      answer: typeof item.a === "string" ? item.a : "",
      scope: typeof item.review?.scope === "string" ? item.review.scope : "",
      sourceSnapshot: sources,
      sourcesValid: allValid,
      contentSha256,
      publishedClinicalApproval: item.review?.clinicalApproval || "missing",
      status,
      latestReview: latest
        ? {
            decision: latest.decision,
            note: latest.reviewer_note,
            reviewedAt: latest.created_at
          }
        : null
    };
  });

  const counts = mapped.reduce<Record<string, number>>((result, item) => {
    result[item.status] = (result[item.status] || 0) + 1;
    return result;
  }, {});

  const filtered = mapped.filter((item) => {
    const matchesStatus = statusFilter === "all" || item.status === statusFilter;
    const haystack = (item.question + " " + item.answer + " " + item.scope).toLocaleLowerCase("ko-KR");
    return matchesStatus && (!query || haystack.includes(query));
  });

  return NextResponse.json(
    {
      cancer: {
        slug: document.slug,
        name: document.name || document.slug,
        revision: document.revision || null,
        updated: document.updated || null,
        assignedRole: assignments.find((assignment) => assignment.cancer_slug === cancerSlug)?.assignment_role
      },
      counts,
      total: filtered.length,
      limit,
      offset,
      items: filtered.slice(offset, offset + limit)
    },
    { headers: NO_STORE }
  );
}

