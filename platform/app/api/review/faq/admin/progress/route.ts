import { NextResponse } from "next/server";

import { loadFAQReviewAdminSnapshot } from "@/lib/faq-review-admin-data";
import { createClient } from "@/lib/supabase/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const NO_STORE = { "Cache-Control": "no-store", Vary: "Cookie" };

function errorResponse(error: string, status: number) {
  return NextResponse.json({ error }, { status, headers: NO_STORE });
}

export async function GET() {
  const supabase = await createClient();
  const {
    data: { user },
    error: authError
  } = await supabase.auth.getUser();

  if (authError || !user) return errorResponse("unauthorized", 401);

  const { data: administrator, error: adminError } = await supabase
    .from("faq_review_admins")
    .select("is_active")
    .eq("user_id", user.id)
    .maybeSingle();

  if (adminError) return errorResponse("admin_lookup_failed", 500);
  if (!administrator?.is_active) return errorResponse("admin_access_required", 403);

  try {
    const snapshot = await loadFAQReviewAdminSnapshot();
    return NextResponse.json(
      {
        report: snapshot.report,
        recentCandidates: snapshot.recentCandidates,
        candidateHistoryAvailable: snapshot.candidateHistoryAvailable
      },
      { headers: NO_STORE }
    );
  } catch (error) {
    const key = error instanceof Error ? error.message : "admin_progress_unavailable";
    return errorResponse(key, 503);
  }
}
