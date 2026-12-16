// ApuDa V1.2: offline lexical FAQ coverage; NOT search volume, clinical relevance or rank.
import {readFile,readdir} from 'node:fs/promises';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
const bank=[
  [
    "ki67",
    "biomarker",
    [
      "Ki-67",
      "KI67",
      "Ki 67",
      "키67",
      "키-67"
    ]
  ],
  [
    "egfr",
    "biomarker",
    [
      "EGFR",
      "상피성장인자수용체"
    ]
  ],
  [
    "kras",
    "biomarker",
    [
      "KRAS",
      "K-RAS",
      "케이라스"
    ]
  ],
  [
    "pdl1",
    "biomarker",
    [
      "PD-L1",
      "PDL1",
      "PD L1"
    ]
  ],
  [
    "her2",
    "biomarker",
    [
      "HER2",
      "HER-2",
      "HER 2"
    ]
  ],
  [
    "bcrabl1",
    "biomarker",
    [
      "BCR::ABL1",
      "BCR-ABL1",
      "BCR/ABL1",
      "BCR ABL1"
    ]
  ],
  [
    "alk",
    "biomarker",
    [
      "ALK"
    ]
  ],
  [
    "brca",
    "biomarker",
    [
      "BRCA",
      "BRCA1",
      "BRCA2"
    ]
  ],
  [
    "msi",
    "biomarker",
    [
      "MSI",
      "MSI-H",
      "현미부수체 불안정성",
      "미세위성 불안정성"
    ]
  ],
  [
    "mmr",
    "biomarker",
    [
      "MMR",
      "dMMR",
      "pMMR",
      "불일치 복구"
    ]
  ],
  [
    "idh",
    "biomarker",
    [
      "IDH",
      "IDH1",
      "IDH2"
    ]
  ],
  [
    "ngs",
    "test",
    [
      "NGS",
      "차세대 염기서열",
      "차세대염기서열"
    ]
  ],
  [
    "petct",
    "test",
    [
      "PET-CT",
      "PET/CT",
      "PET CT",
      "PETCT",
      "양전자방출단층촬영"
    ]
  ],
  [
    "biopsy",
    "test",
    [
      "조직검사",
      "조직 검사",
      "생검"
    ]
  ],
  [
    "marrow",
    "test",
    [
      "골수검사",
      "골수 검사"
    ]
  ],
  [
    "pembro",
    "drug",
    [
      "펨브롤리주맙",
      "키트루다",
      "pembrolizumab",
      "Keytruda"
    ]
  ],
  [
    "nivo",
    "drug",
    [
      "니볼루맙",
      "옵디보",
      "nivolumab",
      "Opdivo"
    ]
  ],
  [
    "osimertinib",
    "drug",
    [
      "오시머티닙",
      "타그리소",
      "osimertinib",
      "Tagrisso"
    ]
  ],
  [
    "cart",
    "treatment",
    [
      "CAR-T",
      "CAR T",
      "CART",
      "키메라 항원 수용체 T"
    ]
  ],
  [
    "immunotherapy",
    "treatment",
    [
      "면역항암",
      "면역 항암",
      "면역관문억제",
      "면역관문 억제"
    ]
  ],
  [
    "targeted",
    "treatment",
    [
      "표적치료",
      "표적 치료",
      "표적항암",
      "표적 항암"
    ]
  ],
  [
    "radiation",
    "treatment",
    [
      "방사선치료",
      "방사선 치료"
    ]
  ],
  [
    "fever",
    "patient-intent",
    [
      "발열",
      "열이 나",
      "고열"
    ]
  ],
  [
    "mucositis",
    "patient-intent",
    [
      "구내염",
      "점막염"
    ]
  ],
  [
    "cost",
    "patient-intent",
    [
      "산정특례",
      "산정 특례",
      "본인부담",
      "본인 부담",
      "급여"
    ]
  ],
  [
    "recurrence",
    "patient-intent",
    [
      "재발",
      "추적관찰",
      "추적 관찰"
    ]
  ],
  [
    "fertility",
    "patient-intent",
    [
      "임신",
      "가임력",
      "생식력"
    ]
  ],
  [
    "hairloss",
    "patient-intent",
    [
      "탈모",
      "머리카락"
    ]
  ],
  [
    "aml",
    "disease",
    [
      "AML",
      "급성골수성백혈병",
      "급성 골수성 백혈병"
    ]
  ],
  [
    "cml",
    "disease",
    [
      "CML",
      "만성골수성백혈병",
      "만성 골수성 백혈병"
    ]
  ],
  [
    "pcnsl",
    "disease",
    [
      "PCNSL",
      "원발성 중추신경계 림프종",
      "원발성중추신경계림프종"
    ]
  ],
  [
    "lung",
    "disease",
    [
      "폐암",
      "lung cancer"
    ]
  ],
  [
    "breast",
    "disease",
    [
      "유방암",
      "breast cancer"
    ]
  ]
,
["neoadjuvant","treatment",["선행요법","선행 요법","선행항암","선행 항암","수술 전 항암","신보조요법","신보조 요법","neoadjuvant","네오어주번트","네오아주번트","네오애드주번트"]],
["adjuvant","treatment",["보조항암","보조 항암","수술 후 항암","adjuvant","어주번트","아주번트","애드주번트"]],
["maintenance","treatment",["유지요법","유지 요법","유지치료","유지 치료","maintenance therapy"]],
["induction","treatment",["유도요법","유도 요법","관해유도","관해 유도","induction therapy"]],
["consolidation","treatment",["공고요법","공고 요법","공고치료","강화요법","강화 요법","consolidation therapy"]],
["salvage","treatment",["구제요법","구제 요법","구제치료","구제 항암","salvage therapy"]],
["palliative","treatment",["완화의료","완화 의료","완화치료","완화 치료","고식적 치료","palliative care"]],
["response","patient-intent",["완전관해","완전 관해","부분관해","부분 관해","완전반응","부분반응","질병 진행","질병 안정"]],
["mrd","test",["MRD","미세잔존질환","미세 잔존 질환","측정가능 잔존질환"]],
["tps","test",["TPS","종양비율점수","종양 비율 점수"]],
["cps","test",["CPS","통합양성점수","통합 양성 점수"]],
["performance","patient-intent",["ECOG","수행능력","전신상태","활동도"]],
["margin","test",["절제연","절제 연","수술 절제면","절제면"]],
["line","treatment",["1차 치료","2차 치료","3차 치료","1차 항암","2차 항암","3차 항암"]],
["resistance","patient-intent",["약제 내성","항암제 내성","표적치료 내성","치료 저항성"]]
];
const ambiguous=["ALL","LC","BC","PC","LCBC"];
function normalize(s){return String(s??"").normalize("NFKC").replace(/[‐‑‒–—−]/g,"-").replace(/\s+/g," ").trim()}
function aliasMatch(text,alias){const s=normalize(text),a=normalize(alias);if(!a)return false;const escaped=a.replace(/[.*+?^${}()|[\]\\]/g,"\\$&");const pattern=(/^[A-Za-z0-9]/.test(a)?"(?:^|[^A-Za-z0-9])":"")+escaped+(/[A-Za-z0-9]$/.test(a)?"(?=$|[^A-Za-z0-9])":"");return new RegExp(pattern,"iu").test(s)}
function termMatch(text,id,aliases){let s=normalize(text);if(id==="adjuvant")s=s.replace(/신\s*보조\s*요법|네오\s*(?:어주번트|아주번트|애드주번트)/giu," ");return aliases.some(x=>aliasMatch(s,x))}
function analyze(records,terms){return terms.map(([id,category,aliases])=>{let questions=0,answersOnly=0;const groups=[];for(const rec of records){let q=0,a=0;const ids=[];for(const item of rec.items){const mq=termMatch(item.q,id,aliases);const ma=termMatch(item.a,id,aliases);if(!mq&&!ma)continue;if(mq)q++;else a++;ids.push(item.n)}if(q+a){questions+=q;answersOnly+=a;groups.push({slug:rec.slug,questionHits:q,answerOnlyHits:a,itemNumbers:ids,faqUrl:"https://apuda.app/library/faq/"+rec.slug+"/",clinicalApproval:rec.clinicalApproval??"unknown"})}}return {id,category,aliases,questionHits:questions,answerOnlyHits:answersOnly,diseaseGroups:groups.length,contentStatus:questions?"question_match":answersOnly?"answer_only_match":"not_observed",groups}})}
function selfTest(){const r=[{slug:"aml",clinicalApproval:"pending",items:[{n:1,q:"ＡＭＬ 검사",a:"EGFR, Ki–67"},{n:2,q:"예시",a:"normal ALKALINE"},{n:3,q:"EGFR 검사",a:"EGFR"}]}];const x=analyze(r,[["e","test",["EGFR"]],["a","disease",["AML"]],["k","test",["Ki-67"]],["alk","test",["ALK"]]]);const tests=[aliasMatch("ＡＭＬ 검사","AML"),aliasMatch("EGFR변이","EGFR"),!aliasMatch("ALKALINE","ALK"),!aliasMatch("small","ALL"),aliasMatch("Ki–67","Ki-67"),!aliasMatch("HER20","HER2"),aliasMatch("BCR::ABL1","BCR::ABL1"),x[0].questionHits===1&&x[0].answerOnlyHits===1,x[1].questionHits===1,x[2].answerOnlyHits===1,x[3].contentStatus==="not_observed",x[0].groups[0].clinicalApproval==="pending",x[0].groups[0].itemNumbers.join(",")==="1,3",!termMatch("네오어주번트","adjuvant",["어주번트"]),termMatch("네오어주번트 이후 어주번트","adjuvant",["어주번트"]),!termMatch("neoadjuvant","adjuvant",["adjuvant"]),termMatch("신보조요법","neoadjuvant",["신보조요법"])];if(!tests.every(Boolean))throw Error("fixture failure "+tests);return tests.length}

if(process.argv.includes('--self-test'))console.log(JSON.stringify({fixturesPassed:selfTest()}));
else {
 const dir=fileURLToPath(new URL('../public-site/library/faq/data/',import.meta.url));
 const files=(await readdir(dir,{withFileTypes:true})).filter(f=>f.isFile()&&f.name.endsWith('.json')).map(f=>f.name).sort();
 const records=[],seen=new Set();
 for(const f of files){const r=JSON.parse(await readFile(join(dir,f),'utf8'));if(!/^[a-z]+$/.test(r.slug)||r.slug+'.json'!==f||seen.has(r.slug)||!Array.isArray(r.items)||r.items.length!==100||new Set(r.items.map(i=>i.n)).size!==100||r.items.some(i=>!Number.isInteger(i.n)||i.n<1||i.n>100||typeof i.q!=='string'||!i.q.trim()||typeof i.a!=='string'||!i.a.trim()))throw Error('Unexpected FAQ shape: '+f);seen.add(r.slug);records.push(r)}
 if(records.length!==30)throw Error('Expected 30 cancer FAQ records, got '+records.length);
 const terms=[...bank,...records.map(r=>['catalog:'+r.slug,'catalog-disease',[r.name]])];
 if(terms.some(t=>t[2].some(a=>typeof a!=='string'||!a.trim())))throw Error('Empty term');
 const results=analyze(records,terms);
 console.log(JSON.stringify({version:'1.2.0',scope:'lexical matches in public FAQ JSON only; not semantic relevance, index coverage, actual demand, ranking or clinical review',cancerGroups:records.length,faqItems:records.reduce((s,r)=>s+r.items.length,0),termGroups:terms.length,ambiguousExcluded:ambiguous,clinicalReviewStatus:records.map(r=>({slug:r.slug,status:r.clinicalApproval??'unknown'})),statusCounts:Object.fromEntries(['question_match','answer_only_match','not_observed'].map(s=>[s,results.filter(r=>r.contentStatus===s).length])),results,limitations:['One FAQ item counted once per term group; groups overlap','English aliases use ASCII token boundaries; Korean matches are literal','No clinical claims, raw question/answer text, patient information or search logs exported','Not observed is a review candidate, not evidence of a content gap across the whole website','No automatic content changes or promotion']},null,2));
}
