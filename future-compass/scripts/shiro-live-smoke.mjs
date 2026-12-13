#!/usr/bin/env node
// Public, non-personal production smoke test for Shiro. Never uses family credentials or API keys.
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
const base = 'https://future.apuda.app';
const out = [];
const row = (name, status, details='') => { const r={name,status,details};out.push(r);console.log(status.toUpperCase()+' '+name+' '+details); };
async function get(path,timeout=15000) { const t=Date.now(); const url=new URL(path,base); if(!url.pathname.startsWith('/write/api/'))url.searchParams.set('smoke_rev',process.env.GITHUB_SHA||String(t));const r=await fetch(url,{signal:AbortSignal.timeout(timeout),headers:{'cache-control':'no-cache'}});return {r,ms:Date.now()-t};}
// A push-triggered smoke test can run before Netlify publishes the new service worker.
// Read the expected cache version from the checked-out source to avoid hardcoded version drift.
const swSource = readFileSync(new URL('../dist/sw.js', import.meta.url), 'utf8');
const swVersion = swSource.match(/const CACHE\s*=\s*['"]([^'"]+)['"]/);
const expectedSWCache = swVersion ? swVersion[1] : null;
let swPassed = false;
let swDetails = '';
for (let attempt = 1; attempt <= 5; attempt++) {
  try {
    // The unique query parameter also bypasses stale intermediary caches.
    const {r,ms} = await get('/sw.js?shiro_smoke=' + Date.now() + '-' + attempt);
    const s = await r.text();
    const actualSWCache=s.match(/const CACHE\s*=\s*['"]([^'"]+)['"]/)?.[1]||'not-found';
    const matches = Boolean(expectedSWCache && actualSWCache===expectedSWCache);
    swPassed = r.ok && matches;
    swDetails = 'HTTP ' + r.status + ' / ' + ms + 'ms / expected=' + (expectedSWCache || 'not-found') + ' / actual=' + actualSWCache + ' / match=' + matches + ' / attempt ' + attempt + '/5';
  } catch(e) {
    swDetails = e.name + ': ' + e.message + ' / attempt ' + attempt + '/5';
  }
  if (swPassed) break;
  if (attempt < 5) {
    console.log('RETRY service-worker ' + swDetails + ' / next check in 20 seconds');
    await new Promise(resolve => setTimeout(resolve, 20000));
  }
}
row('service-worker', swPassed ? 'pass' : 'fail', swDetails);
try {
  const {r,ms}=await get('/shiro-help.js');const s=await r.text();
  const ok=r.ok&&s.includes("action:'chat-fast'")&&s.includes('function beginChat()')&&s.includes('function studyCodes(q)')&&s.includes('formatShiroReply(j.text)');
  row('shiro-client',ok?'pass':'fail','HTTP '+r.status+' / '+ms+'ms / Gemini routing '+ok);
} catch(e){row('shiro-client','fail',e.name+': '+e.message);}
try {
  const {r,ms}=await get('/shiro-help.css');
  const s=await r.text();
  const ok=r.ok&&s.includes('V147: fix legacy 590px cap')&&s.includes('height:calc(var(--shiro-view-height,100dvh) - 12px)');
  row('mobile-chat-height',ok?'pass':'fail','HTTP '+r.status+' / '+ms+'ms / fullscreen override '+ok);
} catch(e){row('mobile-chat-height','fail',e.name+': '+e.message);}
try {
  const {r,ms}=await get('/shiro-study.js');const s=await r.text();
  const ok=r.ok&&s.includes("function academyAnswer(text)")&&s.includes("var academy = academyAnswer(text)");
  row('academy-grounded-answers',ok?'pass':'fail','HTTP '+r.status+' / '+ms+'ms / schedule-first routing '+ok);
} catch(e){row('academy-grounded-answers','fail',e.name+': '+e.message);}
try {
  const {r,ms}=await get('/shiro-study.js');const s=await r.text();
  const ok=r.ok&&s.includes('function upcomingExamAnswer(text)')&&s.includes('학교 학사일정')&&s.includes('2026-12-09');
  row('current-final-exam-routing',ok?'pass':'fail','HTTP '+r.status+' / '+ms+'ms / forward-only final schedule '+ok);
} catch(e){row('current-final-exam-routing','fail',e.name+': '+e.message);}
try {
  const {r,ms}=await get('/shiro-ai.js');const s=await r.text();
  const ok=r.ok&&s.includes('function currentExamKB(q)')&&s.includes('중간고사 범위를 대신 보여주지 않을게');
  row('stale-midterm-filter',ok?'pass':'fail','HTTP '+r.status+' / '+ms+'ms / KB historic filtering '+ok);
} catch(e){row('stale-midterm-filter','fail',e.name+': '+e.message);}
try {
  const {r,ms}=await get('/shiro-study.js');const s=await r.text();
  const ok=r.ok&&s.includes('function followup(q)')&&s.includes('function smartSchedule(q)')&&s.includes('앞으로 30일 학교 학사일정')&&s.includes('등록된 수행평가 예정');
  row('smart-personal-routing',ok?'pass':'fail','HTTP '+r.status+' / '+ms+'ms / contextual study answers '+ok);
} catch(e){row('smart-personal-routing','fail',e.name+': '+e.message);}
try {
  const {r,ms}=await get('/shiro-ai.js');const s=await r.text();
  const ok=r.ok&&s.includes('function datedMealKB(q)')&&s.includes('var specified=raw.match')&&s.includes('자료 갱신 ');
  row('fresh-school-sources',ok?'pass':'fail','HTTP '+r.status+' / '+ms+'ms / date-based cafeteria and freshness '+ok);
} catch(e){row('fresh-school-sources','fail',e.name+': '+e.message);}
try {
  const {r,ms}=await get('/shiro-help.js');const s=await r.text();
  const ok=r.ok&&s.includes('const act=fromQuick&&S&&S.actions&&S.actions[text]');
  row('typed-question-not-navigation',ok?'pass':'fail','HTTP '+r.status+' / '+ms+'ms / text question stays a reply '+ok);
} catch(e){row('typed-question-not-navigation','fail',e.name+': '+e.message);}
try {
  const {r,ms}=await get('/tablet.js');const s=await r.text();
  const ok=r.ok&&s.includes('ApuDa study desk mode')&&s.includes('fc-desk-display-v1')&&s.includes('navigator.wakeLock.request')&&s.includes('desk-overview');
  row('ipad-desk-controller',ok?'pass':'fail','HTTP '+r.status+' / '+ms+'ms / desk mode controller '+ok);
} catch(e){row('ipad-desk-controller','fail',e.name+': '+e.message);}
try {
  const {r,ms}=await get('/tablet.css');const s=await r.text();
  const ok=r.ok&&s.includes('V152 — 12.9-inch iPad desk mode')&&s.includes('html.tb.tb-desk .fm .fm-clock')&&s.includes('html.tb.tb-desk .shiro-panel.shiro-typing');
  row('ipad-desk-responsive-css',ok?'pass':'fail','HTTP '+r.status+' / '+ms+'ms / tablet portrait-landscape and focus styles '+ok);
} catch(e){row('ipad-desk-responsive-css','fail',e.name+': '+e.message);}
try {
  const {r,ms}=await get('/tablet.js');const s=await r.text();
  const ok=r.ok&&s.includes('desk-week-strip')&&s.includes('desk-progress')&&s.includes('FC_PLANNER.dailyReflection()');
  row('diary-controller',ok?'pass':'fail','HTTP '+r.status+' / '+ms+'ms / journal '+ok);
} catch(e){row('diary-controller','fail',e.name+': '+e.message);}
try {
  const {r,ms}=await get('/tablet.css');const s=await r.text();
  const ok=r.ok&&s.includes('V153 — editorial study journal')&&s.includes('.desk-journal');
  row('diary-theme',ok?'pass':'fail','HTTP '+r.status+' / '+ms+'ms / journal style '+ok);
} catch(e){row('diary-theme','fail',e.name+': '+e.message);}
try {
  const {r,ms}=await get('/planner.js');const s=await r.text();
  const ok=r.ok&&s.includes('dailyReflection: closeCard');
  row('diary-reflection-reuse',ok?'pass':'fail','HTTP '+r.status+' / '+ms+'ms / planner reflection '+ok);
} catch(e){row('diary-reflection-reuse','fail',e.name+': '+e.message);}
try {
  const {r,ms}=await get('/tablet.js');const s=await r.text();
  const ok=r.ok&&s.includes('function weeklySummary(')&&s.includes('function drawNotebook(')&&s.includes('data-desk-date')&&s.includes('fc-desk-ask');
  row('smart-diary-pages',ok?'pass':'fail','HTTP '+r.status+' / '+ms+'ms / date pages and weekly assistant '+ok);
} catch(e){row('smart-diary-pages','fail',e.name+': '+e.message);}
try {
  const {r,ms}=await get('/tablet.css');const s=await r.text();
  const ok=r.ok&&s.includes('V154 — interactive notebook pages')&&s.includes('.desk-weekday.is-selected')&&s.includes('.desk-notebook-grid');
  row('smart-diary-responsive',ok?'pass':'fail','HTTP '+r.status+' / '+ms+'ms / journal responsive layout '+ok);
} catch(e){row('smart-diary-responsive','fail',e.name+': '+e.message);}
try {
  const {r,ms}=await get('/shiro-help.js');const s=await r.text();
  const ok=r.ok&&s.includes("window.addEventListener('fc-desk-ask'")&&s.includes("['오늘 뭐부터 해야 해?','시험일정','학원은?','오늘 할 일'].includes(q)");
  row('smart-diary-ai-bridge',ok?'pass':'fail','HTTP '+r.status+' / '+ms+'ms / allowlisted diary questions '+ok);
} catch(e){row('smart-diary-ai-bridge','fail',e.name+': '+e.message);}
try {
  const {r,ms}=await get('/tablet.js');const s=await r.text();
  const ok=r.ok&&s.includes('function monthDates(day)')&&s.includes('function filteredNotes(items,subject,q)')&&s.includes('FC_PLANNER.portions()');
  row('study-library-controller',ok?'pass':'fail','HTTP '+r.status+' / '+ms+'ms / calendar notes and exam workload '+ok);
} catch(e){row('study-library-controller','fail',e.name+': '+e.message);}
try {
  const {r,ms}=await get('/tablet.css');const s=await r.text();
  const ok=r.ok&&s.includes('V156 — monthly calendar')&&s.includes('.desk-month-grid')&&s.includes('.desk-note-filters');
  row('study-library-style',ok?'pass':'fail','HTTP '+r.status+' / '+ms+'ms / tablet library styles '+ok);
} catch(e){row('study-library-style','fail',e.name+': '+e.message);}
try {
  const {r,ms}=await get('/talk-note.js');const s=await r.text();
  const ok=r.ok&&s.includes('diaryIndex: function ()')&&s.includes("if (isParent() || document.documentElement.classList.contains('pin-locked')) return [];");
  row('study-library-note-index',ok?'pass':'fail','HTTP '+r.status+' / '+ms+'ms / guarded existing note index '+ok);
} catch(e){row('study-library-note-index','fail',e.name+': '+e.message);}
try {
  const {r,ms}=await get('/diary-ink.js');const s=await r.text();
  const ok=r.ok&&s.includes('fc_diary_ink_v1')&&s.includes("'pointerdown'")&&s.includes("toDataURL('image/png')");
  row('diary-handwriting',ok?'pass':'fail','HTTP '+r.status+' / '+ms+'ms / handwriting assets '+ok);
} catch(e){row('diary-handwriting','fail',e.name+': '+e.message);}
try {
  const {r,ms}=await get('/shiro-study.js');const s=await r.text();
  const ok=r.ok&&s.includes('function summarizeLearning(')&&s.includes('function learningInsights(');
  row('learning-insights',ok?'pass':'fail','HTTP '+r.status+' / '+ms+'ms / local learning metrics '+ok);
} catch(e){row('learning-insights','fail',e.name+': '+e.message);}
try {
  const {r,ms}=await get('/study.html');const s=await r.text();
  const ok=r.ok&&s.includes('src="diary-ink.js"');
  row('handwriting-entry',ok?'pass':'fail','HTTP '+r.status+' / '+ms+'ms / handwriting script loaded '+ok);
} catch(e){row('handwriting-entry','fail',e.name+': '+e.message);}
try {
  const {r,ms}=await get('/study.html');const s=await r.text();
  row('study-page',r.ok&&s.includes('shiro-help.js')?'pass':'fail','HTTP '+r.status+' / '+ms+'ms / shiro loaded '+s.includes('shiro-help.js'));
} catch(e){row('study-page','fail',e.name+': '+e.message);}
try {
  const {r,ms}=await get('/tablet.js');const s=await r.text();
  const ok=r.ok&&s.includes('function sectionNav(content)')&&s.includes('function prioritizeSections(content,layout,day)')&&s.includes('data-desk-jump');
  row('diary-section-navigation',ok?'pass':'fail','HTTP '+r.status+' / '+ms+'ms / action-first and section navigation '+ok);
} catch(e){row('diary-section-navigation','fail',e.name+': '+e.message);}
try {
  const {r,ms}=await get('/tablet.css');const s=await r.text();
  const ok=r.ok&&s.includes('V160 — action-first journal')&&s.includes('.desk-section-nav button:focus-visible');
  row('diary-section-style',ok?'pass':'fail','HTTP '+r.status+' / '+ms+'ms / responsive section controls '+ok);
} catch(e){row('diary-section-style','fail',e.name+': '+e.message);}
try {
  const {r,ms}=await get('/diary-ink.js');const s=await r.text();
  const ok=r.ok&&s.includes('data-ink-redo')&&s.includes('redoStack.push(doc.strokes.pop())')&&s.includes("window.addEventListener('pagehide'");
  row('handwriting-editing',ok?'pass':'fail','HTTP '+r.status+' / '+ms+'ms / redo and page-exit persistence '+ok);
} catch(e){row('handwriting-editing','fail',e.name+': '+e.message);}
try {
  const {r,ms}=await get('/shiro-study.js');const s=await r.text();
  const ok=r.ok&&s.includes('function learningPeriod(day,n)')&&s.includes('var ranked=insights.pending');
  row('study-periods-and-review',ok?'pass':'fail','HTTP '+r.status+' / '+ms+'ms / calendar periods and unified review data '+ok);
} catch(e){row('study-periods-and-review','fail',e.name+': '+e.message);}
try {
  const {r,ms}=await get('/tablet.js');const s=await r.text();
  const ok=r.ok&&s.includes('function monthCellFacts(')&&s.includes('notes,portions,cells')&&s.includes('data-desk-period')&&s.includes('desk-trend');
  row('diary-calendar-period-ui',ok?'pass':'fail','HTTP '+r.status+' / '+ms+'ms / calendar refresh and period chart '+ok);
} catch(e){row('diary-calendar-period-ui','fail',e.name+': '+e.message);}
try {
  const {r,ms}=await get('/shiro-study.js');const s=await r.text();
  const ok=r.ok&&s.includes('daily:Object.keys(daily)')&&s.includes('learningPeriod: learningPeriod');
  row('daily-focus-aggregation',ok?'pass':'fail','HTTP '+r.status+' / '+ms+'ms / daily recorded time '+ok);
} catch(e){row('daily-focus-aggregation','fail',e.name+': '+e.message);}
try {
  const {r,ms}=await get('/diary-ink.js');const s=await r.text();
  const ok=r.ok&&s.includes('function savedPages(all)')&&s.includes('function acceptPointer(type,penOnly)')&&s.includes('data-ink-pen-only');
  row('ink-page-picker-and-pen',ok?'pass':'fail','HTTP '+r.status+' / '+ms+'ms / handwriting picker and input filter '+ok);
} catch(e){row('ink-page-picker-and-pen','fail',e.name+': '+e.message);}
try {
  const {r,ms}=await get('/tablet.css');const s=await r.text();
  const ok=r.ok&&s.includes('V161 — diary periods')&&s.includes('V161 handwriting convenience');
  row('diary-v161-styles',ok?'pass':'fail','HTTP '+r.status+' / '+ms+'ms / responsive chart and ink styles '+ok);
} catch(e){row('diary-v161-styles','fail',e.name+': '+e.message);}
try {
  const {r,ms}=await get('/tablet.js');const s=await r.text();
  const ok=r.ok&&s.includes('function noteFolders(')&&s.includes('data-desk-favorite')&&s.includes('data-desk-more-notes')&&s.includes('function examDashboard(');
  row('diary-v163-features',ok?'pass':'fail','HTTP '+r.status+' / '+ms+'ms / notebook folders, favorites and exam dashboard '+ok);
} catch(e){row('diary-v163-features','fail',e.name+': '+e.message);}
try {
  const {r,ms}=await get('/tablet.css');const s=await r.text();
  const ok=r.ok&&s.includes('V163 — subject notebook covers')&&s.includes('.desk-folder-grid')&&s.includes('.desk-exam-summary');
  row('diary-v163-styles',ok?'pass':'fail','HTTP '+r.status+' / '+ms+'ms / subject covers and exam styles '+ok);
} catch(e){row('diary-v163-styles','fail',e.name+': '+e.message);}
try {
  const {r,ms}=await get('/tablet.js');const s=await r.text();
  const ok=r.ok&&s.includes('function reviewDeskData(')&&s.includes('desk-review-queue')&&s.includes('data-rc-open');
  row('diary-v164-review-queue',ok?'pass':'fail','HTTP '+r.status+' / '+ms+'ms / integrated recall queue '+ok);
} catch(e){row('diary-v164-review-queue','fail',e.name+': '+e.message);}
try {
  const {r,ms}=await get('/planner.js');const s=await r.text();
  const ok=r.ok&&s.includes('function reviewQueue(')&&s.includes('reviewQueue: reviewQueue');
  row('diary-v164-planner-queue',ok?'pass':'fail','HTTP '+r.status+' / '+ms+'ms / overdue queue '+ok);
} catch(e){row('diary-v164-planner-queue','fail',e.name+': '+e.message);}
try {
  const {r,ms}=await get('/review-recall.js');const s=await r.text();
  const ok=r.ok&&s.includes('function permitted()')&&s.includes('due=pending?pending.date:t')&&s.includes("sheet.querySelector('.rc-ans').hidden");
  row('diary-v164-recall-guards',ok?'pass':'fail','HTTP '+r.status+' / '+ms+'ms / recall permissions and dates '+ok);
} catch(e){row('diary-v164-recall-guards','fail',e.name+': '+e.message);}
try {
  const {r,ms}=await get('/tablet.js');const s=await r.text();
  const ok=r.ok&&s.includes('function growthReport(')&&s.includes('function reportPeriods(')&&s.includes('desk-growth-table');
  row('diary-v165-growth-report',ok?'pass':'fail','HTTP '+r.status+' / '+ms+'ms / equal-period monthly growth report '+ok);
} catch(e){row('diary-v165-growth-report','fail',e.name+': '+e.message);}
try {
  const {r,ms}=await get('/tablet.css');const s=await r.text();
  const ok=r.ok&&s.includes('V165 — monthly growth report')&&s.includes('.desk-growth-table');
  row('diary-v165-growth-style',ok?'pass':'fail','HTTP '+r.status+' / '+ms+'ms / monthly report styles '+ok);
} catch(e){row('diary-v165-growth-style','fail',e.name+': '+e.message);}
try {
  const {r,ms}=await get('/tablet.js');const s=await r.text();
  const ok=r.ok&&s.includes('function normalizeView(')&&s.includes('function applyView(active)')&&s.includes('data-desk-immersive')&&s.includes('fc-desk-view-v1');
  row('diary-v166-view-settings',ok?'pass':'fail','HTTP '+r.status+' / '+ms+'ms / immersive view and device preferences '+ok);
} catch(e){row('diary-v166-view-settings','fail',e.name+': '+e.message);}
try {
  const {r,ms}=await get('/tablet.css');const s=await r.text();
  const ok=r.ok&&s.includes('V166 — optional immersive diary')&&s.includes('tb-large-text')&&s.includes('tb-compact')&&s.includes('today-focused.tb-grid{columns:auto!important');
  row('diary-v166-view-style',ok?'pass':'fail','HTTP '+r.status+' / '+ms+'ms / responsive display styles '+ok);
} catch(e){row('diary-v166-view-style','fail',e.name+': '+e.message);}
try {
  const {r,ms}=await get('/diary-backup.js');const s=await r.text();
  const ok=r.ok&&s.includes('function validateInk(')&&s.includes('function merge(before,imported)')&&s.includes("throw Error('changed')")&&s.includes("throw Error('rollback')");
  row('diary-v167-backup-safety',ok?'pass':'fail','HTTP '+r.status+' / '+ms+'ms / validated non-destructive merge '+ok);
} catch(e){row('diary-v167-backup-safety','fail',e.name+': '+e.message);}
try {
  const {r,ms}=await get('/study.html');const h=await r.text();const t=await get('/tablet.js');const s=await t.r.text();
  const ok=r.ok&&t.r.ok&&h.includes('src="diary-backup.js"')&&s.includes('data-diary-backup-open');
  row('diary-v167-backup-entry',ok?'pass':'fail','HTTP '+r.status+' / '+ms+'ms / backup entry '+ok);
} catch(e){row('diary-v167-backup-entry','fail',e.name+': '+e.message);}
try {
  const {r,ms}=await get('/today-focus.js');const s=await r.text();
  const ok=r.ok&&s.includes('function reviewRows(')&&s.includes('g.FC_PLANNER.reviewQueue')&&s.includes('m.due[0].reviewDue');
  row('diary-v168-review-parity',ok?'pass':'fail','HTTP '+r.status+' / '+ms+'ms / today overdue review parity '+ok);
} catch(e){row('diary-v168-review-parity','fail',e.name+': '+e.message);}
try {
  const {r,ms}=await get('/diary-ink.js');const s=await r.text();
  const ok=r.ok&&s.includes('function pageChanged(')&&s.includes('pageChanged(all,k,pageBaseline)')&&s.includes('pageChanged(all,key(doc.date,doc.subject),pageBaseline)');
  row('diary-v168-ink-conflicts',ok?'pass':'fail','HTTP '+r.status+' / '+ms+'ms / page conflict protection '+ok);
} catch(e){row('diary-v168-ink-conflicts','fail',e.name+': '+e.message);}
try {
  const {r,ms}=await get('/diary-backup.js');const s=await r.text();
  const ok=r.ok&&s.includes('restoreFocus===true&&allowed()')&&s.includes("typeof dlg.showModal==='function'");
  row('diary-v168-dialog-accessibility',ok?'pass':'fail','HTTP '+r.status+' / '+ms+'ms / backup dialog focus and fallback '+ok);
} catch(e){row('diary-v168-dialog-accessibility','fail',e.name+': '+e.message);}
try {
  const {r,ms}=await get('/tablet.js');const s=await r.text();
  const ok=r.ok&&s.includes('var examMemo=null;')&&s.includes('function weeklyTaskReader(')&&s.includes('if(document.hidden)return;tick()');
  row('diary-v169-render-efficiency',ok?'pass':'fail','HTTP '+r.status+' / '+ms+'ms / calendar cache, weekly task indexing, hidden tab guard '+ok);
} catch(e){row('diary-v169-render-efficiency','fail',e.name+': '+e.message);}
try {
  const {r,ms}=await get('/sw.js');const s=await r.text();
  const ok=r.ok&&s.includes('async function warmAssets(')&&s.includes('async function serveAsset(')&&s.includes('required offline assets unavailable');
  row('diary-v169-offline-worker',ok?'pass':'fail','HTTP '+r.status+' / '+ms+'ms / bounded cache and fallback safeguards '+ok);
} catch(e){row('diary-v169-offline-worker','fail',e.name+': '+e.message);}
try {
  const a=await get('/shiro-study.js'),b=await get('/tablet.js');const s=await a.r.text(),t=await b.r.text();
  const ok=a.r.ok&&b.r.ok&&s.includes('function buildDailyPlan(')&&s.includes('dailyPlan: dailyPlan')&&t.includes('SHIRO_STUDY.dailyPlan()')&&t.includes('desk-daily-plan');
  row('diary-v171-shared-plan',ok?'pass':'fail','shared priority and workload plan '+ok);
} catch(e){row('diary-v171-shared-plan','fail',e.name+': '+e.message);}
try {
  const a=await get('/shiro-study.js'),b=await get('/tablet.js'),c=await get('/shiro-help.js');
  const s=await a.r.text(),t=await b.r.text(),h=await c.r.text();
  const ok=a.r.ok&&b.r.ok&&c.r.ok&&s.includes('function conceptEvidence(')&&s.includes('conceptInsights: conceptInsights')&&t.includes('desk-concepts')&&t.includes('SHIRO_STUDY.conceptInsights()')&&h.includes("'취약 개념'");
  row('diary-v172-concept-evidence',ok?'pass':'fail','local retained review evidence and concept panel '+ok);
} catch(e){row('diary-v172-concept-evidence','fail',e.name+': '+e.message);}
try {
  const a=await get('/review-recall.js'),b=await get('/tablet.js');const s=await a.r.text(),t=await b.r.text();
  const ok=a.r.ok&&b.r.ok&&s.includes('function quizDefinitions(')&&s.includes('data-rc-quiz-hint')&&s.includes('function sameTerm(')&&t.includes('desk-quiz');
  row('diary-v173-note-quiz',ok?'pass':'fail','note-bound retrieval questions and hints '+ok);
} catch(e){row('diary-v173-note-quiz','fail',e.name+': '+e.message);}
try {
  const a=await get('/shiro-study.js'),b=await get('/tablet.js'),c=await get('/shiro-help.js');
  const s=await a.r.text(),t=await b.r.text(),h=await c.r.text();
  const ok=a.r.ok&&b.r.ok&&c.r.ok&&s.includes('function examSprint(')&&s.includes('examSprintInsights: examSprintInsights')&&t.includes('desk-exam-sprint')&&h.includes("'시험 직전 복습'");
  row('diary-v174-exam-sprint',ok?'pass':'fail','registered exam sprint and exact subject recall '+ok);
} catch(e){row('diary-v174-exam-sprint','fail',e.name+': '+e.message);}
// Exact deployed bytes, not just presence of a marker in an older or mixed release.
const releaseAssets=['sw.js','study.html','tablet.js','tablet.css','today-focus.js','planner.js','review-recall.js','diary-ink.js','diary-backup.js','shiro-study.js','shiro-help.js'];
const hash=x=>createHash('sha256').update(x).digest('hex');
// Public Netlify response has one observed header URL rewrite. Allow only this
// exact byte substitution and separately verify both navigation routes.
const sourceTodayAnchor='<a class="ab-icon" href="today.html" aria-label="오늘 한눈에">';
const servedTodayAnchor="<a aria-label='오늘 한눈에' class='ab-icon' href='/today'>";
function knownStudyRewrite(local,live){
  const source=local.toString('utf8');
  if(source.split(sourceTodayAnchor).length!==2)return false;
  return Buffer.from(source.replace(sourceTodayAnchor,servedTodayAnchor),'utf8').equals(live);
}
async function verifyTodayRoutes(){
  try{
    const pages=[];
    for(const route of ['/today.html','/today']){
      const {r}=await get(route);
      const bytes=Buffer.from(await r.arrayBuffer());
      const html=bytes.toString('utf8'),url=new URL(r.url);
      pages.push({ok:r.ok&&url.origin===base&&['/today','/today.html'].includes(url.pathname)&&html.includes('src="today-view.js"')&&html.includes('src="pin-gate.js"')&&html.includes('TodayView.render('),hash:hash(bytes),status:r.status,path:url.pathname});
    }
    return {ok:pages.every(p=>p.ok)&&pages[0].hash===pages[1].hash,detail:pages.map(p=>p.status+' '+p.path+' '+p.hash.slice(0,12)).join(' / ')};
  }catch(e){return {ok:false,detail:e.name}}
}
async function verifyAsset(asset){
  let last={asset,ok:false,status:'not-run',local:'-',live:'-'};
  for(let attempt=1;attempt<=3;attempt++){
    try{
      const local=readFileSync(new URL('../dist/'+asset,import.meta.url));
      const {r}=await get('/'+asset+'?verify_attempt='+attempt+'-'+Date.now());
      const live=Buffer.from(await r.arrayBuffer());
      const sourceHash=hash(local),liveHash=hash(live);
      last={asset,ok:r.ok&&sourceHash===liveHash,knownRewrite:r.ok&&asset==='study.html'&&knownStudyRewrite(local,live),status:r.status,local:sourceHash.slice(0,12),live:liveHash.slice(0,12),attempt};
      if(last.ok||last.knownRewrite)return last;
    }catch(e){last={asset,ok:false,status:e.name,local:'-',live:'-',attempt}}
  }
  return last;
}
const releaseResults=[];
for(let i=0;i<releaseAssets.length;i+=3)releaseResults.push(...await Promise.all(releaseAssets.slice(i,i+3).map(verifyAsset)));
const todayRoutes=await verifyTodayRoutes();
row('today-route-equivalence',todayRoutes.ok?'pass':'fail',todayRoutes.detail);
for(const x of releaseResults){
  const accepted=x.asset==='study.html'&&x.knownRewrite&&todayRoutes.ok;
  row('release-exact-'+x.asset,x.ok?'pass':accepted?'info':'fail','HTTP '+x.status+' / source='+x.local+' / live='+x.live+' / attempt='+x.attempt+(accepted?' / raw bytes differ by verified single header URL rewrite':''));
  if(x.asset==='study.html')row('release-study-html-equivalence',x.ok||accepted?'pass':'fail',x.ok?'Exact original bytes':accepted?'Only known anchor substitution, both today routes identical':'Unexpected content difference or broken today route');
}
let status=null;
try{
  const {r,ms}=await get('/write/api/feedback');status=await r.json();
  const label=status?.provider==='gemini'&&status?.ai===true?'pass':'warn';
  row('gemini-env-status',r.ok?label:'fail','HTTP '+r.status+' / '+ms+'ms / provider='+status?.provider+' / ai='+status?.ai+' / code_required='+status?.code_required);
}catch(e){row('gemini-env-status','fail',e.name+': '+e.message);}
if(status?.provider==='gemini'&&status?.ai===true&&!status?.code_required){
  const question={request_id:'shiro-smoke-20261126',mode:'draft',answer:'고려는 왕권을 강화하려고 중앙 정치 제도를 정비하고 지방에 관리들을 파견하였다. 하지만 귀족과 무신 세력이 정치에 영향을 주었다.',set:{question:'고려 시대 정치 변화의 핵심 원인을 설명하시오.',min:60,max:250,passages:[{label:'가',text:'고려는 통치 체제를 정비하는 과정에서 귀족 사회와 무신 정권을 거쳤다.'}],points:['왕권 강화','지배 세력의 변화']}};
  try{
    const t0=Date.now();const r=await fetch(base+'/write/api/feedback',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(question),signal:AbortSignal.timeout(55000)});
    const j=await r.json().catch(()=>({}));
    const good=r.ok&&j.ok===true&&j.feedback;
    row('real-gemini-answer',good?'pass':'fail','HTTP '+r.status+' / '+(Date.now()-t0)+'ms / received feedback='+!!j.feedback+' / error-code='+(j.code||'-'));
    if(good)row('sample-answer','info',JSON.stringify(j.feedback).slice(0,700));
  }catch(e){row('real-gemini-answer','fail',e.name+': '+e.message);}
}else row('real-gemini-answer','skip','Requires Gemini configured and public no-code test; did not bypass authentication.');
row('authenticated-shiro-chat','skip','Family token required; cannot send a real Shiro chat question without an authenticated session.');
const summary='## 흰둥이 실서비스 연결 점검\n\n'+out.map(x=>'| '+x.name+' | '+x.status+' | '+x.details.replaceAll('|','\\|').replaceAll('\n',' ')+' |').join('\n')+'\n';
if(process.env.GITHUB_STEP_SUMMARY){const fs=await import('node:fs');fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY,'|항목|상태|세부 결과|\n|---|---|---|\n'+summary.split('\n').slice(2).join('\n'));}
{const fs=await import('node:fs');fs.writeFileSync('shiro-smoke.md','# 흰둥이 실서비스 검사 결과\n\n'+new Date().toISOString()+'\n\nSource commit: '+(process.env.GITHUB_SHA||'local')+'\n\n| 항목 | 상태 | 상세 결과 |\n|---|---|---|\n'+out.map(x=>'| '+x.name+' | '+x.status+' | '+x.details.replaceAll('|','/').replaceAll('\n',' ')+' |').join('\n')+'\n');}
if(out.some(x=>x.status==='fail'))process.exitCode=1;
