import {writeFile} from 'node:fs/promises';
const main='https://apuda.app', blog='https://blog.apuda.app';
const urls=[...['cervical','cml','endometrial','hodgkin','pancreas'].map(x=>[main+'/library/faq/'+x+'/','content']),...['06','12','19','21','27'].map(x=>[main+'/library/first30/books/'+x+'.html','content']),...[ '/watch/','/library/treatment-map/','/hospital-information/'].map(x=>[main+x,'content']),[blog+'/간암-진단-검사와-b형간염의-연관성/','content'],...['/care/','/pet/','/farm/','/risk/','/support/v4/'].map(x=>[main+x,'service']),...['https://www.apuda.app/','http://apuda.app/','http://www.apuda.app/'].map(x=>[x,'redirect']),...['/*','/예제-페이지/','/wp-*.php'].map(x=>[blog+x,'reported404'])];
const results=[];
const strict=process.argv.includes('--strict');
for(const [url,category] of urls){
 try{
 let current=new URL(url),chain=[],response;
 for(let i=0;i<8;i++){
 response=await fetch(current,{redirect:'manual',signal:AbortSignal.timeout(15000),headers:{'User-Agent':'ApuDa-SEO-ReadOnly-Audit/1.0'}});
 const location=response.headers.get('location');chain.push({url:current.href,status:response.status,location});
 if(response.status>=300&&response.status<400&&location){await response.body?.cancel();current=new URL(location,current);continue;}break;
 }
 const html=await response.text();
 const canonical=[...html.matchAll(/<link\b[^>]*>/gi)].find(m=>/\brel=["']canonical["']/i.test(m[0]))?.[0].match(/\bhref=["']([^"']+)["']/i)?.[1]??null;
 const robots=[...html.matchAll(/<meta\b[^>]*>/gi)].filter(m=>/\bname=["'](?:robots|googlebot|yeti)["']/i.test(m[0])).map(m=>m[0]);
 const title=html.match(/<title[^>]*>([^<]*)<\/title>/i)?.[1]??null;
 results.push({url,category,chain,status:response.status,finalUrl:current.href,canonical,robots,xRobotsTag:response.headers.get('x-robots-tag'),title,altMissing:[...html.matchAll(/<img\b[^>]*>/gi)].filter(m=>!/\s+alt\s*=/i.test(m[0])).length});
 }catch(e){results.push({url,category,error:String(e)});}
}
const report={checkedAt:new Date().toISOString(),scope:'public HTTP responses only, not search index status',results};console.log(JSON.stringify(report,null,2));await writeFile(process.argv[2],JSON.stringify(report,null,2));

// Distinguish observed HTTP health from search engine indexing and avoid
// false positives for intentionally excluded, legacy, or proxied pages.
const normalizedUrl=value=>{try{return new URL(value).href;}catch{return null;}};
const validation=results.map(entry=>{
 const issues=[];
 if(entry.error){issues.push('request_error');return {url:entry.url,category:entry.category,issues};}
 const statuses=entry.chain.map(step=>step.status);
 if(entry.category==='reported404'){
  if(entry.status!==404)issues.push('unexpected_reported404_status');
 }else if(entry.category==='redirect'){
  if(entry.finalUrl!=='https://apuda.app/'||statuses[0]!==301||entry.status!==200)issues.push('redirect_target_or_status');
 }else if(entry.status!==200){issues.push('content_not_http_200');}
 if(['content','service'].includes(entry.category)&&entry.status===200){
  if(entry.altMissing>0)issues.push('static_img_missing_alt');
  if(!entry.title?.trim())issues.push('missing_title');
  if(entry.category==='content'&&entry.url.includes('/library/first30/books/')&&/\.html$/.test(entry.url)){
   // The sitemap and build-seo generator intentionally select the extensionless URL.
   const expected=entry.url.replace(/\.html$/,'');
   if(normalizedUrl(entry.canonical)!==normalizedUrl(expected))issues.push('book_canonical_mismatch');
  }else if(entry.category==='content'&&normalizedUrl(entry.canonical)!==normalizedUrl(entry.finalUrl)){
   issues.push('content_canonical_mismatch');
  }
  const rawRobots=[...entry.robots,entry.xRobotsTag||''].join(' ').toLowerCase();
  if(entry.category==='content'&&/noindex/.test(rawRobots))issues.push('public_content_noindex');
 }
 return {url:entry.url,category:entry.category,issues};
});
const summary={checked:results.length,byStatus:Object.fromEntries([...new Set(results.map(x=>String(x.status??'error')))].map(k=>[k,results.filter(x=>String(x.status??'error')===k).length])),failed:validation.filter(x=>x.issues.length),reviewOnly:[
 {url:'https://apuda.app/risk/',reason:'200 reverse-proxied external app; canonical policy owned by upstream'},
 {url:'https://apuda.app/support/v4/',reason:'200 reverse-proxied external app; canonical policy owned by upstream'},
 {url:'http://www.apuda.app/',reason:'valid two-hop 301 chain; optional optimization, not blocking'}
],indexingVerified:false};
console.log('APUDA_HTTP_AUDIT_VALIDATION '+JSON.stringify(summary));
await writeFile(process.argv[2],JSON.stringify({...report,validation:summary},null,2));
if(strict&&summary.failed.length)process.exitCode=1;
