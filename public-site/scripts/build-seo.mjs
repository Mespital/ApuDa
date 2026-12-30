// Build SEO-friendly, static reading pages from existing ApuDa content.
// Run from any directory: node public-site/scripts/build-seo.mjs
// The original FAQ JSON, interactive reader, and patient records are untouched.
import { readFile, readdir, mkdir, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const origin = 'https://apuda.app';
const faqDir = join(root, 'library/faq');
const booksDir = join(root, 'library/first30/books');
const escapeHtml = (s) => String(s ?? '').replaceAll('&', '&amp;').replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll("'", '&#39;');
const jsonLd = (value) => JSON.stringify(value).replaceAll('<', '\\u003c');
const canonical = (path) => origin + path;
// Link previews (KakaoTalk, Threads, Instagram) need an absolute image URL.
const shareImage = origin + '/og.jpg';

const catalog = await readFile(join(root, 'library/first30/index.html'), 'utf8');
const catalogMatches = [...catalog.matchAll(/data-slug="([^"]+)" data-name="([^"]+)" href="\/library\/first30\/books\/(\d{2})(?:\.html)?"/g)];
if (catalogMatches.length !== 30) throw new Error('Expected exactly 30 book entries');
const books = new Map(catalogMatches.map(([, slug, name, number]) => [slug, { name, number }]));


// Derive static navigation from the same official video catalog used by /watch/.
// Parse the data only, without executing browser JavaScript in the build process.
function parseCatalog(source) {
 const match=source.match(/\bvar catalog = (\{[\s\S]*?\n  \});/);
 if(!match) throw new Error('Video catalog format changed');
 const catalog=JSON.parse(match[1].replace(/^(\s+)([a-z][a-z0-9-]*):/gm,'$1"$2":'));
 const ids=new Set();
 for(const [slug,items] of Object.entries(catalog)){
  if(!/^[a-z][a-z0-9-]*$/.test(slug)||!Array.isArray(items)||!items.length)throw new Error('Invalid video catalog entry: '+slug);
  for(const item of items){if(!/^[A-Za-z0-9_-]{11}$/.test(item.id)||typeof item.name!=='string'||!item.name.trim()||ids.has(item.id))throw new Error('Invalid or duplicate video: '+slug);ids.add(item.id);}
 }
 return catalog;
}
const videoCatalog = parseCatalog(await readFile(join(root, 'assets/apuda-cancer-videos.js'), 'utf8'));
for (const slug of Object.keys(videoCatalog)) {
  if (!books.has(slug)) throw new Error('Video catalog slug missing in book catalog: ' + slug);
}
function videoShortcut(slug) {
  if (!Object.prototype.hasOwnProperty.call(videoCatalog, slug)) return '';
  return ' · <a class="apuda-static-video-shortcut" href="/watch/?cancer=' +
    encodeURIComponent(slug) + '">' + (slug === 'brain' ? '교모세포종 교육 영상 보기' : slug === 'biliary' ? '담관암 교육 영상 보기' : '관련 ApuDa 교육 영상 보기') + '</a>';
}

// "all" is the disease slug for acute lymphoblastic leukemia (ALL), not a combined feed.
const dataFiles = (await readdir(join(faqDir, 'data'))).filter((name) => name.endsWith('.json')).sort();
if (dataFiles.length !== 30) throw new Error('Expected exactly 30 cancer FAQ data files');
const records = [];
for (const file of dataFiles) {
  const record = JSON.parse(await readFile(join(faqDir, 'data', file), 'utf8'));
  if (!books.has(record.slug)) throw new Error('FAQ slug missing in catalog: ' + record.slug);
  if (!Array.isArray(record.items) || record.items.length !== 100) throw new Error('Expected 100 questions for ' + record.slug);
  records.push(record);
}

// Search-intent summaries are editorial navigation aids, not medical advice.
// Every topic below is represented by questions in the corresponding FAQ.
const faqSeo = {
  all: { topics: 'B·T세포 아형·유전자검사', summary: 'B세포형과 T세포형, BCR::ABL1 검사, 병기와 치료 과정에서 궁금한 점을 질문별로 정리했습니다.' },
  aml: { topics: '(AML)·APL 구분·골수검사', summary: '진단에 필요한 혈액·골수검사, APL 구분과 유전자검사 결과를 어떻게 이해할지 살펴봅니다.' },
  biliary: { topics: '황달·CT·ERCP 검사', summary: '황달과 위험 신호, 복부 CT·MRI, ERCP·MRCP 검사에 관한 질문을 모았습니다.' },
  bladder: { topics: '혈뇨·방광내시경·방광보존', summary: '혈뇨, 방광내시경, 비근육침윤성과 근육침윤성 구분에 관한 질문을 확인할 수 있습니다.' },
  brain: { topics: '교모세포종·MRI·분자진단', summary: 'MRI와 확진 과정, WHO 등급, IDH·1p/19q 등 분자검사에 관한 질문을 살펴봅니다.' },
  breast: { topics: '초기 증상·유방촬영·초음파', summary: '유방의 변화, 유방촬영술과 초음파 검사, 진단 후 치료 준비에 관한 질문을 정리했습니다.' },
  cervical: { topics: 'HPV·세포검사·치료 부작용', summary: '자궁경부세포검사와 HPV 검사, 증상과 치료 준비에 관한 자주 묻는 질문을 모았습니다.' },
  cml: { topics: 'BCR::ABL1·골수검사·병기', summary: 'BCR::ABL1 유전자, 혈액·골수검사, 만성기와 가속기 등의 의미를 질문별로 정리했습니다.' },
  colorectal: { topics: '분변잠혈·대장내시경·치료', summary: '배변 변화, 분변잠혈검사, 대장내시경과 치료 준비에서 자주 묻는 내용을 살펴봅니다.' },
  cup: { topics: '원발 부위·병리 재검·면역염색', summary: '처음 발생한 장기를 찾는 과정, 병리 재검과 면역염색, 추가 검사의 필요성을 묻고 답합니다.' },
  endometrial: { topics: '초음파·MMR·p53·POLE', summary: '자궁내막 초음파와 확진 과정, MMR·p53·POLE 검사, 유전 상담에 관한 질문을 정리했습니다.' },
  esophageal: { topics: '삼킴곤란·내시경·병기', summary: '삼킴곤란, 내시경·CT·PET 검사, 조직형과 병기 해석에 관한 질문을 다룹니다.' },
  hodgkin: { topics: '림프절 조직검사·B증상·병기', summary: '림프절 조직검사, B증상의 의미, 병기와 치료 과정에 관한 질문을 모았습니다.' },
  kidney: { topics: '증상·복부 CT·MRI', summary: '신장암에서 살피는 증상, 복부 CT와 MRI 검사, 치료 준비에 관한 질문을 정리했습니다.' },
  laryngeal: { topics: '쉰 목소리·성문암·병기', summary: '쉰 목소리, 성문암의 의미, 조직검사와 병기 해석에 관한 질문을 살펴봅니다.' },
  liver: { topics: '간초음파·AFP·CT·MRI', summary: '간암 증상과 간초음파·AFP, CT·MRI 검사, 치료 준비에 관한 질문을 모았습니다.' },
  lung: { topics: '초기 증상·저선량 CT·조직검사', summary: '폐암 증상, 저선량 흉부 CT와 조직검사, 진단 후 치료 준비에 관한 질문을 정리했습니다.' },
  lymphoma: { topics: '림프절 조직검사·PET-CT·병기', summary: '림프절 조직검사, PET-CT, 병기와 치료 준비에 관한 질문을 살펴봅니다.' },
  melanoma: { topics: '피부암과의 차이·점·조직검사', summary: '피부 점과 병변의 변화, 조직검사, 병리보고서의 두께와 궤양에 관한 질문을 모았습니다.' },
  myeloma: { topics: 'CRAB·SLiM·MGUS·골수검사', summary: 'MGUS와 무증상 골수종, CRAB·SLiM 기준, 골수검사에 관한 질문을 정리했습니다.' },
  nasopharyngeal: { topics: '증상·목 멍울·EBV·조직검사', summary: 'EBV 검사, 목의 멍울과 비인두암 진단 과정에 관한 질문을 살펴봅니다.' },
  oral: { topics: '입안 상처·조직검사·림프절', summary: '낫지 않는 입안 상처, 조직검사, 목 림프절 평가에 관한 질문을 정리했습니다.' },
  ovarian: { topics: 'CA-125·초음파·유전검사', summary: 'CA-125 수치와 초음파·CT 검사, 유전성 암 검사 상담에 관한 질문을 모았습니다.' },
  pancreas: { topics: '증상·췌장 CT·내시경초음파', summary: '췌장암 증상, 췌장 CT와 내시경초음파(EUS), 치료 준비에 관한 질문을 정리했습니다.' },
  pcnsl: { topics: '(PCNSL)·뇌 MRI·조직검사', summary: '뇌 MRI와 조직검사, 진단 전 스테로이드 사용, 전신 평가에 관한 질문을 살펴봅니다.' },
  prostate: { topics: 'PSA·전립선 MRI·조직검사', summary: 'PSA 수치와 전립선 MRI·조직검사, 치료 준비에 관한 질문을 모았습니다.' },
  sarcoma: { topics: '멍울·MRI·조직검사', summary: '연부조직 멍울, MRI와 조직검사, 병리 재검에 관한 질문을 정리했습니다.' },
  stomach: { topics: '증상·위내시경·조직검사', summary: '위암 증상, 위내시경과 조직검사, 진단 후 치료 준비에 관한 질문을 살펴봅니다.' },
  testicular: { topics: '종양표지자 AFP·β-hCG·LDH', summary: '정상피종·비정상피종 구분, AFP·β-hCG·LDH 검사, 수술과 병기 평가를 묻고 답합니다.' },
  thyroid: { topics: '가족력·결절·초음파·세침흡인검사', summary: '갑상선 결절, 초음파와 세침흡인검사(FNA), 치료 준비에 관한 질문을 정리했습니다.' },
};
if (Object.keys(faqSeo).length !== 30 || records.some((record) => !faqSeo[record.slug])) {
  throw new Error('FAQ SEO topics must cover all 30 cancer types');
}
// Optional editorial topic maps (scripts/faq-topics/<slug>.json). A map only groups
// existing question numbers under a navigational title; it adds no medical text.
const topicDir = join(root, 'scripts/faq-topics');
const topicMaps = new Map();
for (const file of (await readdir(topicDir).catch(() => [])).filter((name) => name.endsWith('.json')).sort()) {
  const map = JSON.parse(await readFile(join(topicDir, file), 'utf8'));
  const record = records.find((r) => r.slug === map.slug);
  if (!record || file !== map.slug + '.json') throw new Error('FAQ topic map has no matching cancer: ' + file);
  const seen = new Set();
  for (const topic of map.topics) {
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(topic.slug) || !topic.title || !topic.summary) throw new Error('Invalid FAQ topic: ' + file);
    for (const n of topic.items) {
      if (!record.items.some((item) => Number(item.n) === n)) throw new Error('Unknown question ' + n + ' in ' + file);
      if (seen.has(n)) throw new Error('Question ' + n + ' is in two topics in ' + file);
      seen.add(n);
    }
  }
  if (seen.size !== record.items.length) throw new Error('Topic map must place every question exactly once: ' + file);
  if (new Set(map.topics.map((t) => t.slug)).size !== map.topics.length) throw new Error('Duplicate topic slug in ' + file);
  topicMaps.set(map.slug, map.topics);
}
const refGuides = JSON.parse(await readFile(join(root, 'library/faq/reference-guides.json'), 'utf8'));
function referenceBox(record) {
  const g = refGuides.guides?.[record.slug];
  if (!g) return '';
  const link = (x) => '<li><a href="' + escapeHtml(x.url) + '" rel="noopener noreferrer" target="_blank">' + escapeHtml(x.title) + '</a></li>';
  return '<section class="refs" aria-labelledby="refs-' + escapeHtml(record.slug) + '"><h2 id="refs-' + escapeHtml(record.slug) + '">더 깊이 읽기 — 공식 환자용 자료</h2>' +
    '<div class="refs-grid"><div><h3>국가암정보센터(국립암센터)</h3><ul>' + (g.kcic || []).map(link).join('') + '</ul></div>' +
    '<div><h3>NCCN 환자용 가이드라인(영문)</h3><ul>' + (g.nccn || []).map(link).join('') + '</ul></div></div>' +
    '<p class="refs-note">이 자료들은 페이지 전체를 함께 읽기 좋은 공식 안내이며, 각 문항의 문장별 출처는 답변 아래 &lsquo;참고 자료&rsquo;에 따로 적었습니다. NCCN은 미국 기준이라 국내 허가·급여와 다를 수 있습니다. (링크 확인 ' + escapeHtml(refGuides.checkedAt) + ')</p></section>';
}
const topicPath = (record, topic) => '/library/faq/' + record.slug + '/' + topic.slug + '/';
const nav = records.map((r) => '<a href="/library/faq/' + encodeURIComponent(r.slug) + '/">' + escapeHtml(r.name) + '</a>').join('');

function sourceLinks(item, record) {
  const refs = Array.isArray(item.review?.sourceRefs) ? item.review.sourceRefs : [];
  const links = refs.map((id) => record.sources?.[id])
    .filter((src) => src && /^https?:\/\//i.test(src.url ?? ''))
    .slice(0, 4).map((src) => '<a href="' + escapeHtml(src.url) + '" rel="noopener noreferrer" target="_blank">' +
      escapeHtml(src.title) + '</a>');
  return links.length ? '<div class="sources"><b>참고 자료</b>' + links.join(' · ') + '</div>' : '';
}

const pageStyle = `<style>
.toc{background:#fff;border:1px solid #dce8f5;border-radius:14px;padding:4px 18px 10px;margin:18px 0}.toc ol{margin:0;padding-left:22px}.toc li{margin:4px 0}
.cards{display:grid;gap:10px;grid-template-columns:repeat(auto-fit,minmax(240px,1fr))}.card{display:block;background:#fff;border:1px solid #dce8f5;border-radius:14px;padding:14px 16px;text-decoration:none}.card strong{display:block;color:#086c86}.card span{display:block;color:#476172;font-size:.92em;margin-top:4px}
:root{color-scheme:light;font-family:system-ui,"Noto Sans KR","Malgun Gothic",sans-serif;color:#193a4d}
*{box-sizing:border-box}body{margin:0;background:#f1f7fa;line-height:1.7}
a{color:#086c86}a:focus-visible,summary:focus-visible{outline:3px solid #e3aa27;outline-offset:3px}
.top{padding:16px max(18px,calc((100vw - 980px)/2));background:#0f3a53;color:#fff;display:flex;justify-content:space-between;gap:14px;flex-wrap:wrap}
.top a{color:#fff;font-weight:750;text-decoration:none}.wrap{max-width:980px;margin:auto;padding:26px 18px 70px}
.crumb{font-size:14px;color:#527086}.hero{padding:28px;background:white;border-radius:18px;border:1px solid #d8e6ee}
h1{font-size:clamp(27px,4.4vw,42px);line-height:1.25;margin:8px 0 12px}h2{font-size:21px}
.lead{margin:0;color:#49677c}.notice{margin-top:17px;border-left:5px solid #d6a33d;background:#fff8e7;padding:12px 15px;font-size:14px}
.nav{display:flex;gap:8px;flex-wrap:wrap;margin:20px 0}.nav a[aria-current]{background:#0f3a53;color:#fff;border-color:#0f3a53}.nav a{font-size:13px;text-decoration:none;padding:5px 10px;background:#fff;border:1px solid #d4e6ed;border-radius:20px}
ol{list-style:none;padding:0;display:grid;gap:10px}li{margin:0}details{background:#fff;border:1px solid #d9e8ef;border-radius:12px;overflow:hidden}
summary{cursor:pointer;padding:17px 18px;font-weight:740;line-height:1.5;min-height:48px}
summary h3{display:inline;margin:0;font:inherit}
.answer{padding:0 18px 19px;border-top:1px solid #e9f0f4}.answer p{white-space:pre-line}
.sources{color:#536d7b;font-size:13px;margin:12px 0}.sources a{display:inline-block;margin:4px 6px 4px 0}
small{display:block;font-size:13px;color:#566c78}.refs{background:#fff;border:1px solid #d8e6ee;border-radius:16px;padding:6px 20px 14px;margin:18px 0}.refs h2{margin:14px 0 8px}.refs h3{font-size:16px;margin:10px 0 4px;color:#24506e}.refs ul{margin:0;padding-left:20px}.refs li{margin:6px 0}.refs-grid{display:grid;gap:4px 24px;grid-template-columns:repeat(auto-fit,minmax(260px,1fr))}.refs-note{font-size:14px;color:#4f6475;margin:12px 0 0}.rv{display:inline-block;margin:14px 0 0;padding:3px 10px;border-radius:999px;font-size:14px;font-weight:650}.rv-src{background:#eaf3fa;color:#24506e}.rv-draft{background:#fff4d9;color:#6a4b00}.rv-legacy{background:#f1edf7;color:#4d3e68}.rv-ok{background:#e6f5ec;color:#1d6538}footer{padding-top:30px;color:#536d7b;font-size:13px}
@media(max-width:600px){.wrap{padding:14px 12px 50px}.hero{padding:18px}summary{padding:14px}}
</style>`;

// 문항별 검토 상태 배지 — FAQ JSON의 review 필드를 그대로 보여준다(임상 승인 전 문항을 숨기지 않음).
function reviewBadge(item) {
  const r = item.review || {};
  if (r.clinicalApproval === 'approved') return '<p class="rv rv-ok">검토 상태: 전문의 검토 완료</p>';
  if (r.aiCheck === 'legacy-text-not-rechecked') return '<p class="rv rv-legacy">검토 상태: 이전 원고 · 출처 보강 예정 · 전문의 검토 전</p>';
  if (r.aiCheck === 'ai-editorial-draft-not-independently-reviewed' || r.aiCheck === 'ai-medical-safety-prechecked-20261108')
    return '<p class="rv rv-draft">검토 상태: AI 정리 초안 · 전문의 검토 전</p>';
  return '';
}

function renderQuestions(items, record) {
  return items.map((item) => {
    return '<li><details id="q' + Number(item.n) + '"><summary><h3>' + escapeHtml(item.q) + '</h3></summary>' +
      '<div class="answer">' + reviewBadge(item) + '<p>' + escapeHtml(item.a) + '</p>' + sourceLinks(item, record) +
      '<small>이 정보는 진료·처방을 대신하지 않습니다. 구체적인 치료 결정은 담당 의료진과 상의하세요.</small></div></details></li>';
  }).join('\n');
}


function geoCollection(url, title, description, parent) {
  return {'@context':'https://schema.org','@type':'CollectionPage','@id':url+'#webpage',url,name:title,description,inLanguage:'ko',isPartOf:{'@id':parent+'#webpage'},publisher:{'@id':origin+'/#organization'},isAccessibleForFree:true};
}
function faqPage(record) {
  const book = books.get(record.slug);
  const url = canonical('/library/faq/' + record.slug + '/');
  const seo = faqSeo[record.slug];
  const title = record.name + ' ' + seo.topics + ' FAQ 100문항 | ApuDa';
  const description = record.name + ' 환자·보호자 FAQ 100문항. ' + seo.summary +
    ' 출처를 첨부한 환자교육용 참고정보이며 진료를 대신하지 않습니다.';
  const breadcrumb = { '@context': 'https://schema.org', '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'ApuDa', item: origin + '/' },
      { '@type': 'ListItem', position: 2, name: '암 진단 첫 30일', item: origin + '/library/first30/' },
      { '@type': 'ListItem', position: 3, name: record.name + ' FAQ', item: url },
    ] };
  const questions = renderQuestions(record.items, record);
  const topics = topicMaps.get(record.slug) ?? [];
  const topicNav = topics.length ? '<h2>주제별로 보기</h2><nav class="nav" aria-label="' + escapeHtml(record.name) +
    ' FAQ 주제">' + topics.map((t) => '<a href="' + topicPath(record, t) + '">' + escapeHtml(t.title) +
    ' (' + t.items.length + ')</a>').join('') + '</nav>' : '';
  return `<!doctype html>
<html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${escapeHtml(title)}</title>
<meta name="description" content="${escapeHtml(description)}">
<link rel="canonical" href="${url}">
<meta property="og:type" content="article"><meta property="og:title" content="${escapeHtml(title)}">
<meta property="og:description" content="${escapeHtml(description)}"><meta property="og:url" content="${url}">
<meta property="og:image" content="${shareImage}"><meta property="og:site_name" content="아프다 ApuDa">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#f1f7fc">
<script type="application/ld+json">${jsonLd(breadcrumb)}</script>
<script type="application/ld+json">${jsonLd(geoCollection(url, title, description, canonical("/library/faq/")))}</script>
${pageStyle}</head><body>
<header class="top"><a href="/">ApuDa · 아프지만, 다행이다</a><a href="/library/first30/">암종별 안내서 30권</a></header>
<main class="wrap"><div class="hero">
<nav class="crumb" aria-label="현재 위치"><a href="/">ApuDa</a> › <a href="/library/first30/">암 진단 첫 30일</a> › ${escapeHtml(record.name)} FAQ</nav>
<h1>${escapeHtml(record.name)} FAQ 100문항</h1>
<p class="lead">${escapeHtml(seo.summary)} 필요한 질문을 눌러 답변과 참고자료를 읽어보세요.</p>
<div class="notice">출처를 첨부한 환자교육용 참고정보입니다. 출처가 있다고 임상 승인이 완료되었음을 뜻하지 않습니다. 국내 허가·급여 기준과 개인 상태에 따라 달라질 수 있으므로, 진단·치료·약물 변경은 담당 의료진과 상의하세요. <a href="/library/review/?cancer=${encodeURIComponent(record.slug)}">자료 출처·검토 범위</a></div>
<p><a href="/library/faq/?cancer=${encodeURIComponent(record.slug)}">검색·주제별 필터가 있는 FAQ 화면으로 이동</a> ·
<a href="/library/first30/books/${book.number}">${escapeHtml(record.name)} 첫 30일 무료 안내서</a>${videoShortcut(record.slug)}</p>
</div>${referenceBox(record)}${topicNav}<nav class="nav" aria-label="다른 암종 FAQ">${nav}</nav>
<h2>질문과 답변</h2><ol>${questions}</ol>
<footer>마지막 자료 업데이트: ${escapeHtml(record.updated ?? '미확인')} · <a href="/library/review/?cancer=${encodeURIComponent(record.slug)}">자료 출처·검토 범위</a><p>© ApuDa · 이 정보는 의료진의 진단·처방을 대신하지 않습니다.</p><p>운영 ApuDa(아프다) · 대표 심헌 · <a href="mailto:apuda.co.kr@gmail.com">문의</a> · <a href="/privacy/"><b>개인정보처리방침</b></a> · <a href="/terms/">이용약관</a></p></footer>
</main><script defer src="/assets/apuda-autotranslate.js?v=20261230"></script></body></html>`;
}

// Topic-page-only navigation: the next topic in this cancer and the same topic
// in other cancers. Gives each topic page content the 100-question hub lacks.
function topicRelated(record, topic, topics) {
  const i = topics.findIndex((t) => t.slug === topic.slug);
  const next = topics[(i + 1) % topics.length];
  const prev = topics[(i - 1 + topics.length) % topics.length];
  const card = (rec, t) => '<a class="card" href="' + topicPath(rec, t) + '"><strong>' + escapeHtml(rec.name + ' ' + t.title) +
    '</strong><span>' + escapeHtml(t.summary) + '</span></a>';
  const others = records.filter((r) => r.slug !== record.slug)
    .map((r) => [r, (topicMaps.get(r.slug) ?? []).find((t) => t.slug === topic.slug)])
    .filter(([, t]) => t);
  let html = '<section class="related" aria-labelledby="next-h"><h2 id="next-h">이어서 읽을 주제</h2><div class="cards">' +
    card(record, next) + (prev.slug !== next.slug ? card(record, prev) : '') + '</div></section>';
  if (others.length) {
    html += '<section class="related" aria-labelledby="same-h"><h2 id="same-h">다른 암종의 같은 주제</h2><nav class="nav" aria-label="다른 암종 ' +
      escapeHtml(topic.title) + '">' + others.map(([r, t]) => '<a href="' + topicPath(r, t) + '">' + escapeHtml(r.name + ' · ' + t.title) +
      '</a>').join('') + '</nav></section>';
  }
  return html;
}

function topicPage(record, topic, topics) {
  const book = books.get(record.slug);
  const url = canonical(topicPath(record, topic));
  const parent = '/library/faq/' + record.slug + '/';
  const items = topic.items.map((n) => record.items.find((item) => Number(item.n) === n));
  const heading = record.name + ' ' + topic.title;
  const title = heading + ' FAQ ' + items.length + '문항 | ApuDa';
  const description = heading + ' 관련 질문 ' + items.length + '개와 답변. ' + topic.summary +
    ' 출처를 첨부한 환자교육용 참고정보이며 진료를 대신하지 않습니다.';
  const breadcrumb = { '@context': 'https://schema.org', '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'ApuDa', item: origin + '/' },
      { '@type': 'ListItem', position: 2, name: '암 진단 첫 30일', item: origin + '/library/first30/' },
      { '@type': 'ListItem', position: 3, name: record.name + ' FAQ', item: canonical(parent) },
      { '@type': 'ListItem', position: 4, name: topic.title, item: url },
    ] };
  const siblings = topics.map((t) => t.slug === topic.slug
    ? '<a aria-current="page" href="' + topicPath(record, t) + '">' + escapeHtml(t.title) + '</a>'
    : '<a href="' + topicPath(record, t) + '">' + escapeHtml(t.title) + '</a>').join('');
  return `<!doctype html>
<html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${escapeHtml(title)}</title>
<meta name="description" content="${escapeHtml(description)}">
<link rel="canonical" href="${url}">
<meta property="og:type" content="article"><meta property="og:title" content="${escapeHtml(title)}">
<meta property="og:description" content="${escapeHtml(description)}"><meta property="og:url" content="${url}">
<meta property="og:image" content="${shareImage}"><meta property="og:site_name" content="아프다 ApuDa">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#f1f7fc">
<script type="application/ld+json">${jsonLd(breadcrumb)}</script>
<script type="application/ld+json">${jsonLd(geoCollection(url, title, description, canonical(parent)))}</script>
${pageStyle}</head><body>
<header class="top"><a href="/">ApuDa · 아프지만, 다행이다</a><a href="/library/first30/">암종별 안내서 30권</a></header>
<main class="wrap"><div class="hero">
<nav class="crumb" aria-label="현재 위치"><a href="/">ApuDa</a> › <a href="/library/first30/">암 진단 첫 30일</a> › <a href="${parent}">${escapeHtml(record.name)} FAQ</a> › ${escapeHtml(topic.title)}</nav>
<h1>${escapeHtml(heading)} FAQ</h1>
<p class="lead">${escapeHtml(topic.summary)} 필요한 질문을 눌러 답변과 참고자료를 읽어보세요.</p>
<div class="notice">출처를 첨부한 환자교육용 참고정보입니다. 출처가 있다고 임상 승인이 완료되었음을 뜻하지 않습니다. 국내 허가·급여 기준과 개인 상태에 따라 달라질 수 있으므로, 진단·치료·약물 변경은 담당 의료진과 상의하세요. <a href="/library/review/?cancer=${encodeURIComponent(record.slug)}">자료 출처·검토 범위</a></div>
<p><a href="${parent}">${escapeHtml(record.name)} FAQ 100문항 전체 보기</a> ·
<a href="/library/first30/books/${book.number}">${escapeHtml(record.name)} 첫 30일 무료 안내서</a>${videoShortcut(record.slug)}</p>
</div><nav class="nav" aria-label="${escapeHtml(record.name)} FAQ 주제">${siblings}</nav>
<section class="toc" aria-labelledby="toc-h"><h2 id="toc-h">이 주제에서 답하는 질문 ${items.length}가지</h2>
<ol>${items.map((item) => '<li><a href="#q' + Number(item.n) + '">' + escapeHtml(item.q) + '</a></li>').join('')}</ol></section>
<h2>질문과 답변</h2><ol>${renderQuestions(items, record)}</ol>
${topicRelated(record, topic, topics)}
<footer>마지막 자료 업데이트: ${escapeHtml(record.updated ?? '미확인')} · <a href="/library/review/?cancer=${encodeURIComponent(record.slug)}">자료 출처·검토 범위</a><p>© ApuDa · 이 정보는 의료진의 진단·처방을 대신하지 않습니다.</p><p>운영 ApuDa(아프다) · 대표 심헌 · <a href="mailto:apuda.co.kr@gmail.com">문의</a> · <a href="/privacy/"><b>개인정보처리방침</b></a> · <a href="/terms/">이용약관</a></p></footer>
</main><script defer src="/assets/apuda-autotranslate.js?v=20261230"></script></body></html>`;
}

// Generate a self-contained static HTML version of each interactive FAQ.
for (const record of records) {
  const output = join(faqDir, record.slug, 'index.html');
  await mkdir(dirname(output), { recursive: true });
  await writeFile(output, faqPage(record), 'utf8');
  const topics = topicMaps.get(record.slug) ?? [];
  for (const topic of topics) {
    const topicOutput = join(faqDir, record.slug, topic.slug, 'index.html');
    await mkdir(dirname(topicOutput), { recursive: true });
    await writeFile(topicOutput, topicPage(record, topic, topics), 'utf8');
  }
}

// Make those static pages discoverable through ordinary HTML links, while
// preserving the existing searchable/interactive FAQ application.
const indexPath = join(faqDir, 'index.html');
let faqIndex = await readFile(indexPath, 'utf8');
faqIndex = faqIndex.replace(/<!-- APUDA SEO FAQ LINKS START -->[\s\S]*?<!-- APUDA SEO FAQ LINKS END -->\s*/g, '');
// Remove the legacy JS canonical override. The interactive /library/faq/
// remains a filterable index with one server-delivered self canonical; the 30
// substantive static FAQ pages retain their own self canonicals.
faqIndex = faqIndex.replace(/<!-- APUDA SEO CANONICAL START -->[\s\S]*?<!-- APUDA SEO CANONICAL END -->\s*/g, '');
const staticNav = '<!-- APUDA SEO FAQ LINKS START -->\n' +
  '<details class="sec" style="padding:16px;border:1px solid #dce8f5;border-radius:14px;background:#fff">' +
  '<summary style="cursor:pointer;font-weight:850">암종별 FAQ 30종 전체 보기</summary>' +
  '<nav aria-label="암종별 FAQ 읽기" style="display:flex;flex-wrap:wrap;gap:8px;margin-top:12px">' +
  nav + '</nav></details>\n<!-- APUDA SEO FAQ LINKS END -->\n';
if (!faqIndex.includes('</main>')) throw new Error('FAQ index missing </main>');
faqIndex = faqIndex.replace('</main>', staticNav + '</main>');
await writeFile(indexPath, faqIndex, 'utf8');

// Annotate the existing 30 printable book pages without changing their content.
const markerStart = '<!-- APUDA SEO START -->';
const markerEnd = '<!-- APUDA SEO END -->';
for (const [slug, book] of books) {
  const file = join(booksDir, book.number + '.html');
  let html = await readFile(file, 'utf8');
  html = html.replace(/<!-- APUDA SEO START -->[\s\S]*?<!-- APUDA SEO END -->\s*/g, '');
  // Keep the related FAQ discoverable in both directions without changing the
  // printable medical guide. The existing .site-nav is hidden in print/PDF.
  html = html.replace(/<a class="apuda-faq-shortcut" href="[^"]*">[^<]*<\/a>/g, '');
  const siteNav = '<div class="site-nav">';
  if (!html.includes(siteNav)) throw new Error('Missing printable book navigation in ' + file);
  const faqShortcut = '<a class="apuda-faq-shortcut" href="/library/faq/' +
    encodeURIComponent(slug) + '/">' + escapeHtml(book.name) + ' FAQ 100문항 보기 →</a>';
  html = html.replace(siteNav, siteNav + faqShortcut);
  const title = book.name + ' 진단 후 첫 30일 | 검사·치료 준비·진료 질문 | ApuDa';
  const focusMatch = html.match(/지금 가장 중요한 한 가지<\/h3><p>([^<]+)<\/p>/);
  const focus = focusMatch ? focusMatch[1].trim() : '';
  const description = (book.name + ' 진단 후 첫 30일 무료 안내서. ' + focus +
    ' 검사·치료 준비와 진료 질문을 정리한 환자·보호자용 자료입니다.').slice(0, 175);
  // Netlify serves and links books without .html; keep canonical, sitemap and links on that form.
  const url = canonical('/library/first30/books/' + book.number);
  // The educational guide is published under the ApuDa brand. Do not invent a
  // physician author, clinical reviewer, publication date, or dateModified.
  // Per-book dates may be added only when editorial records verify them.
  const organization = { '@type': 'Organization', name: 'ApuDa', url: origin + '/', '@id': origin + '/#organization' };
  const data = { '@context': 'https://schema.org', '@type': 'Article', headline: title,
    description, mainEntityOfPage: url, inLanguage: 'ko',
    author: organization, publisher: organization, isAccessibleForFree: true,
    articleSection: '환자교육', '@id': url + '#article', isPartOf: {'@id': origin + '/library/first30/#webpage'} };
  const tags = markerStart + '\n' +
    '<meta name="description" content="' + escapeHtml(description) + '">\n' +
    '<link rel="canonical" href="' + url + '">\n' +
    '<meta property="og:type" content="article"><meta property="og:title" content="' + escapeHtml(title) + '">\n' +
    '<meta property="og:description" content="' + escapeHtml(description) + '"><meta property="og:url" content="' + url + '">\n' +
    '<meta property="og:image" content="' + shareImage + '"><meta name="twitter:card" content="summary_large_image">\n' +
    '<script type="application/ld+json">' + jsonLd(data) + '</script>\n' +
    '<style>.site-nav .apuda-faq-shortcut{display:inline-flex;align-items:center;justify-content:center;' +
    'min-height:44px;padding:9px 14px;border:1px solid #83cbd2;border-radius:11px;' +
    'background:#166c7e;color:#fff;font-weight:800;text-align:center}' +
    '@media(max-width:600px){.site-nav .apuda-faq-shortcut{flex:1}}</style>\n' + markerEnd;
  if (!html.match(/<title>[\s\S]*?<\/title>/)) throw new Error('Missing title in ' + file);
  html = html.replace(/<title>[\s\S]*?<\/title>/, '<title>' + escapeHtml(title) + '</title>\n' + tags);
  await writeFile(file, html, 'utf8');
}

// Restrict the sitemap to publicly accessible content. Private/account endpoints
// and the patient note app shell (/note/, X-Robots-Tag: noindex) are excluded.
// Do not invent <lastmod>. Only the 30 FAQ pages carry one: it is the record's own
// `updated` date, the same value printed on the page as "마지막 자료 업데이트".
const faqLastmod = new Map(records
  .filter((r) => /^\d{4}-\d{2}-\d{2}$/.test(r.updated ?? ''))
  .flatMap((r) => [['/library/faq/' + r.slug + '/', r.updated],
    ...(topicMaps.get(r.slug) ?? []).map((t) => [topicPath(r, t), r.updated])]));
const topicPaths = records.flatMap((r) => (topicMaps.get(r.slug) ?? []).map((t) => topicPath(r, t)));
const paths = [
  '/', '/about/', '/community/', '/family/', '/care/', '/pet/', '/farm/',
  '/emergency/',
  '/risk/', '/checkup/', '/hospital-information/',
  '/library/first30/', '/library/faq/', '/library/review/',
  '/library/mini/', '/library/treatment-map/', '/library/drugs/',
  '/library/biomarkers/', '/library/regimens/', '/support/', '/support/v4/',
  '/library/terms/', '/library/terms/upper-tract/',
  // /news/ and /news/oncology/ sit behind the news PIN gate (noindex, nofollow at the edge),
  // so they stay out of the main sitemap. Daily briefings keep their own news/sitemap.xml.
  '/note-guide/', '/watch/',
  '/privacy/', '/terms/',
  ...[...books.values()].map((b) => '/library/first30/books/' + b.number),
  ...records.map((r) => '/library/faq/' + r.slug + '/'),
  ...topicPaths,
];
if (new Set(paths).size !== paths.length) throw new Error('Duplicate URLs in sitemap');
const xml = '<?xml version="1.0" encoding="UTF-8"?>\n' +
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
  paths.map((p) => '  <url><loc>' + canonical(p) + '</loc>' +
    (faqLastmod.has(p) ? '<lastmod>' + faqLastmod.get(p) + '</lastmod>' : '') + '</url>').join('\n') +
  '\n</urlset>\n';
await writeFile(join(root, 'sitemap.xml'), xml, 'utf8');

// llms.txt: an optional, exploratory plain-text guide for AI search tools. It is not a
// substitute for robots.txt, the XML sitemap, or the pages themselves, and it only lists
// URLs that are already in the sitemap. It states the review status as it actually is.
const mdLink = (label, path) => '- [' + label + '](' + canonical(path) + ')';
const llms = [
  '# 아프다 ApuDa',
  '',
  '> 암 환자와 보호자를 위한 무료 환자교육 정보 사이트입니다. 암종별 「암 진단 후 첫 30일」 안내서 ' +
    books.size + '권과 암종별 FAQ ' + records.reduce((sum, r) => sum + r.items.length, 0).toLocaleString('en-US') +
    '문항을 한국어로 제공합니다.',
  '',
  '이 사이트의 의학 정보는 출처를 첨부한 환자교육용 참고정보입니다. 문항별 전문의 검토는 완료되지 않았으며, ' +
    '진단·처방·개인별 치료 결정을 대신하지 않습니다. 국내 허가·급여 기준은 따로 확인해야 합니다. ' +
    '인용할 때는 각 페이지에 표시된 "마지막 자료 업데이트" 날짜와 참고 자료 링크를 함께 확인해 주세요.',
  '',
  '## 안내',
  mdLink('자료 출처·검토 범위', '/library/review/'),
  mdLink('ApuDa 소개', '/about/'),
  '',
  '## 암종별 FAQ (각 100문항)',
  ...records.map((r) => mdLink(r.name + ' FAQ', '/library/faq/' + r.slug + '/') +
    (faqLastmod.has('/library/faq/' + r.slug + '/') ? ': 자료 업데이트 ' + r.updated : '')),
  '',
  ...(topicPaths.length ? ['## FAQ 주제별 묶음',
    ...records.flatMap((r) => (topicMaps.get(r.slug) ?? []).map((t) =>
      mdLink(r.name + ' ' + t.title, topicPath(r, t)) + ': ' + t.items.length + '문항')), ''] : []),
  '## 암 진단 후 첫 30일 안내서',
  mdLink('안내서 ' + books.size + '권 목록', '/library/first30/'),
  ...[...books.values()].sort((x, y) => x.number.localeCompare(y.number))
    .map((b) => mdLink(b.name + ' 진단 후 첫 30일', '/library/first30/books/' + b.number)),
  '',
  '## 응급·용어·요약 자료',
  mdLink('비상구: 119 연락 순서·응급실 찾기', '/emergency/'),
  mdLink('암 진료 용어·환자 표현 찾기', '/library/terms/'),
  mdLink('신우·요관암 병리 결과 읽기', '/library/terms/upper-tract/'),
  mdLink('암 진단 첫 30일 MINI 무료 웹북 (12개 암종)', '/library/mini/'),
  mdLink('암 진료기관 공식 정보 찾기', '/hospital-information/'),
  mdLink('암환자 노트 사용법', '/note-guide/'),
  '',
  '## 의료정보 탐색 도구',
  "다음은 환자교육용 탐색 도구입니다. 개별 약제·검사·치료의 임상 승인이나 국내 허가·급여를 증명하는 목록은 아닙니다. 자료의 검토 범위와 담당 의료진의 안내를 확인하세요.",
  mdLink("항암제·약물군 정보 (Drug Hub)", "/library/drugs/"),
  mdLink("바이오마커 검사 안내", "/library/biomarkers/"),
  mdLink("암종별 치료결정 지도", "/library/treatment-map/"),
  mdLink("항암요법별 관리 가이드", "/library/regimens/"),
  '',
  '## Optional',
  mdLink('맞춤 건강검진 선택 도구', '/checkup/'),
  mdLink('암환자 지원 정보', '/support/'),
  mdLink('영상과 암종별 안내', '/watch/'),
  mdLink('아프다 카페·커뮤니티', '/community/'),
  '',
].join('\n');
await writeFile(join(root, 'llms.txt'), llms, 'utf8');

// rss.xml: for Naver Search Advisor's RSS submission. Only pages with a verified
// update date (FAQ pages and their topic pages, dated by the record's `updated`).
const rfc822 = (date) => new Date(date + 'T00:00:00+09:00').toUTCString();
const rssItems = records.filter((r) => faqLastmod.has('/library/faq/' + r.slug + '/')).flatMap((r) => [
  { title: r.name + ' FAQ 100문항', path: '/library/faq/' + r.slug + '/', date: r.updated,
    description: r.name + ' 환자·보호자가 자주 묻는 질문 100개와 출처를 첨부한 답변' },
  ...(topicMaps.get(r.slug) ?? []).map((t) => ({ title: r.name + ' ' + t.title + ' FAQ', path: topicPath(r, t),
    date: r.updated, description: t.summary })),
]).sort((x, y) => y.date.localeCompare(x.date) || x.path.localeCompare(y.path));
const rss = '<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0"><channel>\n' +
  '<title>아프다 ApuDa 암 정보 업데이트</title><link>' + origin + '/</link>\n' +
  '<description>암 환자와 보호자를 위한 출처 첨부 환자교육 정보. 진료를 대신하지 않습니다.</description><language>ko</language>\n' +
  rssItems.map((item) => '<item><title>' + escapeHtml(item.title) + '</title><link>' + canonical(item.path) +
    '</link><guid>' + canonical(item.path) + '#' + item.date + '</guid><pubDate>' + rfc822(item.date) +
    '</pubDate><description>' + escapeHtml(item.description) + '</description></item>').join('\n') +
  '\n</channel></rss>\n';
await writeFile(join(root, 'rss.xml'), rss, 'utf8');
console.log('SEO: ' + books.size + ' books, ' + records.length + ' FAQ pages, ' + topicPaths.length + ' FAQ topic pages, ' + paths.length + ' sitemap URLs');
