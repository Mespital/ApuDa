// Read-only repository audit: build SEO files in an isolated temporary directory.
import assert from 'node:assert/strict';
import { cp, mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { runInNewContext } from 'node:vm';
import { classifyFaqDrift, summarizeFaqDrift } from './discovery-faq-drift.mjs';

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
  // Reverse only the exact reviewed V2.7 navigation block for the historical fingerprint.
  // Keep the original hash and all HTML drift comparisons unchanged.
  const discoveryNavigationBlock = "  '## 의료정보 탐색 도구',\n  \"다음은 환자교육용 탐색 도구입니다. 개별 약제·검사·치료의 임상 승인이나 국내 허가·급여를 증명하는 목록은 아닙니다. 자료의 검토 범위와 담당 의료진의 안내를 확인하세요.\",\n  mdLink(\"항암제·약물군 정보 (Drug Hub)\", \"/library/drugs/\"),\n  mdLink(\"바이오마커 검사 안내\", \"/library/biomarkers/\"),\n  mdLink(\"암종별 치료결정 지도\", \"/library/treatment-map/\"),\n  mdLink(\"항암요법별 관리 가이드\", \"/library/regimens/\"),\n  '',\n";
  assert.equal(historicalSource.split(discoveryNavigationBlock).length, 2, 'Expected exactly one reviewed discovery navigation block');
  // Reverse only the reviewed 2026-12-23 sitemap addition of /privacy/ and /terms/ for the historical fingerprint.
  const legalPagesLine = "  '/privacy/', '/terms/',\n";
  assert.equal(historicalSource.split(legalPagesLine).length, 2, 'Expected exactly one reviewed legal-pages sitemap line');
  // Reverse only the reviewed 2026-12-24 /emergency/ sitemap opt-in and FAQ notice wording for the historical fingerprint.
  const emergencyLine = "  '/emergency/',\n";
  const emergencyComment = "  // /emergency/ is deliberately noindex, so it stays out of the sitemap and llms.txt.\n";
  assert.equal(historicalSource.split(emergencyLine).length, 2, 'Expected exactly one reviewed emergency sitemap line');
  // Reverse only the reviewed 2026-12-25 glossary sitemap addition for the historical fingerprint.
  const glossaryLine = "  '/library/terms/', '/library/terms/upper-tract/',\n";
  assert.equal(historicalSource.split(glossaryLine).length, 2, 'Expected exactly one reviewed glossary sitemap line');
  // Reverse only the reviewed 2026-12-28 removal of PIN-gated /news/ hubs from the main sitemap.
  const newsGateLines = "  // /news/ and /news/oncology/ sit behind the news PIN gate (noindex, nofollow at the edge),\n  // so they stay out of the main sitemap. Daily briefings keep their own news/sitemap.xml.\n  '/note-guide/', '/watch/',\n";
  const newsLineOld = "  '/news/', '/news/oncology/', '/note-guide/', '/watch/',\n";
  assert.equal(historicalSource.split(newsGateLines).length, 2, 'Expected exactly one reviewed news-gate sitemap block');
  // Reverse only the reviewed 2026-12-28 llms.txt emergency/glossary/MINI block.
  const llmsCoreBlock = "  '',\n  '## 응급·용어·요약 자료',\n  mdLink('비상구: 119 연락 순서·응급실 찾기', '/emergency/'),\n  mdLink('암 진료 용어·환자 표현 찾기', '/library/terms/'),\n  mdLink('신우·요관암 병리 결과 읽기', '/library/terms/upper-tract/'),\n  mdLink('암 진단 첫 30일 MINI 무료 웹북 (12개 암종)', '/library/mini/'),\n  mdLink('암 진료기관 공식 정보 찾기', '/hospital-information/'),\n  mdLink('암환자 노트 사용법', '/note-guide/'),\n";
  assert.equal(historicalSource.split(llmsCoreBlock).length, 2, 'Expected exactly one reviewed llms core block');
  // Reverse only the reviewed 2026-12-30 auto-translate view script tag (15-language stage 2) for the historical fingerprint.
  const autoTranslateTail = '</main><script defer src="/assets/apuda-autotranslate.js?v=20261230"></script></body></html>`;';
  assert.equal(historicalSource.split(autoTranslateTail).length, 3, 'Expected two reviewed auto-translate script tags');
  const noticeNew = '진단·치료·약물 변경은 담당 의료진과 상의하세요.';
  const noticeOld = '진단·치료·약물 변경은 반드시 담당 의료진과 상의하세요.';
  assert.equal(historicalSource.split(noticeNew).length, 3, 'Expected two reviewed FAQ notice lines');
  const historicalWithoutDiscovery = historicalSource.replace(discoveryNavigationBlock, '').replace(legalPagesLine, '').replace(emergencyLine, emergencyComment).replace(glossaryLine, '').replace(newsGateLines, newsLineOld).replace(llmsCoreBlock, '').replaceAll(noticeNew, noticeOld).replaceAll(autoTranslateTail, '</main></body></html>`;');
  const blob = createHash('sha1').update('blob ' + Buffer.byteLength(historicalWithoutDiscovery, 'utf8') + '\0').update(historicalWithoutDiscovery).digest('hex');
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
  // Verify actual generated AI guide, not merely the checked-in text or template.
  const generatedLlms = await read(stage, 'llms.txt');
  const checkedLlms = await read(root, 'llms.txt');
  const navSection = s => s.match(/## 의료정보 탐색 도구\n[\s\S]*?(?=## Optional\n)/)?.[0];
  assert.equal(navSection(generatedLlms), "## 의료정보 탐색 도구\n다음은 환자교육용 탐색 도구입니다. 개별 약제·검사·치료의 임상 승인이나 국내 허가·급여를 증명하는 목록은 아닙니다. 자료의 검토 범위와 담당 의료진의 안내를 확인하세요.\n- [항암제·약물군 정보 (Drug Hub)](https://apuda.app/library/drugs/)\n- [바이오마커 검사 안내](https://apuda.app/library/biomarkers/)\n- [암종별 치료결정 지도](https://apuda.app/library/treatment-map/)\n- [항암요법별 관리 가이드](https://apuda.app/library/regimens/)\n\n", 'Generated discovery navigation mismatch');
  assert.equal(navSection(checkedLlms), navSection(generatedLlms), 'Checked-in navigation differs from generator');
  const generatedLinks = [...generatedLlms.matchAll(/\]\((https:\/\/[^)\s]+)\)/g)].map(m=>m[1]);
  assert.equal(new Set(generatedLinks).size, generatedLinks.length, 'Duplicate generated AI links');
  assert.ok(generatedLinks.every(u=>locations(sitemap).includes(u)), 'Generated AI link outside sitemap');
  assert.ok(generatedLlms.includes('전문의 검토는 완료되지 않았으며'), 'Review disclosure missing');
  console.log('DISCOVERY_LLMS_GENERATED '+JSON.stringify({links:generatedLinks.length,hubs:4,scope:'generated navigation verified; not index status'}));
  const routes = faqRoutes(sitemap);
  const existingRoutes = faqRoutes(await read(root, 'sitemap.xml'));
  assert.deepEqual(routes.map(u => u.pathname).sort(), existingRoutes.map(u => u.pathname).sort(), 'FAQ URL set changed');
  assert.deepEqual(routes.map(u => u.pathname).sort(), baselineRoutes.map(u => u.pathname).sort(), 'Baseline FAQ URL set changed');
  assert.equal(new Set(routes.map(u => u.pathname)).size, routes.length, 'Duplicate FAQ routes');
  const parents = routes.filter(u => u.pathname.split('/').filter(Boolean).length === 3);
  assert.equal(parents.length, 30);
  let parentQuestions = 0, topicQuestions = 0, linked = 0;
  const snapshots = new Map(), drift = [], driftRows = [], topicsBySlug = new Map();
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
    if (clean(generated.replace(link(slug), '')) !== clean(existing.replace(link(slug), ''))) {
      drift.push(file);
      driftRows.push({file,...classifyFaqDrift(clean(generated.replace(link(slug), '')),clean(existing.replace(link(slug), '')))});
    }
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
  console.log('DISCOVERY_FAQ_DRIFT '+JSON.stringify(summarizeFaqDrift(driftRows)));
  // Detailed machine-readable records in logs; never publish answer text or overwrite pages.
  for(const row of driftRows) console.log('DISCOVERY_FAQ_DRIFT_PAGE '+JSON.stringify({file:row.file,categories:row.categories,changedQuestionCount:row.changedQuestionCount,changes:row.changes}));
  // A dedicated full rebuild must still fail on any drift. The scoped GEO16
  // CI passes only if the verified old generator reproduces exactly the same
  // non-video HTML, and checked-in pages contain all expected links.
  if (drift.length && process.env.APUDA_GEO_STRICT_FULL === '1') process.exitCode = 1;
} finally {
  await rm(temp, { recursive: true, force: true });
}
