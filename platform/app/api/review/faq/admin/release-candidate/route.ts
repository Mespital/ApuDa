import { createHash, randomUUID } from "node:crypto";
import { NextResponse } from "next/server";

import {
  FAQ_CANCER_SLUGS,
  buildFAQSourceSnapshot,
  fingerprintFAQItem,
  getFAQItemVersion,
  stableJsonStringify
} from "@/lib/faq-review";
import { loadFAQReviewAdminSnapshot } from "@/lib/faq-review-admin-data";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import type { Json } from "@/lib/database.types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const NO_STORE = { "Cache-Control": "no-store", Vary: "Cookie" };

function errorResponse(error: string, status: number, details?: unknown) {
  return NextResponse.json(
    { error, ...(details ? { details } : {}) },
    { status, headers: NO_STORE }
  );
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

  const { data: administrator, error: adminError } = await supabase
    .from("faq_review_admins")
    .select("is_active")
    .eq("user_id", user.id)
    .maybeSingle();

  if (adminError) return errorResponse("admin_lookup_failed", 500);
  if (!administrator?.is_active) return errorResponse("admin_access_required", 403);

  const incoming = await request.json().catch(() => null);
  if (!incoming || typeof incoming !== "object" || Array.isArray(incoming)) {
    return errorResponse("invalid_request", 400);
  }

  let snapshot;
  try {
    snapshot = await loadFAQReviewAdminSnapshot();
  } catch (error) {
    const key = error instanceof Error ? error.message : "admin_progress_unavailable";
    return errorResponse(key, 503);
  }

  const expectedCancerCount = FAQ_CANCER_SLUGS.length;
  const expectedItemCount = expectedCancerCount * 100;
  const corpusScopeComplete =
    snapshot.report.totalCancerTypes === expectedCancerCount &&
    snapshot.report.totalItems === expectedItemCount &&
    snapshot.report.cancers.every((cancer) => cancer.totalItems === 100);

  if (!snapshot.report.globalReleaseReady || !corpusScopeComplete) {
    return errorResponse("release_gate_blocked", 409, {
      globalReleaseReady: false,
      corpusScopeComplete,
      expectedCancerCount,
      expectedItemCount,
      totalCancerTypes: snapshot.report.totalCancerTypes,
      totalItems: snapshot.report.totalItems,
      patientRetrievalReadyItems: snapshot.report.patientRetrievalReadyItems,
      blockedByReason: snapshot.report.blockedByReason
    });
  }

  const now = new Date();
  const candidateCode =
    "APUDA-FAQ-RC-" +
    now.toISOString().slice(0, 10).replace(/-/g, "") +
    "-" +
    randomUUID().slice(0, 8).toUpperCase();

  const latestByReviewerItem = new Map<
    string,
    (typeof snapshot.events)[number]
  >();
  for (const event of snapshot.events) {
    const key = [event.cancer_slug, event.faq_item_id, event.reviewer_user_id].join("|");
    const current = latestByReviewerItem.get(key);
    const eventTime = Date.parse(event.created_at);
    const currentTime = current ? Date.parse(current.created_at) : Number.NEGATIVE_INFINITY;
    if (
      !current ||
      eventTime > currentTime ||
      (eventTime === currentTime && String(event.id || "") > String(current.id || ""))
    ) {
      latestByReviewerItem.set(key, event);
    }
  }

  let cancerManifests;
  try {
    cancerManifests = FAQ_CANCER_SLUGS.map((slug) => {
    const document = snapshot.documents[slug];
    if (!document) throw new Error("release_source_document_missing");

    const activeAssignments = snapshot.assignments
      .filter((assignment) => assignment.cancer_slug === slug && assignment.active)
      .sort((a, b) => a.reviewer_user_id < b.reviewer_user_id ? -1 : a.reviewer_user_id > b.reviewer_user_id ? 1 : 0);
    const registryCancers = snapshot.registry?.cancers;
    const registryRecords = Array.isArray(registryCancers)
      ? registryCancers
      : registryCancers && typeof registryCancers === "object"
        ? Object.values(registryCancers)
        : [];
    const registryCancer = registryRecords.find((record) => record.slug === slug);
    const specialistValue = typeof registryCancer?.specialist === "string"
      ? registryCancer.specialist.trim().toLocaleLowerCase("ko-KR")
      : "";
    const specialistAssigned = Boolean(
      specialistValue &&
      !["배정 대기", "unassigned", "pending", "미배정"].includes(specialistValue)
    );

    const items = document.items.map((item) => {
      const { sources, allValid } = buildFAQSourceSnapshot(document, item);
      const contentSha256 = fingerprintFAQItem(slug, item, sources);
      const faqItemId = typeof item.review?.id === "string" ? item.review.id : "";
      if (!allValid || sources.some((source) => source.link_only) || !faqItemId) {
        throw new Error("release_item_source_gate_changed");
      }

      const reviewApprovals = activeAssignments.map((assignment) => {
        const key = [slug, faqItemId, assignment.reviewer_user_id].join("|");
        const event = latestByReviewerItem.get(key);
        if (
          !event ||
          !event.id ||
          event.decision !== "approved" ||
          event.content_sha256 !== contentSha256
        ) {
          throw new Error("release_review_ledger_changed");
        }
        return {
          reviewer_user_id: assignment.reviewer_user_id,
          assignment_role: assignment.assignment_role,
          review_event_id: event.id
        };
      });

      return {
        faq_item_id: faqItemId,
        item_number: item.n,
        item_version: getFAQItemVersion(item),
        content_sha256: contentSha256,
        item_clinical_approval: item.review?.clinicalApproval || "missing",
        source_refs: Array.isArray(item.review?.sourceRefs)
          ? item.review.sourceRefs.filter((ref): ref is string => typeof ref === "string")
          : [],
        review_approvals: reviewApprovals
      };
    });

    return {
      cancer_slug: slug,
      document_revision: document.revision || null,
      document_clinical_approval: document.clinicalApproval || "missing",
      editorial_approval: document.editorialApproval?.status || "missing",
      cancer_faq_approval: registryCancer?.faqApproval || "missing",
      specialist_assigned: specialistAssigned,
      items
    };
    });
  } catch (error) {
    const key = error instanceof Error ? error.message : "release_manifest_invalid";
    return errorResponse(key, 409);
  }

  const manifest = {
    schema_version: 1,
    candidate_code: candidateCode,
    generated_at: now.toISOString(),
    scope: "apuda_patient_faq_knowledge",
    publication_status: "not_published",
    requires_revalidation_at_release: true,
    cancer_count: cancerManifests.length,
    item_count: cancerManifests.reduce((sum, cancer) => sum + cancer.items.length, 0),
    global_human_approval: snapshot.registry?.humanApproval || "missing",
    cancers: cancerManifests
  };

  const manifestSha256 = createHash("sha256")
    .update(stableJsonStringify(manifest), "utf8")
    .digest("hex");

  let admin;
  try {
    admin = createAdminClient();
  } catch {
    return errorResponse("release_candidate_storage_unavailable", 503);
  }

  const { data: saved, error: insertError } = await admin
    .from("faq_review_release_candidates")
    .insert({
      candidate_code: candidateCode,
      status: "prepared",
      cancer_count: manifest.cancer_count,
      item_count: manifest.item_count,
      manifest_sha256: manifestSha256,
      manifest: manifest as unknown as Json,
      created_by: user.id
    })
    .select("id,candidate_code,status,cancer_count,item_count,manifest_sha256,created_at")
    .single();

  if (insertError || !saved) {
    return errorResponse("release_candidate_not_saved", 500);
  }

  return NextResponse.json(
    {
      status: "prepared_not_published",
      candidate: saved,
      note: "릴리스 후보가 준비되었습니다. 운영 콘텐츠나 AI 검색에는 반영되지 않았습니다."
    },
    { status: 201, headers: NO_STORE }
  );
}
