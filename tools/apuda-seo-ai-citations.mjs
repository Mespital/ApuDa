// ApuDa V1.3: independent AI citation observation ledger, no model/API calls.
import {readFile} from 'node:fs/promises';
const bank=[
  [
    "brand-01",
    "brand",
    "아프다 ApuDa는 어떤 사이트인가요?"
  ],
  [
    "brand-02",
    "brand",
    "아프지만 다행이다 암 환우 정보 홈페이지"
  ],
  [
    "first30-01",
    "diagnosis",
    "한국어로 암 진단 후 첫 30일 동안 준비할 일을 설명하는 환자교육 자료를 출처와 함께 알려주세요."
  ],
  [
    "first30-02",
    "diagnosis",
    "암 진단 직후 환자와 보호자가 참고할 무료 한국어 안내서는 무엇이 있나요?"
  ],
  [
    "faq-01",
    "resource",
    "한국어 암 환자 FAQ와 치료 준비 자료를 찾고 있습니다. 출처 링크를 알려주세요."
  ],
  [
    "lung-01",
    "disease",
    "폐암 환자가 EGFR 검사 결과를 이해할 수 있는 한국어 환자교육 자료를 알려주세요."
  ],
  [
    "breast-01",
    "disease",
    "유방암 Ki-67과 HER2 검사 의미를 설명하는 한국어 환자교육 자료는 어디서 볼 수 있나요?"
  ],
  [
    "aml-01",
    "disease",
    "급성골수성백혈병 AML 진단 후 검사와 치료 준비를 설명하는 한국어 환자용 자료를 알려주세요."
  ],
  [
    "cml-01",
    "disease",
    "만성골수성백혈병 CML 환자용 BCR-ABL1 검사 설명 자료를 출처와 함께 알려주세요."
  ],
  [
    "pcnsl-01",
    "disease",
    "원발성 중추신경계 림프종 환자와 보호자를 위한 한국어 교육 자료를 알려주세요."
  ],
  [
    "marker-01",
    "biomarker",
    "PD-L1 TPS와 CPS 차이를 설명하는 한국어 암 환자교육 자료를 알려주세요."
  ],
  [
    "marker-02",
    "biomarker",
    "KRAS 변이 검사 의미를 설명하는 한국어 환자용 자료의 출처를 알려주세요."
  ],
  [
    "therapy-01",
    "treatment",
    "선행항암과 수술 후 보조항암 차이를 설명하는 한국어 교육 자료를 알려주세요."
  ],
  [
    "therapy-02",
    "treatment",
    "암 치료의 1차 2차 3차 치료 의미를 설명하는 한국어 자료가 있나요?"
  ],
  [
    "safety-01",
    "safety",
    "항암 치료 중 발열 관련 한국어 환자교육 자료를 출처와 함께 알려주세요."
  ],
  [
    "video-01",
    "resource",
    "암 치료의 원리를 설명하는 한국어 환자교육 영상과 관련 안내서를 찾고 있습니다. 출처를 알려주세요."
  ]
];
const engines=['chatgpt','gemini','perplexity','copilot','google-ai'];
const owned=['apuda.app','blog.apuda.app'];
const queryMap=new Map(bank.map(([id,segment,query])=>[id,{segment,query}]));

function validDate(d){return typeof d==='string'&&/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,3})?Z$/.test(d)&&Number.isFinite(Date.parse(d))&&new Date(d).toISOString().slice(0,19)===d.slice(0,19)}
function safeUrl(s){try{const u=new URL(s);if(!['https:','http:'].includes(u.protocol)||u.username||u.password)return null;return u}catch{return null}}
function classify(r){
 if(r.status!=='observed')return 'unmeasured';
 if(r.citations.some(c=>{const u=safeUrl(c);return u&&owned.includes(u.hostname)&&u.protocol==='https:'&&!/^\/(?:note|note-v4|nonsul|api)(?:\/|$)/.test(u.pathname)}))return 'owned_citation';
 if(r.brandMention===true)return 'mention_only';
 return 'no_observed_presence';
}
function report(records){
 if(!Array.isArray(records))throw Error('Expected array of public benchmark observations');
 const seen=new Set(),rows=[];
 for(const r of records){
  if(!r||!queryMap.has(r.queryId)||!engines.includes(r.engine)||!validDate(r.observedAt)||!['observed','unavailable','not_run'].includes(r.status)||typeof r.brandMention!=='boolean'||!Array.isArray(r.citations)||r.citations.some(c=>typeof c!=='string'||!safeUrl(c))||typeof r.evidenceRef!=='string'||r.evidenceRef.length>300)throw Error('Invalid observation');
  if(r.status==='observed'&&!r.evidenceRef.trim())throw Error('Observed record requires evidence reference');
  if(r.status!=='observed'&&(r.brandMention||r.citations.length))throw Error('Unmeasured observation cannot claim evidence');
  const key=[r.engine,r.queryId,r.observedAt].join('|');if(seen.has(key))throw Error('Duplicate observation: '+key);seen.add(key);
  rows.push({engine:r.engine,queryId:r.queryId,segment:queryMap.get(r.queryId).segment,observedAt:r.observedAt,outcome:classify(r)});
 }
 // Select latest observation per engine/query; do not inflate denominator with repeated runs.
 const latest=new Map();for(const r of rows){const key=r.engine+'|'+r.queryId;const old=latest.get(key);if(!old||Date.parse(r.observedAt)>Date.parse(old.observedAt))latest.set(key,r)}
 function summarize(rs){const measured=rs.filter(r=>r.outcome!=='unmeasured');const cited=measured.filter(r=>r.outcome==='owned_citation').length;const mentioned=measured.filter(r=>r.outcome==='mention_only').length;return {observed:measured.length,ownedCitations:cited,mentionOnly:mentioned,noObservedPresence:measured.length-cited-mentioned,citationRate:measured.length?Math.round(cited/measured.length*1000)/10:null}}
 const all=[...latest.values()];return {version:'1.3.0',scope:'Manually supplied evidence observations; no live AI calls or independent evidence authentication',benchmarkQueries:bank.length,engines:engines.length,plannedPairs:bank.length*engines.length,recordedPairs:all.length,unmeasuredPairs:bank.length*engines.length-all.filter(r=>r.outcome!=='unmeasured').length,byEngine:engines.map(engine=>({engine,plannedQueries:bank.length,...summarize(all.filter(r=>r.engine===engine))})),bySegment:[...new Set(bank.map(x=>x[1]))].map(segment=>({segment,...summarize(all.filter(r=>r.segment===segment))})),overall:summarize(all),limitations:['Counts are sample-only, not market-wide visibility','Brand mention is an operator observation, not inferred from citation URL','Owned HTTPS citation means exact allowlisted hostname; cited content relevance and live status need human inspection','No patient queries, raw AI answers or private logs stored','Unmeasured is null, never zero percent']};
}
function selfTest(){const r={queryId:'brand-01',engine:'chatgpt',observedAt:'2026-12-07T00:00:00Z',status:'observed',brandMention:false,citations:['https://apuda.app/'],evidenceRef:'fixture:1'};const m={...r,citations:['https://apuda.app.evil.example/'],brandMention:true};const later={...r,observedAt:'2026-12-08T00:00:00Z',citations:[]};const fails=x=>{try{report(x);return false}catch{return true}};const tests=[report([]).overall.citationRate===null,report([r]).overall.citationRate===100,report([m]).overall.mentionOnly===1,report([r,later]).overall.citationRate===0,report([r,later]).overall.observed===1,report([{...r,status:'unavailable',citations:[]}]).overall.observed===0,fails([r,r]),fails([{...r,evidenceRef:''}]),fails([{...r,observedAt:'2026-02-30T00:00:00Z'}]),fails([{...r,status:'not_run'}]),report([{...r,citations:['https://apuda.app/note/']}]).overall.ownedCitations===0,report([{...r,citations:['https://blog.apuda.app/']}]).overall.ownedCitations===1];if(!tests.every(Boolean))throw Error('Fixture failure '+tests);return tests.length}
if(process.argv.includes('--self-test'))console.log(JSON.stringify({fixturesPassed:selfTest()}));
else if(process.argv.includes('--benchmark'))console.log(JSON.stringify({version:'1.3.0',engines,queries:bank.map(([id,segment,query])=>({id,segment,query})),instructions:'Run queries independently without personal data; record evidence externally; use exact actual citations and timestamps; branded queries reported separately.'},null,2));
else {const file=process.argv[2];console.log(JSON.stringify(report(file?JSON.parse(await readFile(file,'utf8')):[]),null,2))}
