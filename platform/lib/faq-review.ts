import { createHash } from "node:crypto";

export const FAQ_CANCER_SLUGS = [
  "all", "aml", "biliary", "bladder", "brain", "breast", "cervical",
  "cml", "colorectal", "cup", "endometrial", "esophageal", "hodgkin",
  "kidney", "laryngeal", "liver", "lymphoma", "melanoma", "myeloma",
  "nasopharyngeal", "oral", "ovarian", "pancreas", "pcnsl", "prostate",
  "sarcoma", "stomach", "testicular", "thyroid"
] as const;

export type FAQCancerSlug = (typeof FAQ_CANCER_SLUGS)[number];

export type FAQSource = {
  title?: string;
  organization?: string;
  url?: string;
  checkedAt?: string;
  scope?: string;
  evidenceType?: string;
};

export type FAQReviewItem = {
  n: number;
  q: string;
  a: string;
  review?: {
    id?: string;
    version?: string;
    sourceRefs?: string[];
    scope?: string;
    clinicalApproval?: string;
  };
};

export type FAQDocument = {
  slug: string;
  name?: string;
  updated?: string;
  revision?: string;
  items: FAQReviewItem[];
  sources?: Record<string, FAQSource>;
};

export type FAQSourceSnapshot = {
  ref: string;
  title: string | null;
  organization: string | null;
  url: string | null;
  checked_at: string | null;
  scope: string | null;
  evidence_type: string | null;
  link_only: boolean;
  valid: boolean;
};

export function isFAQCancerSlug(value: string): value is FAQCancerSlug {
  return (FAQ_CANCER_SLUGS as readonly string[]).includes(value);
}

export function isReviewableFAQItem(
  slug: FAQCancerSlug,
  item: FAQReviewItem
): boolean {
  const expectedId = "faq." + slug + "." + String(item.n).padStart(3, "0");
  return Boolean(
    Number.isInteger(item.n) &&
    item.n >= 1 &&
    item.n <= 100 &&
    typeof item.q === "string" &&
    item.q.trim() &&
    typeof item.a === "string" &&
    item.a.trim() &&
    item.review &&
    item.review.id === expectedId
  );
}

export async function fetchFAQDocument(slug: FAQCancerSlug): Promise<FAQDocument> {
  const configuredBase = process.env.APUDA_PUBLIC_CONTENT_BASE_URL || "https://apuda.app";
  let base: URL;
  try {
    base = new URL(configuredBase);
  } catch {
    throw new Error("faq_content_base_invalid");
  }

  if (
    base.protocol !== "https:" &&
    !(process.env.NODE_ENV !== "production" && base.protocol === "http:")
  ) {
    throw new Error("faq_content_base_must_use_https");
  }

  const url = new URL("/library/faq/data/" + slug + ".json", base);
  const response = await fetch(url, {
    cache: "no-store",
    signal: AbortSignal.timeout(8000),
    headers: { Accept: "application/json" }
  });

  if (!response.ok) {
    throw new Error("faq_content_unavailable");
  }

  const document = (await response.json()) as FAQDocument;
  if (!document || document.slug !== slug || !Array.isArray(document.items)) {
    throw new Error("faq_content_invalid");
  }

  return document;
}

export function buildFAQSourceSnapshot(
  document: FAQDocument,
  item: FAQReviewItem
): { sources: FAQSourceSnapshot[]; allValid: boolean } {
  const refs = Array.isArray(item.review?.sourceRefs) ? item.review.sourceRefs : [];
  const sourceMap = document.sources || {};
  const sources: FAQSourceSnapshot[] = refs.map((ref) => {
    const source = typeof ref === "string" ? sourceMap[ref] : undefined;
    const rawUrl = typeof source?.url === "string" ? source.url.trim() : "";
    let parsed: URL | null = null;
    try {
      parsed = rawUrl ? new URL(rawUrl) : null;
    } catch {
      parsed = null;
    }
    const host = parsed?.hostname.toLowerCase().replace(/\.$/, "") || "";
    const linkOnly = host === "nccn.org" || host.endsWith(".nccn.org");
    const valid = Boolean(
      source &&
      parsed &&
      parsed.protocol === "https:" &&
      host &&
      source.title?.trim() &&
      source.checkedAt?.trim()
    );
    return {
      ref: String(ref || ""),
      title: source?.title?.trim() || null,
      organization: source?.organization?.trim() || null,
      url: parsed && parsed.protocol === "https:" ? parsed.toString() : null,
      checked_at: source?.checkedAt?.trim() || null,
      // NCCN is link-only under ApuDa's content policy. Do not expose or
      // snapshot any descriptive scope/evidence text for NCCN references.
      scope: linkOnly ? null : source?.scope?.trim() || null,
      evidence_type: linkOnly ? null : source?.evidenceType?.trim() || null,
      link_only: linkOnly,
      valid
    };
  });

  return {
    sources,
    allValid: refs.length > 0 && sources.length === refs.length && sources.every((source) => source.valid)
  };
}

export function fingerprintFAQItem(
  slug: FAQCancerSlug,
  item: FAQReviewItem,
  sources: FAQSourceSnapshot[]
): string {
  const canonical = JSON.stringify({
    cancer_slug: slug,
    faq_item_id: item.review?.id || "",
    item_number: item.n,
    item_version: item.review?.version || "legacy-unversioned",
    question: item.q,
    answer: item.a,
    scope: item.review?.scope || "",
    sources
  });
  return createHash("sha256").update(canonical, "utf8").digest("hex");
}

export function getFAQItemVersion(item: FAQReviewItem): string {
  return item.review?.version?.trim() || "legacy-unversioned";
}
