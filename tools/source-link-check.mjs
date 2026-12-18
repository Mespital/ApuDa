// Read-only check of FAQ source links (public-site/library/faq/data/*.json -> sources[].url).
// Hard failure: 404/410 or DNS/connection errors. 401/403/429 and 5xx are reported as "unverified"
// (many medical sites block automated clients), never as proof that a source is gone.
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const dir = 'public-site/library/faq/data';
const urls = new Map();
for (const f of readdirSync(dir).filter((x) => x.endsWith('.json'))) {
  const data = JSON.parse(readFileSync(join(dir, f), 'utf8'));
  for (const [id, s] of Object.entries(data.sources ?? {})) {
    if (s?.url) {
      if (!urls.has(s.url)) urls.set(s.url, []);
      urls.get(s.url).push(`${f}:${id}`);
    }
  }
}

const UA = 'Mozilla/5.0 (compatible; ApuDa-source-link-check/1.0; +https://apuda.app/)';
async function probe(url) {
  for (const method of ['HEAD', 'GET']) {
    try {
      const res = await fetch(url, { method, redirect: 'follow', signal: AbortSignal.timeout(20000), headers: { 'User-Agent': UA } });
      if (method === 'HEAD' && (res.status === 405 || res.status === 403 || res.status === 501 || res.status >= 500)) continue;
      return { status: res.status, final: res.url };
    } catch (e) {
      if (method === 'GET') return { error: `${e.name}: ${e.cause?.code ?? e.message}` };
    }
  }
  return { error: 'unreachable' };
}

const list = [...urls.keys()].slice(0, Number(process.env.LIMIT) || undefined);

// Sanity check: if the runner itself cannot reach the internet, say so instead of
// reporting every source as broken.
const canary = await probe('https://apuda.app/robots.txt');
if (canary.error || canary.status !== 200) {
  console.log(`NETWORK_UNAVAILABLE canary https://apuda.app/robots.txt -> ${canary.status ?? canary.error}`);
  process.exit(2);
}

const results = [];
let i = 0;
async function worker() {
  while (i < list.length) {
    const url = list[i++];
    results.push({ url, refs: urls.get(url), ...(await probe(url)) });
  }
}
await Promise.all(Array.from({ length: 8 }, worker));

const broken = results.filter((r) => r.status === 404 || r.status === 410 || (r.error && /ENOTFOUND|ECONNREFUSED/.test(r.error)));
const unverified = results.filter((r) => !broken.includes(r) && (r.error || r.status >= 400));
const moved = results.filter((r) => r.status === 200 && r.final && r.final !== r.url);
console.log(JSON.stringify({ checked_at: new Date().toISOString(), unique_urls: list.length, ok: results.length - broken.length - unverified.length, broken: broken.length, unverified: unverified.length, redirected: moved.length }, null, 2));
for (const r of broken) console.log(`BROKEN ${r.status ?? r.error} ${r.url}\n  used by: ${r.refs.slice(0, 5).join(', ')}`);
for (const r of unverified) console.log(`UNVERIFIED ${r.status ?? r.error} ${r.url}`);
if (broken.length) process.exitCode = 1;
