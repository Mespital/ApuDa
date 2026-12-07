// Read-only verification of existing uploads before catalog changes.
import {readFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
const root=new URL('../',import.meta.url);
const d=JSON.parse(await readFile(new URL('tools/apuda-growth/youtube-expanded-candidates-20261207.json',root),'utf8'));
assert.equal(d.selected.length,160);
assert.equal(new Set(d.selected.map(x=>x.id)).size,d.selected.length);
const norm=s=>String(s??'').normalize('NFKC').replace(/\s+/g,' ').trim();
const allowedAuthor=s=>['https://www.youtube.com/@apudakorea','https://www.youtube.com/channel/uc2ufpnwdcsztnem15emqia'].includes(String(s??'').toLowerCase().replace(/\/$/,''));
async function check(x){
 assert.match(x.id,/^[A-Za-z0-9_-]{11}$/);assert.equal(x.url,'https://www.youtube.com/watch?v='+x.id);
 try{
 const r=await fetch('https://www.youtube.com/oembed?format=json&url='+encodeURIComponent(x.url),{redirect:'error',signal:AbortSignal.timeout(12000)});
 if(!r.ok){await r.body?.cancel();return {...x,http:r.status,status:'http_review'};}
 const j=await r.json();const titleMatches=norm(x.title)===norm(j.title),authorMatches=allowedAuthor(j.author_url);
 return {...x,http:r.status,actualTitle:j.title,authorUrl:j.author_url,titleMatches,authorMatches,status:titleMatches&&authorMatches?'pass':'review'};
 }catch(e){return {...x,status:'unmeasured',error:String(e.cause?.code??e.name).slice(0,80)};}
}
const results=[];
for(let i=0;i<d.selected.length;i+=8)results.push(...await Promise.all(d.selected.slice(i,i+8).map(check)));
const resources=[];
for(const path of ['/library/faq/endometrial/','/library/first30/books/14']){
 try{const u='https://apuda.app'+path;const r=await fetch(u,{redirect:'error',signal:AbortSignal.timeout(12000)});const s=r.ok?await r.text():'';const canonical=s.match(/<link\s+rel=["']canonical["']\s+href=["']([^"']+)["']/i)?.[1];resources.push({path,http:r.status,canonical,status:r.ok&&canonical===u?'pass':'review'});}catch(e){resources.push({path,status:'unmeasured',error:String(e.cause?.code??e.name).slice(0,80)});}
}
console.log(JSON.stringify({checkedAt:new Date().toISOString(),required:d.selected.length,passed:results.filter(x=>x.status==='pass').length,resources,results,limitations:['Metadata only, not video playback, duration or clinical content review','No site write or deployment']},null,2));
