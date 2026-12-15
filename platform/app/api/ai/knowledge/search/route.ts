import { NextResponse } from "next/server";
import { forwardAIRequest, getAIOwnerToken } from "@/lib/ai/server";
import { createClient } from "@/lib/supabase/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const CANCER_SLUGS = new Set([
  "all", "aml", "biliary", "bladder", "brain", "breast", "cervical",
  "cml", "colorectal", "cup", "endometrial", "esophageal", "hodgkin",
  "kidney", "laryngeal", "liver", "lung", "lymphoma", "melanoma",
  "myeloma", "nasopharyngeal", "oral", "ovarian", "pancreas", "pcnsl",
  "prostate", "sarcoma", "stomach", "testicular", "thyroid"
]);

function jsonError(error: string, status: number) {
  return NextResponse.json(
    { error },
    {
      status,
      headers: { "Cache-Control": "no-store" }
    }
  );
}

export async function POST(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
    error: authError
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return jsonError("unauthorized", 401);
  }

  const incoming = await request.json().catch(() => null);
  if (!incoming || typeof incoming !== "object") {
    return jsonError("invalid_request", 400);
  }

  const profileId = incoming.profileId;
  const query = typeof incoming.query === "string" ? incoming.query.trim() : "";
  const cancerSlug = incoming.cancerSlug ?? null;
  const limit = incoming.limit === undefined ? 5 : incoming.limit;

  if (typeof profileId !== "string" || !profileId) {
    return jsonError("profile_required", 400);
  }
  if (!query || query.length > 200) {
    return jsonError("invalid_query", 400);
  }
  if (
    cancerSlug !== null &&
    (typeof cancerSlug !== "string" || !CANCER_SLUGS.has(cancerSlug))
  ) {
    return jsonError("invalid_cancer_slug", 400);
  }
  if (!Number.isInteger(limit) || limit < 1 || limit > 10) {
    return jsonError("invalid_limit", 400);
  }

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("id")
    .eq("id", profileId)
    .maybeSingle();

  if (profileError) {
    return jsonError("profile_lookup_failed", 500);
  }
  if (!profile) {
    return jsonError("profile_not_found", 404);
  }

  const { data: consent, error: consentError } = await supabase
    .from("consents")
    .select("granted")
    .eq("profile_id", profileId)
    .eq("consent_type", "ai_assisted_processing")
    .order("granted_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (consentError) {
    return jsonError("consent_lookup_failed", 500);
  }
  if (!consent?.granted) {
    return jsonError("ai_consent_required", 403);
  }

  try {
    const upstream = await forwardAIRequest("/api/v1/knowledge/search", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-ApuDa-Owner": getAIOwnerToken(user.id)
      },
      body: JSON.stringify({
        query,
        cancer_slug: cancerSlug,
        limit
      })
    });

    const body = await upstream.text();
    return new NextResponse(body, {
      status: upstream.status,
      headers: {
        "Content-Type": upstream.headers.get("content-type") ?? "application/json",
        "Cache-Control": "no-store"
      }
    });
  } catch {
    return jsonError("ai_service_unavailable", 503);
  }
}
