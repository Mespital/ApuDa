import { readFile, readdir } from 'node:fs/promises';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const read = (path) => readFile(join(root, path), 'utf8');
const assert = (condition, message) => { if (!condition) throw new Error(message); };
const sitemap = await read('sitemap.xml');
const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);
// 87 base URLs (84 before /privacy/ and /terms/ joined; 86 before /emergency/ became indexable on 2026-12-24; 89 after the glossary pages joined on 2026-12-25; 87 since the PIN-gated /news/ and /news/oncology/ hubs left on 2026-12-28) plus one URL per
// editorial FAQ topic page (scripts/faq-topics/*.json).
const topicMapFiles = (await readdir(join(root, 'scripts/faq-topics')).catch(() => [])).filter((name) => name.endsWith('.json'));
const topicMaps = new Map();
for (const file of topicMapFiles) {
  const map = JSON.parse(await read('scripts/faq-topics/' + file));
  topicMaps.set(map.slug, map.topics);
}
const topicPageCount = [...topicMaps.values()].reduce((sum, topics) => sum + topics.length, 0);
assert(urls.length === 87 + topicPageCount, 'Expected exactly 87 base sitemap URLs plus FAQ topic pages');
// /news/ hubs sit behind the PIN gate (noindex at the edge); keep them out of the main sitemap.
assert(!urls.some((url) => url.startsWith('https://apuda.app/news/')), 'PIN-gated news route in main sitemap');
assert(new Set(urls).size === urls.length, 'Sitemap has duplicate URLs');
assert(urls.every((url) => url.startsWith('https://apuda.app/')), 'Sitemap has an external URL');

const robots = await read('robots.txt');
// A `#` starts a comment anywhere in robots.txt, so only uncommented Sitemap lines count:
// a URL mentioned only in a comment is not an active directive.
const robotsSitemaps = robots.split(/\r?\n/)
  .map((line) => line.replace(/#.*$/, '').trim())
  .map((line) => line.match(/^Sitemap:\s*(\S+)\s*$/i)?.[1])
  .filter(Boolean);
assert(robotsSitemaps.includes('https://apuda.app/sitemap.xml'), 'Root sitemap missing from robots');
assert(robotsSitemaps.includes('https://apuda.app/farm/sitemap.xml'), 'Farm sitemap was removed');
// Family sites are proxied under /pet/* and /care/* (netlify.toml rewrites to apuda-pet / apudacare);
// both serve their own sitemap.xml, so robots.txt must point at them.
assert(robotsSitemaps.includes('https://apuda.app/pet/sitemap.xml'), 'Pet sitemap missing from robots');
assert(robotsSitemaps.includes('https://apuda.app/care/sitemap.xml'), 'Care sitemap missing from robots');
assert(!urls.some((url) => url.includes('/nonsul/') || url.includes('/note/') || url.includes('/note-v4/') || url.includes('/api/')),
  'Private or noindex route in sitemap');
// A <lastmod> must track a verifiable page update. Only FAQ pages may carry one, and it
// must equal the FAQ record's own `updated` date (checked per record below).
const lastmods = new Map([...sitemap.matchAll(/<loc>([^<]+)<\/loc><lastmod>([^<]+)<\/lastmod>/g)].map((m) => [m[1], m[2]]));
assert([...sitemap.matchAll(/<lastmod>/g)].length === lastmods.size, 'Malformed sitemap lastmod');
assert([...lastmods.keys()].every((url) => /^https:\/\/apuda\.app\/library\/faq\/[a-z]+\/([a-z0-9-]+\/)?$/.test(url)),
  'Unverified sitemap lastmod must not be invented outside FAQ pages');
// llms.txt is exploratory metadata: it may only point at sitemap URLs and must not
// overstate the medical review status.
const llms = await read('llms.txt');
const llmsUrls = [...llms.matchAll(/\]\((https:\/\/[^)\s]+)\)/g)].map((match) => match[1]);
assert(llms.startsWith('# 아프다 ApuDa\n') && llmsUrls.length >= 60, 'llms.txt missing or incomplete');
assert(llmsUrls.every((url) => urls.includes(url)), 'llms.txt lists a URL that is not in the sitemap');
assert(new Set(llmsUrls).size === llmsUrls.length, 'llms.txt has duplicate URLs');
assert(llms.includes('전문의 검토는 완료되지 않았으며') && llms.includes('진단·처방·개인별 치료 결정을 대신하지 않습니다') &&
  !/전문의 감수 완료|검증된 의학 정보/.test(llms), 'llms.txt must state the real review status');
// 30 FAQ pages link to /library/review/?cancer=<slug>; without a canonical each query
// variant looks like a separate duplicate page to search engines.
assert((await read('library/review/index.html')).includes('<link rel="canonical" href="https://apuda.app/library/review/">'),
  'Review page canonical missing (query-string variants would be indexed as duplicates)');
// Book URLs are extensionless everywhere (Netlify rewrites links that way); a stray
// .html link would split signals between two URLs for the same page.
for (const file of ['library/first30/index.html', 'assets/apuda-first30-catalog.js', 'library/review/registry.json', 'llms.txt']) {
  assert(!/first30\/books\/\d{2}\.html/.test(await read(file)), 'Book link with .html in ' + file);
}
assert(!sitemap.includes('.html'), 'Sitemap must use extensionless book URLs');
// Every sitemap page served from this folder must declare itself canonical and be indexable.
// Paths proxied to other Netlify sites (risk, care, pet, farm, support/v4) are checked there.
for (const url of urls) {
  const path = url.replace('https://apuda.app/', '');
  const file = path === '' ? 'index.html' : path.endsWith('/') ? path + 'index.html' : path + '.html';
  let html;
  try { html = await read(file); } catch { continue; }
  assert(html.includes('<link rel="canonical" href="' + url + '">'), 'Sitemap page canonical missing or different: ' + url);
  assert(!/<meta name="robots" content="[^"]*noindex/.test(html), 'Sitemap lists a noindex page: ' + url);
  assert(/<meta name="description" content="[^"]{20,}"/.test(html), 'Sitemap page description missing: ' + url);
}
// rss.xml (Naver RSS submission) may only point at sitemap URLs and must carry dates.
const rss = await read('rss.xml');
const rssLinks = [...rss.matchAll(/<link>([^<]+)<\/link>/g)].map((match) => match[1]).slice(1);
assert(rss.startsWith('<?xml') && rssLinks.length >= 30, 'rss.xml missing or incomplete');
assert(rssLinks.every((url) => urls.includes(url)), 'rss.xml lists a URL that is not in the sitemap');
assert([...rss.matchAll(/<pubDate>/g)].length === rssLinks.length, 'Every rss.xml item needs a pubDate');
// IndexNow key file: name and content must match (Naver and Bing verify it).
const indexNowKeys = (await readdir(root)).filter((name) => /^[0-9a-f]{32}\.txt$/.test(name));
assert(indexNowKeys.length === 1 && (await read(indexNowKeys[0])).trim() === indexNowKeys[0].slice(0, 32),
  'IndexNow key file missing or mismatched');
const noteHtml = await read('note/index.html');
const noteGuideHtml = await read('note-guide/index.html');
const homepage = await read('index.html');
// Home and about show the date the page itself last changed (not a medical review date).
// Keep the visible date and the machine-readable one identical; bump both when the page changes.
for (const [name, html] of [['Home', homepage], ['About', await read('about/index.html')]]) {
  const stamp = html.match(/<span class="page-updated">페이지 마지막 수정 <time datetime="(\d{4})-(\d{2})-(\d{2})">(\d{4})\.(\d{2})\.(\d{2})<\/time><\/span>/);
  assert(stamp && stamp.slice(1, 4).join('-') === stamp.slice(4, 7).join('-'), name + ' page update date missing or inconsistent');
}
const homeTitle = homepage.match(/<title>([^<]+)<\/title>/)?.[1];
assert(homeTitle && homepage.includes('<meta property="og:title" content="' + homeTitle + '">'),
  'Home <title> and og:title must match');
const netlify = await read('netlify.toml');
assert(/<meta name="robots" content="noindex">/.test(noteHtml), 'Patient note app needs noindex HTML fallback');
assert(urls.includes('https://apuda.app/note-guide/'), 'Public note introduction missing from sitemap');
assert(noteGuideHtml.includes('<link rel="canonical" href="https://apuda.app/note-guide/">'),
  'Public note introduction must have self canonical');
assert(noteGuideHtml.includes('<meta name="description"') &&
  noteGuideHtml.includes('href="/note/"') && !noteGuideHtml.includes('<meta name="robots" content="noindex">'),
  'Public note introduction must be discoverable with an app link and description');
assert(!/<form\b|<input\b|<textarea\b/i.test(noteGuideHtml) &&
  noteGuideHtml.includes('JSON 백업 파일은 암호화되지 않습니다') && noteGuideHtml.includes('자동 동기화되지 않습니다'),
  'Public intro must not collect patient records or omit backup privacy warnings');
assert(noteGuideHtml.includes('<a class="skip" href="#main-content">본문으로 바로가기</a>') &&
  noteGuideHtml.includes('<main class="wrap" id="main-content" tabindex="-1">') &&
  noteGuideHtml.includes('.skip{position:fixed;') &&
  noteGuideHtml.includes('.skip:focus{transform:none}') &&
  noteGuideHtml.includes('summary:focus-visible'),
  'Public intro must retain keyboard skip navigation and visible FAQ focus');
assert(noteGuideHtml.includes('.top nav a{display:inline-flex;align-items:center;min-height:44px}') &&
  noteGuideHtml.includes('.faq summary{font-weight:800;cursor:pointer;min-height:44px') &&
  noteGuideHtml.includes('.privacy a,.related a,footer a{display:inline-flex;align-items:center;min-height:44px}'),
  'Public intro must retain 44px mobile tap targets for small controls');
const luminance = (hex) => {
  const rgb = hex.slice(1).match(/../g).map((part) => parseInt(part, 16) / 255);
  const [r, g, b] = rgb.map((channel) => channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (foreground, background) => {
  const values = [luminance(foreground), luminance(background)].sort((a, b) => b - a);
  return (values[0] + 0.05) / (values[1] + 0.05);
};
const surfaceColor = noteGuideHtml.match(/:root\{[^}]*background:(#[0-9a-f]{6})/i)?.[1];
const breadcrumbColor = noteGuideHtml.match(/\.crumb\{[^}]*color:(#[0-9a-f]{6})/i)?.[1];
const footerColor = noteGuideHtml.match(/footer\{[^}]*color:(#[0-9a-f]{6})/i)?.[1];
assert(surfaceColor && breadcrumbColor && footerColor &&
  contrast(breadcrumbColor, surfaceColor) >= 4.5 && contrast(footerColor, surfaceColor) >= 4.5,
  'Public intro small secondary text must retain WCAG 4.5:1 contrast');

// SEO-10: fail closed if a documented foreground, surface, or focus token changes.
// Static palette check, not a claim of full WCAG/browser/assistive-technology conformance.
const noteCss = noteGuideHtml.match(/<style>([\s\S]*?)<\/style>/)?.[1];
assert(noteCss, 'Public intro inline stylesheet missing');
const cssRules = [...noteCss.matchAll(/([^{}]+)\{([^{}]*)\}/g)].map(([, selectors, block]) => ({
  selectors: selectors.split(',').map((selector) => selector.trim()),
  declarations: new Map(block.split(';').map((entry) => {
    const colon = entry.indexOf(':');
    return colon < 0 ? [] : [entry.slice(0, colon).trim(), entry.slice(colon + 1).trim()];
  }).filter((entry) => entry.length === 2)),
}));
const declaration = (selector, property) => {
  const matched = cssRules.filter((rule) => rule.selectors.includes(selector) && rule.declarations.has(property));
  assert(matched.length > 0, `Note guide CSS ${selector} ${property} missing`);
  return matched.at(-1).declarations.get(property);
};
const cssHex = (value) => {
  assert(/^#(?:[0-9a-f]{6}|[0-9a-f]{3})$/i.test(value), `Unsupported CSS color: ${value}`);
  const color = value.toLowerCase();
  return color.length === 4 ? '#' + [...color.slice(1)].map((digit) => digit + digit).join('') : color;
};
const token = (selector, property = 'color') => cssHex(declaration(selector, property));
const gradient = declaration('.hero', 'background');
assert(gradient.startsWith('linear-gradient('), 'Note guide hero gradient needs manual contrast review');
const heroColors = gradient.match(/#(?:[0-9a-f]{6}|[0-9a-f]{3})\b/gi)?.map(cssHex);
assert(heroColors?.length === 2, 'Note guide gradient endpoints need manual contrast review');
const [heroLight, heroDark] = heroColors;
const white = token('.top', 'background');
const page = token(':root', 'background');
const pageText = token(':root');
const textPairs = [
  ['body', pageText, page],
  ['link on white', token('a'), white],
  ['link on page', token('a'), page],
  ['breadcrumb', token('.crumb'), page],
  ['eyebrow on white', token('.eyebrow'), heroLight],
  ['eyebrow on blue', token('.eyebrow'), heroDark],
  ['hero lead on white', token('.lead'), heroLight],
  ['hero lead on blue', token('.lead'), heroDark],
  ['primary button', token('.btn.primary'), token('.btn.primary', 'background')],
  ['card description', token('.card p'), token('.card', 'background')],
  ['card label', token('.tag'), token('.card', 'background')],
  ['step number', token('.steps li:before'), token('.steps li:before', 'background')],
  ['step description', token('.steps p'), token('.steps li', 'background')],
  ['medical notice', token('.notice p'), token('.notice', 'background')],
  ['privacy text', pageText, token('.privacy', 'background')],
  ['FAQ answer', token('.faq p'), token('.faq details', 'background')],
  ['footer', token('footer'), page],
];
const textFailures = textPairs.filter(([, foreground, background]) => contrast(foreground, background) < 4.5);
assert(textFailures.length === 0,
  'Note guide WCAG AA text contrast < 4.5:1: ' + textFailures.map(([name, foreground, background]) =>
    `${name} ${contrast(foreground, background).toFixed(2)}:1`).join(', '));
const outline = declaration('a:focus-visible', 'outline');
assert(declaration('summary:focus-visible', 'outline') === outline,
  'Note guide links and FAQ need the same visible focus indicator');
const focusMatch = outline.match(/^(\d+(?:\.\d+)?)px solid (#[0-9a-f]{3,6})$/i);
assert(focusMatch && Number(focusMatch[1]) >= 2, 'Note guide focus outline needs manual review');
const focusColor = cssHex(focusMatch[2]);
const focusSurfaces = [white, page, heroLight, heroDark, token('.privacy', 'background'), token('.notice', 'background')];
const focusFailures = focusSurfaces.filter((background) => contrast(focusColor, background) < 3);
assert(focusFailures.length === 0,
  'Note guide WCAG AA non-text focus contrast < 3:1 on: ' + focusFailures.join(', '));
// Self-check the thresholds, so accidentally inverted comparisons fail this script.
assert(contrast('#efad48', '#ffffff') < 3 && contrast('#a8cdf0', '#ffffff') < 4.5,
  'Note guide contrast regression guard sanity check failed');
const noteGuideScripts = [...noteGuideHtml.matchAll(/<script\b[^>]*>/g)].map((match) => match[0]);
assert(noteGuideScripts.length === 1 && noteGuideScripts[0] === '<script type="application/ld+json">',
  'Public intro must remain static and free of third-party tracking scripts');
const noteGuideJsonLd = JSON.parse(noteGuideHtml.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
assert(noteGuideJsonLd['@type'] === 'BreadcrumbList' &&
  noteGuideJsonLd.itemListElement[1].item === 'https://apuda.app/note-guide/',
  'Public intro breadcrumb structured data must match canonical');
assert(homepage.includes("'암환자 노트 사용법','/note-guide/'"), 'Homepage note introduction link missing');
const communityHtml = await read('community/index.html');
assert(communityHtml.includes('href="/note-guide/"'), 'Static community page must link to note intro');
assert(/for = "\/note\/"\s+\[headers\.values\]\s+X-Robots-Tag = "noindex"/.test(netlify),
  'Patient note clean URL must send noindex header');
assert(/for = "\/note\/index\.html"\s+\[headers\.values\]\s+Cache-Control = "no-cache"\s+X-Robots-Tag = "noindex"/.test(netlify),
  'Patient note explicit index.html needs noindex without losing cache policy');
for (const path of ['/community/', '/family/', '/care/', '/pet/', '/farm/']) {
  assert(urls.includes('https://apuda.app' + path), 'Family or community URL missing from sitemap: ' + path);
}
assert(homepage.includes('<meta property="og:image" content="https://apuda.app/og.jpg">'),
  'Homepage share image must be an absolute URL');
assert(homepage.includes('"@type":"WebSite"') && homepage.includes('"alternateName"'), 'Homepage site-name structured data missing');
assert(homepage.includes('href="/community/"') && homepage.includes('href="/family/"'), 'Homepage family or community link missing');
const catalog = await read('library/first30/index.html');
const bookSlugs = new Map([...catalog.matchAll(/data-slug="([^"]+)" data-name="[^"]+" href="\/library\/first30\/books\/(\d{2})(?:\.html)?"/g)]
  .map(([, slug, number]) => [number, slug]));
assert(bookSlugs.size === 30, 'Expected 30 cancer-to-book mappings');
for (const path of ['community', 'family']) {
  const html = await read(path + '/index.html');
  assert(html.includes('<link rel="canonical" href="https://apuda.app/' + path + '/">'), 'Canonical missing: ' + path);
}
const community = await read('community/index.html');
const family = await read('family/index.html');
assert(community.includes('href="https://cafe.naver.com/2ndpart"'), 'Naver cafe link missing');
for (const path of ['/care/', '/pet/', '/farm/']) {
  assert(family.includes('href="' + path + '"'), 'Family site link missing: ' + path);
}

for (let n = 1; n <= 30; n++) {
  const number = String(n).padStart(2, '0');
  const url = 'https://apuda.app/library/first30/books/' + number;
  const html = await read('library/first30/books/' + number + '.html');
  assert(urls.includes(url), 'Book not in sitemap: ' + number);
  assert(html.includes('<link rel="canonical" href="' + url + '">'), 'Book canonical missing: ' + number);
  assert(html.includes('<meta name="description"'), 'Book description missing: ' + number);
  const articleMatch = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
  assert(articleMatch, 'Book Article JSON-LD missing: ' + number);
  const article = JSON.parse(articleMatch[1]);
  const metaDescription = html.match(/<meta name="description" content="([^"]+)">/)?.[1];
  const htmlEscaped = String(article.description ?? '').replaceAll('&', '&amp;').replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll("'", '&#39;');
  assert(article['@type'] === 'Article' && article.mainEntityOfPage === url,
    'Book JSON-LD article identity mismatch: ' + number);
  assert(article.author?.['@type'] === 'Organization' && article.author.name === 'ApuDa' &&
    article.publisher?.name === 'ApuDa', 'Book JSON-LD organization attribution mismatch: ' + number);
  assert(article.description && article.isAccessibleForFree === true &&
    article.articleSection === '환자교육', 'Book JSON-LD patient guide attributes missing: ' + number);
  assert(metaDescription === htmlEscaped,
    'Book JSON-LD description differs from the visible SEO description: ' + number);
  assert(!article.datePublished && !article.dateModified && !article.reviewedBy,
    'Book JSON-LD must not invent unverified dates or clinical reviewers: ' + number);
  assert(html.includes('출처를 첨부한 환자교육용 참고정보'), 'Medical reference notice removed: ' + number);
  const slug = bookSlugs.get(number);
  assert(html.includes('class="apuda-faq-shortcut" href="/library/faq/' + slug + '/"'),
    'Related FAQ shortcut missing or mismatched: ' + number);
  assert(html.includes('.site-nav,.site-review{display:none!important}'),
    'Print/PDF navigation hiding changed: ' + number);
}

const faqDir = join(root, 'library/faq/data');
const faqIndex = await read('library/faq/index.html');
const faqIndexCanonicals = [...faqIndex.matchAll(/<link rel="canonical" href="([^"]+)">/g)];
assert(faqIndexCanonicals.length === 1 && faqIndexCanonicals[0][1] === 'https://apuda.app/library/faq/',
  'Interactive FAQ index must retain one server-delivered self canonical');
assert(!faqIndex.includes('APUDA SEO CANONICAL') && !faqIndex.includes('link[rel=canonical]'),
  'Interactive FAQ index must not rewrite canonical using JavaScript');
const files = (await readdir(faqDir)).filter((name) => name.endsWith('.json'));
assert(files.length === 30, 'Expected 30 FAQ data files');
let questions = 0;
const faqTitles = new Set();
const faqDescriptions = new Set();
for (const file of files) {
  const record = JSON.parse(await read('library/faq/data/' + file));
  const url = 'https://apuda.app/library/faq/' + record.slug + '/';
  const html = await read('library/faq/' + record.slug + '/index.html');
  const count = [...html.matchAll(/<li><details id="q\d+">/g)].length;
  assert(count === 100, record.slug + ' static page does not have 100 questions');
  assert([...html.matchAll(/<summary><h3>[^<]+<\/h3><\/summary>/g)].length === 100,
    record.slug + ' questions must be marked up as headings');
  assert(html.includes('<meta property="og:image" content="https://apuda.app/og.jpg">'),
    'FAQ share image must be an absolute URL: ' + record.slug);
  assert(lastmods.get(url) === (/^\d{4}-\d{2}-\d{2}$/.test(record.updated ?? '') ? record.updated : undefined),
    'FAQ sitemap lastmod must equal the record updated date: ' + record.slug);
  assert(urls.includes(url), 'FAQ not in sitemap: ' + record.slug);
  assert(html.includes('<link rel="canonical" href="' + url + '">'), 'FAQ canonical missing: ' + record.slug);
  assert(html.includes('출처를 첨부한 환자교육용 참고정보'), 'Patient reference notice missing: ' + record.slug);
  assert(html.includes('자료 출처·검토 범위'), 'Evidence/transparency link missing: ' + record.slug);
  assert(!html.includes('전문의 문항별 검토: 대기 중'), 'Draft status label still shown: ' + record.slug);
  const title = html.match(/<title>([^<]+)<\/title>/)?.[1];
  const description = html.match(/<meta name="description" content="([^"]+)">/)?.[1];
  const ogTitle = html.match(/<meta property="og:title" content="([^"]+)">/)?.[1];
  const ogDescription = html.match(/<meta property="og:description" content="([^"]+)">/)?.[1];
  assert(title?.startsWith(record.name + ' ') && title.includes('FAQ 100문항'), 'FAQ title not specific: ' + record.slug);
  assert(description?.startsWith(record.name + ' ') && description.length >= 85 && description.length <= 220,
    'FAQ description missing or too short/long: ' + record.slug);
  assert(title === ogTitle && description === ogDescription, 'FAQ social metadata inconsistent: ' + record.slug);
  assert(!faqTitles.has(title) && !faqDescriptions.has(description), 'Duplicate FAQ SEO metadata: ' + record.slug);
  faqTitles.add(title);
  faqDescriptions.add(description);
  questions += count;
  // Topic pages: curated subsets of the same reviewed items, never new medical text.
  const topics = topicMaps.get(record.slug) ?? [];
  const placed = topics.flatMap((topic) => topic.items);
  assert(topics.length === 0 || (placed.length === 100 && new Set(placed).size === 100),
    'FAQ topic map must place each question exactly once: ' + record.slug);
  for (const topic of topics) {
    const topicUrl = url + topic.slug + '/';
    const topicHtml = await read('library/faq/' + record.slug + '/' + topic.slug + '/index.html');
    const ids = [...topicHtml.matchAll(/<li><details id="q(\d+)">/g)].map((match) => Number(match[1]));
    assert(JSON.stringify(ids) === JSON.stringify(topic.items), 'FAQ topic page questions differ from its map: ' + topicUrl);
    for (const n of topic.items) {
      const block = html.match(new RegExp('<li><details id="q' + n + '">[\\s\\S]*?</details></li>'))?.[0];
      assert(block && topicHtml.includes(block), 'FAQ topic page altered a reviewed answer: ' + topicUrl + '#q' + n);
    }
    assert(urls.includes(topicUrl) && lastmods.get(topicUrl) === lastmods.get(url), 'FAQ topic page sitemap entry mismatch: ' + topicUrl);
    assert(topicHtml.includes('<link rel="canonical" href="' + topicUrl + '">'), 'FAQ topic canonical missing: ' + topicUrl);
    assert(topicHtml.includes('이 주제에서 답하는 질문') && topicHtml.includes('이어서 읽을 주제') &&
      topic.items.every((n) => topicHtml.includes('<a href="#q' + n + '">')), 'FAQ topic page lacks its question index or related topics: ' + topicUrl);
    assert(topicHtml.includes('출처를 첨부한 환자교육용 참고정보') && topicHtml.includes('자료 출처·검토 범위') &&
      !/검토 대기|AI 초안|전문의 감수 완료/.test(topicHtml), 'FAQ topic page notice or transparency link missing: ' + topicUrl);
    assert(html.includes('href="/library/faq/' + record.slug + '/' + topic.slug + '/"'), 'FAQ hub does not link its topic page: ' + topicUrl);
    const topicTitle = topicHtml.match(/<title>([^<]+)<\/title>/)?.[1];
    const topicDescription = topicHtml.match(/<meta name="description" content="([^"]+)">/)?.[1];
    assert(topicTitle?.startsWith(record.name + ' ') && topicDescription?.length >= 60 && topicDescription.length <= 220,
      'FAQ topic metadata missing or out of range: ' + topicUrl);
    assert(!faqTitles.has(topicTitle) && !faqDescriptions.has(topicDescription), 'Duplicate FAQ topic metadata: ' + topicUrl);
    faqTitles.add(topicTitle);
    faqDescriptions.add(topicDescription);
  }
}
assert(questions === 3000, 'Expected 3,000 original FAQ items');
// Daily news briefing pages (automation/news-bot/build_news_pages.py) use their own
// sitemap so the daily publisher never rewrites the main sitemap.
// The /news/ daily briefings are PIN-gated with noindex,nofollow at the edge (news-access.js),
// so the news sitemap is retired: it must not be advertised in robots.txt, and the edge
// function answers /news/sitemap.xml with 404 instead of the HTML gate page.
assert(!robotsSitemaps.includes('https://apuda.app/news/sitemap.xml'), 'Retired news sitemap must not be listed in robots.txt');
const newsSitemap = await read('news/sitemap.xml');
const newsUrls = [...newsSitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
assert(newsUrls.length >= 1 && newsUrls.every((u) => /^https:\/\/apuda\.app\/news\/daily\/(\d{4}-\d{2}-\d{2}\/)?$/.test(u)), 'News sitemap URL pattern');
assert(!newsUrls.some((u) => urls.includes(u)), 'News pages must not be duplicated in the main sitemap');
for (const u of newsUrls) {
  const html = await read(u.replace('https://apuda.app/', '') + 'index.html');
  assert(html.includes('<link rel="canonical" href="' + u + '">'), 'News page canonical: ' + u);
  assert(/<meta name="description" content="[^"]{20,}"/.test(html), 'News page description: ' + u);
  assert(!/<meta name="robots" content="[^"]*noindex/.test(html), 'News page noindex: ' + u);
}

console.log(`Note guide static contrast: ${textPairs.length}/${textPairs.length} text and ${focusSurfaces.length}/${focusSurfaces.length} focus surfaces PASS (WCAG 2.2 AA thresholds).`);
console.log('SEO verified: ' + urls.length + ' URLs (' + topicPageCount + ' FAQ topic pages), 30 books, 30 static FAQ pages, 3,000 questions, note intro public and app noindex, ' + newsUrls.length + ' news briefing URLs.');

// Exercise the generator in an isolated temporary tree; never rewrite checked-in pages.
await import('../../tools/geo-static-video-audit.mjs');
