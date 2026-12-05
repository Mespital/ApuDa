import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { runInNewContext } from 'node:vm';

const window = {};
runInNewContext(readFileSync(new URL('../../public-site/assets/apuda-first30-catalog.js',import.meta.url),'utf8'),
  { window }, { filename:'apuda-first30-catalog.js',timeout:1000 });
const catalog = window.ApuDaFirst30Catalog;
const books = Array.from(catalog.books);
const matches = query => books.filter(book => catalog.matches(book.slug,book.name,query)).map(book => book.slug);
const guide = vol => '/library/first30/books/' + String(vol).padStart(2,'0');

// Existing publication order. Moving a guide deliberately requires updating this contract.
const expected = [
  ['breast','유방암'],['lung','폐암'],['stomach','위암'],['colorectal','대장암'],
  ['thyroid','갑상선암'],['kidney','신장암'],['prostate','전립선암'],['pancreas','췌장암'],
  ['biliary','담도암'],['liver','간암'],['lymphoma','림프종'],['cervical','자궁경부암'],
  ['ovarian','난소암'],['endometrial','자궁내막암'],['esophageal','식도암'],['bladder','방광암'],
  ['testicular','고환암'],['oral','구강암'],['laryngeal','후두암'],['nasopharyngeal','비인두암'],
  ['melanoma','악성 흑색종'],['sarcoma','연부조직육종'],['brain','성인 악성 뇌종양'],['myeloma','다발성골수종'],
  ['aml','급성골수성백혈병'],['all','급성림프모구백혈병'],['cml','만성골수성백혈병'],['hodgkin','호지킨림프종'],
  ['pcnsl','원발성 중추신경계 림프종'],['cup','원발불명암'],
];
test('there are 30 unique published guide destinations',()=>{
  assert.equal(books.length,30);
  assert.equal(new Set(books.map(book=>book.slug)).size,30);
  assert.equal(new Set(books.map(book=>book.href)).size,30);
});
expected.forEach(([slug,name],i)=>test('guide identity: '+name,()=>{
  const record=catalog.get(slug);
  assert.equal(record?.name,name);
  assert.equal(record?.vol,i+1);
  assert.equal(record?.href,guide(i+1));
  assert.ok(matches(name).includes(slug));
}));

const aliases=[
  ['교모세포종(GBM)','brain','교모세포종을 포함한 성인 악성 뇌종양 안내'],
  [' 교모세포종（ＧＢＭ） ','brain','교모세포종을 포함한 성인 악성 뇌종양 안내'],
  ['비소세포폐암(NSCLC)','lung','비소세포폐암을 포함한 폐암 안내'],
  ['담관암','biliary','담관암을 포함한 담도암 안내'],
  ['급성골수성백혈병(AML)','aml',''],
  ['급성림프모구백혈병(ALL)','all',''],
  ['만성골수성백혈병(CML)','cml',''],
  ['PCNSL','pcnsl',''],
];
for(const [query,slug,label] of aliases)test('controlled alias: '+query,()=>{
  assert.deepEqual(matches(query),[slug]);
  assert.equal(catalog.scopeLabel(slug,query),label);
  assert.equal(catalog.generalGuide(query),null);
});

for(const query of ['교모세포종(AML)','급성골수성백혈병(GBM)','만성골수성백혈병(ALL)','삼중음성유방암(GBM)','교모세포종(TNBC)']){
  test('mismatched diagnosis and acronym: '+query,()=>{
    assert.deepEqual(matches(query),[]);
    assert.equal(catalog.generalGuide(query),null);
  });
}
for(const query of ['삼중음성유방암','TNBC','삼중음성유방암(TNBC)','triple-negative breast cancer']){
  test('separate general guide, not a dedicated match: '+query,()=>{
    assert.deepEqual(matches(query),[]);
    assert.equal(catalog.generalGuide(query)?.slug,'breast');
    assert.equal(catalog.generalGuide(query)?.href,guide(1));
  });
}
test('unknown terms have no medical guide suggestion',()=>{
  assert.deepEqual(matches('알 수 없는 가상 병명'),[]);
  assert.equal(catalog.generalGuide('알 수 없는 가상 병명'),null);
});
