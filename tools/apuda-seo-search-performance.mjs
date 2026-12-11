// Search performance: offline normalized aggregate intake; no secrets, search queries or live calls.
import {readFile} from 'node:fs/promises';
const properties=['https://apuda.app/','https://blog.apuda.app/','sc-domain:apuda.app'];
const sources=['google','naver'];
const count=n=>Number.isSafeInteger(n)&&n>=0;
function date(s){if(typeof s!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(s))throw Error('Invalid date');const t=Date.parse(s+'T00:00:00Z');if(!Number.isFinite(t)||new Date(t).toISOString().slice(0,10)!==s)throw Error('Invalid date');return t/86400000}
const rate=(c,i)=>i>0?100*c/i:null;
const round=x=>x===null?null:Math.round(x*10000)/10000;
function validate(r){
 if(!r||!sources.includes(r.engine)||!properties.includes(r.property)||r.engine==='naver'&&r.property.startsWith('sc-domain:')||!['verified_manual','provider_api'].includes(r.source)||r.engine==='naver'&&r.source!=='verified_manual'||!['google_web','naver_web'].includes(r.scope)||r.scope!==r.engine+'_web'||r.device!=='all'||r.finalized!==true||!['google_pt','naver_report_date'].includes(r.dateBasis)||r.dateBasis!==(r.engine==='google'?'google_pt':'naver_report_date'))throw Error('Invalid source or scope');
 if(Object.keys(r).some(k=>!['engine','property','source','scope','device','finalized','dateBasis','start','end','updatedThrough','clicks','impressions','position','evidenceRef'].includes(k)))throw Error('Only aggregate fields accepted');
 if(date(r.start)>date(r.end)||date(r.end)>date(r.updatedThrough))throw Error('Invalid period or freshness');
 if(!count(r.clicks)||!count(r.impressions)||r.clicks>r.impressions)throw Error('Invalid totals');
 if(r.engine==='naver'&&r.position!==null||r.engine==='google'&&r.position!==null&&(!Number.isFinite(r.position)||r.position<1||!r.impressions))throw Error('Invalid position');
 if(typeof r.evidenceRef!=='string'||!/^[A-Za-z0-9._:-]{1,100}$/.test(r.evidenceRef))throw Error('Use a non-sensitive evidence ID, not a URL or token');
 return r;
}
function analyze(rows){
 if(!Array.isArray(rows))throw Error('Expected aggregate records array');
 const map=new Map(),seen=new Set();
 for(const record of rows){const r=validate(record);const k=[r.engine,r.property,r.scope,r.device,r.dateBasis].join('|');const rk=k+'|'+r.start+'|'+r.end;if(seen.has(rk))throw Error('Duplicate aggregate window');seen.add(rk);if(!map.has(k))map.set(k,[]);map.get(k).push(r)}
 const outputs=[];
 for(const [key,list] of map){list.sort((a,b)=>date(b.end)-date(a.end)||date(b.start)-date(a.start));const current=list[0],days=date(current.end)-date(current.start)+1;
 const previous=list.find(r=>date(r.end)===date(current.start)-1&&date(r.end)-date(r.start)+1===days);
 const summarize=r=>({start:r.start,end:r.end,updatedThrough:r.updatedThrough,source:r.source,evidenceRef:r.evidenceRef,clicks:r.clicks,impressions:r.impressions,ctrPercent:round(rate(r.clicks,r.impressions)),position:r.position});
 const change=(a,b)=>({absolute:a-b,percent:b>0?round((a-b)/b*100):null});
 outputs.push({engine:current.engine,property:current.property,scope:current.scope,dateBasis:current.dateBasis,status:'reported',days,current:summarize(current),previous:previous?summarize(previous):null,comparison:previous?{clicks:change(current.clicks,previous.clicks),impressions:change(current.impressions,previous.impressions),ctrPercentagePoints:rate(current.clicks,current.impressions)!==null&&rate(previous.clicks,previous.impressions)!==null?round(rate(current.clicks,current.impressions)-rate(previous.clicks,previous.impressions)):null}:null});
 }
 for(const engine of sources)for(const property of properties.filter(p=>engine==='google'||!p.startsWith('sc-domain:'))){if(!outputs.some(r=>r.engine===engine&&r.property===property))outputs.push({engine,property,status:'unmeasured',current:null,previous:null,comparison:null})}
 return {version:'1.0.0',scope:'Reported aggregate data; evidence references not independently authenticated',rows:outputs,limitations:['Do not add overlapping domain and URL-prefix properties','Do not combine Google and Naver coverage or date bases','Google totals must come from unfiltered chart totals or property-level API aggregates, not sums of truncated keyword/page tables','Naver web report excludes blog search and ads; use actual update date','No raw searches, patient information, tokens or credentials in reports','No causal attribution or invented traffic']};
}
function selfTest(){const r={engine:'google',property:'https://apuda.app/',source:'verified_manual',scope:'google_web',device:'all',finalized:true,dateBasis:'google_pt',start:'2026-11-08',end:'2026-12-05',updatedThrough:'2026-12-05',clicks:3,impressions:100,position:12,evidenceRef:'fixture-1'};const prev={...r,start:'2026-10-11',end:'2026-11-07',clicks:0,impressions:50,evidenceRef:'fixture-2'};const reject=x=>{try{analyze(x);return false}catch{return true}};const a=analyze([r,prev]).rows[0];const t=[analyze([]).rows.every(x=>x.status==='unmeasured'),a.current.ctrPercent===3,a.days===28,a.comparison.clicks.absolute===3,a.comparison.clicks.percent===null,a.comparison.impressions.percent===100,a.comparison.ctrPercentagePoints===3,analyze([r]).rows[0].comparison===null,analyze([{...r,impressions:0,clicks:0,position:null}]).rows[0].current.ctrPercent===null,reject([r,r]),reject([{...r,clicks:101}]),reject([{...r,start:'2026-11-31'}]),reject([{...r,updatedThrough:'2026-12-04'}]),reject([{...r,finalized:false}]),reject([{...r,query:'private'}]),reject([{...r,property:'https://other.example/'}]),reject([{...r,engine:'naver',scope:'naver_web',dateBasis:'naver_report_date'}]),reject([{...r,evidenceRef:'https://example.com/secret'}])];if(!t.every(Boolean))throw Error('Fixture failure '+t);return t.length}
if(process.argv.includes('--self-test'))console.log(JSON.stringify({fixturesPassed:selfTest()}));else console.log(JSON.stringify(analyze(process.argv[2]?JSON.parse(await readFile(process.argv[2],'utf8')):[]),null,2));
