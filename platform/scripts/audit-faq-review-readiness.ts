import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

import {
  FAQ_CANCER_SLUGS,
  type FAQCancerSlug,
  type FAQDocument
} from "../lib/faq-review";
import {
  buildFAQReviewReadiness,
  type FAQReviewAdminRecord,
  type FAQReviewAssignmentRecord,
  type FAQReviewEventRecord,
  type FAQReviewRegistry
} from "../lib/faq-review-readiness";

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
    readJson<FAQReviewRegistry | null>(registryPath, null),
    eventsPath ? readJson<FAQReviewEventRecord[]>(eventsPath, []) : Promise.resolve([]),
    reviewersPath ? readJson<FAQReviewAdminRecord[]>(reviewersPath, []) : Promise.resolve([]),
    assignmentsPath ? readJson<FAQReviewAssignmentRecord[]>(assignmentsPath, []) : Promise.resolve([])
  ]);

  const documents: Partial<Record<FAQCancerSlug, FAQDocument | null>> = {};
  for (const slug of FAQ_CANCER_SLUGS) {
    documents[slug] = await readJson<FAQDocument | null>(
      path.join(faqDir, slug + ".json"),
      null
    );
  }

  const report = buildFAQReviewReadiness({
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
  console.log("Clinically reviewed:", report.reviewReadyItems);
  console.log("Patient retrieval ready:", report.patientRetrievalReadyItems);
  console.log("Global release ready:", report.globalReleaseReady ? "YES" : "NO");
  console.log("Report:", outputPath);
}

if (
  process.argv[1] &&
  path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url))
) {
  main().catch((error) => {
    console.error(
      "FAQ review readiness audit failed:",
      error instanceof Error ? error.message : "unknown_error"
    );
    process.exitCode = 1;
  });
}
