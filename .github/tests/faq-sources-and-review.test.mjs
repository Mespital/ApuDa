import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import test from 'node:test';
import { runInNewContext } from 'node:vm';

const site = new URL('../../public-site/',import.meta.url);
const dataDir = new URL('library/faq/data/',site);
const renderer = readFileSync(new URL('assets/apuda-faq.js',site),'utf8');
const fixtureSource = { title:'가상 근거 자료', url:'https://example.test/evidence', scope:'가상 범위', checkedAt:'2026-12-05' };

function render(review, sources = { ref:fixtureSource }) {
  const helpers = ['esc','https','reviewInfo'].map(name=>{
    const parts = renderer.match(new RegExp('^  function '+name+'\\([^\\n]*\\) \\{\\n[\\s\\S]*?^  \\}', 'm'));
    assert.ok(parts, 'FAQ renderer helper not found: '+name);
    return parts[0];
  });
  return runInNewContext(helpers.join('\n')+'\nreviewInfo(item)',
    { URL, sources, item:{ review } }, { filename:'faq-source-renderer.js',timeout:1000 });
}

test('render: pending review with a source shows the link without the removed boilerplate',()=>{
  const html=render({ clinicalApproval:'pending',aiCheck:'ai-topic-source-mapped-not-line-verified',sourceRefs:['ref'] });
  assert.match(html,/<summary>근거·출처<\/summary>/);
  assert.match(html,/href="https:\/\/example\.test\/evidence"/);
  assert.doesNotMatch(html,/검토 상태: 출처 연결 · 전문의 검토 전|전문의 검토 완료/);
});
test('render: an AI draft label does not imply specialist approval',()=>{
  const html=render({ clinicalApproval:'pending',aiCheck:'ai-editorial-draft-not-independently-reviewed',sourceRefs:['ref'] });
  assert.match(html,/AI 정리 초안 · 전문의 검토 전/);
  assert.doesNotMatch(html,/전문의 검토 완료/);
});
test('render: an explicitly approved synthetic fixture displays its approval',()=>{
  assert.match(render({ clinicalApproval:'approved',sourceRefs:['ref'] }),/전문의 검토 완료/);
});
test('render: missing review metadata or a source ID never invents a citation or approval',()=>{
  for(const review of [undefined,{ sourceRefs:['missing'] }]){
    const html=render(review);
    assert.match(html,/개별 출처 링크가 없습니다/);
    assert.doesNotMatch(html,/<a href=|전문의 검토 완료/);
  }
});
test('render: the evidence URL, date and new-tab cue are visible and external links are isolated',()=>{
  const html=render({sourceRefs:['ref']});
  assert.match(html,/target="_blank" rel="noopener noreferrer"/);
  assert.match(html,/<span class="faq-new-tab">\(새 탭\)<\/span><\/a>/);
  assert.match(html,/확인 2026-12-05/);
  assert.match(html,/가상 근거 자료/);
});
test('common safety sources announce the new tab and suppress the referrer', () => {
  const faqPage = readFileSync(new URL('library/faq/index.html', site), 'utf8');
  const safetySources = faqPage.match(/<details class="safety-sources">[^\n]*?<\/details>/)?.[0];
  assert.ok(safetySources, 'common safety sources missing');
  const links = safetySources.match(/<a\s[^<]*>[\s\S]*?<\/a>/g) || [];
  assert.equal(links.length, 3);
  for (const link of links) {
    assert.match(link, /target="_blank" rel="noopener noreferrer"/);
    assert.match(link, /<span class="faq-new-tab">\(새 탭\)<\/span><\/a>/);
  }
});
test('render: non-HTTPS sources are not shown as clickable evidence',()=>{
  const html=render({sourceRefs:['ref']},{ref:{...fixtureSource,url:'http://example.test/evidence'}});
  assert.match(html,/개별 출처 링크가 없습니다/);
  assert.doesNotMatch(html,/<a href=/);
});

test('published FAQ data: every source reference resolves and real approval is not inferred',()=>{
  const files=readdirSync(dataDir).filter(name=>name.endsWith('.json'));
  assert.equal(files.length,30);
  let items=0;
  for(const name of files){
    const faq=JSON.parse(readFileSync(new URL(name,dataDir),'utf8'));
    assert.equal(faq.slug+'.json',name);
    assert.equal(faq.items.length,100,name);
    assert.ok(faq.clinicalApproval===undefined || faq.clinicalApproval==='pending',name+' claims clinical approval');
    for(const item of faq.items){
      const label=faq.slug+' #'+item.n;
      assert.equal(item.review?.clinicalApproval,'pending',label+' claims unrecorded clinical approval');
      assert.ok(Array.isArray(item.review.sourceRefs),label+' has no reference list');
      assert.ok(item.review.sourceRefs.length>0,label+' lacks an individual evidence source');
      for(const ref of item.review.sourceRefs){
        const source=faq.sources?.[ref];
        assert.ok(source && typeof source.url==='string',label+' references missing source '+ref);
        assert.equal(new URL(source.url).protocol,'https:',label+' non-HTTPS source '+ref);
      }
      items++;
    }
  }
  assert.equal(items,3000);
});

/** Verified publisher redirects. Keep checks offline. */
const retiredSourceReplacements = new Map([
  ['https://www.cancer.org/cancer/types/kidney-cancer/detection-diagnosis-staging/detection.html', 'https://www.cancer.org/cancer/types/kidney-cancer/detection-diagnosis-staging.html'],
  ['https://cancer.gov/about-cancer/diagnosis-staging/diagnosis/pathology-reports-fact-sheet', 'https://www.cancer.gov/about-cancer/diagnosis-staging/diagnosis/pathology-reports-fact-sheet'],
  ['https://www.cancer.org/cancer/diagnosis-staging/tests/biopsy-and-cytology-tests/understanding-your-pathology-report', 'https://www.cancer.org/cancer/diagnosis-staging/tests/pathology-reports.html'],
  ['https://www.cancer.org/cancer/types/breast-cancer/screening-tests-and-early-detection/mammograms/what-does-the-doctor-look-for-on-a-mammogram.html', 'https://www.cancer.org/cancer/types/breast-cancer/screening-tests-and-early-detection/mammograms.html'],
  ['https://cancer.org/cancer/bile-duct-cancer/detection-diagnosis-staging/detection.html', 'https://www.cancer.org/cancer/types/bile-duct-cancer/detection-diagnosis-staging.html'],
  ['https://uspreventiveservicestaskforce.org/uspstf/recommendation/pancreatic-cancer-screening', 'https://www.uspreventiveservicestaskforce.org/uspstf/recommendation/pancreatic-cancer-screening'],
  ['https://www.cancer.org/cancer/managing-cancer/side-effects/eating-problems/weight-changes.html', 'https://www.cancer.org/cancer/side-effects/eating-problems/weight-changes.html'],
  ['https://cancer.gov/about-cancer/treatment/side-effects/cardiopulmonary-pdq', 'https://www.cancer.gov/about-cancer/treatment/side-effects/cardiopulmonary-pdq'],
  ['https://www.cancer.gov/about-cancer/treatment/side-effects/nausea', 'https://www.cancer.gov/about-cancer/treatment/side-effects/nausea-vomiting'],
  ['https://cancer.gov/about-cancer/treatment/side-effects/fatigue/fatigue-pdq', 'https://www.cancer.gov/about-cancer/treatment/side-effects/fatigue'],
  ['https://cancer.gov/about-cancer/treatment/side-effects/sleep-problems', 'https://www.cancer.gov/about-cancer/treatment/side-effects/sleep-problems'],
  ['https://www.cancer.gov/types/pancreatic/patient/pancreatic-treatment-pdq', 'https://www.cancer.gov/types/pancreatic/treatment'],
  ['https://www.macmillan.org.uk/cancer-information-and-support/kidney-cancer/mdt', 'https://www.macmillan.org.uk/cancer-information-and-support/treatment/your-treatment-options/your-multidisciplinary-team-mdt'],
  ['https://www.cancer.org/cancer/types/kidney-cancer/after-treatment/follow-up.html', 'https://www.cancer.org/cancer/types/kidney-cancer/after-treatment.html'],
  ['https://cancer.gov/about-cancer/treatment/side-effects/sexuality-women', 'https://www.cancer.gov/about-cancer/treatment/side-effects/sexuality-women'],
  ['https://www.cancer.org/cancer/managing-cancer/side-effects/pain/opioid-pain-medicines-for-cancer-pain.html', 'https://www.cancer.org/cancer/side-effects/pain/opioid-pain-medicines-for-cancer-pain.html'],
  ['https://www.cancer.org/cancer/types/breast-cancer/living-as-a-breast-cancer-survivor/follow-up-care-after-breast-cancer-treatment.html', 'https://www.cancer.org/cancer/types/breast-cancer/living-as-a-breast-cancer-survivor.html'],
  ['https://www.cancer.org/cancer/types/bile-duct-cancer/after-treatment/follow-up.html', 'https://www.cancer.org/cancer/types/bile-duct-cancer/after-treatment.html'],
  ['https://www.cancer.org/cancer/kidney-cancer/detection-diagnosis-staging/how-diagnosed.html', 'https://www.cancer.org/cancer/types/kidney-cancer/detection-diagnosis-staging/how-diagnosed.html'],
]);

function sourcePathKey(value) {
  const url = new URL(value);
  // Ignore marketing queries and anchors, but keep the hostname: some
  // retired addresses differ from their replacements only by "www".
  return url.origin + url.pathname.replace(/\/+$/, '');
}

const retiredPaths = new Map(
  Array.from(retiredSourceReplacements, ([retired, replacement]) => [sourcePathKey(retired), replacement])
);

test('retired-source matching flags variants without blocking replacement URLs', () => {
  for (const [retired, replacement] of retiredSourceReplacements) {
    assert.equal(retiredPaths.get(sourcePathKey(retired + '/?utm_source=faq#content')), replacement);
    assert.equal(retiredPaths.get(sourcePathKey(replacement)), undefined);
  }
  assert.equal(retiredPaths.get(sourcePathKey('https://example.test/same-path-not-retired')), undefined);
});

test('published FAQ data: do not reintroduce known retired evidence URLs', () => {
  for (const name of readdirSync(dataDir).filter(name => name.endsWith('.json'))) {
    const faq = JSON.parse(readFileSync(new URL(name, dataDir), 'utf8'));
    for (const [id, source] of Object.entries(faq.sources || {})) {
      const replacement = retiredPaths.get(sourcePathKey(source.url));
      assert.ok(!replacement, `${name} source ${id} uses retired URL ${source.url}; use ${replacement}`);
    }
  }
});

test('shared FAQ URL exposes only the public cancer slug and question number', () => {
  const fn = renderer.match(/^  function questionLink\([^\n]*\) \{\n[\s\S]*?^  \}/m)?.[0];
  assert.ok(fn, 'questionLink helper not found');
  const link = (slug, number) => runInNewContext(fn + '\nquestionLink(slug, number)', { URL, slug, number });
  assert.equal(link('lung', 18), 'https://apuda.app/library/faq/?cancer=lung#q18');
  assert.equal(link('lung&search=private', 18), '');
  assert.equal(link('lung', '18#bad'), '');
  assert.equal(link('lung', 0), '');
});

test('shared arrivals resolve only existing FAQ question anchors', () => {
  const fn = renderer.match(/^  function findQuestionForHash\([^\n]*\) \{\n[\s\S]*?^  \}/m)?.[0];
  assert.ok(fn, 'findQuestionForHash helper not found');
  const expected = { n: 18 };
  const questions = [{ n: 1 }, expected, { n: 62 }];
  const find = hash => runInNewContext(fn + '\nfindQuestionForHash(hash, questions)', { hash, questions });
  assert.equal(find('#q18'), expected);
  for (const hash of ['', '#faq-questions', '#q0', '#q999', '#q<bad>', '#q18?extra=1']) {
    assert.equal(find(hash), null);
  }
});

test('FAQ search normalizes supported spacing and preserves literal independent tokens', () => {
  const names = ['esc', 'faqSearchText', 'faqSearchWords', 'faqHighlightWord', 'highlight'];
  const helpers = names.map(name => {
    const fn = renderer.match(new RegExp('^  function '+name+'\\([^\\n]*\\) \\{\\n[\\s\\S]*?^  \\}', 'm'))?.[0];
    assert.ok(fn, 'missing helper '+name);
    return fn;
  });
  const run = (code, locals) => runInNewContext(helpers.join('\n')+'\n'+code, locals);
  for (const [joined, spaced] of [['조직검사','조직 검사'],['항암치료','항암 치료'],['ct검사','CT 검사'],['mri검사','MRI 검사']]) {
    assert.equal(run('faqSearchText(input)', { input:spaced }), joined);
    assert.equal(run('faqSearchText(input)', { input:joined }), joined);
    assert.equal(run('highlight(value)', { term:joined, value:spaced }), '<mark>'+spaced+'</mark>');
    assert.equal(run('highlight(value)', { term:spaced, value:joined }), '<mark>'+joined+'</mark>');
  }
  assert.equal(run('faqSearchWords(input).join("|")', { input:'폐암  재발 신호' }), '폐암|재발|신호');
  assert.equal(run('highlight(value)', { term:'C++ [검사] <b>', value:'C++ [검사] <b>' }), '<mark>C++</mark> <mark>[검사]</mark> <mark>&lt;b&gt;</mark>');
});

test('FAQ search distinguishes category exclusion, true misses and blank input', () => {
  const names = ['faqSearchText', 'faqSearchWords', 'faqSearchResults'];
  const helpers = names.map(name => {
    const fn = renderer.match(new RegExp('^  function '+name+'\\([^\\n]*\\) \\{\\n[\\s\\S]*?^  \\}', 'm'))?.[0];
    assert.ok(fn, 'missing helper '+name);
    return fn;
  });
  const items = [
    { n:1, q:'조직검사가 필요한가요?', a:'결과를 확인하세요.', category:'diagnosis' },
    { n:2, q:'결과를 언제 설명하나요?', a:'조직 검사 결과입니다.', category:'diagnosis' },
    { n:3, q:'진료를 어떻게 준비하나요?', a:'일정을 메모하세요.', category:'treatment' }
  ];
  const find = (search, category) => JSON.parse(runInNewContext(
    helpers.join('\n') + '\nJSON.stringify(faqSearchResults(items, faqSearchWords(search), item => !category || item.category === category))',
    { items, search, category }
  ));
  assert.deepEqual(find('조직 검사','treatment'), { visible:[], otherCount:2 });
  assert.deepEqual(find('조직 검사',''), { visible:items.slice(0,2), otherCount:0 });
  assert.deepEqual(find('조직검사 결과','diagnosis'), { visible:items.slice(0,2), otherCount:0 });
  assert.deepEqual(find('조직검사 일정','diagnosis'), { visible:[], otherCount:0 });
  assert.deepEqual(find('   ','treatment'), { visible:[items[2]], otherCount:0 });
});
