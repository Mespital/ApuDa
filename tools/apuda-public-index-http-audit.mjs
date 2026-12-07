import {writeFile} from 'node:fs/promises';
const main='https://apuda.app', blog='https://blog.apuda.app';
const urls=[...['cervical','cml','endometrial','hodgkin','pancreas'].map(x=>[main+'/library/faq/'+x+'/','content']),...['06','12','19','21','27'].map(x=>[main+'/library/first30/books/'+x+'.html','content']),...[ '/watch/','/library/treatment-map/','/hospital-information/'].map(x=>[main+x,'content']),[blog+'/간암-진단-검사와-b형간염의-연관성/','content'],...['/care/','/pet/','/farm/','/risk/','/support/v4/'].map(x=>[main+x,'service']),...['https://www.apuda.app/','http://apuda.app/','http://www.apuda.app/'].map(x=>[x,'redirect']),...['/*','/예제-페이지/','/wp-*.php'].map(x=>[blog+x,'reported404'])];
const results=[];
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
