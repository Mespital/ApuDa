// Keep the public source ledger current for the FAQ documents amended in the
// 2026-11-08 AI medical safety pass; do not alter actual clinical approvals.
import { readFile, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const path = join(root, 'library/review/registry.json');
const registry = JSON.parse(await readFile(path, 'utf8'));
const changed = ['brain', 'aml', 'laryngeal', 'myeloma', 'endometrial', 'esophageal', 'hodgkin', 'ovarian', 'sarcoma'];

for (const slug of changed) {
  const faq = JSON.parse(await readFile(join(root, 'library/faq/data', slug + '.json'), 'utf8'));
  const entry = registry.cancers.find((cancer) => cancer.slug === slug);
  if (!entry || faq.items.length !== 100 || faq.clinicalApproval !== 'pending' || entry.faqApproval !== 'pending') {
    throw new Error('Unexpected FAQ/registry state for ' + slug);
  }
  entry.webRevision = faq.revision;
  entry.checkedAt = '2026-11-08';
  for (const item of faq.items) {
    if (!item.review || !Array.isArray(item.review.sourceRefs)) throw new Error('Missing item review: ' + slug);
    for (const id of item.review.sourceRefs) {
      const source = faq.sources[id];
      if (!source) throw new Error('Unknown source: ' + slug + ' / ' + id);
      if (!entry.sources[id]) entry.sources[id] = source;
    }
  }
}

// 2026-12-24 AI 사전감수 즉시 수정 반영: 문항별 인용 출처를 등록부에 등재하고, FAQ 데이터에서
// 바뀐 출처 주소는 갱신하며, FAQ 데이터에서 삭제된 출처는 등록부에서도 뺀다. 승인 상태는 바꾸지 않는다.
const amended = ['kidney', 'liver', 'lung', 'lymphoma', 'esophageal', 'hodgkin', 'pcnsl', 'bladder', 'cml', 'cup', 'oral', 'testicular', 'aml', 'brain', 'myeloma', 'thyroid', 'endometrial'];
const amendedAt = '2026-12-24';
const removedFromFaq = { hodgkin: ['hodgkin-criteria-bmj'] };
for (const slug of amended) {
  const faq = JSON.parse(await readFile(join(root, 'library/faq/data', slug + '.json'), 'utf8'));
  const entry = registry.cancers.find((cancer) => cancer.slug === slug);
  if (!entry || faq.items.length !== 100 || (faq.clinicalApproval !== undefined && faq.clinicalApproval !== 'pending') || entry.faqApproval !== 'pending') {
    throw new Error('Unexpected FAQ/registry state for ' + slug);
  }
  for (const id of removedFromFaq[slug] || []) {
    if (faq.sources[id]) throw new Error('Source still in FAQ data: ' + slug + ' / ' + id);
    delete entry.sources[id];
  }
  for (const id of Object.keys(entry.sources)) {
    if (faq.sources[id]) entry.sources[id] = faq.sources[id];
  }
  for (const item of faq.items) {
    if (!item.review || !Array.isArray(item.review.sourceRefs)) throw new Error('Missing item review: ' + slug);
    for (const id of item.review.sourceRefs) {
      const source = faq.sources[id];
      if (!source) throw new Error('Unknown source: ' + slug + ' / ' + id);
      entry.sources[id] = source;
    }
  }
  entry.webRevision = faq.revision;
  entry.checkedAt = amendedAt;
}

registry.revision = '20261224-faq-prereview-sources-v5';
registry.checkedAt = amendedAt;
await writeFile(path, JSON.stringify(registry, null, 2) + '\n', 'utf8');
console.log('Synced clinical source references for ' + (changed.length + amended.length) + ' FAQ categories; approval states unchanged');
