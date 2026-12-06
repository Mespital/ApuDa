import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { runInNewContext } from 'node:vm';

const site = new URL('../../public-site/', import.meta.url);
const read = p => readFileSync(new URL(p,site),'utf8');
const window = {};
runInNewContext(read('assets/apuda-first30-catalog.js'),{window});
runInNewContext(read('assets/apuda-cancer-videos.js'),{window});
const dialogWindow = { ...window, addEventListener() {} };
runInNewContext(read('assets/apuda-video-dialog.js'),{window:dialogWindow,document:{addEventListener(){}}});
const catalog = window.ApuDaCancerVideos.catalog;
const ids = Object.values(catalog).flat().map(item => item.id);

test('all video entries have unique IDs and a matching selectable cancer guide', () => {
  assert.equal(new Set(ids).size,ids.length);
  assert.deepEqual(Object.keys(dialogWindow.ApuDaVideoDialog.names),Object.keys(catalog));
  for(const [slug, videos] of Object.entries(catalog)){
    assert.ok(window.ApuDaFirst30Catalog.get(slug)?.hasFaq,slug);
    assert.ok(!videos[0].short,slug);
    assert.ok(videos.every(video => /^[A-Za-z0-9_-]{11}$/.test(video.id)),slug);
  }
});
test('new editions and shorts are accessible without replacing legacy videos', () => {
  const first = {lung:'eNAIVxDwTyY',melanoma:'T4wOvr_Bnoc',brain:'kk3R5BO7avg',myeloma:'MgVTVKsol3s',aml:'cv0EnjOR9ho',all:'xxyhLIljklo'};
  for(const [slug,id] of Object.entries(first)){
    assert.ok(catalog[slug].some(x=>x.id===id));
    const html=window.ApuDaCancerVideos.html(slug);
    assert.match(html, /<details class="apuda-video-episodes"><summary>짧은 영상/);
    assert.ok(html.includes('cancer='+slug+'&amp;v='+id));
  }
  assert.ok(!catalog.lung.find(x=>x.id==='RkS8stwpToo').externalOnly);
  assert.ok(catalog.brain.every(x=>x.externalOnly));
  assert.ok(ids.includes('RkS8stwpToo'));
  assert.ok(ids.includes('uQMww0h7paU'));
  assert.ok(!ids.includes('nSybzEXOGl4'), 'bone sarcoma is not a soft-tissue listing');
  assert.equal(catalog.sarcoma.filter(x=>x.short).length,9);
  assert.equal(Object.values(catalog).flat().filter(x=>x.short).length,89);
});
