// ApuDa Intelligence V1.0: read-only, dependency-free static HTML heuristics.
import {readFile,realpath} from 'node:fs/promises';
import {resolve,relative,isAbsolute} from 'node:path';
import {fileURLToPath} from 'node:url';
function attrs(tag){const a=Object.create(null);for(const m of tag.matchAll(/\s+([:\w-]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g))a[m[1].toLowerCase()]=m[2]??m[3]??m[4]??"";return a}
function auditPage(html,url){const clean=html.replace(/<!--[\s\S]*?-->/g,"");const visible=clean.replace(/<(script|style|template)\b[^>]*>[\s\S]*?<\/\1\s*>/gi,"");const tags=n=>[...visible.matchAll(new RegExp("<"+n+"\\b[^>]*>","gi"))].map(m=>attrs(m[0]));const norm=s=>s.replace(/\s+/g," ").trim();const title=norm(visible.match(/<title\b[^>]*>([\s\S]*?)<\/title\s*>/i)?.[1]??"");const meta=tags("meta"),links=tags("link");const canon=links.filter(a=>(a.rel||"").toLowerCase().split(/\s+/).includes("canonical"));const desc=meta.filter(a=>(a.name||"").toLowerCase()==="description");const issues=[];const add=(code,severity,detail)=>issues.push({code,severity,detail});if(!title)add("TITLE_MISSING","high","No nonempty title");if(canon.length!==1||canon[0]?.href!==url)add("CANONICAL","high","Expected exactly one self canonical");if(desc.length!==1||!norm(desc[0]?.content??""))add("DESCRIPTION","medium","Expected one nonempty meta description");if(meta.filter(a=>["robots","googlebot"].includes((a.name||"").toLowerCase())).some(a=>/(^|[\s,])(?:noindex|none)(?=$|[\s,])/i.test(a.content||"")))add("NOINDEX","critical","Sitemap page declares noindex/none");if(!tags("html")[0]?.lang)add("LANG","medium","Missing document language");if(!meta.some(a=>(a.name||"").toLowerCase()==="viewport"&&a.content))add("VIEWPORT","medium","Missing viewport");const h=tags("h1").length;if(h!==1)add("H1_REVIEW","review","H1 count "+h+"; inspect outline");const missing=tags("img").filter(a=>!("alt" in a)).length;if(missing)add("IMAGE_ALT","medium",missing+" images without alt (empty alt allowed for decorative images)");let jsonld=0;for(const m of clean.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script\s*>/gi)){if((attrs(m[1]).type||"").toLowerCase()!=="application/ld+json")continue;jsonld++;try{JSON.parse(m[2])}catch{add("JSONLD_PARSE","high","Invalid JSON-LD syntax")}}return {url,title,description:desc[0]?.content??"",jsonld,hrefs:[...new Set(tags("a").map(a=>a.href).filter(Boolean))].sort(),issues}}
function selfTest(){const u="https://apuda.app/";const html=`<html lang="ko"><head><title>Test</title><link rel="canonical" href="${u}"><meta name="description" content="Test"><meta name="viewport" content="width=device-width"><script type="application/ld+json">{"@type":"WebSite"}</script></head><body><h1>Test</h1><img alt="" src="x"><a href="/about/#x">About</a></body></html>`;const tests=[auditPage(html,u).issues.length===0,auditPage(html,u).hrefs[0]==="/about/#x",auditPage(html.replace('alt=""',''),u).issues.some(i=>i.code==="IMAGE_ALT"),auditPage(html.replace("</head>",'<meta name="robots" content="follow, noindex"></head>'),u).issues.some(i=>i.code==="NOINDEX"),auditPage(html.replace('{"@type":"WebSite"}','{bad}'),u).issues.some(i=>i.code==="JSONLD_PARSE"),auditPage(html.replace('rel="canonical"','rel="alternate"'),u).issues.some(i=>i.code==="CANONICAL"),auditPage(html.replace("<h1>Test</h1>","<!-- <h1>fake</h1> -->"),u).issues.some(i=>i.code==="H1_REVIEW")];if(tests.some(x=>!x))throw Error("fixture failed "+tests);return tests.length}

if(process.argv.includes('--self-test')){console.log(JSON.stringify({fixturesPassed:selfTest()}));}
else {
 const root=await realpath(fileURLToPath(new URL('../public-site/',import.meta.url)));
 const sitemap=await readFile(resolve(root,'sitemap.xml'),'utf8');
 const origin='https://apuda.app';
 const locs=[...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1].trim());
 const issues=[],pages=[],unmeasured=[],seen=new Set();
 const within=p=>{const r=relative(root,p);return r!=='..'&&!r.startsWith('../')&&!r.startsWith('..\\')&&!isAbsolute(r)};
 for(const url of locs){
  if(seen.has(url)){issues.push({url,code:'SITEMAP_DUPLICATE',severity:'high'});continue;}seen.add(url);
  let u;try{u=new URL(url)}catch{issues.push({url,code:'INVALID_URL',severity:'high'});continue;}
  if(u.origin!==origin||u.search||u.hash||u.username||u.password){issues.push({url,code:'SITEMAP_SCOPE',severity:'high'});continue;}
  let path;try{path=decodeURIComponent(u.pathname)}catch{issues.push({url,code:'INVALID_PATH',severity:'high'});continue;}
  if(/^\/(?:note|note-v4|nonsul|api|emergency)(?:\/|$)/.test(path)){issues.push({url,code:'PRIVATE_OR_NOINDEX_ROUTE',severity:'critical'});continue;}
  if(path.includes('\\')||path.includes('\0')||path.split('/').includes('..')){issues.push({url,code:'UNSAFE_PATH',severity:'critical'});continue;}
  const candidate=resolve(root,'.'+path+(path.endsWith('/')?'index.html':path.endsWith('.html')?'':'.html'));
  if(!within(candidate)){issues.push({url,code:'UNSAFE_PATH',severity:'critical'});continue;}
  let html;
  try{const actual=await realpath(candidate);if(!within(actual)){issues.push({url,code:'UNSAFE_SYMLINK',severity:'critical'});continue;}html=await readFile(actual,'utf8')}
  catch(e){unmeasured.push({url,reason:e.code==='ENOENT'?'No local HTML; may be proxied or missing':'Read failed: '+String(e.code??'unknown')});continue;}
  const p=auditPage(html,url);pages.push(p);for(const issue of p.issues)issues.push({url,...issue});
 }
 for(const field of ['title','description']){
  const values=new Map();for(const p of pages){const v=p[field].replace(/\s+/g,' ').trim();if(v){if(!values.has(v))values.set(v,[]);values.get(v).push(p.url)}}
  for(const group of values.values())if(group.length>1)issues.push({code:'DUPLICATE_'+field.toUpperCase(),severity:'review',urls:group,detail:'Review distinct search intent; not automatically an error'});
 }
 const incoming=new Map(pages.map(p=>[p.url,0]));
 for(const p of pages){const local=new Set();for(const href of p.hrefs){try{const u=new URL(href,p.url);if(u.origin===origin){u.hash='';u.search='';local.add(u.href)}}catch{}}delete p.hrefs;for(const link of local)if(link!==p.url&&incoming.has(link))incoming.set(link,incoming.get(link)+1)}
 for(const [url,count] of incoming)if(url!==origin+'/'&&count===0)issues.push({url,code:'NO_STATIC_INBOUND_OBSERVED',severity:'review',detail:'Within measured sitemap HTML only; scripts, external and proxy pages unmeasured'});
 const order={critical:0,high:1,medium:2,review:3};issues.sort((a,b)=>order[a.severity]-order[b.severity]||a.code.localeCompare(b.code)||String(a.url??a.urls?.[0]).localeCompare(String(b.url??b.urls?.[0])));
 const result={version:'1.0.0',scope:'repository static HTML only; regex-based heuristic, not rendered DOM or clinical review',sitemapEntries:locs.length,uniqueEntries:seen.size,measuredPages:pages.length,coveragePercent:seen.size?Math.round(pages.length/seen.size*1000)/10:null,unmeasured,issueCounts:Object.fromEntries(Object.keys(order).map(s=>[s,issues.filter(i=>i.severity===s).length])),issues,pages,notMeasured:['live HTTP and redirects','robots directives and response headers','Google/Naver/Bing index status','Core Web Vitals','clinical accuracy and reviewer credentials','AI citations','search demand and conversions']};
 console.log(JSON.stringify(result,null,2));if(!pages.length||issues.some(i=>i.severity==='critical'))process.exitCode=2;
}
