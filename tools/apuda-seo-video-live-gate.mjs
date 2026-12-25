// Read-only video metadata and resource gate. No user data, auth or playback claims.
import {readFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
const root=new URL('../',import.meta.url);
const input=JSON.parse(await readFile(new URL('tools/apuda-growth/youtube-catalog-reconciliation-20261207.json',root),'utf8'));
const selected=input.candidates.filter(v=>v.explicitTitleGroups.length===1&&['cml','hodgkin'].includes(v.explicitTitleGroups[0]));
assert.equal(selected.length,12);
const normalize=s=>String(s??'').normalize('NFKC').replace(/\s+/g,' ').trim();
function matchTitle(expected,actual,slug){
 const a=normalize(actual),e=normalize(expected);
 if(!a)return false;
 const ep=e.match(/^EP\s*(\d+)/i);
 const actualEp=a.match(/^EP\s*(\d+)/i);
 const disease=slug==='cml'?/만성\s*골수성\s*백혈병|\bCML\b/i:/호지킨\s*림프종|\bHL\b/i;
 return disease.test(a)&&(ep?!!actualEp&&Number(ep[1])===Number(actualEp[1]):!actualEp);
}
if(process.argv.includes('--self-test')){
 assert.ok(matchTitle('Ep01 호지킨림프종HL','EP01 호지킨림프종 HL','hodgkin'));
 assert.ok(matchTitle('Ep09 만성골수성백혈병CML','EP09 만성골수성백혈병 CML','cml'));
 assert.ok(!matchTitle('Ep09 만성골수성백혈병CML','EP08 만성골수성백혈병 CML','cml'));
 assert.ok(!matchTitle('EP01 호지킨림프종','EP01 비소세포폐암','hodgkin'));
 assert.ok(matchTitle('ApuDa 만성골수성백혈병CML 치료의 결정','ApuDa 만성골수성백혈병 CML 치료의 결정','cml'));
 assert.ok(!matchTitle('ApuDa 만성골수성백혈병CML 치료의 결정','Ep01 만성골수성백혈병 CML','cml'));
 console.log(JSON.stringify({fixturesPassed:6}));process.exit(0);
}
const results=[];
for(const v of selected){
 assert.match(v.id,/^[A-Za-z0-9_-]{11}$/);
 assert.equal(v.url,'https://www.youtube.com/watch?v='+v.id);
 const slug=v.explicitTitleGroups[0];
 try{
 const u='https://www.youtube.com/oembed?format=json&url='+encodeURIComponent(v.url);
 const r=await fetch(u,{redirect:'error',signal:AbortSignal.timeout(10000)});
 if(!r.ok){await r.body?.cancel();results.push({id:v.id,slug,http:r.status,status:'metadata_unverified'});continue;}
 const j=await r.json();
 const titleMatches=matchTitle(v.title,j.title,slug);
 const authorUrl=String(j.author_url??'');
 const channelExact=authorUrl.replace(/\/$/,'')==='https://www.youtube.com/channel/UC2UFPnwdcsTZMnEm15EMqIA';
 const authorBrand=/apuda|아프다/i.test(j.author_name??'');
 results.push({id:v.id,slug,http:r.status,title:j.title,author:j.author_name,authorUrl,titleMatches,channelExact,authorBrand,status:titleMatches&&(channelExact||authorBrand)?'metadata_pass':'metadata_review'});
 }catch(e){results.push({id:v.id,slug,status:'unmeasured',error:String(e.cause?.code??e.name).slice(0,80)});}
}
const resources=[];
for(const [slug,vol] of [['cml',27],['hodgkin',28]]){
 for(const path of ['/library/faq/'+slug+'/','/library/first30/books/'+vol]){
 try{const url='https://apuda.app'+path;const r=await fetch(url,{redirect:'error',signal:AbortSignal.timeout(10000)});const html=r.ok?await r.text():'';const canonical=html.match(/<link\s+rel=["']canonical["']\s+href=["']([^"']+)["']/i)?.[1];resources.push({slug,path,http:r.status,canonicalMatches:canonical===url,status:r.ok&&canonical===url?'pass':'review'});}catch(e){resources.push({slug,path,status:'unmeasured',error:String(e.cause?.code??e.name).slice(0,80)});}
 }
}
console.log(JSON.stringify({status:'read_only_release_gate',checkedAt:new Date().toISOString(),metadataPassed:results.filter(x=>x.status==='metadata_pass').length,required:12,resourcePassed:resources.filter(x=>x.status==='pass').length,resourcesRequired:4,results,resources,held:[{id:'nSybzEXOGl4',reason:'Bone sarcoma/Ewing scope is not equivalent to soft-tissue sarcoma FAQ; needs separate clinical scope review'}],limitations:['oEmbed availability and metadata are not proof of actual playback or complete medical content review','Author brand match is not exact channel identity; connected Metricool inventory is primary provenance','No public changes or deployment']},null,2));
