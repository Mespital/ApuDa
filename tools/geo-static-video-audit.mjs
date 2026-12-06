// Read-only repository audit: build SEO files in an isolated temporary directory.
import assert from 'node:assert/strict';
import { cp, mkdir, mkdtemp, readFile, rm } from 'node:fs/promises';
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
  run();
  const sitemap = await read(stage, 'sitemap.xml');
  const routes = faqRoutes(sitemap);
  const existingRoutes = faqRoutes(await read(root, 'sitemap.xml'));
  assert.deepEqual(routes.map(u => u.pathname).sort(), existingRoutes.map(u => u.pathname).sort(), 'FAQ URL set changed');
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
    assert.deepEqual(found, hasVideo(slug) ? ['/watch/?cancer=' + slug] : [], file);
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
  console.log(JSON.stringify({ status: drift.length ? 'REVIEW_REQUIRED' : 'PASS', faqPages: routes.length, linked, parentQuestions, topicQuestions,
    registeredCancers: Object.keys(catalog).length, videos: Object.values(catalog).flat().length,
    unrelatedDriftCount: drift.length, unrelatedDrift: drift, repeatBuildIdentical: true }, null, 2));
  if (drift.length) process.exitCode = 1;
} finally {
  await rm(temp, { recursive: true, force: true });
}
