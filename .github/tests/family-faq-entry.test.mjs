import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { runInNewContext } from 'node:vm';

const site = new URL('../../public-site/', import.meta.url);
const read = path => readFileSync(new URL(path,site),'utf8');
const faq = read('library/faq/index.html');
const family = read('family/index.html');
const script = read('assets/apuda-faq.js');
const books = [
  {slug:'breast',name:'유방암',hasFaq:true,href:'/library/first30/books/01'},
  {slug:'lung',name:'폐암',hasFaq:true,href:'/library/first30/books/02'},
  {slug:'aml',name:'급성골수성백혈병',hasFaq:true,href:'/library/first30/books/25'}
];
const tick=()=>new Promise(resolve=>setImmediate(resolve));

function visit(q='') {
  const events={}, get = id => elements[id] ??= {
    hidden:true, innerHTML:'', textContent:'', value:'',
    addEventListener(event,cb){events[id+':'+event]=cb;}
  };
  const elements={}, requests=[];
  const w={ ApuDaFirst30Catalog:{books,get:slug=>books.find(row=>row.slug===slug)}, addEventListener(){}, removeEventListener(){} };
  const place = new URL('https://apuda.app/library/faq/'+q);
  const location = {search:place.search, hash:place.hash};
  const fetch = url => { requests.push(url); return Promise.reject(new Error('synthetic offline')); };
  runInNewContext(script.replace('  function copyQuestionLink(button) {','  global.checkQuestionLink = questionLink;\n  function copyQuestionLink(button) {'), {
    window:w,document:{getElementById:get,querySelector:()=>null,addEventListener(){},removeEventListener(){}},
    location,URL,URLSearchParams,fetch
  });
  return {get,events,requests,w,location};
}

test('family card links to the FAQ entry with a fixed return and stable canonical', () => {
  assert.match(family,/id="cancer"[^>]*>[\s\S]*?href="\/library\/faq\/\?from=family"/);
  assert.match(faq,/id="faq-family-return"[^>]* hidden><a href="\/family\/#cancer">/);
  assert.match(faq,/rel="canonical" href="https:\/\/apuda\.app\/library\/faq\/"/);
});

test('family entry starts with no guessed cancer and no data request', () => {
  const p=visit('?from=family');
  assert.equal(p.get('faq-family-return').hidden,false);
  assert.equal(p.get('title').textContent,'암종별 FAQ');
  assert.doesNotMatch(p.get('cancerSelect').innerHTML,/ selected/);
  assert.equal(p.requests.length,0);
});

test('chips and select preserve family entry over cancer changes', async () => {
  const p=visit('?from=family');
  assert.match(p.get('cancers').innerHTML,/href="\?cancer=lung&amp;from=family"/);
  p.get('cancerSelect').value='lung';p.events['cancerSelect:change']();
  assert.equal(p.location.href,'?cancer=lung&from=family');
  const lung=visit(p.location.href);
  await tick();
  assert.equal(lung.get('faq-family-return').hidden,false);
  assert.equal(lung.get('faq-guide-link').href,'/library/first30/books/02');
  assert.match(lung.get('faq').innerHTML,/retryFaq/);
  lung.get('cancerSelect').value='aml';lung.events['cancerSelect:change']();
  assert.equal(lung.location.href,'?cancer=aml&from=family');
});

test('direct, unrelated and repeated from markers retain existing behavior', async () => {
  const plain=visit();
  assert.equal(plain.requests[0],'./data/breast.json');
  for (const q of ['?cancer=lung','?cancer=lung&from=external','?cancer=lung&from=family&from=other']){
    const p=visit(q);
    assert.equal(p.get('faq-family-return').hidden,true);
    assert.doesNotMatch(p.get('cancers').innerHTML,/from=family/);
    assert.equal(p.requests[0],'./data/lung.json');
  }
  await tick();
});

test('an unsupported cancer keeps the family return and recovery controls', () => {
  const p=visit('?cancer=not-a-cancer&from=family');
  assert.equal(p.get('faq-family-return').hidden,false);
  assert.equal(p.get('title').textContent,'암종을 확인해 주세요');
  assert.equal(p.requests.length,0);
});

test('share links include only cancer and question, not the entry marker', async () => {
  const p=visit('?cancer=lung&from=family');
  assert.equal(p.w.checkQuestionLink('lung',18),'https://apuda.app/library/faq/?cancer=lung#q18');
  await tick();
});
