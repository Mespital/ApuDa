import {readFile,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import vm from 'node:vm';

export const SOURCE_PATHS = [
  'public-site/library/assets/onco-data.js',
  'public-site/library/assets/onco-data-30.js',
  'public-site/library/assets/onco-app.js',
  'public-site/library/review/registry.json',
  'public-site/sitemap.xml'
];
const validId = /^[a-zA-Z0-9_-]+$/;
const norm = s => String(s ?? '').normalize('NFKC').trim().toLowerCase();
const duplicates = values => [...new Set(values.filter((v,i)=>values.indexOf(v)!==i))];
const array = x => Array.isArray(x)?x:[];
const groupPattern = /[·/×+]|억제제\(|치료제$|요법|주입|등$|inhibitors|agents|therapy|IMiDs|Progestins/i;
const blobSha = b => createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex');

export function loadCatalog(base,extended) {
  // Execute only the two known repository data files, not remote or user input.
  const context = vm.createContext({window:Object.create(null)},{codeGeneration:{strings:false,wasm:false}});
  for(const code of [base,extended]) vm.runInContext(code,context,{timeout:2000});
  return JSON.parse(JSON.stringify(context.window.APUDA_ONC));
}

export function auditCatalog(O,app,registry,sitemap) {
  if(!O || !O.CANCERS || !O.TYPES || !Array.isArray(O.DRUGS) || !Array.isArray(O.MARKERS) || !O.MAPS)
    throw Error('Unexpected catalog structure');
  const findings=[], note=(code,level,detail)=>findings.push({code,level,detail});
  const cancers=Object.keys(O.CANCERS), drugs=O.DRUGS, markers=O.MARKERS, types=Object.keys(O.TYPES);
  const ids=new Set(drugs.map(d=>d.id)), mids=new Set(markers.map(m=>m.id)), cids=new Set(cancers), tids=new Set(types);
  const draftCancers=cancers.filter(c=>O.CANCERS[c].draft===true);
  for(const [key,list] of [['drug',drugs],['marker',markers]]) {
    for(const id of duplicates(list.map(d=>d.id))) note('DUPLICATE_ID','BLOCKER',{kind:key,id});
    for(const d of list) if(!validId.test(d.id||'')) note('INVALID_ID','BLOCKER',{kind:key,id:d.id});
  }
  const link=(owner,field,targets,known)=>{
    for(const target of array(targets)) if(!known.has(target)) note('UNRESOLVED_REFERENCE','REVIEW',{owner,field,target});
  };
  for(const d of drugs) {
    link(d.id,'cancers',d.cancers,cids);
    link(d.id,'markers',d.markers,mids);
    link(d.id,'by',Object.keys(d.by||{}),cids);
    if(!tids.has(d.type)) note('UNKNOWN_TYPE','BLOCKER',{id:d.id,type:d.type});
    if(!d.ko||!d.en) note('MISSING_NAME','BLOCKER',{id:d.id});
  }
  for(const m of markers){
    link(m.id,'cancers',m.cancers,cids);link(m.id,'drugs',m.drugs,ids);
    link(m.id,'by',Object.keys(m.by||{}),cids);
  }
  for(const c of cancers) if(!O.MAPS[c]) note('MISSING_MAP','BLOCKER',{cancer:c});
  for(const [c,m] of Object.entries(O.MAPS)){
    link(c,'map cancer',[c],cids);
    for(const s of array(m.steps)) link(c,'map step markers',s.m,mids);
  }
  if(draftCancers.length && /function\s+draftBox\s*\(\s*\)\s*\{\s*return\s+['"]['"]\s*;?\s*\}/.test(app))
    note('DRAFT_DISCLOSURE_SUPPRESSED','BLOCKER',{draftCancerCount:draftCancers.length,scope:'existing data flag and empty rendering function; no clinical judgment'});
  const groups = new Map();
  for(const d of drugs){const k=norm(d.en);if(k)groups.set(k,[...(groups.get(k)||[]),d.id]);}
  for(const [name,ds] of groups) if(ds.length>1) note('SHARED_ENGLISH_NAME','REVIEW',{name,ids:ds});
  const urls=[...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1]);
  const independentDrugUrls=urls.filter(u=>/\/library\/drugs\/.+/.test(u));
  const drugRows=drugs.map(d=>({
    id:d.id,ko:d.ko,en:d.en,type:d.type,
    existingUrl:'https://apuda.app/library/drugs/?id='+encodeURIComponent(d.id),
    linkedCancerCount:array(d.cancers).length,
    linkedDraftCancerCount:array(d.cancers).filter(c=>draftCancers.includes(c)).length,
    namePatternReview:groupPattern.test(d.ko+' '+d.en),
    independentIndexDecision:'HOLD_UNVERIFIED',
    clinicalApproval:'NOT_VERIFIED'
  }));
  return {
    scope:'Source structure audit only; not clinical review, not live route testing, not index measurement.',
    counts:{cancers:cancers.length,draftCancers:draftCancers.length,drugRecords:drugs.length,uniqueDrugIds:ids.size,markers:markers.length,maps:Object.keys(O.MAPS).length,types:types.length,namePatternReview:drugRows.filter(r=>r.namePatternReview).length,independentDrugSitemapUrls:independentDrugUrls.length,blockers:findings.filter(f=>f.level==='BLOCKER').length,review:findings.filter(f=>f.level==='REVIEW').length},
    reviewRegistry:{scope:registry.mode??null,humanApproval:registry.humanApproval??'UNKNOWN',note:'FAQ registry does not establish per-drug clinical approval.'},
    independentPublicationAllowed:false,
    draftCancers,findings,drugRows
  };
}
const csvCell = s => '"'+String(s??'').replace(/"/g,'""')+'"';
export function toCsv(rows){
  const keys=['id','ko','en','type','existingUrl','linkedCancerCount','linkedDraftCancerCount','namePatternReview','independentIndexDecision','clinicalApproval'];
  // Defend spreadsheet formula injection, including imported labels.
  const cell=v=>csvCell(typeof v==='string'&&/^[\s]*[=+@-]/.test(v)?"'"+v:v);
  return keys.join(',')+'\n'+rows.map(r=>keys.map(k=>cell(r[k])).join(',')).join('\n')+'\n';
}
export async function main(args=process.argv.slice(2)){
  const root=resolve(args[0]||'.'), out=resolve(args[1]||'discovery-catalog-audit.json');
  const bytes=await Promise.all(SOURCE_PATHS.map(p=>readFile(resolve(root,p))));
  const [a,b,c,d,e]=bytes.map(x=>x.toString('utf8'));
  const report=auditCatalog(loadCatalog(a,b),c,JSON.parse(d),e);
  report.sourceBlobs=Object.fromEntries(SOURCE_PATHS.map((p,i)=>[p,blobSha(bytes[i])]));
  await writeFile(out,JSON.stringify(report,null,2)+'\n');
  await writeFile(out.replace(/\.json$/,'')+'.csv',toCsv(report.drugRows),'utf8');
  console.log('DISCOVERY_CATALOG_AUDIT '+JSON.stringify({counts:report.counts,findings:report.findings,reviewRegistry:report.reviewRegistry,independentPublicationAllowed:false}));
  // Default exit success means the audit executed; unresolved findings remain in report.
  if(args.includes('--strict')&&report.counts.blockers)process.exitCode=2;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href) await main();
