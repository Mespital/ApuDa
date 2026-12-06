// GEO17: deterministic static video discovery, independent of FAQ regeneration.
import assert from 'node:assert/strict';
import { readFile, writeFile } from 'node:fs/promises';
const root = new URL('../', import.meta.url);
const read = p => readFile(new URL(p, root), 'utf8');
function renderStaticVideoIndex(catalogSource, booksSource, sitemap) {
  const fail=(condition,message)=>{if(!condition)throw Error(message)};
  const esc=s=>String(s).replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
  const m=catalogSource.match(/\bvar catalog = (\{[\s\S]*?\n  \});/);
  fail(m,'Video catalog shape changed');
  const catalog=JSON.parse(m[1].replace(/^(\s+)([a-z][a-z0-9-]*):/gm,'$1"$2":'));
  const bookRows=[...booksSource.matchAll(/data-slug="([a-z0-9-]+)" data-name="([^"]+)" href="\/library\/first30\/books\/(\d{2})"/g)];
  const books=new Map(bookRows.map(x=>[x[1],{name:x[2],number:x[3]}]));
  fail(books.size===30&&bookRows.length===30,'Expected 30 distinct cancer guides');
  const urls=new Set([...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(x=>x[1]));
  const ids=new Set(), groups=[];
  for(const [slug,items] of Object.entries(catalog)){
    const book=books.get(slug);
    fail(book&&Array.isArray(items)&&items.length,'Invalid video group '+slug);
    const faq='/library/faq/'+slug+'/',guide='/library/first30/books/'+book.number;
    fail(urls.has('https://apuda.app'+faq)&&urls.has('https://apuda.app'+guide),'Unregistered education link '+slug);
    const label=slug==='brain'?'교모세포종 (성인 악성 뇌종양 관련 자료)':slug==='biliary'?'담관암 (담도암·담낭암 관련 자료)':book.name;
    const list=items.map(item=>{
      fail(/^[A-Za-z0-9_-]{11}$/.test(item.id)&&typeof item.name==='string'&&item.name.trim()&&!ids.has(item.id),'Invalid or duplicate video '+slug);
      ids.add(item.id);
      return '<li><a href="https://www.youtube.com/watch?v='+item.id+'" rel="noopener noreferrer">'+esc(item.name)+'</a></li>';
    }).join('');
    groups.push('<section class="geo-video-group" aria-labelledby="geo-video-'+slug+'"><h2 id="geo-video-'+slug+'">'+esc(label)+'</h2><p><a href="'+faq+'">FAQ 100문항</a> · <a href="'+guide+'">첫 30일 안내서</a></p><details><summary>교육 영상 '+items.length+'편 목록</summary><ul>'+list+'</ul></details></section>');
  }
  fail(groups.length>0,'No video groups');
  return {markup:'<!-- GEO17_STATIC_VIDEO_INDEX_START -->\n<p>영상은 환자교육용 참고자료입니다. 개인별 진단·치료 결정을 대신하지 않으며, 아형에 따라 치료가 다를 수 있습니다.</p>\n'+groups.join('\n')+'\n<!-- GEO17_STATIC_VIDEO_INDEX_END -->',groups:groups.length,videos:ids.size};
}
const [catalog, books, sitemap, watch] = await Promise.all([
  read('assets/apuda-cancer-videos.js'), read('library/first30/index.html'),
  read('sitemap.xml'), read('watch/index.html')
]);
const expected = renderStaticVideoIndex(catalog, books, sitemap);
const start = '<!-- GEO17_STATIC_VIDEO_INDEX_START -->';
const end = '<!-- GEO17_STATIC_VIDEO_INDEX_END -->';
assert.equal(watch.split(start).length, 2, 'Static video index start marker missing or repeated');
assert.equal(watch.split(end).length, 2, 'Static video index end marker missing or repeated');
const a = watch.indexOf(start), b = watch.indexOf(end) + end.length;
assert.ok(b > a, 'Static video index markers out of order');
const next = watch.slice(0, a) + expected.markup + watch.slice(b);
if (process.argv.includes('--write')) await writeFile(new URL('watch/index.html', root), next, 'utf8');
else assert.equal(watch, next, 'Static video index stale: node public-site/scripts/geo-video-discovery.mjs --write');
assert.match(next, /<div id="videoChoices">\s*<!-- GEO17_STATIC_VIDEO_INDEX_START -->/);
assert.ok(next.includes("document.getElementById('videoChoices').replaceChildren(enhanced)"), 'Enhancement must replace rather than duplicate the static list');
console.log(JSON.stringify({status:'PASS_GEO17_VIDEO_DISCOVERY', groups:expected.groups, videos:expected.videos}));
