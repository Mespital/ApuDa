// Read-only public link preflight. No credentials, cookies, client-side JS or deployment.
import {readFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
const root=new URL('../',import.meta.url);
const pilotIds=[12,221,267,327,391,439,755,691,625,561,497,165,45];
function allowed(input,slug){
  const u=new URL(input);
  return u.origin==='https://apuda.app'&&!u.username&&!u.password&&!u.hash&&u.pathname==='/library/faq/'+slug+'/';
}
function inspect(html,expected){
  const canonical=[...html.matchAll(/<link\b[^>]*>/gi)].filter(m=>/\brel\s*=\s*["']canonical["']/i.test(m[0])).map(m=>m[0].match(/\bhref\s*=\s*["']([^"']+)["']/i)?.[1]??null);
  const title=html.match(/<title\b[^>]*>([^<]+)<\/title>/i)?.[1]?.trim()??null;
  return {canonicalMatches:canonical.length===1&&canonical[0]===expected,titlePresent:!!title,faqTitle:/FAQ|100문항|자주 묻는 질문/i.test(title??'')};
}
function selfTest(){
  const u='https://apuda.app/library/faq/lung/';
  const h='<html><title>폐암 FAQ</title><link rel="canonical" href="'+u+'"></html>';
  const x=inspect(h,u);
  const t=[allowed(u,'lung'),allowed(u+'?utm_source=blog','lung'),!allowed('https://example.com/library/faq/lung/','lung'),!allowed(u,'breast'),!allowed(u+'#x','lung'),x.canonicalMatches,x.titlePresent,x.faqTitle,!inspect(h.replace('canonical','alternate'),u).canonicalMatches,!inspect(h+h,u).canonicalMatches,!inspect('<title>Page not found</title>',u).faqTitle,!allowed('https://user@apuda.app/library/faq/lung/','lung')];
  assert.ok(t.every(Boolean));return t.length;
}
async function get(url,slug,expected){
  let current=url,redirects=0;
  try{
    while(redirects<=3){
      if(!allowed(current,slug))return {status:'unsafe_or_unexpected_redirect',redirects};
      const response=await fetch(current,{redirect:'manual',signal:AbortSignal.timeout(12000),headers:{Accept:'text/html','User-Agent':'ApuDa-public-link-CI/1.0'}});
      const status=response.status;
      if([301,302,303,307,308].includes(status)){
        const location=response.headers.get('location');await response.body?.cancel();
        if(!location)return {status:'missing_redirect',http:status,redirects};
        current=new URL(location,current).href;redirects++;continue;
      }
      const type=response.headers.get('content-type')??'';
      if(status!==200||!type.toLowerCase().includes('text/html')){await response.body?.cancel();return {status:'http_or_content_type_review',http:status,redirects};}
      const reader=response.body.getReader();let total=0;const parts=[];
      try{for(;;){const {done,value}=await reader.read();if(done)break;total+=value.byteLength;if(total>2_000_000){await reader.cancel();return {status:'body_limit',http:status,redirects};}parts.push(Buffer.from(value));}}finally{reader.releaseLock();}
      const checks=inspect(Buffer.concat(parts).toString('utf8'),expected);
      const queryPreserved=new URL(current).search===new URL(url).search;
      return {status:checks.canonicalMatches&&checks.titlePresent&&checks.faqTitle&&queryPreserved?'pass':'page_or_query_review',http:status,redirects,queryPreserved,...checks};
    }
    return {status:'redirect_limit',redirects};
  }catch(e){return {status:'unmeasured',errorCode:String(e.cause?.code??e.name??'unknown').slice(0,80),redirects};}
}
if(process.argv.includes('--self-test'))console.log(JSON.stringify({fixturesPassed:selfTest()}));
else{
  const data=JSON.parse(await readFile(new URL('tools/apuda-growth/blog-cta-audit-complete-20261207.json',root),'utf8'));
  const selected=data.rows.filter(x=>pilotIds.includes(x.postId));
  assert.equal(selected.length,13);assert.equal(new Set(selected.map(x=>x.slug)).size,13);
  const results=[];
  for(const row of selected){
    assert.match(row.slug,/^[a-z]+$/);assert.ok(allowed(row.faq,row.slug));assert.ok(allowed(row.proposedHref,row.slug));
    assert.equal(row.faq,'https://apuda.app/library/faq/'+row.slug+'/');
    assert.equal(row.proposedHref,row.faq+'?utm_source=blog&utm_medium=referral&utm_campaign=patient_education&utm_content=post_'+row.postId);
    const plain=await get(row.faq,row.slug,row.faq);
    const tagged=await get(row.proposedHref,row.slug,row.faq);
    results.push({postId:row.postId,slug:row.slug,plain,tagged,ready:plain.status==='pass'&&tagged.status==='pass'});
  }
  console.log(JSON.stringify({scope:'Thirteen fixed public routes, GET only, no tracking scripts executed, no credentials, not clinical verification',checkedAt:new Date().toISOString(),ready:results.filter(x=>x.ready).length,required:13,results,releaseGate:'No automatic publication; any non-pass blocks that pilot. Re-read original post before any modification.'},null,2));
}
