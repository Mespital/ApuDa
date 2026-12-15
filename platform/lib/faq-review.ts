import { createHash } from "node:crypto";

export const FAQ_CANCER_SLUGS = [
  "all", "aml", "biliary", "bladder", "brain", "breast", "cervical",
  "cml", "colorectal", "cup", "endometrial", "esophageal", "hodgkin",
  "kidney", "laryngeal", "liver", "lung", "lymphoma", "melanoma", "myeloma",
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
    responsibleRole?: string;
  };
};

export type FAQDocument = {
  slug: string;
  name?: string;
  updated?: string;
  revision?: string;
  clinicalApproval?: string;
  editorialApproval?: { status?: string };
  items: FAQReviewItem[];
  sources?: Record<string, FAQSource>;
};

export type FAQReviewRegistryDocument = {
  humanApproval?: string;
  cancers?: Array<{ slug?: string; specialist?: string; faqApproval?: string }> |
    Record<string, { slug?: string; specialist?: string; faqApproval?: string }>;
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
    headers: { Accept: "application/json", "Cache-Control": "no-cache", Pragma: "no-cache" }
  });

  if (!response.ok) {
    throw new Error("faq_content_unavailable");
  }

  const document = (await response.json()) as FAQDocument;
  if (
    !document ||
    document.slug !== slug ||
    !Array.isArray(document.items) ||
    document.items.some((item) => !item || typeof item !== "object" || Array.isArray(item))
  ) {
    throw new Error("faq_content_invalid");
  }

  const itemIds = document.items
    .map((item) => (typeof item.review?.id === "string" ? item.review.id : ""))
    .filter(Boolean);
  if (new Set(itemIds).size !== itemIds.length) {
    throw new Error("faq_content_duplicate_item_id");
  }

  return document;
}

export function buildFAQSourceSnapshot(
  document: FAQDocument,
  item: FAQReviewItem
): { sources: FAQSourceSnapshot[]; allValid: boolean } {
  const refs = Array.isArray(item.review?.sourceRefs) ? item.review.sourceRefs : [];
  const sourceMap =
    document.sources && typeof document.sources === "object" && !Array.isArray(document.sources)
      ? document.sources
      : {};
  const sources: FAQSourceSnapshot[] = refs.map((ref) => {
    const source = typeof ref === "string" ? sourceMap[ref] : undefined;
    const rawUrl = typeof source?.url === "string" ? source.url.trim() : "";
    const title = typeof source?.title === "string" ? source.title.trim() : "";
    const organization = typeof source?.organization === "string" ? source.organization.trim() : "";
    const checkedAt = typeof source?.checkedAt === "string" ? source.checkedAt.trim() : "";
    const scope = typeof source?.scope === "string" ? source.scope.trim() : "";
    const evidenceType = typeof source?.evidenceType === "string" ? source.evidenceType.trim() : "";
    let parsed: URL | null = null;
    try {
      parsed = rawUrl ? new URL(rawUrl) : null;
    } catch {
      parsed = null;
    }
    const host = parsed?.hostname.toLowerCase().replace(/\.$/, "") || "";
    const linkOnly = host === "nccn.org" || host.endsWith(".nccn.org");
    const valid = Boolean(source && parsed && parsed.protocol === "https:" && host && title && checkedAt);
    return {
      ref: typeof ref === "string" ? ref : "",
      title: title || null,
      organization: organization || null,
      url: parsed && parsed.protocol === "https:" ? parsed.toString() : null,
      checked_at: checkedAt || null,
      // NCCN is link-only under ApuDa's content policy. Do not expose or
      // snapshot any descriptive scope/evidence text for NCCN references.
      scope: linkOnly ? null : scope || null,
      evidence_type: linkOnly ? null : evidenceType || null,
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
    faq_item_id: typeof item.review?.id === "string" ? item.review.id : "",
    item_number: item.n,
    item_version: getFAQItemVersion(item),
    question: item.q,
    answer: item.a,
    scope: item.review?.scope || "",
    responsible_role: typeof item.review?.responsibleRole === "string" ? item.review.responsibleRole : "",
    sources
  });
  return createHash("sha256").update(canonical, "utf8").digest("hex");
}

export function getFAQItemVersion(item: FAQReviewItem): string {
  return typeof item.review?.version === "string" && item.review.version.trim()
    ? item.review.version.trim()
    : "legacy-unversioned";
}

export function stableJsonStringify(value: unknown): string {
  const normalize = (input: unknown): unknown => {
    if (Array.isArray(input)) return input.map(normalize);
    if (input && typeof input === "object") {
      const entries = Object.entries(input as Record<string, unknown>)
        .filter(([, entry]) => entry !== undefined)
        .sort(([left], [right]) => (left < right ? -1 : left > right ? 1 : 0));
      return Object.fromEntries(entries.map(([key, entry]) => [key, normalize(entry)]));
    }
    return input;
  };

  return JSON.stringify(normalize(value)) ?? "null";
}


export async function fetchFAQReviewRegistry(): Promise<FAQReviewRegistryDocument> {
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

  const url = new URL("/library/review/registry.json", base);
  const response = await fetch(url, {
    cache: "no-store",
    signal: AbortSignal.timeout(8000),
    headers: { Accept: "application/json", "Cache-Control": "no-cache", Pragma: "no-cache" }
  });

  if (!response.ok) {
    throw new Error("faq_review_registry_unavailable");
  }

  const registry = (await response.json()) as unknown;
  if (
    !registry ||
    typeof registry !== "object" ||
    Array.isArray(registry) ||
    !("cancers" in registry) ||
    !("humanApproval" in registry)
  ) {
    throw new Error("faq_review_registry_invalid");
  }

  const typed = registry as FAQReviewRegistryDocument;
  if (
    typeof typed.humanApproval !== "string" ||
    !typed.cancers ||
    (!Array.isArray(typed.cancers) && typeof typed.cancers !== "object")
  ) {
    throw new Error("faq_review_registry_invalid");
  }

  return typed;
}
