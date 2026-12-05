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
test('render: the evidence URL and date are visible and external links are isolated',()=>{
  const html=render({sourceRefs:['ref']});
  assert.match(html,/target="_blank" rel="noopener"/);
  assert.match(html,/확인 2026-12-05/);
  assert.match(html,/가상 근거 자료/);
});
test('render: non-HTTPS sources are not shown as clickable evidence',()=>{
  const html=render({sourceRefs:['ref']},{ref:{...fixtureSource,url:'http://example.test/evidence'}});
  assert.match(html,/개별 출처 링크가 없습니다/);
  assert.doesNotMatch(html,/<a href=/);
});

test('published FAQ data: every source reference resolves and real approval is not inferred',()=>{
  const files=readdirSync(dataDir).filter(name=>name.endsWith('.json'));
  assert.equal(files.length,30);
  let items=0,withoutSource=0;
  for(const name of files){
    const faq=JSON.parse(readFileSync(new URL(name,dataDir),'utf8'));
    assert.equal(faq.slug+'.json',name);
    assert.equal(faq.items.length,100,name);
    assert.ok(faq.clinicalApproval===undefined || faq.clinicalApproval==='pending',name+' claims clinical approval');
    for(const item of faq.items){
      const label=faq.slug+' #'+item.n;
      assert.equal(item.review?.clinicalApproval,'pending',label+' claims unrecorded clinical approval');
      assert.ok(Array.isArray(item.review.sourceRefs),label+' has no reference list');
      if(item.review.sourceRefs.length===0)withoutSource++;
      for(const ref of item.review.sourceRefs){
        const source=faq.sources?.[ref];
        assert.ok(source && typeof source.url==='string',label+' references missing source '+ref);
        assert.equal(new URL(source.url).protocol,'https:',label+' non-HTTPS source '+ref);
      }
      items++;
    }
  }
  assert.equal(items,3000);
  // Preserve, but do not increase, the original backlog of items without per-question sources.
  assert.ok(withoutSource<=6,withoutSource+' items lack individual evidence');
});
