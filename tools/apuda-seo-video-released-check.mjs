// Verify the already-released source without regenerating or modifying it.
import {readFile} from 'node:fs/promises';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
const root=new URL('../',import.meta.url);
const read=p=>readFile(new URL(p,root),'utf8');
const blob=s=>createHash('sha1').update('blob '+Buffer.byteLength(s)+'\0').update(s).digest('hex');
const catalog=await read('public-site/assets/apuda-cancer-videos.js'),dialog=await read('public-site/assets/apuda-video-dialog.js');
assert.equal(blob(catalog),'49fbbb66d94be935d81a5b92c4e32ec5617be0f6');
assert.equal(blob(dialog),'2b01f07c537fa159559f72b90e3301fc5d178083');
const context={window:{addEventListener(){}},document:{addEventListener(){}}};
vm.runInNewContext(catalog,context,{timeout:1000});vm.runInNewContext(dialog,context,{timeout:1000});
const api=context.window.ApuDaCancerVideos;
const ids=Object.values(api.catalog).flat().map(v=>v.id);
assert.equal(ids.length,130);assert.equal(new Set(ids).size,130);assert.equal(Object.keys(api.catalog).length,23);
assert.equal(api.items('cml').length,11);assert.equal(api.items('hodgkin').length,1);assert.ok(!ids.includes('nSybzEXOGl4'));
const evidence=JSON.parse(await read('tools/apuda-growth/youtube-catalog-reconciliation-20261207.json'));
const selected=evidence.candidates.filter(v=>v.explicitTitleGroups.length===1&&['cml','hodgkin'].includes(v.explicitTitleGroups[0]));
assert.equal(selected.length,12);
for(const v of selected){const row=api.items(v.explicitTitleGroups[0]).find(x=>x.id===v.id);assert.ok(row?.externalOnly);}
const pages=[];
for(const [slug,vol] of [['cml',27],['hodgkin',28]]){
 for(const p of ['public-site/library/faq/'+slug+'/index.html','public-site/library/first30/books/'+vol+'.html']){
 assert.ok((await read(p)).includes('href="/watch/?cancer='+slug+'"'),p);pages.push(p);
 }
}
for(const p of ['public-site/index.html','public-site/watch/index.html','public-site/library/faq/index.html','public-site/library/first30/index.html','public-site/library/mini/index.html']){
 assert.ok((await read(p)).includes('20261207-video130'),p);pages.push(p);
}
console.log(JSON.stringify({status:'released_source_verified',videos:ids.length,groups:Object.keys(api.catalog).length,addedVideos:12,checkedPages:pages.length,held:'nSybzEXOGl4',limitations:['Source verification only; separate public readback and video metadata gate','No file edits or deployment']},null,2));
