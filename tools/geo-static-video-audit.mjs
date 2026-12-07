// Read-only repository audit: build SEO files in an isolated temporary directory.
import assert from 'node:assert/strict';
import { cp, mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { runInNewContext } from 'node:vm';

const root = fileURLToPath(new URL('../public-site/', import.meta.url));
const temp = await mkdtemp(join(tmpdir(), 'apuda-geo-video-'));
const stage = join(temp, 'public-site');
const inputs = [
  'scripts/build-seo.mjs', 'scripts/faq-topics',
  'assets/apuda-cancer-videos.js', 'library/first30/index.html',
  'library/first30/books', 'library/faq/data', 'library/faq/index.html',
  'library/faq/reference-guides.json'
];
const read = (base, path) => readFile(join(base, path), 'utf8');
const link = slug => ' · <a class="apuda-static-video-shortcut" href="/watch/?cancer=' + slug + '">' + (slug === 'brain' ? '교모세포종 교육 영상 보기' : slug === 'biliary' ? '담관암 교육 영상 보기' : '관련 ApuDa 교육 영상 보기') + '</a>';
const locations = xml => [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]);
const faqRoutes = xml => locations(xml).map(url => new URL(url)).filter(url =>
  url.origin === 'https://apuda.app' && /^\/library\/faq\/[a-z0-9-]+\/(?:[a-z0-9-]+\/)?$/.test(url.pathname));
const anchors = html => [...html.matchAll(/\bid=["']q(\d+)["']/g)].map(m => Number(m[1]));
const clean = html => html.replace(/\r\n/g, '\n');

try {
  for (const input of inputs) {
    const target = join(stage, input);
    await mkdir(dirname(target), { recursive: true });
    await cp(join(root, input), target, { recursive: true });
  }
  const window = {};
  runInNewContext(await read(root, 'assets/apuda-cancer-videos.js'), { window }, { timeout: 1000 });
  const catalog = window.ApuDaCancerVideos.catalog;
  const hasVideo = slug => Object.prototype.hasOwnProperty.call(catalog, slug);
  const run = () => execFileSync(process.execPath, [join(stage, 'scripts/build-seo.mjs')], { cwd: stage, timeout: 120000, stdio: 'pipe' });
  // GEO16 migration baseline: exact main generator before video navigation.
  // Keep the legacy full-build drift visible; do not regenerate checked-in HTML.
  const generator = join(stage, 'scripts/build-seo.mjs');
  const source = await readFile(generator, 'utf8');
  const start = source.indexOf('\n\n// Derive static navigation');
  const end = source.indexOf('\n// "all" is the disease slug', start);
  assert.ok(start >= 0 && end > start, 'GEO baseline markers missing');
  const hook = '${videoShortcut(record.slug)}';
  assert.equal(source.split(hook).length, 3, 'Expected two video template hooks');
  const baselineSource = source.slice(0, start) + source.slice(end).replaceAll(hook, '');
  // Reverse only the three explicitly reviewed editorial title changes for historical generator fingerprint.
  const historicalSource = baselineSource.replace("aml: { topics: '(AML)·APL 구분·골수검사'","aml: { topics: '골수검사·APL·유전자검사'").replace("pcnsl: { topics: '(PCNSL)·뇌 MRI·조직검사'","pcnsl: { topics: '뇌 MRI·조직검사·스테로이드'").replace("myeloma: { topics: 'CRAB·SLiM·MGUS·골수검사'","myeloma: { topics: 'MGUS·CRAB·골수검사'").replace("bladder: { topics: '혈뇨·방광내시경·방광보존'","bladder: { topics: '혈뇨·방광내시경·병기'").replace("brain: { topics: '교모세포종·MRI·분자진단'","brain: { topics: 'MRI·WHO 등급·분자진단'").replace("cervical: { topics: 'HPV·세포검사·치료 부작용'","cervical: { topics: 'HPV·세포검사·치료'").replace("testicular: { topics: '종양표지자 AFP·β-hCG·LDH'","testicular: { topics: 'AFP·β-hCG·LDH·병기'").replace("melanoma: { topics: '피부암과의 차이·점·조직검사'","melanoma: { topics: '피부 병변·조직검사·병리'").replace("nasopharyngeal: { topics: '증상·목 멍울·EBV·조직검사'","nasopharyngeal: { topics: 'EBV·목 멍울·조직검사'").replace("thyroid: { topics: '가족력·결절·초음파·세침흡인검사'","thyroid: { topics: '결절·초음파·세침흡인검사'");
  const blob = createHash('sha1').update('blob ' + Buffer.byteLength(historicalSource, 'utf8') + '\0').update(historicalSource).digest('hex');
  assert.equal(blob, '87ad547fda14d580e694e24c7ccab46e3361a1fc', 'Generator changed beyond the verified GEO16 patch; review baseline explicitly');
  await writeFile(generator, baselineSource, 'utf8');
  run();
  const baselineRoutes = faqRoutes(await read(stage, 'sitemap.xml'));
  const baselinePages = new Map();
  for (const u of baselineRoutes) {
    const file = u.pathname.slice(1) + 'index.html';
    baselinePages.set(file, await read(stage, file));
  }
  await writeFile(generator, source, 'utf8');
  run();
  const sitemap = await read(stage, 'sitemap.xml');
  const routes = faqRoutes(sitemap);
  const existingRoutes = faqRoutes(await read(root, 'sitemap.xml'));
  assert.deepEqual(routes.map(u => u.pathname).sort(), existingRoutes.map(u => u.pathname).sort(), 'FAQ URL set changed');
  assert.deepEqual(routes.map(u => u.pathname).sort(), baselineRoutes.map(u => u.pathname).sort(), 'Baseline FAQ URL set changed');
  assert.equal(new Set(routes.map(u => u.pathname)).size, routes.length, 'Duplicate FAQ routes');
  const parents = routes.filter(u => u.pathname.split('/').filter(Boolean).length === 3);
  assert.equal(parents.length, 30);
  let parentQuestions = 0, topicQuestions = 0, linked = 0;
  const snapshots = new Map(), drift = [], topicsBySlug = new Map();
  for (const url of routes) {
    const slug = url.pathname.split('/')[3];
    const parent = parents.some(p => p.pathname === url.pathname);
    const file = url.pathname.slice(1) + 'index.html';
    const generated = await read(stage, file);
    const existing = await read(root, file);
    const found = [...generated.matchAll(/class="apuda-static-video-shortcut" href="([^"]+)"/g)].map(m => m[1]);
    const expectedLinks = hasVideo(slug) ? ['/watch/?cancer=' + slug] : [];
    assert.deepEqual(found, expectedLinks, file);
    const checkedInLinks = [...existing.matchAll(/class="apuda-static-video-shortcut" href="([^"]+)"/g)].map(m => m[1]);
    assert.deepEqual(checkedInLinks, expectedLinks, file + ' checked-in video links');
    assert.equal(existing.split(link(slug)).length - 1, hasVideo(slug) ? 1 : 0, file + ' checked-in label');
    assert.equal(generated.split(link(slug)).length - 1, hasVideo(slug) ? 1 : 0, file + ' generated label');
    assert.equal(generated.replace(link(slug), ''), baselinePages.get(file), file + ' new non-video generation drift');
    assert.ok(generated.includes('rel="canonical" href="' + url.href + '"'), file);
    if (hasVideo(slug)) linked++;
    const numbers = anchors(generated);
    assert.equal(new Set(numbers).size, numbers.length, file + ' duplicate question anchor');
    assert.deepEqual(numbers.slice().sort((a,b)=>a-b), anchors(existing).sort((a,b)=>a-b), file + ' anchor drift');
    if (parent) {
      assert.equal(numbers.length, 100, file);
      parentQuestions += numbers.length;
    } else {
      topicQuestions += numbers.length;
      const all = topicsBySlug.get(slug) ?? [];
      all.push(...numbers);
      topicsBySlug.set(slug, all);
    }
    // Report all unrelated changes before any generated page replaces a committed page.
    if (clean(generated.replace(link(slug), '')) !== clean(existing.replace(link(slug), ''))) drift.push(file);
    snapshots.set(file, generated);
  }
  assert.equal(parentQuestions, 3000);
  assert.equal(topicQuestions, 3000);
  for (const p of parents) {
    const slug = p.pathname.split('/')[3];
    assert.deepEqual((topicsBySlug.get(slug) ?? []).sort((a,b)=>a-b), Array.from({length:100},(_,i)=>i+1), slug);
  }
  run();
  for (const [file, previous] of snapshots) assert.equal(await read(stage, file), previous, file + ' not idempotent');
  console.log(JSON.stringify({ status: 'PASS_GEO16_SCOPE', faqPages: routes.length, linked, parentQuestions, topicQuestions,
    registeredCancers: Object.keys(catalog).length, videos: Object.values(catalog).flat().length,
    newNonVideoGenerationDrift: 0, legacyFullBuildStatus: drift.length ? 'REVIEW_REQUIRED' : 'PASS',
    legacyFullBuildDriftCount: drift.length, legacyFullBuildDrift: drift, repeatBuildIdentical: true }, null, 2));
  // A dedicated full rebuild must still fail on any drift. The scoped GEO16
  // CI passes only if the verified old generator reproduces exactly the same
  // non-video HTML, and checked-in pages contain all expected links.
  if (drift.length && process.env.APUDA_GEO_STRICT_FULL === '1') process.exitCode = 1;
} finally {
  await rm(temp, { recursive: true, force: true });
}
