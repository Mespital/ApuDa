import test from 'node:test';
import assert from 'node:assert/strict';
import {loadCatalog,auditCatalog,toCsv} from './discovery-catalog-audit.mjs';
const fixture=()=>({CANCERS:{lung:{draft:true}},TYPES:{target:{}},DRUGS:[{id:'d',ko:'약',en:'Drug',type:'target',cancers:['lung'],markers:['EGFR']}],MARKERS:[{id:'EGFR',cancers:['lung'],drugs:['d']}],MAPS:{lung:{steps:[{m:['EGFR']}]}}});
const run=(o=fixture(),app='function draftBox(){return "notice"}')=>auditCatalog(o,app,{humanApproval:'pending'},'<loc>https://apuda.app/library/drugs/</loc>');
test('clean references and fail-closed publication',()=>{const r=run();assert.equal(r.findings.length,0);assert.equal(r.independentPublicationAllowed,false);assert.equal(r.drugRows[0].clinicalApproval,'NOT_VERIFIED');});
test('draft disclosure suppressed',()=>assert.ok(run(fixture(),"function draftBox(){return ''}").findings.some(x=>x.code==='DRAFT_DISCLOSURE_SUPPRESSED'&&x.level==='BLOCKER')));
test('duplicate drug id',()=>{const o=fixture();o.DRUGS.push({...o.DRUGS[0]});assert.ok(run(o).findings.some(x=>x.code==='DUPLICATE_ID'));});
test('same English name requires review',()=>{const o=fixture();o.DRUGS.push({...o.DRUGS[0],id:'other'});assert.ok(run(o).findings.some(x=>x.code==='SHARED_ENGLISH_NAME'));});
test('dangling reference',()=>{const o=fixture();o.DRUGS[0].markers=['missing'];assert.ok(run(o).findings.some(x=>x.code==='UNRESOLVED_REFERENCE'));});
test('missing map',()=>{const o=fixture();o.MAPS={};assert.ok(run(o).findings.some(x=>x.code==='MISSING_MAP'));});
test('unknown drug type',()=>{const o=fixture();o.DRUGS[0].type='wrong';assert.ok(run(o).findings.some(x=>x.code==='UNKNOWN_TYPE'));});
test('runtime data augmentation',()=>{const o=loadCatalog('window.APUDA_ONC={DRUGS:[]};','window.APUDA_ONC.DRUGS.push({id:"d"});');assert.equal(o.DRUGS[0].id,'d');});
test('CSV quoting and formula defense',()=>{const o=fixture();o.DRUGS[0].ko='=1+1';o.DRUGS[0].en='a"b';const s=toCsv(run(o).drugRows);assert.ok(s.includes("\"'=1+1\""));assert.ok(s.includes('"a""b"'));});
test('group patterns only candidate classification',()=>{const o=fixture();o.DRUGS[0].en='Drug/Other';assert.equal(run(o).counts.namePatternReview,1);});

test('llms navigation hubs match generated source and public sitemap',async()=>{
  const {readFile}=await import('node:fs/promises');
  const [llms,sitemap,builder]=await Promise.all(['llms.txt','sitemap.xml','scripts/build-seo.mjs'].map(p=>readFile(new URL('../public-site/'+p,import.meta.url),'utf8')));
  const links=[...llms.matchAll(/\]\((https:\/\/[^)\s]+)\)/g)].map(m=>m[1]);
  const urls=new Set([...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1]));
  assert.equal(new Set(links).size,links.length);
  assert.ok(links.every(u=>urls.has(u)));
  for(const path of ['/library/drugs/','/library/biomarkers/','/library/treatment-map/','/library/regimens/']){
    assert.equal(links.filter(u=>u==='https://apuda.app'+path).length,1,path);
    assert.ok(builder.includes('mdLink(')&&builder.includes(JSON.stringify(path)),path);
  }
  assert.ok(llms.includes('전문의 검토는 완료되지 않았으며'));
  assert.ok(llms.includes('개별 약제·검사·치료의 임상 승인이나 국내 허가·급여를 증명하는 목록은 아닙니다.'));
  assert.ok(!links.some(u=>/\/library\/drugs\/\?/.test(u)));
});

test('FAQ drift classifier separates answer, source, review and shell differences',async()=>{
  const {classifyFaqDrift,summarizeFaqDrift}=await import('./discovery-faq-drift.mjs');
  const page=(answer,source,review,shell)=>shell+'<li><details id="q1"><summary><h3>Q</h3></summary><div class="answer">'+review+'<p>'+answer+'</p><div class="sources">'+source+'</div><small>notice</small></div></details></li>';
  const before=page('a','s','','header');
  assert.deepEqual(classifyFaqDrift(before,before).categories,[]);
  const changed=classifyFaqDrift(page('b','t','<p class="rv rv-draft">review</p>','changed'),before);
  assert.deepEqual(changed.categories,['ANSWER','PAGE_SHELL','REVIEW','SOURCES']);
  const rows=[{file:'library/faq/lung/index.html',...changed},{file:'library/faq/lung/topic/index.html',...changed}];
  const summary=summarizeFaqDrift(rows);
  assert.equal(summary.uniqueChangedQuestions,1);
  assert.equal(summary.pageCategories.ANSWER,2);
  assert.equal(summary.questionCategories.ANSWER,1);
  assert.equal(summary.mainPages,1);
  assert.equal(summary.topicPages,1);
});
test('FAQ drift classifier does not label unknown markup safe',async()=>{
  const {classifyFaqDrift}=await import('./discovery-faq-drift.mjs');
  assert.ok(classifyFaqDrift('<html>b</html>','<html>a</html>').categories.includes('UNPARSED_STRUCTURE'));
});

test('FAQ and guide hubs expose static related-service links',async()=>{
 const {readFile}=await import('node:fs/promises');
 const paths=['library/faq/index.html','library/first30/index.html'];
 for(const path of paths){
  const html=await readFile(new URL('../public-site/'+path,import.meta.url),'utf8');
  const blocks=[...html.matchAll(/<!-- APUDA DISCOVERY RELATED START -->[\s\S]*?<!-- APUDA DISCOVERY RELATED END -->/g)];
  assert.equal(blocks.length,1,path);
  for(const href of ['/library/drugs/','/library/biomarkers/','/library/treatment-map/','/library/regimens/']){
    assert.equal(blocks[0][0].split('href="'+href+'"').length-1,1,path+' '+href);
  }
  assert.ok(blocks[0][0].includes('환자교육용 참고자료'));
  assert.ok(blocks[0][0].includes('aria-label="관련 의료정보 탐색"'));
  assert.ok(blocks[0][0].includes(path.includes('/faq/')?'href="/library/first30/"':'href="/library/faq/"'));
 }
});
