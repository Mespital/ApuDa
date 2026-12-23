import {readFile,readdir} from 'node:fs/promises';
import {execFileSync} from 'node:child_process';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {join} from 'node:path';
// Baseline 290-video release; later additions are allowed (appended, unique, externalOnly).
const base='858eb76856569bcbca81a3937051ec4678ad34ed';
const path='public-site/assets/apuda-cancer-videos.js';
const read=p=>readFile(p,'utf8');
const old=execFileSync('git',['show',base+':'+path],{encoding:'utf8'});
const load=s=>{const window={};vm.runInNewContext(s,{window},{timeout:1000});return JSON.parse(JSON.stringify(window.ApuDaCancerVideos.catalog));};
const a=load(old),b=load(await read(path));
const ids=Object.values(b).flat().map(x=>x.id);
assert.ok(ids.length>=290,'catalog shrank below 290');assert.equal(new Set(ids).size,ids.length,'duplicate video id');assert.ok(Object.keys(b).length>=24,'catalog cancer groups shrank below 24');
for(const [slug,rows] of Object.entries(a)){const cur=b[slug]||[];assert.ok(rows.every(r=>cur.some(x=>x.id===r.id)),slug+' existing videos preserved');const idx=rows.map(r=>cur.findIndex(x=>x.id===r.id));assert.deepEqual(idx,[...idx].sort((x,y)=>x-y),slug+' existing video order preserved');}
const oldIds=new Set(Object.values(a).flat().map(x=>x.id));
const added=Object.entries(b).flatMap(([slug,rows])=>rows.filter(x=>!oldIds.has(x.id)).map(x=>({...x,slug})));
assert.ok(added.length>=160);assert.ok(added.every(x=>x.externalOnly===true&&/^[A-Za-z0-9_-]{11}$/.test(x.id)));
assert.equal(b.endometrial[0].id,'19LePl5PY0k');assert.ok(b.endometrial.some(x=>x.id==='UURzRnSiL80'));assert.ok(!ids.includes('nSybzEXOGl4'));
const sitemap=await read('public-site/sitemap.xml');
const routes=[...sitemap.matchAll(/<loc>https:\/\/apuda\.app(\/library\/faq\/endometrial\/[^<]*)<\/loc>/g)].map(x=>x[1]);
assert.equal(routes.length,8);
for(const route of routes){const p='public-site'+route+'index.html',s=await read(p);assert.equal(s.split('href="/watch/?cancer=endometrial"').length,2,p);assert.ok(s.includes('class="apuda-static-video-shortcut"'),p);}
const book='public-site/library/first30/books/14.html';assert.equal((await read(book)).split('href="/watch/?cancer=endometrial"').length,2,book);
const entry=['index.html','watch/index.html','library/faq/index.html','library/first30/index.html','library/mini/index.html'];
for(const p of entry){const s=await read('public-site/'+p);assert.equal([...s.matchAll(/\/assets\/apuda-(?:cancer-videos|video-dialog)\.js\?v=\d{8}-video\d{3}/g)].length,2,p);}
const dialog=await read('public-site/assets/apuda-video-dialog.js');assert.ok(dialog.includes("endometrial:'자궁내막암'")&&dialog.includes('endometrial:14'));
const alt=[],canonical=[],errors=[];
for(const u of [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(x=>x[1])){
 const url=new URL(u);if(url.origin!=='https://apuda.app')continue;
 const p='public-site'+url.pathname;let s,file;
 for(const candidate of [p.endsWith('/')?p+'index.html':p,p+'.html',p+'/index.html']){try{s=await read(candidate);file=candidate;break;}catch(e){if(!['ENOENT','EISDIR','ENOTDIR'].includes(e.code))throw e;}}
 if(!s){errors.push({url:u,status:'unmeasured_local'});continue;}
 for(const m of s.matchAll(/<img\b[^>]*>/gi)){if(!/\s+alt\s*=/i.test(m[0]))alt.push({file,tag:m[0].slice(0,300)});}
 const c=s.match(/<link\s+rel=["']canonical["']\s+href=["']([^"']+)["']/i)?.[1];if(c!==u)canonical.push({file,expected:u,actual:c??null});
}
console.log(JSON.stringify({status:'video_catalog_source_verified',existing:130,added:added.length,total:ids.length,groups:Object.entries(b).map(([slug,rows])=>({slug,count:rows.length})),faqLinks:routes.length,guideLinks:1,cacheEntries:entry.length,altMissing:alt,canonicalReview:canonical,unmeasured:errors,limitations:['Static HTML only; dynamic image markup requires browser validation','Canonical findings are review candidates, not automatic changes','No clinical content or actual playback verification']},null,2));
