import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const src=n=>readFileSync(new URL('../dist/'+n,import.meta.url),'utf8');
const part=(s,a,b)=>{const i=s.indexOf(a),j=s.indexOf(b,i+a.length);assert.ok(i>=0&&j>i,a);return s.slice(i,j)};
const plus=(d,n)=>new Date(Date.parse(d+'T12:00:00Z')+n*86400000).toISOString().slice(0,10);
const tablet=src('tablet.js'),study=src('shiro-study.js'),ink=src('diary-ink.js');
const month=new Function(part(tablet,'  function monthCellFacts(','  function drawStudyLibrary(')+';return monthCellFacts;')();
const dates=['2026-12-11','2026-12-12'];
const tasks=[{id:'a',date:dates[0],done:false},{id:'b',date:dates[1],done:true},{id:'c',date:dates[1],done:true}];
const pri={c:{st:'no'}},notes=[{date:dates[0]}],days={[dates[1]]:{good:'test'}};
const cells=month(dates,tasks,pri,notes,days);
assert.equal(cells[0].count,1);assert.equal(cells[0].done,0);assert.equal(cells[1].count,1);
assert.equal(cells[0].hasNote,true);assert.equal(cells[1].hasReflection,true);
const changed=month(dates,tasks.map(x=>x.id==='a'?{...x,done:true}:x),pri,notes,days);
assert.equal(changed[0].done,1);assert.notDeepEqual(changed,cells);
const calc=new Function('addD',part(study,'  function summarizeLearning(','  function learningInsights(')+';return {summarizeLearning,learningPeriod};')(plus);
const data={again:{a:['2026-12-01','2026-12-12'],b:['2026-12-12'],c:['2026-12-12']},againDone:{'b@2026-12-12':true},focus:[{date:'2026-12-06',min:20,subject:'history'},{date:'2026-12-12',min:30,subject:'math'},{date:'2026-12-12',min:15,subject:'math'},{date:'2026-12-09x',min:99,subject:'invalid'},{date:'2026-12-13',min:99,subject:'future'}]};
const reviews=[{id:'a',title:'A'},{id:'a',title:'A'},{id:'b',title:'B'},{id:'c',done:true}];
const result=calc.summarizeLearning(data,reviews,'2026-12-12');
assert.equal(result.minutes,65);assert.equal(result.activeDays,2);assert.equal(result.daily.length,7);
assert.equal(result.daily.reduce((n,x)=>n+x.min,0),65);assert.equal(result.daily[1].min,0);
assert.equal(result.pending.length,1);assert.equal(result.pending[0].date,'2026-12-01');
assert.equal(calc.learningPeriod('2026-12-12','이번주').start,'2026-12-07');
assert.equal(calc.learningPeriod('2027-01-05','지난달').start,'2026-12-01');
assert.equal(calc.summarizeLearning({},[],'2028-02-29','2028-02-01').daily.length,29);
const fn=new Function('validDate',part(ink,' function savedPages(',' function say(')+';return {savedPages,acceptPointer};')(d=>/^\d{4}-\d{2}-\d{2}$/.test(d));
assert.equal(fn.savedPages({a:{date:'2026-12-11',subject:'math',updated:'2026-12-12'},b:{date:'2026-12-12',subject:'history',updated:'2026-12-13'},c:{date:'invalid',subject:'none'}})[0].subject,'history');
assert.equal(fn.acceptPointer('pen',true),true);assert.equal(fn.acceptPointer('touch',true),false);assert.equal(fn.acceptPointer('touch',false),true);
assert.match(ink,/pin-locked/);assert.doesNotMatch(ink,/\bfetch\s*\(/);
assert.match(tablet,/notes,portions,cells/);assert.match(tablet,/currentInsights\?currentInsights.pending.length/);
console.log('PASS: diary V161 calendar invalidation, period aggregation, backlog deduplication, saved ink pages, pen-only filter and local privacy');

const folders=new Function(part(tablet,'  function toggleFavorite(','  function filteredNotes(')+';return {toggleFavorite,noteFolders};')();
const folderRows=folders.noteFolders([{id:'a',subject:'math'},{id:'b',subject:'math'},{id:'c',subject:'history'}],['a','deleted']);
assert.equal(folderRows.all,3);assert.equal(folderRows.marked,1);
assert.equal(folderRows.subjects.find(x=>x[0]==='math')[1],2);
assert.deepEqual(folders.toggleFavorite(['a'],'a'),[]);
assert.deepEqual(folders.toggleFavorite(['a'],'b'),['a','b']);
assert.equal(folders.toggleFavorite(Array.from({length:500},(_,i)=>String(i)),'new').length,500);
const examRows=new Function('validDay',part(tablet,'  function examDashboard(','  function drawStudyLibrary(')+';return examDashboard;')(d=>/^\d{4}-\d{2}-\d{2}$/.test(d));
const exams=examRows('2026-12-12',[{id:'a',kind:'시험',date:'2026-12-12'},{id:'b',kind:'시험',date:'2026-12-14'},{id:'c',kind:'시험',date:'2026-12-15'},{id:'d',kind:'시험',date:'2026-12-10'},{id:'e',kind:'시험',date:'2026-12-15',done:true},{id:'f',kind:'과제',date:'2026-12-12'}],[{id:'b',from:10,to:20}]);
assert.equal(exams.length,3);assert.equal(exams[0].dday,0);assert.equal(exams[1].portion.from,10);assert.equal(exams[2].portion,null);
assert.match(tablet,/data-desk-more-notes/);assert.match(tablet,/notes\.some\(function\(n\)\{return n\.id===id\}\)/);
console.log('PASS: V163 notebook folders, local favorites, pagination and current exam dashboard');

const plannerSrc=src('planner.js'),recallSrc=src('review-recall.js');
const queue=new Function(part(plannerSrc,'  function reviewQueue(','  function dueAgain(')+';return reviewQueue;')();
const backlog=[{id:'a',title:'math',subject:'수학'},{id:'a',title:'math',subject:'수학'},{id:'b',title:'done occurrence'},{id:'c',done:true},{id:'d',title:'bad date'},{id:'e',title:'today'}];
const pp={again:{a:['2026-11-01','2026-12-12'],b:['2026-12-12'],c:['2026-12-12'],d:['2026-11-31'],e:['2026-12-12','2026-12-13']},againDone:{'b@2026-12-12':1}};
const dq=queue(backlog,pp,'2026-12-12');
assert.deepEqual(dq.map(x=>[x.r.id,x.date]),[['a','2026-11-01'],['e','2026-12-12']]);
assert.deepEqual(calc.summarizeLearning(pp,backlog,'2026-12-12').pending.map(x=>[x.id,x.date]),dq.map(x=>[x.r.id,x.date]));
const project=new Function(part(tablet,'  function reviewDeskData(','  function drawNotebook(')+';return reviewDeskData;')();
const projected=project(dq,{a:[{r:'meh'}]},'2026-12-12');
assert.equal(projected[0].last,'헷갈림');assert.equal(projected[0].overdue,true);assert.equal(projected[1].last,'첫 확인');assert.equal(projected[1].overdue,false);
let allowed=true,saves=0;const rstate={reviews:[{id:'a',date:'2026-12-01'}]};
const recallData={again:{a:['2026-12-02','2026-12-04','2026-12-08','2026-12-20']},againDone:{},recall:{}};
const nextReview=new Function('permitted','FP','P','state','today','addD','diff',part(recallSrc,'  function adaptiveDays(','  function preview(')+part(recallSrc,'  function reschedule(','  /* ---------- 시트')+';return reschedule;')(()=>allowed,()=>({save:()=>{saves++}}),()=>recallData,rstate,()=> '2026-12-12',plus,(a,b)=>Math.round((Date.parse(b)-Date.parse(a))/86400000));
assert.equal(nextReview('a','2026-12-02','bad'),'2026-12-13');assert.equal(saves,1);
assert.equal(recallData.againDone['a@2026-12-08'],1);assert.ok(recallData.again.a.includes('2026-12-15'));
assert.equal(recallData.recall.a[0].r,'bad');allowed=false;
assert.equal(nextReview('a','2026-12-13','good'),null);assert.equal(saves,1);allowed=true;
assert.equal(nextReview('a','2026-12-13','invalid'),null);assert.equal(saves,1);
assert.match(recallSrc,/sheet\.querySelector\('\.rc-ans'\)\.hidden/);
assert.match(tablet,/data-rc-open/);
console.log('PASS: V164 overdue queue parity, recall projections, adaptive dates and access guards');

const growth=new Function('plus','validDay',part(tablet,'  function reportPeriods(','  // V164:')+';return {reportPeriods,reportCounts,subjectChange,growthReport};')(plus,d=>/^\d{4}-\d{2}-\d{2}$/.test(d));
const periods=growth.reportPeriods('2026-12-31');
assert.equal(periods.days,30);assert.equal(periods.equalCurrent.end,'2026-12-30');assert.equal(periods.previous.end,'2026-11-30');
assert.equal(growth.reportPeriods('2027-01-05').previous.start,'2026-12-01');
assert.equal(growth.reportPeriods('2028-03-31').days,29);
const reportP={pri:{b:{st:'no'}},weeks:{'2026-12-07':{rocks:[{title:'goal',st:'done'},{title:'unfinished',st:''},{title:'',st:'done'}]},'2026-11-30':{rocks:[{title:'prior',st:'done'}]}},recall:{a:[{d:'2026-12-12',r:'good'},{d:'2026-11-12',r:'bad'},{d:'2026-12-12',r:'invalid'}]},days:{'2026-12-12':{good:'test'}}};
const reportTasks=[{id:'a',date:'2026-12-12',done:true},{id:'b',date:'2026-12-12',done:true},{id:'c',date:'2026-12-14',done:false}];
const reportResult=growth.growthReport('2026-12-13',reportP,reportTasks,r=>({minutes:r.start==='2026-12-01'?60:30,activeDays:1,subjects:r.start==='2026-12-01'?[{subject:'math',min:60}]:[{subject:'history',min:30}]}));
assert.equal(reportResult.counts.total,1);assert.equal(reportResult.counts.done,1);
assert.equal(reportResult.counts.goals,2);assert.equal(reportResult.counts.goalsDone,1);
assert.equal(reportResult.counts.ratings.good,1);assert.equal(reportResult.counts.ratings.bad,0);
assert.equal(reportResult.priorCounts.ratings.bad,1);assert.equal(reportResult.counts.reflect,1);
assert.equal(reportResult.compareNow,60);assert.equal(reportResult.comparePrev,30);
assert.equal(reportResult.subjects.length,2);assert.equal(reportResult.subjects[0].previous,0);
assert.equal(growth.growthReport('2026-12-13',{},[],()=>null),null);
assert.match(tablet,/항목별 최근 12회만 보존/);assert.match(tablet,/양쪽 기간 기록이 있어야/);
console.log('PASS: V165 equal-day comparison, calendar boundaries, registered tasks and retained self-assessment');

const viewSrc=part(tablet,'  function normalizeView(','  function updateViewControls(');
const flags=new Set();let childRole=true,lockedRole=false,removed=0;
const rootStub={classList:{contains:k=>k==='pin-locked'?lockedRole:flags.has(k),toggle:(k,on)=>on?flags.add(k):flags.delete(k)}};
const prefs=new Function('localStorage','root','child',"var viewKey='test',immersive=false,viewPanel=null;"+viewSrc+";return {normalizeView,applyView,set:(v,on,p)=>{view=normalizeView(v);immersive=on;viewPanel=p},immersive:()=>immersive};")({getItem:()=>'{bad'},rootStub,()=>childRole);
assert.deepEqual(prefs.normalizeView(null),{size:'normal',density:'comfortable'});
assert.deepEqual(prefs.normalizeView({size:'bad',density:'bad'}),{size:'normal',density:'comfortable'});
prefs.set({size:'large',density:'compact'},true,{remove:()=>removed++});prefs.applyView(true);
assert.deepEqual([...flags].sort(),['tb-compact','tb-immersive','tb-large-text']);
lockedRole=true;prefs.applyView(true);assert.equal(flags.size,0);assert.equal(prefs.immersive(),false);assert.equal(removed,1);
lockedRole=false;prefs.set({size:'large',density:'compact'},true,null);childRole=false;prefs.applyView(true);assert.equal(flags.size,0);
childRole=true;prefs.set({size:'large',density:'compact'},true,null);prefs.applyView(false);assert.equal(flags.size,0);assert.equal(prefs.immersive(),false);
assert.match(tablet,/e\.key!=='Escape'/);assert.match(tablet,/viewButton\.setAttribute\('aria-expanded',String\(!!viewPanel\)\)/);
const tabletCss=src('tablet.css');assert.match(tabletCss,/tb-immersive body\.app \.tb-side\{display:none!important\}/);assert.match(tabletCss,/today-focused\.tb-grid\{columns:auto!important/);
console.log('PASS: V166 immersive view, device preferences, role/lock reset, accessible controls and diary layout');

const backupSrc=src('diary-backup.js');
const backup=new Function('INK','FAV','APP','MAX_FILE','MAX_INK',part(backupSrc,'function obj(','function message(')+';return {validateInk,validateFavorites,inspect,merge,apply};')('ink','fav','future-compass-diary-local',4194304,2000000);
const pg={date:'2026-12-13',subject:'수학',title:'함수',strokes:[{color:'#292929',width:4,points:[[0,0],[1000,1300]]}]};
const pk=pg.date+'|'+pg.subject, ek=pg.date+'|영어';
const previous={ink:{[pk]:pg},favorites:['a'],rawInk:JSON.stringify({[pk]:pg}),rawFavorites:'["a"]'};
const imported={ink:{[pk]:{...pg,title:'다른 제목'},[ek]:{...pg,subject:'영어'}},favorites:['a','b']};
const merged=backup.merge(previous,imported);
assert.equal(merged.added,1);assert.equal(merged.conflicts,1);assert.equal(merged.ink[pk].title,'함수');assert.equal(merged.newFavorites,1);
assert.equal(backup.merge(previous,previous).identical,1);
assert.deepEqual(backup.validateFavorites(['a','a']),['a']);
function rejects(fn,code){try{fn()}catch(e){return !code||e.message===code}return false}
assert.ok(rejects(()=>backup.validateInk({[pk]:{...pg,strokes:[{color:'#292929',width:4,points:[[1001,0]]}]}})));
assert.ok(rejects(()=>backup.validateInk({[pk]:{...pg,date:'2026-02-30'}})));
assert.ok(rejects(()=>backup.validateInk({wrong:pg})));
assert.ok(rejects(()=>backup.validateFavorites(Array.from({length:501},(_,i)=>String(i)))));
assert.ok(rejects(()=>backup.inspect(JSON.stringify({app:'other',version:1,ink:{},favorites:[]}))));
assert.deepEqual(backup.inspect(JSON.stringify({app:'future-compass-diary-local',version:1,createdAt:'2026-12-13T00:00:00Z',ink:{},favorites:['x']})).favorites,['x']);
const disk=new Map([['ink',previous.rawInk],['fav',previous.rawFavorites]]);
const device={getItem:k=>disk.get(k)??null,setItem:(k,v)=>disk.set(k,v),removeItem:k=>disk.delete(k)};
backup.apply(device,previous,merged);assert.equal(JSON.parse(disk.get('ink'))[pk].title,'함수');assert.equal(JSON.parse(disk.get('ink'))[ek].subject,'영어');assert.deepEqual(JSON.parse(disk.get('fav')),['a','b']);
assert.ok(rejects(()=>backup.apply(device,previous,merged),'changed'));
disk.set('ink',previous.rawInk);disk.set('fav',previous.rawFavorites);
const failure={...device,setItem:(k,v)=>{if(k==='fav')throw Error('quota');disk.set(k,v)}};
assert.ok(rejects(()=>backup.apply(failure,previous,merged),'storage'));assert.equal(disk.get('ink'),previous.rawInk);assert.equal(disk.get('fav'),previous.rawFavorites);
assert.match(backupSrc,/pin-locked/);assert.doesNotMatch(backupSrc,/\bfetch\s*\(/);assert.match(tablet,/data-diary-backup-open/);
console.log('PASS: V167 local diary backup validation, non-destructive merge, conflict handling, stale preview and rollback');

const todaySrc=src('today-focus.js');
const reviewRows=new Function(part(todaySrc,'  function reviewRows(','  function model(')+';return reviewRows;')();
const todayRows=reviewRows(pp,backlog,'2026-12-12','2026-12-12',queue);
assert.deepEqual(todayRows.map(x=>[x.id,x.reviewDue]),dq.map(x=>[x.r.id,x.date]));
assert.deepEqual(reviewRows(pp,backlog,'2026-12-13','2026-12-12',queue).map(x=>x.id),['e']);
assert.equal(reviewRows(pp,backlog,'2026-12-12','2026-12-12',queue)[0].reviewDue,'2026-11-01');
assert.match(todaySrc,/esc\(m\.due\[0\]\.reviewDue\)/);
const inkConflict=new Function(part(ink,' function pageStamp(',' function getPage(')+';return {pageStamp,pageChanged};')();
const inkPageKey='2026-12-13|수학',inkBefore={[inkPageKey]:{title:'original',strokes:[]}};
const stamp=inkConflict.pageStamp(inkBefore,inkPageKey);
assert.equal(inkConflict.pageChanged(inkBefore,inkPageKey,stamp),false);
assert.equal(inkConflict.pageChanged({...inkBefore,other:{title:'other'}},inkPageKey,stamp),false);
assert.equal(inkConflict.pageChanged({[inkPageKey]:{title:'changed'}},inkPageKey,stamp),true);
assert.equal(inkConflict.pageChanged({},inkPageKey,stamp),true);
assert.equal(inkConflict.pageChanged(inkBefore,inkPageKey,null),true);
assert.match(ink,/pageChanged\(all,k,pageBaseline\)/);
assert.match(ink,/pageChanged\(all,key\(doc.date,doc.subject\),pageBaseline\)/);
assert.match(tablet,/launch&&\(!panel\|\|panel.hidden\)/);
assert.match(tablet,/오늘까지 복습/);
assert.match(backupSrc,/typeof dlg.showModal==='function'/);
assert.match(backupSrc,/restoreFocus===true&&allowed\(\)/);
console.log('PASS: V168 review consistency, ink conflict protection, chat reentry and backup dialog accessibility');

const examSource=part(tablet,'  var examMemo=null;','  function stopWake(');
let scans=0;
const schoolCal={schoolEvents:d=>{scans++;return d==='2026-12-14'?['1학년 기말고사']:[]}};
const cachedExam=new Function('window','plus',examSource+';return {exam,invalidateExam};')({FC_CAL:schoolCal},plus);
assert.equal(cachedExam.exam('2026-12-13').value,'D-1');assert.equal(scans,105);
cachedExam.exam('2026-12-13');assert.equal(scans,105);
cachedExam.invalidateExam();cachedExam.exam('2026-12-13');assert.equal(scans,210);
assert.equal(cachedExam.exam('2026-12-14').value,'D-day');assert.equal(scans,315);
const readWeek=new Function('validDay',part(tablet,'  function weeklyTaskReader(','  function recommendation(')+';return weeklyTaskReader;')(d=>/^\d{4}-\d{2}-\d{2}$/.test(d));
const weekRead=readWeek([{id:'a',date:'2026-12-13',done:true},{id:'b',date:'2026-12-13',done:false},{id:'c',date:'2026-12-13',done:false}],{pri:{c:{st:'no'}}});
assert.equal(weekRead('2026-12-13').tasks.length,2);assert.equal(weekRead('2026-12-13').left.length,1);assert.equal(weekRead('2026-12-14').tasks.length,0);
assert.match(tablet,/if\(document.hidden\)return;tick\(\)/);
assert.match(tablet,/FC_CAL\.onUpdate\(function\(\)\{invalidateExam\(\);queue\(\)\}/);
const worker=src('sw.js');
class MockResponse{constructor(body,{status=200,type='text/html',redirected=false}={}){this.body=body;this.status=status;this.ok=status>=200&&status<300;this.redirected=redirected;this.type=type;this.headers={get:k=>k==='content-type'?type:null}}clone(){return new MockResponse(this.body,{status:this.status,type:this.type,redirected:this.redirected})}}
const offline=new Function('Response',part(worker,'async function warmAssets(','self.addEventListener(\'install\'')+';return {warmAssets,offlineMatch,serveAsset};')(MockResponse);
const cached=new Map([['study.html',new MockResponse('study')],['index.html',new MockResponse('home')]]);
const cache={match:async k=>cached.get(typeof k==='string'?k:k.url),put:async(k,v)=>cached.set(typeof k==='string'?k:k.url,v)};
const request={url:'study',mode:'navigate'},offlineFetch=async()=>{throw Error('network')};
assert.equal((await offline.serveAsset(cache,request,'study',offlineFetch)).body,'study');
assert.equal((await offline.serveAsset(cache,{url:'today',mode:'navigate'},'today',offlineFetch)).status,503);
assert.equal((await offline.serveAsset(cache,request,'study',async()=>new MockResponse('error',{status:503}))).body,'study');
assert.equal((await offline.serveAsset(cache,request,'study',async()=>new MockResponse('missing',{status:404}))).status,404);
assert.equal((await offline.serveAsset({...cache,put:async()=>{throw Error('quota')}},request,'study',async()=>new MockResponse('live'))).body,'live');
let flying=0,peak=0;
const warmFetch=async a=>{flying++;peak=Math.max(peak,flying);await Promise.resolve();flying--;return new MockResponse(a,{status:a==='bad'?404:200})};
assert.deepEqual(await offline.warmAssets(cache,['a','b','bad','c','d'],warmFetch,['a'],2),['bad']);
assert.equal(peak,2);
let requiredFailed=false;try{await offline.warmAssets(cache,['bad'],warmFetch,['bad'])}catch(e){requiredFailed=true}assert.equal(requiredFailed,true);
console.log('PASS: V169 calendar memoization, weekly task indexing, hidden tab guard and offline worker fallback');

assert.match(tablet,/var host=allowed\(\)\?document\.querySelector\('\.desk-view-actions'\):null/);
assert.match(tablet,/if\(viewButton\.parentElement!==bar\)bar\.append\(viewButton\)/);
assert.match(tablet,/class="desk-page-toolbar"/);
assert.match(tablet,/if\(!allowed\(\)&&immersive\)\{immersive=false;closeView\(false\)\}/);
assert.match(tabletCss,/\.desk-view-actions \.desk-view-toggle\{display:inline-flex/);
console.log('PASS: V170.2 visible display settings host and route exit safeguards');

const dailyBuilder=new Function('addD',part(study,'  function buildDailyPlan(','  function dailyPlan(')+';return buildDailyPlan;')(plus);
const dailyTasks=[{id:'later',date:'2026-12-14',title:'future'},{id:'due',date:'2026-12-15',title:'due today'},{id:'a',date:'2026-12-13',title:'A'},{id:'done',date:'2026-12-13',done:true},{id:'cancel',date:'2026-12-13'},{id:'past',date:'2026-12-10',title:'past'}];
const dailyPri={due:{due:'2026-12-13',est:40},a:{p:'A'},cancel:{st:'no'}};
const dailyDates=[{id:'submit',kind:'과제',date:'2026-12-13',title:'submit'},{id:'finished',date:'2026-12-13',done:true}];
const dailyPortions=[{id:'math',subject:'수학',dday:1,from:10,to:20,unit:'p.'},{id:'complete',dday:2,done:true}];
const dailyReviews=[{id:'r',date:'2026-12-10',title:'review'},{id:'r',date:'2026-12-10',title:'duplicate'},{id:'future',date:'2026-12-14'}];
const beforeDaily=JSON.stringify([dailyTasks,dailyPri,dailyDates,dailyPortions,dailyReviews]);
const dp=dailyBuilder('2026-12-13',dailyTasks,dailyPri,dailyDates,dailyPortions,dailyReviews,60);
assert.equal(dp.rows.length,6);assert.equal(dp.first.length,3);assert.deepEqual(dp.first.map(x=>x.type),['deadline','task','exam']);
assert.equal(dp.minutes,130);assert.equal(dp.unknown,1);assert.equal(dp.over,true);
assert.equal(dp.rows.find(x=>x.key==='task:due').min,40);assert.equal(dp.rows.find(x=>x.key==='task:a').estimated,true);
assert.equal(dp.rows.filter(x=>x.type==='review').length,1);
assert.equal(JSON.stringify([dailyTasks,dailyPri,dailyDates,dailyPortions,dailyReviews]),beforeDaily);
assert.equal(dailyBuilder('2026-12-13',[],{},[],[],[],null).free,null);
assert.equal(dailyBuilder('2026-12-13',[],{},[],[],[],0).over,false);
assert.match(study,/dailyPlan: dailyPlan/);assert.match(tablet,/SHIRO_STUDY\.dailyPlan\(\)/);
assert.match(tablet,/소요 시간 미등록 제출 일정/);
console.log('PASS: V171 shared daily plan priorities, workload estimates, exclusions, deduplication and non-mutating inputs');

const conceptsBuilder=new Function('addD',part(study,'  function conceptEvidence(','  function conceptInsights(')+';return conceptEvidence;')(plus);
const cr=[{id:'a',subject:'수학',title:'함수'},{id:'a',subject:'수학',title:'중복'},{id:'b',subject:'영어',title:'문법'},{id:'c',subject:'한국사',title:'고려'},{id:'d',subject:'수학',title:'완료',done:true},{id:'e',subject:'수학',title:'방정식'},{id:'f',title:'미지정'}];
const cp={recall:{a:[{d:'2026-12-11',r:'meh'},{d:'2026-12-12',r:'bad'}],b:[{d:'2026-12-10',r:'bad'},{d:'2026-12-13',r:'good'}],c:[{d:'2026-11-13',r:'bad'}],d:[{d:'2026-12-13',r:'bad'}],e:[{d:'2026-12-13',r:'meh'},{d:'2026-12-14',r:'bad'},{d:'2026-11-31',r:'bad'},{d:'2026-12-13',r:'invalid'}]}};
const cBefore=JSON.stringify([cr,cp]),ce=conceptsBuilder('2026-12-13',cr,cp);
assert.equal(ce.from,'2026-11-14');assert.equal(ce.checks,5);assert.equal(ce.unrated,2);assert.equal(ce.improved,1);
assert.deepEqual(ce.items.map(x=>x.id),['a','e']);assert.equal(ce.items[0].difficult,2);assert.equal(ce.items[1].rating,'meh');
assert.equal(ce.subjects.find(x=>x.subject==='수학').needs,2);
assert.equal(ce.subjects.find(x=>x.subject==='한국사').unrated,1);
assert.equal(ce.subjects.find(x=>x.subject==='영어').improved,1);
assert.equal(JSON.stringify([cr,cp]),cBefore);
assert.equal(conceptsBuilder('2026-12-13',[],{}).items.length,0);
assert.equal(conceptsBuilder('2026-12-13',[{id:'cap'}],{recall:{cap:Array.from({length:20},()=>({d:'2026-12-13',r:'bad'}))}}).checks,12);
assert.match(study,/conceptInsights: conceptInsights/);assert.match(tablet,/SHIRO_STUDY\.conceptInsights\(\)/);assert.match(tablet,/평가가 없으면 취약으로 분류하지 않아/);
console.log('PASS: V172 concept evidence window, rating history, exclusions, grouping and non-mutating inputs');

const notebookBody=part(tablet,'  function drawNotebook(','  /* V155');
assert.equal((notebookBody.match(/\bvar daily\s*=/g)||[]).length,1);
assert.match(notebookBody,/var dailyTrend=insights/);
assert.match(notebookBody,/if\(daily&&Array\.isArray\(daily\.rows\)&&Array\.isArray\(daily\.first\)\)/);
assert.match(notebookBody,/if\(concepts&&Array\.isArray\(concepts\.items\)&&Array\.isArray\(concepts\.subjects\)\)/);
console.log('PASS: V172.1 separate daily trend and plan variables, defensive panel shapes');

const recallQuizSrc=src('review-recall.js');
const quizFns=new Function(part(recallQuizSrc,'  function section(','  function questions(')+part(recallQuizSrc,'  function quizDefinitions(','  /* ---------- 다음 날짜 정하기')+';return {quizDefinitions,sameTerm};')();
const quizSource={sum:'📌 핵심\n- 핵심 정리\n🔑 용어\n- 기회비용: 포기한 대안의 가치\n- 비교우위: 상대적으로 낮은 기회비용\n- 오류: 확인 필요\n- 기회비용: 중복 정의\n- 자기참조: 자기참조를 뜻함\n⚠️ 확인\n- 잘못: 정보\n❓ 질문\n- 정의: 질문?'};
const quizItems=quizFns.quizDefinitions({note:'🔑 용어\n- 다른 용어: 다른 정의'},quizSource);
assert.equal(quizItems.length,2);assert.equal(quizItems[0].term,'기회비용');assert.equal(quizItems[0].definition,'포기한 대안의 가치');
assert.equal(quizItems[0].source,'연결된 수업 노트 용어 정리');
assert.equal(quizFns.quizDefinitions({note:'그냥 문장'},null).length,0);
assert.equal(quizFns.quizDefinitions({note:'🔑 용어\n- 용어: 불확실한 뜻'},null).length,0);
assert.equal(quizFns.quizDefinitions({note:'🔑 용어\n- 용어: 확인 가능한 뜻'},null)[0].source,'등록된 복습 메모 용어 정리');
assert.equal(quizFns.quizDefinitions({note:'🔑 용어\n- 용어A: 첫째 정의\n- 용어B: 둘째 정의\n- 용어C: 셋째 정의\n- 용어D: 넷째 정의'},null).length,3);
assert.equal(quizFns.sameTerm(' 기회 비용 ','기회비용'),true);assert.equal(quizFns.sameTerm('ABC','ａｂｃ'),true);assert.equal(quizFns.sameTerm('비교우위','기회비용'),false);
assert.match(recallQuizSrc,/sheet\._quizCards=cards/);assert.match(recallQuizSrc,/!sheet\|\|!permitted\(\)\|\|!sheet\.contains\(b\)/);assert.match(tablet,/data-rc-quiz>문제 풀기/);
console.log('PASS: V173 literal note quiz, uncertainty exclusions, hint controls and non-scoring comparison');

const sprintFn=new Function('addD',part(study,'  function examSprint(','  function examSprintInsights(')+';return examSprint;')(plus);
const examFixture=[{id:'a',kind:'시험',date:'2026-12-14',subject:'수학',title:'수학 시험'},{id:'b',kind:'시험',date:'2026-12-13',subject:'영어',title:'영어 시험'},{id:'c',kind:'시험',date:'2026-12-16',subject:'한국사'},{id:'d',kind:'시험',date:'2026-12-20',subject:'사회'},{id:'future',kind:'시험',date:'2026-12-21'},{id:'past',kind:'시험',date:'2026-12-12'},{id:'done',kind:'시험',date:'2026-12-15',subject:'과학',done:true},{id:'task',kind:'과제',date:'2026-12-13'},{id:'invalid',kind:'시험',date:'2026-12-32'}];
const sprintPlanner={dmeta:{a:{p1:10,p2:20,prog:15,unit:'p.'},b:{p1:5,p2:3}},examDays:{'2026-12-14':['수학','국어','국어'],'2026-12-15':['과학']}};
const sprintPortions=[{id:'a',dday:1,from:16,to:20,unit:'p.',done:true},{id:'b',dday:0,from:1,to:10}];
const sprintConcepts=[{id:'r1',subject:'수학',title:'함수',rating:'bad'},{id:'r2',subject:'영어',title:'문법',rating:'meh'},{id:'r3',subject:'수학Ⅱ',title:'다른 과목',rating:'bad'}];
const sprintPending=[{id:'r1',subject:'수학',title:'중복'},{id:'r4',subject:'수학',title:'방정식'}];
const sprintBefore=JSON.stringify([examFixture,sprintPlanner,sprintPortions,sprintConcepts,sprintPending]);
const sx=sprintFn('2026-12-13',examFixture,sprintPlanner,sprintPortions,sprintConcepts,sprintPending);
assert.equal(sx.rows.length,5);
assert.deepEqual(sx.rows.map(x=>x.dday),[0,1,1,3,7]);
const sa=sx.rows.find(x=>x.id==='exam:a'),sb=sx.rows.find(x=>x.id==='exam:b');
assert.equal(sa.stage,'D-1 마무리');assert.equal(sa.range.remaining,5);assert.equal(sa.portion.done,true);
assert.deepEqual(sa.reviews.map(x=>x.id),['r1','r4']);assert.equal(sa.reviews[0].reason,'모름');
assert.equal(sb.range,null);assert.equal(sb.portion,null);assert.equal(sb.stage,'시험 당일');
assert.equal(sx.rows.find(x=>x.id==='exam:c').stage,'D-3 오답 보완');
assert.equal(sx.rows.find(x=>x.id==='exam:d').stage,'D-7 범위 점검');
assert.equal(sx.rows.find(x=>x.subject==='국어').source,'등록 시험 시간표');
assert.equal(sx.rows.find(x=>x.subject==='국어').range,null);
assert.equal(JSON.stringify([examFixture,sprintPlanner,sprintPortions,sprintConcepts,sprintPending]),sprintBefore);
assert.equal(sprintFn('2026-12-13',[],{},[],[],[]).rows.length,0);
assert.match(study,/examSprintInsights: examSprintInsights/);assert.match(tablet,/SHIRO_STUDY\.examSprintInsights\(\)/);assert.match(tablet,/실제 시험 범위 포함 여부는 직접 확인/);
console.log('PASS: V174 exam sprint stages, exact subject matching, date bounds, range provenance and non-mutation');

{
const coachFn=new Function(part(tablet,'  function coachRowAction(','  function coachMarkup(')+';return coachModel;')();
const cd='2026-12-13', cm={tasks:[{id:'a'},{id:'b'}],left:[{id:'a'}]}, cp={rows:[{rank:0,type:'task',title:'오늘 마감',reason:'오늘 마감'}]}, ci={daily:[{date:cd,min:25}]}, cc={items:[{id:'r',title:'함수'}]}, cr=[{id:'r',overdue:true}], ce={rows:[{dday:1,title:'수학 시험',stage:'D-1 마무리'}]}, ch={recall:{r:[{d:cd,r:'meh'},{d:'2026-12-12',r:'good'}]}}, cg={now:90};
const args=[cd,cm,cp,ci,cc,cr,ce,ch,cg], beforeCoach=JSON.stringify(args), co=coachFn(...args);
assert.equal(co.steps.length,6);assert.equal(co.next.title,'오늘 마감');assert.equal(co.next.target,'tasks');
assert.match(co.steps[0].detail,/1 \/ 2/);assert.match(co.steps[1].detail,/25분/);assert.match(co.steps[2].detail,/1개/);
assert.match(co.steps[3].detail,/자기평가 1회/);assert.match(co.steps[4].detail,/밀림 1개/);assert.match(co.steps[5].detail,/90분/);
assert.equal(JSON.stringify(args),beforeCoach);
assert.equal(coachFn(cd,cm,{rows:[]},ci,cc,cr,ce,ch,cg).next.target,'exam-sprint');
assert.equal(coachFn(cd,cm,{rows:[]},ci,cc,cr,{rows:[]},ch,cg).next.target,'concepts');
assert.equal(coachFn(cd,cm,{rows:[]},ci,{items:[]},[],{rows:[]},ch,cg).next.target,'growth');
assert.equal(coachFn(cd,cm,null,ci,cc,cr,ce,ch,cg),null);
assert.match(tablet,/coachMarkup\(coach\)/);assert.match(tablet,/data-desk-section="coach"/);
console.log('PASS: V175 coaching, priority, deduplication, records and read-only state');
}

{
const plannerSource=src('planner.js');
const mode=new Function(part(plannerSource,'  function focusTaskMode(','  function focusAccess(')+';return focusTaskMode;')();
const fresh={duration:1500,remaining:1500,end:0},paused={duration:1500,remaining:500,end:0},running={duration:1500,remaining:500,end:999},rest={duration:300,remaining:300,end:0,brk:true},task={id:'a',done:false};
assert.equal(mode(fresh,'','a',task,false),'start');
assert.equal(mode(paused,'a','a',task,false),'resume');
assert.equal(mode(paused,'b','a',task,false),'busy');
assert.equal(mode(paused,'','a',task,false),'busy');
assert.equal(mode(running,'a','a',task,false),'running');
assert.equal(mode(running,'b','a',task,false),'busy');
assert.equal(mode(rest,'','a',task,false),'break');
assert.equal(mode(fresh,'','a',{done:true},false),'unavailable');
assert.equal(mode(fresh,'','a',null,false),'unavailable');
assert.equal(mode(fresh,'','a',task,true),'unavailable');
const coach=new Function(part(tablet,'  function coachRowAction(','  function coachMarkup(')+';return {coachModel,coachRowAction};')();
const row={key:'task:a',type:'task',title:'과제',reason:'마감'};
assert.equal(coach.coachRowAction(row).taskId,'a');
assert.equal(coach.coachRowAction({key:'review:r',type:'review',date:'2026-12-13'}).reviewId,'r');
assert.equal(coach.coachRowAction({key:'task:a',type:'deadline'}).taskId,undefined);
assert.equal(coach.coachRowAction({key:'review:',type:'review'}).reviewId,undefined);
assert.match(tablet,/coachActionMarkup\(c.next\)/);
assert.match(plannerSource,/String\(task.subject\|\|''\)/);
console.log('PASS: V176 direct actions, timer attribution, paused/running protection, completed and excluded tasks, explicit subject');
}

{
const detail=new Function(part(recallSrc,'  function reasonDetails(','  function reasonMarkup(')+';return reasonDetails;')();
for(const k of ['concept','confusion','calculation','interpretation','time','other']){assert.equal(detail(k).code,k);assert.ok(detail(k).advice.length>10)}
assert.equal(detail('unknown'),null);assert.equal(detail('__proto__'),null);
const p={again:{a:['2026-12-12']},againDone:{},recall:{}},s={reviews:[{id:'a',date:'2026-12-12'}]};
const rate=new Function('permitted','FP','P','state','today','addD','diff',part(recallSrc,'  function adaptiveDays(','  function preview(')+part(recallSrc,'  function reschedule(','  /* ---------- 시트')+';return reschedule;')(()=>true,()=>({save:()=>{}}),()=>p,s,()=> '2026-12-13',plus,(a,b)=>Math.round((Date.parse(b)-Date.parse(a))/86400000));
assert.equal(rate('a','2026-12-12','meh','calculation'),'2026-12-15');
assert.equal(p.recall.a[0].cause,'calculation');
const projected=conceptsBuilder('2026-12-13',s.reviews,p);
assert.equal(projected.causes.calculation,1);assert.equal(projected.items[0].cause,'calculation');
rate('a','2026-12-13','bad','__proto__');assert.equal(p.recall.a.at(-1).cause,undefined);
assert.equal(conceptsBuilder('2026-12-13',s.reviews,p).causes.unknown,1);
rate('a','2026-12-13','good','concept');assert.equal(p.recall.a.at(-1).cause,undefined);
assert.equal(conceptsBuilder('2026-12-13',s.reviews,p).items.length,0);
assert.equal(p.recall.a[0].cause,'calculation');
assert.match(tablet,/causeSummary\(concepts\)/);assert.match(tablet,/causeAdvice\(x\)/);
console.log('PASS: V177 optional causes, taxonomy, advice, legacy records, invalid causes and resolved items');
}

{
const fn=new Function('addD',part(study,'  function subjectGrowth(','  function subjectGrowthInsights(')+';return subjectGrowth;')(plus);
const tasks=[{id:'a',date:'2026-12-13',subject:'수학',done:true},{id:'b',date:'2026-12-10',subject:'수학',done:false},{id:'b',date:'2026-12-10',subject:'수학',done:false},{id:'c',date:'2026-12-05',subject:'수학',done:true},{id:'d',date:'2026-12-13',subject:'영어',done:false}];
const reviews=[{id:'r',subject:'수학'},{id:'r',subject:'수학'},{id:'e',subject:'영어'}];
const p={pri:{d:{st:'no'}},focus:[{date:'2026-12-13',subject:'수학',min:25},{date:'2026-12-06',subject:'수학',min:10},{date:'2026-12-07',subject:'영어',min:15},{date:'2026-12-14',subject:'수학',min:99},{date:'2026-12-13',subject:'수학',min:-1}],recall:{r:[{d:'2026-12-08',r:'bad'},{d:'2026-12-13',r:'good'}],e:[{d:'2026-12-13',r:'meh',cause:'confusion'}]}};
const concepts={items:[{id:'e',subject:'영어',cause:'confusion'}]},before=JSON.stringify([tasks,reviews,p,concepts]);
const v=fn('2026-12-13',tasks,reviews,p,concepts),m=v.rows.find(x=>x.subject==='수학'),e=v.rows.find(x=>x.subject==='영어');
assert.equal(v.start,'2026-12-07');assert.equal(v.previousEnd,'2026-12-06');assert.equal(m.current.minutes,25);assert.equal(m.minuteDelta,15);assert.equal(m.current.tasks,2);assert.equal(m.current.completion,50);assert.equal(m.previous.completion,100);assert.equal(m.current.ratings.bad,1);assert.equal(m.current.improved,1);assert.equal(e.current.tasks,0);assert.equal(e.current.completion,null);assert.equal(e.minuteDelta,null);assert.equal(e.needs30,1);assert.equal(e.causes.confusion,1);assert.equal(JSON.stringify([tasks,reviews,p,concepts]),before);
assert.equal(fn('2026-12-13',[],[],{},null).rows.length,0);
assert.match(tablet,/subjectGrowthMarkup\(subjectGrowth\)/);assert.match(study,/subjectGrowthInsights: subjectGrowthInsights/);
console.log('PASS: V178 equal windows, recorded minutes, missing evidence, task deduplication, rating recovery and read-only subject analysis');
}

{
const fn=new Function('addD',part(study,'  function winterTemplate(','  function weeklyStrategyInsights(')+';return weeklyStrategy;')(plus);
const day='2026-12-13',tasks=[{id:'a',date:'2026-12-13',title:'과제',subject:'수학'},{id:'b',date:'2026-12-19',title:'미래 과제',subject:'영어'},{id:'c',date:'2026-12-20',title:'범위 밖'},{id:'d',date:day,done:true},{id:'e',date:day}],dates=[{id:'x',date:day,title:'제출',kind:'과제'}],reviews=[{id:'r',subject:'수학'},{id:'r',subject:'수학'},{id:'z',subject:'국어'}],p={pri:{a:{p:'A',est:20},e:{st:'no'}},again:{r:['2026-12-12','2026-12-19'],z:['2026-12-20']},againDone:{}},c={items:[{id:'r',subject:'수학'}]},e={rows:[{id:'test',date:'2026-12-14',subject:'영어',stage:'D-1'},{id:'out',date:'2026-12-20'}]},l={start:'2026-12-07',end:day,minutes:50},args=[day,tasks,dates,reviews,p,c,e,l],before=JSON.stringify(args),v=fn(...args);
assert.equal(v.end,'2026-12-19');assert.equal(v.rows.length,5);assert.equal(v.rows[0].type,'deadline');assert.equal(v.rows[1].type,'exam');assert.equal(v.manual,1);assert.equal(v.estimated,80);assert.equal(v.reference,50);assert.equal(v.allocated,50);assert.equal(v.remaining,0);assert.equal(v.rows.filter(x=>x.key==='review:r').length,1);assert.equal(v.groups.reduce((a,b)=>a+b.proposed,0),50);assert.equal(v.first.length,3);assert.equal(JSON.stringify(args),before);
const missing=fn(day,tasks,dates,reviews,p,c,e,null);assert.equal(missing.reference,null);assert.equal(missing.allocated,null);assert.ok(missing.rows.every(x=>x.proposed===null));assert.equal(fn(day,[],[],[],{},null,null,null).rows.length,0);
assert.match(tablet,/weeklyStrategyMarkup\(weeklyStrategy\)/);assert.match(study,/weeklyStrategyInsights: weeklyStrategyInsights/);
console.log('PASS: V179 rolling strategy horizon, priority, reference cap, unknown budgets, deduplication and read-only proposals');
}

{
const all=new Function('addD',part(study,'  function summarizeLearning(','  function examSprintInsights(')+';return {dashboardSnapshot,summarizeLearning,conceptEvidence,buildDailyPlan,examSprint,subjectGrowth,weeklyStrategy};')(plus);
const day='2026-12-13',tasks=[{id:'a',date:day,subject:'수학',title:'함수'}],dates=[{id:'e',date:'2026-12-15',kind:'시험',subject:'수학'}],reviews=[{id:'r',date:day,subject:'수학'}],p={focus:[{date:day,min:25,subject:'수학'}],again:{r:[day]},recall:{r:[{d:day,r:'meh',cause:'confusion'}]}},args=[day,tasks,dates,reviews,p,[],30],before=JSON.stringify(args),v=all.dashboardSnapshot(...args);
assert.equal(v.day,day);assert.deepEqual(v.current,all.summarizeLearning(p,reviews,day));assert.deepEqual(v.concepts,all.conceptEvidence(day,reviews,p));assert.deepEqual(v.daily,all.buildDailyPlan(day,tasks,p.pri,dates,[],v.current.pending,30,v.concepts.items));assert.deepEqual(v.sprint,all.examSprint(day,dates,p,[],v.concepts.items,v.current.pending));assert.deepEqual(v.subject,all.subjectGrowth(day,tasks,reviews,p,v.concepts));assert.deepEqual(v.weekly,all.weeklyStrategy(day,tasks,dates,reviews,p,v.concepts,v.sprint,v.current));assert.equal(JSON.stringify(args),before);
assert.equal(all.dashboardSnapshot(day,[],[],[],{},[],null).weekly.reference,null);
const action=new Function(part(tablet,'  function strategyAction(','  function strategyButton(')+';return strategyAction;')();
assert.deepEqual(action({type:'deadline',date:day},day),{go:'dates'});assert.deepEqual(action({type:'task',date:'2026-12-15'},day),{go:'week'});assert.deepEqual(action({type:'review',date:'2026-12-15'},day),{go:'review'});assert.deepEqual(action({type:'task',date:day,target:'daily-plan'},day),{jump:'daily-plan'});
const lists=new Function(part(worker,'const ASSETS=','async function warmAssets(')+';return {assets:ASSETS,core:CORE_ASSETS};')();
for(const k of ['review-recall.js','focus-mode.js','study.css','study-app.css','study-theme.css','ui-system.css','pin-gate.css','shiro-help.css','app-nav.js','lesson-context.js','lesson-context.css']){assert.ok(lists.core.includes(k));assert.ok(lists.assets.includes(k))}
assert.ok(lists.core.every(k=>lists.assets.includes(k)));
assert.match(tablet,/snapshot\?snapshot\.current:SHIRO_STUDY\.learningInsights\(\)/);assert.match(study,/dashboardInsights: dashboardInsights/);
console.log('PASS: V180 shared dashboard evidence parity, non-mutating state, real future navigation and offline core completeness');
}

{
const nav=new Function(part(tablet,'  var deskSections=','  function clearWorkspace(')+';return {deskSections,workspaceModel,workspaceFor};')();
const available=nav.deskSections,all=nav.workspaceModel(available,'plan','coach');
assert.equal(all.groups.length,4);assert.equal(all.items.length,7);assert.equal(all.active,'coach');
const keys=all.groups.flatMap(g=>g.items.map(x=>x[0]));assert.equal(keys.length,25);assert.equal(new Set(keys).size,25);
assert.equal(nav.workspaceFor('quiz'),'practice');assert.equal(nav.workspaceFor('notes'),'library');assert.equal(nav.workspaceFor('growth'),'record');assert.equal(nav.workspaceFor('invalid'),'');
assert.equal(nav.workspaceModel(available,'invalid','invalid').selected,'plan');assert.equal(nav.workspaceModel(available.filter(x=>x[0]==='notes'),'plan','coach').selected,'library');assert.equal(nav.workspaceModel([],null,null).selected,'');
assert.equal(nav.workspaceModel(available,'practice','coach').active,'');assert.equal(nav.workspaceModel(available,'library','notes').active,'notes');
assert.match(tablet,/clearWorkspace\(\);subjectWorkspace='';monthOpen=false/);assert.match(tablet,/data-desk-ink-shortcut/);
console.log('PASS: V181 grouped workspace completeness, available-target filtering, active state and role cleanup');
}

{
const subjectModel=new Function(part(tablet,'  function subjectWorkspaceModel(','  function subjectWorkspaceMarkup(')+';return subjectWorkspaceModel;')();
const day='2026-12-13',weekly={rows:[{key:'task:a',type:'task',subject:'수학',title:'함수',date:day},{key:'review:r',type:'review',subject:'수학',date:day,reason:'오늘 복습'},{key:'task:b',type:'task',subject:'영어',title:'문법',date:day}]},growth={rows:[{subject:'수학',current:{minutes:25},needs30:1}]},notes=[{id:'n',subject:'수학',topic:'함수'},{id:'n',subject:'수학',topic:'중복'},{id:'e',subject:'영어',topic:'문법'}],reviews=[{id:'r',subject:'수학',title:'함수 복습'},{id:'z',subject:'영어',done:true}],exams=[{id:'x',subject:'수학',date:'2026-12-15',dday:2,title:'시험'}],sprint={rows:[{id:'table:1',subject:'수학',date:'2026-12-15'},{id:'table:2',subject:'영어',date:'2026-12-16',dday:3}]},args=[day,'수학',weekly,growth,notes,reviews,exams,sprint],before=JSON.stringify(args);
const v=subjectModel(...args);assert.equal(v.selected,'수학');assert.equal(v.subjects.length,2);assert.equal(v.row.plans.length,1);assert.equal(v.row.notes.length,1);assert.equal(v.row.reviews.length,1);assert.equal(v.row.reviews[0].priority,true);assert.equal(v.row.exams.length,1);assert.equal(v.row.growth.current.minutes,25);assert.equal(JSON.stringify(args),before);
args[1]='영어';const e=subjectModel(...args);assert.equal(e.row.plans[0].title,'문법');assert.equal(e.row.notes[0].id,'e');assert.equal(e.row.reviews.length,0);assert.equal(e.row.exams.length,1);assert.equal(e.row.growth,null);assert.equal(subjectModel(day,'',null,null,[],[],[],null).row,null);assert.match(tablet,/data-desk-subject-home-select/);assert.match(ink,/inkInitialSubject/);
console.log('PASS: V182 exact subject grouping, record deduplication, exam parity, empty data and no mutation');
}

{
const srcBank=src('review-recall.js'),bank=new Function(part(srcBank,'  function section(','  function questions(')+part(srcBank,'  function quizDefinitions(','  function questionBank(')+';return stagedBank;')();
const notes=[{subject:'수학',date:'2026-12-13',sum:'🔑 용어\n- 함수: 각 입력에 하나의 출력 대응\n- 미검증: 추정 설명\n❓ 질문\n- 응용 Q: 입력 하나에 출력이 두 개면 함수인가?\n- A: 함수가 아니다.\n- 실전 Q: 질문만 있음\n- 응용 Q: 미확인 문제\n- A: 답변\n- 실전 Q: 함수의 입력과 출력 관계를 쓰시오.\n- A: 각 입력에 출력 하나가 대응한다.'},{subject:'영어',sum:'🔑 용어\n- 명사: 사람이나 사물의 이름'}],reviews=[{subject:'수학',note:notes[0].sum}],before=JSON.stringify([notes,reviews]);
const v=bank('수학',notes,reviews);assert.equal(v.stages.concept.length,1);assert.equal(v.stages.basic.length,1);assert.equal(v.stages.application.length,1);assert.equal(v.stages.practice.length,1);assert.equal(v.stages.basic[0].answer,'함수');assert.equal(v.stages.concept[0].answer,'각 입력에 하나의 출력 대응');assert.equal(v.stages.application[0].answer,'함수가 아니다.');assert.equal(v.stages.practice[0].source,'저장 노트 · 2026-12-13');assert.equal(JSON.stringify([notes,reviews]),before);assert.equal(bank('영어',notes,reviews).stages.basic[0].answer,'명사');assert.equal(bank('한국사',notes,reviews).stages.basic.length,0);assert.equal(bank('수학',[{subject:'수학',sum:'❓ 질문\n- 응용 Q: 질문\n- 다른 문장\n- A: 답'}],[]).stages.application.length,0);assert.match(tablet,/data-desk-bank-stage/);assert.match(srcBank,/questionBank: questionBank/);
console.log('PASS: V183 source-bound staged bank, exact subject isolation, explicit Q/A, uncertainty rejection, deduplication and read-only behavior');
}

{
const transferSrc=src('review-recall.js'),day='2026-12-13';
const transfer=new Function('addD',part(transferSrc,'  function transferProblems(','  function transferBank(')+part(transferSrc,'  function reasonDetails(','  function reasonMarkup(')+';return transferProblems;')(plus);
const reviews=[{id:'m',subject:'수학',title:'일차함수'},{id:'e',subject:'통합사회',title:'비교우위'},{id:'u',subject:'수학',title:'도형'},{id:'g',subject:'수학',title:'일차함수'},{id:'o',subject:'수학',title:'일차함수'},{id:'d',subject:'수학',title:'일차함수',done:true}],p={recall:{m:[{d:day,r:'meh',cause:'calculation'}],e:[{d:day,r:'bad',cause:'confusion'}],u:[{d:day,r:'bad'}],g:[{d:day,r:'bad'},{d:day,r:'good'}],o:[{d:'2026-11-01',r:'bad'}],d:[{d:day,r:'bad'}]}},before=JSON.stringify([reviews,p]);
const math=transfer('수학',reviews,[],p,day);assert.equal(math.total,2);assert.equal(math.rows[0].id,'m');assert.equal(math.rows[0].cause,'계산 실수');assert.equal(math.rows[0].variants.length,3);assert.equal(math.rows[1].variants.length,0);
for(const q of math.rows[0].variants)assert.equal(Number(q.answer),q.values.a*q.values.x+q.values.b);
const econ=transfer('통합사회',reviews,[],p,day);assert.equal(econ.total,1);assert.equal(econ.rows[0].variants.length,3);
for(const q of econ.rows[0].variants){const x=q.values;assert.notEqual(x.ay*x.bx,x.by*x.ax);assert.equal(q.answer,x.ay*x.bx<x.by*x.ax?'갑국':'을국')}
assert.equal(new Set(econ.rows[0].variants.map(x=>x.answer)).size,2);assert.equal(transfer('영어',reviews,[],p,day).total,0);assert.equal(JSON.stringify([reviews,p]),before);
assert.equal(transfer('수학',[{id:'l',subject:'수학',title:'함수'}],[{review:'l',subject:'영어',sum:'일차함수'}],{recall:{l:[{d:day,r:'bad'}]}},day).rows[0].variants.length,0);
assert.equal(transfer('수학',[{id:'l',subject:'수학',title:'함수'}],[{review:'l',subject:'수학',sum:'일차함수'}],{recall:{l:[{d:day,r:'bad'}]}},day).rows[0].variants.length,3);
assert.match(tablet,/transferMarkup\(transfer,day\)/);assert.match(transferSrc,/transferBank: transferBank/);
console.log('PASS: V184 error evidence, formula-calculated variants, exact subject and linked note isolation, recovery exclusion and non-mutation');
}

{
const srcExam=src('review-recall.js'),f=new Function(part(srcExam,'  function section(','  function questions(')+part(srcExam,'  function quizDefinitions(','  function questionBank(')+part(srcExam,'  function examPracticePool(','  function practicePool(')+part(srcExam,'  function practiceResult(','  function quizCards(')+part(srcExam,'  function sameTerm(','  /* ---------- 다음 날짜 정하기')+';return {examPracticePool,practiceResult};')();
const subject='수학',exam={id:'exam:e',title:'기말',date:'2026-12-15',range:{from:10,to:20,unit:'p.'}},a='🔑 용어\n- 함수: 입력에 하나의 출력 대응\n❓ 질문\n- 응용 Q: 관계 설명\n- A: 저장된 설명',notes=[{subject,sum:'시험 ID: exam:e\n출처 쪽수: 12~13\n'+a},{subject,sum:'시험 ID: exam:e\n출처 쪽수: 21\n🔑 용어\n- 방정식: 등식의 해를 구하는 식'},{subject:'영어',sum:a},{subject,sum:'시험 ID: exam:other\n출처 쪽수: 12\n🔑 용어\n- 도형: 점과 선으로 이루어진 형태'}],before=JSON.stringify(notes);
const pool=f.examPracticePool(subject,exam,notes,[]);assert.equal(pool.items.length,2);assert.equal(pool.items[0].page.from,12);assert.equal(pool.items[0].auto,true);assert.equal(pool.items[1].auto,false);assert.equal(f.examPracticePool(subject,null,notes,[]).items.length,4);assert.equal(f.examPracticePool(subject,{...exam,range:null},notes,[]).items.length,0);assert.equal(JSON.stringify(notes),before);
let v=f.practiceResult(pool.items,['함수','다른 표현']);assert.equal(v.correct,1);assert.equal(v.manual,1);assert.equal(v.incorrect,0);v=f.practiceResult(pool.items,['오답','']);assert.equal(v.incorrect,1);assert.equal(v.blank,1);assert.equal(v.total,2);
assert.match(tablet,/closePractice\(false\);clearWorkspace/);assert.match(tablet,/practiceSession.end-Date.now\(\)/);assert.match(srcExam,/practicePool: practicePool/);
console.log('PASS: V185 exact range matching, no scope inference, manual response distinction, empty data and non-mutation');
}

{
const history=new Function(part(tablet,'  var practicePrefix=','  function practiceHistoryMarkup(')+';return {validatePracticeEntry,practiceEntries,savePracticeEntry,practiceAnalysis};')();
const row={question:'함수의 뜻',answer:'함수',expected:'함수',source:'노트',auto:true,status:'correct'},base={version:1,id:'a',subject:'수학',scope:'',scopeTitle:'과목 전체',range:null,at:1000,minutes:5,elapsed:10,expired:false,rows:[row]},m=new Map(),storage={get length(){return m.size},key:i=>Array.from(m.keys())[i],getItem:k=>m.has(k)?m.get(k):null,setItem:(k,v)=>m.set(k,v)};
assert.equal(history.savePracticeEntry(storage,base),'saved');assert.equal(history.savePracticeEntry(storage,base),'saved');assert.equal(m.size,1);assert.equal(history.savePracticeEntry(storage,{...base,at:2000}),'conflict');assert.equal(history.validatePracticeEntry({...base,rows:[{...row,status:'incorrect'}]}),null);assert.equal(history.validatePracticeEntry({...base,elapsed:301}),null);
const other={...base,id:'b',at:2000,rows:[{...row,answer:'다른 말',status:'incorrect'}]};assert.equal(history.savePracticeEntry(storage,other),'saved');let list=history.practiceEntries(storage),h=history.practiceAnalysis(list.entries,'수학');assert.equal(h.rate,0);assert.equal(h.delta,-100);assert.equal(h.needs.length,1);assert.equal(h.count,2);
assert.equal(history.savePracticeEntry(storage,{...base,id:'c',at:3000,scope:'exam:x',range:{from:1,to:2}}),'saved');h=history.practiceAnalysis(history.practiceEntries(storage).entries,'수학');assert.equal(h.delta,null);
assert.equal(history.savePracticeEntry(storage,{...base,id:'d',at:4000,rows:[{...row,auto:false,status:'manual'}]}),'saved');h=history.practiceAnalysis(history.practiceEntries(storage).entries,'수학');assert.equal(h.rate,null);assert.equal(h.delta,null);assert.equal(h.needs.length,1);assert.equal(history.practiceAnalysis(history.practiceEntries(storage).entries,'영어').count,0);
m.set('fc-practice-attempt-v1:bad','not-json');assert.equal(history.practiceEntries(storage).bad,1);assert.equal(m.get('fc-practice-attempt-v1:bad'),'not-json');
for(let i=0;m.size<60;i++)m.set('fc-practice-attempt-v1:full-'+i,'broken');assert.equal(history.savePracticeEntry(storage,{...base,id:'new'}),'full');assert.equal(m.size,60);assert.equal(history.savePracticeEntry(storage,{...base,id:'error' ,rows:[] }),'invalid');
assert.doesNotMatch(src('family-sync.js'),/fc-practice-attempt-v1/);assert.match(tablet,/data-practice-save/);
console.log('PASS: V186 local attempt validation, idempotency, capacity, exact comparison and school-record isolation');
}

{
const source=src('shiro-study.js'),model=new Function(part(source,'  function personalCoachModel(','  function personalCoachInsights(')+';return personalCoachModel;')();
const summary=new Function(part(tablet,'  function repeatedPracticeNeeds(',"  if(typeof window!=='undefined')window.FC_PRACTICE_COACH=")+';return practiceCoachSummary;')();
const day='2026-12-13',at=Date.parse(day+'T12:00:00+09:00'),q={question:'private question',expected:'private expected',answer:'private answer',auto:true,status:'incorrect'},x={subject:'수학',id:'a',at,scope:'',range:null,rows:[q],counts:{correct:0,incorrect:1,manual:0,blank:0}},older={...x,id:'b',at:at-40*86400000},future={...x,id:'c',at:at+86400000};
const p=summary([x,older,future],day);assert.equal(p.length,1);assert.equal(p[0].count,1);assert.equal(p[0].rate,0);assert.equal(p[0].incorrect,1);assert.doesNotMatch(JSON.stringify(p),/private/);assert.equal(summary([older,future],day).length,0);
const snap={day,current:{minutes:25,activeDays:1,pending:[{}]},daily:{free:40,rows:[{key:'task:a',rank:0,title:'마감',reason:'오늘 마감'},{key:'review:r',rank:3,title:'복습',reason:'오늘 복습',min:10}]},sprint:{rows:[{id:'exam:e',dday:2,title:'시험'}]},concepts:{items:[{id:'r',subject:'수학',title:'함수',rating:'bad'}]}},before=JSON.stringify([snap,p]),v=model(snap,{available:true,subjects:p});
assert.equal(v.next[0].title,'마감');assert.equal(v.next[1].title,'시험');assert.equal(v.next.length,4);assert.equal(v.attempts,1);assert.equal(v.budget,40);assert.equal(v.weakCount,1);assert.equal(v.pending,1);assert.equal(v.activeDays,1);assert.equal(model(snap,null).practiceAvailable,false);assert.equal(model(snap,null).attempts,null);assert.equal(model(null,null),null);assert.equal(JSON.stringify([snap,p]),before);assert.match(source,/localOnly:true/);assert.match(src('shiro-help.js'),/result.localOnly/);assert.match(src('shiro-help.js'),/clearLocalCoach/);
console.log('PASS: V187 priority ordering, 30-day local practice aggregate, no private answer leakage and no external route');
}

{
const books=src('textbook.js'),f=new Function(part(books,'  function safeBookmarks(','  var shelfStatus=')+';return subjectBooks;')();
const rows=[{id:'a',title:'수학 책',subject:'수학',pages:40,page:12,last:20,marks:[{}],file:'private'},{id:'b',subject:'수학',pages:20,page:100,last:30},{id:'a',subject:'수학',pages:10},{id:'c',subject:'공통수학2',pages:30},{id:'d',subject:'수학',pages:0}],before=JSON.stringify(rows),v=f(rows,'수학');
assert.equal(v.length,2);assert.equal(v[0].id,'b');assert.equal(v[0].page,20);assert.equal(v[1].page,12);assert.equal(v[1].marks,1);assert.doesNotMatch(JSON.stringify(v),/private/);assert.equal(f(rows,'공통수학2').length,1);assert.equal(f(rows,'영어').length,0);assert.equal(JSON.stringify(rows),before);
assert.match(books,/if \(!b\|\|!permittedBooks\(\)\|\|R/);assert.match(books,/R!==reader/);assert.match(ink,/validDate\(initialDate\)\?initialDate:day\(\)/);assert.match(tablet,/data-desk-resource-practice/);assert.match(tablet,/fc-books-index/);
console.log('PASS: V188 textbook metadata, resume pages, source exclusion and existing reader/ink links');
}

{
const longitudinal=new Function('plus','validDay',part(tablet,'  function longitudinalGrowth(','  function longitudinalMarkup(')+';return longitudinalGrowth;')(plus,d=>typeof d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&Number.isFinite(Date.parse(d+'T12:00:00Z'))&&new Date(d+'T12:00:00Z').toISOString().slice(0,10)===d);
const day='2026-12-13',p={focus:[{date:day,min:30,subject:'수학'},{date:'2026-12-06',min:20,subject:'수학'},{date:'2026-11-20',min:15,subject:'영어'},{date:'2026-12-14',min:90},{date:'2026-12-12',min:999}],pri:{z:{st:'no'}},recall:{r:[{d:'2026-12-10',r:'bad'},{d:day,r:'good'}]}},tasks=[{id:'a',date:day,subject:'수학',done:true},{id:'a',date:day,subject:'수학',done:true},{id:'z',date:day,subject:'수학'}],reviews=[{id:'r',subject:'수학'},{id:'r',subject:'수학'}],attempts=[{at:Date.parse(day+'T00:00:00+09:00'),subject:'수학'},{at:Date.parse('2026-12-14T00:00:00+09:00'),subject:'수학'}],before=JSON.stringify([p,tasks,reviews,attempts]);
let v=longitudinal(day,7,p,tasks,reviews,attempts,true);assert.equal(v.start,'2026-12-07');assert.equal(v.previousStart,'2026-11-30');assert.equal(v.current.minutes,30);assert.equal(v.minuteDelta,10);assert.equal(v.current.activeDays,1);assert.equal(v.current.completion,100);assert.equal(v.current.tasks,1);assert.equal(v.current.ratings,2);assert.equal(v.current.recovered,1);assert.equal(v.current.attempts,1);assert.equal(v.weeks.length,7);assert.equal(v.weeks.reduce((n,w)=>n+w.minutes,0),30);
v=longitudinal(day,30,p,tasks,reviews,attempts,true);assert.equal(v.current.minutes,65);assert.equal(v.minuteDelta,null);assert.equal(v.weeks.length,5);assert.equal(v.rows.length,2);
v=longitudinal(day,90,p,tasks,reviews,attempts,true);assert.equal(v.canCompare,false);assert.equal(v.minuteDelta,null);assert.equal(v.weeks.length,13);
v=longitudinal(day,7,{focus:Array.from({length:400},()=>({date:day,min:1}))},[],[],[],false);assert.equal(v.canCompare,false);assert.equal(v.canTrend,false);assert.equal(v.current.attempts,null);
v=longitudinal(day,7,{},[],[],[],true);assert.equal(v.current.focusRecords,0);assert.equal(v.current.completion,null);assert.equal(v.minuteDelta,null);assert.equal(JSON.stringify([p,tasks,reviews,attempts]),before);assert.equal(longitudinal(day,8,p,[],[],[],true),null);
console.log('PASS: V189 exact rolling windows, 90-day retention guard, capped history, unique tasks, KST attempts and non-mutation');
}

{
const book=src('textbook.js'),make=new Function(part(book,'  function inkWriteQueue(','  var inkWrites=')+';return inkWriteQueue;')();
let jobs=new Map(),seq=0,writes=[],errors=[],q=make(async(k,v)=>{writes.push([k,v])},f=>{jobs.set(++seq,f);return seq},id=>jobs.delete(id),k=>errors.push(k));
const a={s:[1],n:[]};q.enqueue('book-a',1,a);a.s.push(2);q.enqueue('book-b',1,{s:[9],n:[]});await q.flushBook('book-a');assert.deepEqual(writes,[['book-a#1',{s:[1],n:[]}]]);assert.equal(jobs.size,1);q.enqueue('book-b',1,{s:[10],n:[]});assert.equal(jobs.size,1);await q.flushBook('book-b');assert.deepEqual(writes[1],['book-b#1',{s:[10],n:[]}]);assert.equal(jobs.size,0);q.enqueue('book-a',2,{s:[],n:[]});q.discardBook('book-a');await q.flushBook('book-a');assert.equal(writes.length,2);assert.equal(errors.length,0);
q=make(async()=>{throw Error('quota')},f=>0,()=>{},k=>errors.push(k));q.enqueue('book-c',1,{s:[],n:[]});await q.flushBook('book-c');assert.deepEqual(errors,['book-c#1']);
assert.match(book,/R===reader&&el.isConnected&&permittedBooks/);assert.match(book,/inkWrites.flushBook\(reader.b.id\)/);assert.match(ink,/fc-ink-index/);
const lists=new Function(part(src('sw.js'),'const ASSETS=','async function warmAssets(')+';return {assets:ASSETS,core:CORE_ASSETS};')();
const html=src('study.html'),required=[...html.matchAll(/<(?:script|link)\b[^>]*(?:src|href)="([^"]+)"/g)].map(m=>m[1]).filter(x=>!/^https?:/.test(x));for(const p of required)assert.ok(lists.core.includes(p),p);assert.ok(lists.core.includes('vendor/pdfjs/pdf.worker.min.js'));
console.log('PASS: V190 isolated ink write keys, close flush, cancellation, storage failure and complete offline study dependencies');
}

{
const files=new Function(part(src('textbook.js'),'  async function fileRecord(','  function putFile(')+';return {fileRecord,fileBlob};')();const original=new Blob(['test'],{type:'image/png'}),record=await files.fileRecord(original);assert.equal(record.version,1);assert.equal(record.bytes.byteLength,4);assert.equal(await files.fileBlob(record).text(),'test');assert.equal(files.fileBlob(original),original);assert.ok(rejects(()=>files.fileBlob(null)));console.log('PASS: V190 legacy Blob and byte-record compatibility');
}

{
const backup2=new Function('INK','FAV','APP','MAX_FILE','MAX_INK',part(backupSrc,'function obj(','function message(')+';return {inspect,attemptSnapshot,attemptMerge,mergeV2,applyV2};')('ink','fav','future-compass-diary-local',4194304,2000000);
const val=new Function(part(tablet,'  function validatePracticeEntry(','  function practiceEntries(')+';return validatePracticeEntry;')();
const q={question:'정의',answer:'함수',expected:'함수',source:'노트',auto:true,status:'correct'},a={version:1,id:'a',subject:'수학',scope:'',scopeTitle:'과목 전체',range:null,at:1000,minutes:5,elapsed:10,expired:false,rows:[q]},c={...a,id:'c'},prefix='fc-practice-attempt-v1:',raw=JSON.stringify(val(a)),m=new Map([[prefix+'a',raw]]),disk={get length(){return m.size},key:i=>Array.from(m.keys())[i],getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)};
const before={ink:{},favorites:[],rawInk:null,rawFavorites:null,attemptSnapshot:backup2.attemptSnapshot(disk,val)},file={app:'future-compass-diary-local',version:2,createdAt:'2026-12-13T00:00:00Z',ink:{},favorites:['x'],attempts:[{...a,at:2000},c]};
const imported=backup2.inspect(JSON.stringify(file),val),result=backup2.mergeV2(before,imported,val);assert.equal(result.practice.conflicts,1);assert.equal(result.practice.added.length,1);assert.equal(result.practice.added[0].id,'c');
backup2.applyV2(disk,before,result,val);assert.equal(m.get(prefix+'a'),raw);assert.equal(JSON.parse(m.get(prefix+'c')).id,'c');assert.equal(m.get('fav'),'["x"]');assert.ok(rejects(()=>backup2.applyV2(disk,before,result,val),'changed'));
assert.equal(backup2.attemptMerge(before.attemptSnapshot,[a],val).identical,1);assert.ok(rejects(()=>backup2.inspect(JSON.stringify({...file,attempts:[a,a]}),val)));assert.ok(rejects(()=>backup2.inspect(JSON.stringify({...file,attempts:[{...a,rows:[{...q,status:'incorrect'}]}]}),val)));
const legacy=backup2.inspect(JSON.stringify({...file,version:1}),val);assert.equal(backup2.mergeV2(before,legacy,val).practice.added.length,0);
m.delete(prefix+'c');m.delete('fav');const failure={get length(){return m.size},key:disk.key,getItem:disk.getItem,removeItem:disk.removeItem,setItem:(k,v)=>{if(k===prefix+'c')throw Error('quota');m.set(k,v)}};
assert.ok(rejects(()=>backup2.applyV2(failure,before,result,val),'storage'));assert.equal(m.has('fav'),false);assert.equal(m.get(prefix+'a'),raw);m.set(prefix+'broken','not-json');assert.ok(rejects(()=>backup2.attemptSnapshot(disk,val)));assert.equal(m.get(prefix+'broken'),'not-json');
assert.match(tablet,/FC_PRACTICE_BACKUP/);assert.doesNotMatch(src('family-sync.js'),/fc-practice-attempt-v1/);
console.log('PASS: V191 legacy and v2 backup validation, practice conflict preservation, stale preview and rollback');
}

{
const book=src('textbook.js'),f=new Function(part(book,'  function readerSpread(','  function openBook(')+';return {readerSpread,readerFit};')();
assert.equal(f.readerSpread(1366,1024,'auto'),true);assert.equal(f.readerSpread(1024,1366,'auto'),false);assert.equal(f.readerSpread(820,1180,'double'),false);assert.equal(f.readerSpread(1366,1024,'single'),false);assert.equal(f.readerSpread(1024,1366,'double'),true);assert.equal(f.readerFit(820,1000,false).W,796);assert.equal(f.readerFit(10,10,true).W,1);
const samples=new Function(part(ink,' function appendSamples(',' function pointerSamples(')+';return appendSamples;')(),points=[[0,0]];assert.deepEqual(samples(points,[[0,0],[1,1],[1,1],[2,2],[3,3]],3),[[1,1],[2,2]]);assert.equal(points.length,3);assert.deepEqual(samples(points,[[4,4]],3),[]);assert.match(ink,/ink-pen-only-canvas/);assert.match(src('tablet.css'),/touch-action:pan-x pan-y pinch-zoom/);
console.log('PASS: V192 responsive reader constraints, explicit spread choice and bounded pencil samples');
}

{
const source=new Function(part(tablet,'  function memoRange(','  function sharedStudyData(')+';return memoRange;')();
let calls=0;const initial={start:'2026-12-07',end:'2026-12-13',minutes:25},reader=r=>{calls++;return {...r,minutes:calls}};
const first=source(reader,initial);assert.equal(first({start:initial.start,end:initial.end}),initial);assert.equal(calls,0);
const a={start:'2026-12-01',end:'2026-12-13'},b={start:'2026-12-01',end:'2026-12-12'};assert.equal(first(a),first({...a,label:'month'}));assert.equal(calls,1);assert.equal(first(b).minutes,2);assert.equal(calls,2);
const second=source(reader,initial);assert.equal(second(a).minutes,3);assert.equal(calls,3);assert.match(tablet,/var shared=sharedStudyData\(day\)/);assert.match(tablet,/drawStudyLibrary\(content,day,planner,shared\)/);assert.match(tablet,/notebookKeys\.set\(el,data\)/);assert.match(tablet,/libraryKeys\.set\(el,key\)/);assert.match(src('shiro-study.js'),/snapshot===v&&sharedPractice/);
console.log('PASS: V193 render-pass range reuse, independent next pass, shared sources and private render keys');
}

{
const health=new Function('INK','FAV','APP','MAX_FILE','MAX_INK',part(backupSrc,'function obj(','function showHealth(')+';return localHealth;')('ink','fav','future-compass-diary-local',4194304,2000000);
const val=new Function(part(tablet,'  function validatePracticeEntry(','  function practiceEntries(')+';return validatePracticeEntry;')();
const a={version:1,id:'a',subject:'수학',scope:'',scopeTitle:'과목 전체',range:null,at:1000,minutes:5,elapsed:10,expired:false,rows:[{question:'개인 질문',answer:'비공개답',expected:'정답',source:'노트',auto:true,status:'incorrect'}]},m=new Map([['ink',JSON.stringify({[pk]:pg,'invalid':{}})],['fav','["x","x",""]'],['fc-practice-attempt-v1:a',JSON.stringify(a)],['fc-practice-attempt-v1:bad','bad-json'],['compass-study-v1',JSON.stringify({tasks:[{id:'x',date:pg.date},{id:'x',date:pg.date}],reviews:[],dates:[]})],['fc_planner_v1',JSON.stringify({focus:[{date:pg.date,min:20},{date:'2026-02-30',min:20}]})]]),disk={get length(){return m.size},key:i=>Array.from(m.keys())[i],getItem:k=>m.get(k)??null,setItem:()=>{throw Error('write forbidden')},removeItem:()=>{throw Error('delete forbidden')}},before=JSON.stringify([...m]),out=health(disk,val);
assert.equal(out.length,7);for(const x of out.slice(0,5)){assert.equal(x.status,'review');assert.equal(x.valid,1)}assert.equal(out[5].status,'empty');assert.equal(out[6].status,'empty');assert.equal(out[1].issues,2);assert.equal(out[0].issues,1);assert.equal(out[2].issues,1);assert.equal(JSON.stringify([...m]),before);assert.doesNotMatch(JSON.stringify(out),/비공개답|개인 질문|bad-json/);
m.clear();assert.ok(health(disk,val).every(x=>x.status==='empty'));m.set('ink','{');assert.equal(health(disk,val)[0].status,'review');assert.equal(health(disk,val)[1].status,'empty');
const blocked={get length(){throw Error('blocked')},getItem(){throw Error('blocked')}};assert.equal(health(blocked,val)[2].status,'unavailable');assert.equal(health(blocked,val)[0].status,'unavailable');
assert.match(backupSrc,/data-diary-health-status/);console.log('PASS: V194 read-only integrity, duplicate detection, partial damage, private content exclusion');
}

{
const plan=new Function(part(src('shiro-study.js'),'  function coachSessionPlan(','  function personalCoachInsights(')+';return coachSessionPlan;')();
const snap={daily:{free:20,rows:[{key:'task:a',title:'마감 과제',subject:'수학',rank:0,min:30,reason:'오늘 마감',estimated:false},{key:'date:d',title:'제출',rank:0,min:null,reason:'제출 확인'},{key:'exam:e',title:'시험 범위',rank:1,min:30,type:'exam'},{key:'review:r',title:'복습',rank:3,min:10,type:'review'}]},sprint:{rows:[{id:'exam:e',title:'수학 시험',dday:1},{id:'exam:today',title:'오늘 시험',dday:0}]},concepts:{items:[{id:'r',title:'개념',subject:'수학',rating:'bad'}]}},practice={available:true,subjects:[{subject:'영어',incorrect:1,blank:0,manual:0}]},before=JSON.stringify([snap,practice]);
let v=plan(snap,practice);assert.equal(v.limit,20);assert.equal(v.allocated,20);assert.equal(v.blocks.length,1);assert.equal(v.blocks[0].title,'마감 과제');assert.equal(v.blocks[0].partial,true);assert.equal(v.checks.length,2);assert.equal(v.checks[1].target,'exam-sprint');assert.equal(v.remaining,0);
v=plan({...snap,daily:{...snap.daily,free:0}},practice);assert.equal(v.blocks.length,0);assert.equal(v.checks.length,2);assert.equal(v.allocated,0);
v=plan({daily:{free:null,rows:[]},concepts:{items:[{id:'r',title:'함수',rating:'bad'}]}},practice);assert.equal(v.budget,null);assert.equal(v.limit,25);assert.equal(v.allocated,20);assert.equal(v.blocks[0].target,'concepts');assert.equal(v.blocks[1].target,'subject-home');assert.equal(v.remaining,5);
v=plan({daily:{free:90,rows:[]}},null);assert.equal(v.limit,25);assert.equal(v.blocks.length,0);assert.equal(v.remaining,25);
v=plan({daily:{free:90,rows:[{key:'exam:e',rank:1,min:30,type:'exam',title:'범위'}]},sprint:{rows:[{id:'exam:e',dday:1,title:'시험'}]}},null);assert.equal(v.blocks.length,1);assert.equal(v.blocks[0].minutes,15);assert.equal(JSON.stringify([snap,practice]),before);assert.match(tablet,/coachSessionMarkup\(v.session\)/);
console.log('PASS: V195 bounded optional session, deadline priority, zero and unknown budget, no duplicate exam and no writes');
}

{
const nav=new Function(part(src('textbook.js'),'  function readerTarget(','  function openBook(')+';return {readerTarget,readerStep};')();
assert.equal(nav.readerTarget(2,3),2);assert.equal(nav.readerTarget(0,3),1);assert.equal(nav.readerTarget(9,3),3);assert.equal(nav.readerTarget(NaN,3),null);assert.equal(nav.readerTarget(1.5,3),null);assert.equal(nav.readerTarget(1,0),null);
assert.equal(nav.readerStep(2,3,true,1),2);assert.equal(nav.readerStep(2,3,true,-1),1);assert.equal(nav.readerStep(1,3,true,1),3);assert.equal(nav.readerStep(3,3,false,1),3);assert.equal(nav.readerStep(2,3,false,1),3);
const expired=new Function(part(tablet,'  function practiceExpired(','  function finishPractice(')+';return practiceExpired;')();
assert.equal(expired(1000,999,false),false);assert.equal(expired(1000,1000,false),true);assert.equal(expired(1000,1200,false),true);assert.equal(expired(1000,10,true),true);
assert.match(tablet,/expired=practiceExpired\(session.end,now,expired\)/);assert.match(tablet,/addEventListener\('beforeinput'/);assert.match(src('textbook.js'),/readerStep\(R.page,R.b.pages,R.spread,1\)/);
console.log('PASS: V196 explicit page navigation and delayed practice deadline validation');
}

{
const f=new Function('plus','validDay',part(tablet,'  function unitEvidence(','  function unitEvidenceMarkup(')+';return unitEvidence;')(plus,d=>typeof d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&Number.isFinite(Date.parse(d+'T12:00:00Z'))&&new Date(d+'T12:00:00Z').toISOString().slice(0,10)===d);
const day='2026-12-13',reviews=[{id:'a',subject:'수학',title:'함수',note:'단원: 함수와 그래프'},{id:'b',subject:'수학',title:'그래프'},{id:'c',subject:'수학',note:'단원: 함수와 그래프'},{id:'d',subject:'수학',note:'단원: 명제'},{id:'e',subject:'수학',title:'집합'},{id:'f',subject:'수학',done:true,note:'단원: 명제'},{id:'g',subject:'영어',note:'단원: 문법'},{id:'h',subject:'수학',note:'단원: 명제'},{id:'a',subject:'수학',note:'단원: 중복'}],notes=[{review:'b',subject:'수학',date:day,topic:'단원: 함수와 그래프'},{review:'d',subject:'수학',date:day,summary:'단원: 집합'},{review:'e',subject:'영어',date:day,topic:'단원: 문법'},{review:'e',subject:'수학',date:'2026-12-14',topic:'단원: 집합'}],p={recall:{a:[{d:'2026-12-12',r:'bad'}],b:[{d:'2026-12-11',r:'meh'}],c:[{d:'2026-12-10',r:'bad'},{d:day,r:'good'}],h:[{d:'2026-10-10',r:'bad'},{d:'2026-12-14',r:'good'}]}},before=JSON.stringify([reviews,notes,p]),v=f(day,'수학',notes,reviews,p);
assert.equal(v.total,6);assert.equal(v.classified,4);assert.equal(v.units.length,2);assert.equal(v.units[0].unit,'함수와 그래프');assert.equal(v.units[0].needs,2);assert.equal(v.units[0].bad,1);assert.equal(v.units[0].meh,1);assert.equal(v.units[0].good,1);assert.equal(v.units[0].improved,1);assert.equal(v.units[1].unrated,1);assert.equal(v.conflicts[0].id,'d');assert.equal(v.unclassified[0].id,'e');assert.equal(f(day,'영어',notes,reviews,p).units[0].unit,'문법');assert.equal(JSON.stringify([reviews,notes,p]),before);assert.equal(f(day,'역사',[],[],{}).total,0);assert.equal(f('2026-02-30','수학',[],[],{}),null);assert.match(src('talk-note.js'),/review:typeof n.review==='string'/);assert.match(tablet,/unitEvidenceMarkup\(unitData,day\)/);
console.log('PASS: V197 explicit unit evidence, exact subject and linked note, ambiguous labels, time bounds and non-mutation');
}

{
const f=new Function('plus','validDay',part(tablet,'  function repeatedRecall(','  function repeatedRecallMarkup(')+';return repeatedRecall;')(plus,d=>typeof d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&Number.isFinite(Date.parse(d+'T12:00:00Z'))&&new Date(d+'T12:00:00Z').toISOString().slice(0,10)===d);
const day='2026-12-13',reviews=['a','b','c','d','e','f'].map(id=>({id,subject:'수학',title:id})).concat([{id:'g',subject:'영어'},{id:'h',subject:'수학',done:true},{id:'a',subject:'수학'}]),p={recall:{a:[{d:day,r:'bad'},{d:day,r:'meh',cause:'calculation'}],b:[{d:'2026-12-10',r:'bad'},{d:day,r:'meh'}],c:[{d:'2026-12-11',r:'bad'},{d:day,r:'good'}],d:[{d:'2026-10-01',r:'bad'},{d:day,r:'bad'},{d:'2026-12-14',r:'good'}],e:[{d:day,r:'meh'}],g:[{d:day,r:'bad'}],h:[{d:day,r:'bad'}]},again:{a:['2026-12-12'],b:['2026-12-15'],e:[day]},againDone:{'e@2026-12-13':1}},units={units:[{unit:'함수',items:[{id:'b'}]}]},before=JSON.stringify([reviews,p,units]),v=f(day,'수학',reviews,p,units);
assert.equal(v.total,4);assert.equal(v.repeated,1);assert.equal(v.due,1);assert.equal(v.rows[0].id,'a');assert.equal(v.rows[0].difficultyDays,1);assert.equal(v.rows[0].checks,2);assert.equal(v.rows[0].recent.length,1);assert.equal(v.rows[0].recent[0].rating,'meh');assert.equal(v.rows[0].cause,'calculation');assert.equal(v.rows[1].id,'b');assert.equal(v.rows[1].unit,'함수');assert.equal(v.rows[1].difficultyDays,2);assert.equal(v.rows[1].due,null);assert.equal(v.rows[2].id,'d');assert.equal(v.rows[2].difficultyDays,1);assert.equal(v.rows[3].due,null);assert.equal(JSON.stringify([reviews,p,units]),before);assert.equal(f(day,'영어',reviews,p,units).total,1);assert.equal(f(day,'역사',reviews,p,units).total,0);assert.equal(f('2026-02-30','수학',reviews,p,units),null);assert.match(tablet,/repeatedRecallMarkup\(repeatData,day\)/);
console.log('PASS: V198 repeat recall distinct dates, resolved exclusion, due priority, exact units, no mutation');
}

{
const f=new Function(part(tablet,'  function retainedBankDisclosures(','  function bankDisclosureState(')+';return retainedBankDisclosures;')();
const old={subject:'수학',stage:'concept',cards:[{key:'a',open:true},{key:'b',open:false},{key:'c',open:true}]},next={subject:'수학',stage:'concept',cards:[{key:'c'},{key:'a'},{key:'b'},{key:'d'}]},before=JSON.stringify([old,next]);
assert.deepEqual(f(old,next),[0,1]);assert.deepEqual(f(old,{...next,subject:'영어'}),[]);assert.deepEqual(f(old,{...next,stage:'basic'}),[]);assert.deepEqual(f(old,{...next,cards:[{key:'a'},{key:'a'}]}),[]);assert.deepEqual(f({...old,cards:[{key:'a',open:true},{key:'a',open:false}]},next),[]);assert.deepEqual(f(old,{...next,cards:[{key:'changed'}]}),[]);assert.deepEqual(f(null,next),[]);assert.equal(JSON.stringify([old,next]),before);
const nav=new Function(part(tablet,'  var deskSections=','  function clearWorkspace(')+';return {deskSections,workspaceModel,workspaceFor};')(),v=nav.workspaceModel(nav.deskSections,'practice','repeat-recall');
assert.equal(v.items.length,8);assert.equal(v.active,'repeat-recall');assert.equal(nav.workspaceFor('long-growth'),'record');assert.equal(nav.workspaceFor('resources'),'library');assert.equal(nav.workspaceFor('personal-coach'),'plan');assert.equal(new Set(v.groups.flatMap(x=>x.items.map(y=>y[0]))).size,25);assert.match(tablet,/restoreBankDisclosures\(el,oldDisclosures\)/);assert.match(src('tablet.css'),/repeat\(4,minmax\(0,1fr\)\)/);
console.log('PASS: V199 25-section navigation, same-card disclosure restoration, subject isolation and responsive journal');
}

{
assert.match(tablet,/bankDisclosureState\(el\)\|\|bankMemory/);
assert.match(tablet,/ev.preventDefault\(\);details.open=!details.open;bankMemory=bankDisclosureState\(host\)/);
assert.match(tablet,/if\(!allowed\(\)\)\{bankMemory=null/);
assert.match(tablet,/bankMemory=null;subjectWorkspace=ev.target.value/);
assert.match(tablet,/pin-who',function\(\)\{bankMemory=null/);
assert.match(tablet,/pagehide',function\(\)\{bankMemory=null/);
console.log('PASS: V200 full-render disclosure retention and private memory cleanup');
}


{
const valid=d=>typeof d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&Number.isFinite(Date.parse(d+'T12:00:00Z'))&&new Date(d+'T12:00:00Z').toISOString().slice(0,10)===d;
const unit=new Function('plus','validDay',part(tablet,'  function unitEvidence(','  function unitEvidenceMarkup(')+';return unitEvidence;')(plus,valid);
const repeat=new Function('plus','validDay',part(tablet,'  function repeatedRecall(','  function repeatedRecallMarkup(')+';return repeatedRecall;')(plus,valid);
const day='2026-12-13',reviews=[{id:'a',subject:'수학',title:'<QA>',note:'단원: 함수'}],history=[{d:day,r:'meh',cause:'calculation'},{d:'2026-12-10',r:'bad'},...Array.from({length:15},()=>({d:'2026-12-14',r:'good'})),{d:'2026-02-30',r:'good'},{d:day,r:'invalid'}],p={recall:{a:history}},before=JSON.stringify([reviews,p]);
const u=unit(day,'수학',[],reviews,p),v=repeat(day,'수학',reviews,p,u);
assert.equal(u.units[0].meh,1);assert.equal(u.units[0].items[0].checks,2);
assert.equal(v.total,1);assert.equal(v.repeated,1);assert.equal(v.rows[0].date,day);assert.equal(v.rows[0].cause,'calculation');assert.equal(v.rows[0].checks,2);assert.equal(v.rows[0].unit,'함수');
assert.equal(JSON.stringify([reviews,p]),before);
const long={recall:{a:Array.from({length:15},(_,i)=>({d:plus(day,-i),r:i===0?'meh':'bad'}))}};
assert.equal(repeat(day,'수학',reviews,long,null).rows[0].checks,12);
assert.equal(unit(day,'수학',[],reviews,long).units[0].items[0].checks,12);
const markup=new Function('esc',part(tablet,'  function repeatedRecallMarkup(','  function subjectWorkspaceMarkup(')+';return repeatedRecallMarkup;')(s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'));
const html=markup(v,day);assert.match(html,/다음 행동: 식을 한 줄씩 다시 쓰고 부호와 단위를 검산하기/);assert.match(html,/&lt;QA&gt;/);assert.doesNotMatch(html,/<QA>/);
const unknown={...v,rows:v.rows.map(x=>({...x,cause:'unknown'}))};assert.match(markup(unknown,day),/정답을 가린 채 풀고 어려웠던 원인을 선택하기/);
console.log('PASS: V201 valid chronological evidence before cap; V202 cause-specific actionable recall guidance and escaped labels');
}


{
const day='2026-12-13';
const sprint=new Function('addD',part(study,'  function examSprint(','  function examSprintInsights(')+';return examSprint;')(plus);
const dates=[0,1,3,7].map(n=>({id:'e'+n,kind:'시험',date:plus(day,n),subject:'한국사',title:'한국사'}));
const before=JSON.stringify(dates),v=sprint(day,dates,{},[],[{id:'r',subject:'한국사',title:'개념',rating:'bad'},{id:'other',subject:'수학',rating:'bad'}],[]);
assert.deepEqual(v.rows.map(x=>x.quick?.minutes??null),[5,10,15,null]);
for(const x of v.rows.filter(x=>x.quick))assert.equal(x.quick.steps.reduce((n,s)=>n+s.minutes,0),x.quick.minutes);
assert.equal(v.rows[1].reviews.length,1);assert.match(v.rows[1].quick.steps[1].text,/등록된 같은 과목/);
assert.match(sprint(day,dates,{},[],[],[]).rows[1].quick.steps[1].text,/교과서/);
assert.equal(JSON.stringify(dates),before);
const daily=new Function('addD',part(study,'  function buildDailyPlan(','  function dailyPlan(')+';return buildDailyPlan;')(plus);
const tasks=[{id:'a',subject:'수학',title:'마감',date:day},{id:'b',subject:'한국사',title:'복습',date:day},{id:'c',subject:'영어',title:'단어',date:day}],pri={a:{due:day,est:20},b:{p:'A',est:25},c:{est:15}},deadline=[{id:'d',date:day,kind:'과제',subject:'영어'}],raw=JSON.stringify([tasks,pri,deadline]);
const calc=budget=>daily(day,tasks,pri,deadline,[],[],budget).allocation;
const a=calc(30);assert.equal(a.assigned,30);assert.equal(a.remaining,0);assert.deepEqual(a.subjects.map(x=>[x.subject,x.allocated]),[['수학',20],['한국사',10],['영어',0]]);
assert.equal(a.unknown,1);assert.equal(calc(null).assigned,null);assert.ok(calc(null).subjects.every(x=>x.allocated===null));
assert.equal(calc(0).assigned,0);assert.equal(calc(100).remaining,40);assert.equal(JSON.stringify([tasks,pri,deadline]),raw);
assert.match(tablet,/과목별 시간 배분/);assert.match(tablet,/분 압축 복습/);
console.log('PASS: V203 short exam review by registered D-day; V204 bounded priority-based subject allocation');
}


{
const gd=src('grades.js'),f=new Function(part(gd,'  function num(','  function subs(')+part(gd,'  function calc(','  function needLine(')+';return {calc,gradeEvidence,evidenceMarkup};')();
const s={subject:'한국사',ratio:{perf:60,exam:40,mid:20,fin:20},tasks:[{pts:'100',pct:30},{pts:'100',pct:30}]};
const g={p:{한국사:{0:100}},t:{한국사:80},m:{한국사:39},f:{한국사:70},a:.9},raw=JSON.stringify(g),v=f.gradeEvidence(s,g,f.calc(s,g));
assert.equal(v.actual,51.8);assert.equal(v.weight,70);assert.equal(v.complete,false);assert.equal(v.gap,null);assert.equal(v.change,31);assert.match(f.evidenceMarkup(v),/미입력 분량/);assert.equal(JSON.stringify(g),raw);
const full={...g,p:{한국사:{0:100,1:100}}},all=f.gradeEvidence(s,full,f.calc(s,full));
assert.equal(all.actual,81.8);assert.equal(all.complete,true);assert.equal(all.gap,1.8);
const missing={...full,m:{},f:{한국사:0}},m=f.gradeEvidence(s,missing,f.calc(s,missing));assert.equal(m.change,null);assert.equal(m.weight,80);assert.equal(m.complete,false);
const bad={...g,p:{한국사:{0:-1}},m:{한국사:101}},b=f.gradeEvidence(s,bad,f.calc(s,bad));assert.equal(b.weight,20);assert.equal(b.actual,14);
assert.match(gd,/가정 포함 계산값/);assert.match(gd,/pin-locked/);
const restore=new Function(part(tablet,'  function restoreReflectionDraft(','  function captureDraft(')+';return restoreReflectionDraft;')();
const button=value=>({on:false,pressed:null,getAttribute:()=>value,classList:{toggle(k,v){this.owner.on=v}},setAttribute(k,v){this.pressed=v}}),a=button('A'),z=button('Z');a.classList.owner=a;z.classList.owner=z;
const form={elements:{good:{value:'old'},change:{value:'old'},a1:{value:'old'}},querySelectorAll:s=>s.includes('good')?[a,z]:[]};
restore(form,{good:'A',change:'',a1:'next'});assert.equal(form.elements.good.value,'A');assert.equal(form.elements.change.value,'');assert.equal(form.elements.a1.value,'next');assert.equal(a.on,true);assert.equal(z.on,false);assert.equal(a.pressed,'true');assert.equal(z.pressed,'false');
assert.match(tablet,/pagehide',function\(\)\{bankMemory=null;reflectionDraft=null/);
console.log('PASS: V205 recorded grade evidence and raw score change; V206 reflection draft and selected chip restoration');
}


{
const book=src('textbook.js'),ref=new Function(part(book,'  function noteReference(','  function bar(')+';return noteReference;')();
const r={b:{title:'교과서 <QA>',subject:'한국사',pages:10},page:9,spread:true},before=JSON.stringify(r);
assert.deepEqual(ref(r),{subject:'한국사',title:'교과서 <QA>',from:9,to:10});assert.equal(ref({...r,page:10}).to,10);assert.equal(ref({...r,spread:false}).to,9);assert.equal(ref({...r,page:11}),null);assert.equal(ref({...r,b:{...r.b,subject:''}}),null);assert.equal(JSON.stringify(r),before);
const label=new Function(part(ink,' function referenceLabel(',' function openReference(')+';return referenceLabel;')();
assert.match(label(ref(r)),/파일 9~10쪽/);assert.equal(label({...ref(r),to:12}),null);assert.equal(label(null),null);assert.match(ink,/hint\.textContent=label/);assert.match(book,/if\(permittedBooks\(\)\)FC_DIARY_INK\.openReference\(ref\)/);
const text=new Function(part(study,'  function allocationText(','  function allocationAnswer(')+';return allocationText;')();
const a={allocation:{budget:30,assigned:30,remaining:0,unknown:1,subjects:[{subject:'수학',requested:45,allocated:30}]}},raw=JSON.stringify(a);
assert.match(text(a),/가용 시간 추정 30분/);assert.match(text(a),/수학 · 예상 45분 \/ 추천 30분/);assert.match(text(a),/미등록 일정 1개/);assert.equal(JSON.stringify(a),raw);
assert.match(text({allocation:{budget:null,unknown:0,subjects:[{subject:'영어',requested:15,allocated:null}]}}),/배정 미확인/);assert.match(text(null),/확인하지 못했어/);
const answer=new Function('document','window','PinGate','dailyPlan','allocationText',part(study,'  function allocationAnswer(','  function coachAnswer(')+';return allocationAnswer;');
let called=0;const run=(locked,parent)=>answer({documentElement:{classList:{contains:()=>locked}}},{PinGate:true},{who:()=>parent?'parent':'child'},()=>{called++;return a},text);
assert.equal(run(false,false)('과목별 학습시간 배분').localOnly,true);assert.equal(called,1);assert.equal(run(true,false)('학습시간 배분').localOnly,true);assert.equal(run(false,true)('공부시간 배분').localOnly,true);assert.equal(called,1);assert.equal(run(false,false)('수학 문제'),null);
assert.match(tablet,/data-desk-ask="과목별 학습시간 배분"/);
console.log('PASS: V207 contextual local textbook-to-ink transition; V208 local-only allocation answers and role isolation');
}


{
const f=new Function('Response',part(worker,'async function warmAssets(','self.addEventListener(\'install\'')+';return {warmAssets,offlineMatch,serveAsset,cacheableAsset};')(MockResponse);
const html=new MockResponse('error page'),js=new MockResponse('valid js',{type:'application/javascript'}),css=new MockResponse('style',{type:'text/css'}),json=new MockResponse('{}',{type:'application/json'});
assert.equal(f.cacheableAsset(html,'tablet.js',false),false);assert.equal(f.cacheableAsset(js,'tablet.js',false),true);assert.equal(f.cacheableAsset(css,'tablet.css',false),true);assert.equal(f.cacheableAsset(json,'school.json',false),true);
assert.equal(f.cacheableAsset(new MockResponse('partial',{status:206,type:'application/javascript'}),'tablet.js',false),false);assert.equal(f.cacheableAsset(new MockResponse('redirect',{redirected:true,type:'application/javascript'}),'tablet.js',false),false);
const m=new Map([['tablet.js',js]]);let writes=0;const c={match:async k=>m.get(typeof k==='string'?k:k.url),put:async(k,v)=>{writes++;m.set(typeof k==='string'?k:k.url,v)}},r={url:'tablet.js',mode:'cors'};
assert.equal((await f.serveAsset(c,r,'tablet.js',async()=>html)).body,'valid js');assert.equal(writes,0);
m.set('tablet.js',html);assert.equal((await f.serveAsset(c,r,'tablet.js',async()=>html)).status,503);assert.equal(writes,0);
assert.equal((await f.serveAsset(c,r,'tablet.js',async()=>js)).body,'valid js');assert.equal(writes,1);
assert.equal((await f.serveAsset(c,r,'tablet.js',async()=>new MockResponse('missing',{status:404}))).status,404);
let rejected=false;try{await f.warmAssets(c,['tablet.js'],async()=>html,['tablet.js'])}catch(e){rejected=true}assert.equal(rejected,true);
assert.deepEqual(await f.warmAssets(c,['tablet.js','tablet.css'],async a=>a.endsWith('.js')?js:html,['tablet.js']),['tablet.css']);
console.log('PASS: V209 cache MIME integrity, partial and redirected rejection, valid offline fallback and required asset gate');
}


{
const gd=src('grades.js'),f=new Function(part(gd,'  function num(','  function subs(')+part(gd,'  function calc(','  function evidenceMarkup(')+';return examReview;')();
const s={subject:'한국사',ratio:{perf:60,exam:40,mid:20,fin:20},tasks:[{pts:'100',pct:60}]},other={...s,subject:'수학'},g={p:{한국사:{0:100}},t:{한국사:80,수학:90},m:{한국사:39,수학:0},f:{한국사:70},a:.9},raw=JSON.stringify(g);
const r=f([s,s,other],g);assert.equal(r.rows.length,2);assert.equal(r.complete,1);assert.equal(r.compared,1);assert.equal(r.met,1);assert.equal(r.paired,1);assert.equal(r.rows[0].actual,81.8);assert.equal(r.rows[0].change,31);assert.equal(r.rows[1].mid,0);assert.equal(r.rows[1].actual,null);assert.equal(r.rows[1].gap,null);assert.equal(JSON.stringify(g),raw);
const winter=new Function(part(study,'  function winterTemplate(','  function weeklyStrategy(')+';return winterTemplate;')();
const c={items:[{id:'a',subject:'한국사',rating:'bad'},{id:'b',subject:'수학',rating:'meh'},{id:'a',subject:'영어',rating:'bad'},{id:'c',subject:'과목 미지정',rating:'bad'},{id:'d',subject:'국어',rating:'good'}]},before=JSON.stringify(c),w=winter(c);
assert.deepEqual(w.subjects.map(x=>x.subject),['한국사','수학']);assert.equal(w.days.length,7);assert.equal(w.minutes,125);assert.equal(w.days.filter(x=>x.minutes===0).length,2);assert.equal(w.days[0].subject,'한국사');assert.equal(winter(null).days[0].subject,null);assert.equal(JSON.stringify(c),before);assert.match(tablet,/winterMarkup\(v.winter,v.start\)/);assert.match(study,/var winter=winterAnswer\(text\)/);
console.log('PASS: V211 post-exam recorded score overview; V212 undated optional winter study template');
}


{
const fn=new Function(part(tablet,'  function subjectWorkspaceModel(','  function subjectWorkspaceMarkup(')+';return subjectWorkspaceModel;')();
const day='2026-12-13',plan={s1:['생명과학','사회문화','생명과학',null],s2:['경제수학','사회문화']},weekly={rows:[{key:'a',type:'task',subject:'사회문화',title:'[내신] 개념'},{key:'b',type:'task',subject:'사회문화',title:'[수능] 문제'},{key:'c',type:'task',subject:'사회문화',title:'[공통] 오답'},{key:'d',type:'task',subject:'사회문화',title:'내신 준비'},{key:'e',type:'review',subject:'사회문화',title:'[수능] 복습'}]},raw=JSON.stringify([plan,weekly]);
const v=fn(day,'사회문화',weekly,null,[],[],[],null,plan);
assert.deepEqual(v.row.semesters,[1,2]);assert.equal(v.subjects.length,3);assert.deepEqual(v.row.tracks,{school:1,suneung:1,both:1,unclassified:1});assert.equal(v.row.plans.length,4);
assert.equal(v.courses.length,3);assert.equal(fn(day,'경제수학',weekly,null,[],[],[],null,plan).row.plans.length,0);assert.equal(fn(day,'',weekly,null,[],[],[],null,plan).selected,'사회문화');assert.equal(fn(day,'',null,null,[],[],[],null,null).row,null);assert.equal(JSON.stringify([plan,weekly]),raw);
assert.match(tablet,/data-desk-course-subject/);assert.match(tablet,/내신·수능 학습 구분/);assert.match(tablet,/FC_PATH\.load/);
console.log('PASS: V213 explicit selected-course workspace; V214 explicit school and CSAT study tracks');
}


{
const gd=src('grades.js'),f=new Function(part(gd,'  function num(','  function subs(')+part(gd,'  function calc(','  function evidenceMarkup(')+';return {calc,gradeEvidence,targetBounds};')();
const s={subject:'한국사',ratio:{perf:60,exam:40,mid:20,fin:20},tasks:[{pts:'100',pct:60}]},g={p:{한국사:{0:100}},t:{한국사:80},m:{한국사:39},f:{},a:.9},raw=JSON.stringify(g);
const run=g=>{const c=f.calc(s,g);return f.targetBounds(s,f.gradeEvidence(s,g,c),c)};
const v=run(g);assert.equal(v.lower,67.8);assert.equal(v.upper,87.8);assert.equal(v.remaining,20);assert.equal(v.required,61);assert.equal(v.status,'possible');
assert.equal(run({...g,t:{한국사:90}}).status,'beyond-remaining');assert.equal(run({...g,t:{한국사:60}}).status,'within-recorded');assert.equal(run({...g,t:{}}),null);assert.equal(run({...g,f:{한국사:70}}).status,'complete');assert.equal(JSON.stringify(g),raw);
const c=f.calc(s,g);assert.equal(f.targetBounds({...s,ratio:{...s.ratio,perf:50}},f.gradeEvidence(s,g,c),c),null);
const bankSrc=src('review-recall.js'),bank=new Function(part(bankSrc,'  function section(','  function questions(')+part(bankSrc,'  function quizDefinitions(','  function questionBank(')+';return stagedBank;')();
const notes=[{subject:'수학',sum:'❓ 질문\n응용 Q: 동일 질문\nA: 첫 답\n실전 Q: 보존 문제\nA: 보존 답'},{subject:'수학',sum:'❓ 질문\n응용 Q: 동일  질문\nA: 다른 답'},{subject:'영어',sum:'❓ 질문\n실전 Q: 보존 문제\nA: 다른 답'}],before=JSON.stringify(notes),b=bank('수학',notes,[]);
assert.equal(b.conflicts,1);assert.equal(b.stages.application.length,0);assert.equal(b.stages.practice.length,1);assert.equal(b.stages.practice[0].answer,'보존 답');assert.equal(JSON.stringify(notes),before);
const many=Array.from({length:31},(_,i)=>({subject:'수학',sum:'❓ 질문\n응용 Q: 문제 '+i+'\nA: 답 '+i}));many.push({subject:'수학',sum:'❓ 질문\n응용 Q: 문제 0\nA: 다른 답'});
assert.equal(bank('수학',many,[]).conflicts,1);assert.equal(bank('수학',many,[]).stages.application.some(x=>x.question==='문제 0'),false);
assert.match(tablet,/저장된 답이 서로 다른 질문/);assert.match(gd,/목표 점수 가능 범위/);
console.log('PASS: V215 explicit target bounds; V216 conflicting question exclusion and chronological transfer evidence');
}


{
const srcR=src('review-recall.js'),diff=(a,b)=>Math.round((Date.parse(b)-Date.parse(a))/86400000),day='2026-12-13',fn=new Function('addD','diff',part(srcR,'  function adaptiveDays(','  function preview(')+';return adaptiveDays;')(plus,diff);
const h=[{d:'2026-12-12',r:'bad'},{d:'2026-12-10',r:'meh'},{d:'2026-12-14',r:'good'},{d:'bad-date',r:'good'}],raw=JSON.stringify(h);
assert.deepEqual(fn(h,day,'2026-12-10',day,'good'),[3]);assert.deepEqual(fn(h,day,'2026-12-10',day,'meh'),[1,3]);assert.deepEqual(fn([],day,'2026-12-10',day,'meh'),[2]);assert.deepEqual(fn([],day,'2026-10-01',day,'good'),[60]);assert.deepEqual(fn(h,day,'2026-12-10',day,'bad'),[1,3]);assert.equal(JSON.stringify(h),raw);
const planner={again:{a:Array.from({length:14},(_,i)=>plus(day,i+1))},againDone:{},recall:{a:h.slice(0,2)}},rs={reviews:[{id:'a',date:'2026-12-01'}]};
const run=new Function('permitted','FP','P','state','today','addD','diff',part(srcR,'  function adaptiveDays(','  function preview(')+part(srcR,'  function reschedule(','  /* ---------- 시트')+';return reschedule;')(()=>true,()=>({save(){}}),()=>planner,rs,()=>day,plus,diff);
assert.equal(run('a',day,'good'),'2026-12-16');assert.equal(planner.again.a[0],'2026-12-16');assert.equal(planner.again.a.length,12);
const month=new Function(part(tablet,'  function monthCellFacts(','  function drawStudyLibrary(')+';return monthCellFacts;')(),dates=[day,plus(day,1)],focus=[{date:day,min:20},{date:day,min:15},{date:day,min:-2},{date:day,min:'40'},{date:dates[1],min:50}],before=JSON.stringify(focus),cells=month(dates,[],{},[],{},focus,day);
assert.equal(cells[0].focusMinutes,35);assert.equal(cells[0].focusRecords,2);assert.equal(cells[1].focusMinutes,0);assert.equal(JSON.stringify(focus),before);assert.match(tablet,/이 날짜 손글씨 열기/);assert.match(tablet,/desk-cell-focus/);
console.log('PASS: V217 adaptive review and nearest future retention; V218 calendar focus evidence and dated handwriting shortcut');
}


{
const help=src('shiro-help.js'),q=new Function(part(help,'function diaryQuestion(','function answer(')+';return diaryQuestion;')();
assert.equal(q('과목별 학습시간 배분'),true);assert.equal(q('겨울방학 학습계획'),true);assert.equal(q('시험 연습 결과 분석'),true);assert.equal(q('개인 성적을 외부에 보내'),false);assert.equal(q('과목별 학습시간 배분 '+ '개인정보'),false);
const answer=new Function('S','faqs',part(help,'function diaryQuestion(','function route(')+';return answer;')({dynamic(){throw Error('unavailable')},faqs:[]},[]);
assert.equal(answer('겨울방학 학습계획').localOnly,true);assert.equal(answer('과목별 학습시간 배분').dyn,true);
assert.match(help,/userBubble\.dataset\.localCoach='true'/);assert.match(help,/recentTalk\.length=0/);assert.match(help,/if\(!diaryQuestion\(q\)\)return/);
for(const key of ['sprint','concept','coach','subjectGrowthResult','weekly','insight'])assert.ok(study.includes('if('+key+')return Object.assign({},'+key+',{localOnly:true})'));
console.log('PASS: V219 fixed diary shortcuts, local-only fallback, role cleanup and private analysis isolation');
}


{
const f=new Function(part(tablet,'  function subjectWorkspaceModel(','  function subjectWorkspaceMarkup(')+';return {subjectWorkspaceModel,coursePreparation};')();
const day='2026-12-13',plan={s1:['생명과학','사회문화'],s2:['사회문화','경제수학']},w={rows:[{key:'a',type:'task',subject:'생명과학',title:'개념'}]},notes=[{id:'n',subject:'사회문화',date:day,topic:'사회 구조'}],before=JSON.stringify([plan,w,notes]);
const v=f.subjectWorkspaceModel(day,'사회문화',w,null,notes,[],[],null,plan),c=f.coursePreparation(v.courses);
assert.equal(c.total,3);assert.equal(c.withRecords,2);assert.equal(c.semesters[0].rows.length,2);assert.equal(c.semesters[1].rows.length,2);assert.equal(v.courses.find(x=>x.subject==='사회문화').notes,1);assert.equal(v.courses.find(x=>x.subject==='경제수학').plans,0);assert.equal(JSON.stringify([plan,w,notes]),before);assert.equal(f.coursePreparation(null).total,0);
const b=src('textbook.js'),m=new Function(part(b,'  function safeBookmarks(','  var shelfStatus=')+part(b,'  function bookSubjectChoices(','  function subjects(')+';return {safeBookmarks,subjectBooks,bookSubjectChoices};')();
const rows=[{id:'b',subject:'생명과학',pages:20,page:6,marks:[{p:3,label:' 세포 '},{p:3,label:'세포'},{p:21,label:'범위 밖'},{p:0,label:'오류'},{p:8,label:'유전'}],file:'private'}],raw=JSON.stringify(rows);
assert.deepEqual(m.subjectBooks(rows,'생명과학')[0].bookmarks,[{page:3,label:'세포'},{page:8,label:'유전'}]);assert.equal(m.subjectBooks(rows,'수학').length,0);assert.deepEqual(m.bookSubjectChoices(['수학','생명과학'],plan,rows),['수학','생명과학','사회문화','경제수학']);assert.equal(JSON.stringify(rows),raw);assert.match(tablet,/data-desk-book-page/);assert.match(b,/function openBook\(id,initialPage\)/);assert.match(tablet,/coursePreparationMarkup\(v.courses\)/);
console.log('PASS: V221 course preparation evidence and V222 selected textbook subjects and safe bookmark shortcuts');
}


{
const valid=d=>typeof d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&Number.isFinite(Date.parse(d+'T12:00:00Z'))&&new Date(d+'T12:00:00Z').toISOString().slice(0,10)===d;
const units=new Function('plus','validDay',part(tablet,'  function unitEvidence(','  function unitEvidenceMarkup(')+';return unitEvidence;')(plus,valid);
const day='2026-12-13',reviews=['a','b','c'].map(id=>({id,subject:'생명과학',note:'단원: 세포'})),p={recall:{a:[{d:day,r:'good'}],b:[{d:day,r:'bad'}]}},raw=JSON.stringify([reviews,p]),v=units(day,'생명과학',[],reviews,p).units[0];
assert.equal(v.rated,2);assert.equal(v.coverage,67);assert.equal(v.needs,1);assert.equal(v.unrated,1);assert.equal(units(day,'생명과학',[],reviews,{}).units[0].coverage,0);assert.equal(JSON.stringify([reviews,p]),raw);
const plan=new Function(part(study,'  function coachSessionPlan(','  function personalCoachInsights(')+';return coachSessionPlan;')(),snap={daily:{free:12,rows:[{key:'t',title:'수학 복습',min:30,rank:2,type:'task'}]}},before=JSON.stringify(snap);
assert.equal(plan(snap,null,10).allocated,10);assert.equal(plan(snap,null,15).allocated,12);assert.equal(plan(snap,null,25).limit,12);assert.equal(plan({daily:{free:0,rows:snap.daily.rows}},null,10).allocated,0);assert.equal(plan({daily:{free:null,rows:snap.daily.rows}},null,15).limit,15);assert.equal(plan(snap,null,999).limit,12);assert.equal(JSON.stringify(snap),before);
const routine=new Function('personalCoachInsights',part(study,'  function routineAnswer(','  function personalCoachAnswer(')+';return routineAnswer;')((a,b,n)=>({session:plan(snap,null,n)}));
assert.equal(routine('10분 학습 루틴').localOnly,true);assert.match(routine('15분 학습 루틴').text,/배정 12분/);assert.equal(routine('60분 학습 루틴'),null);
const h=src('shiro-help.js'),q=new Function(part(h,'function diaryQuestion(','function answer(')+';return diaryQuestion;')();assert.equal(q('10분 학습 루틴'),true);assert.equal(q('25분 학습 루틴'),true);assert.match(tablet,/평가 기록 비율/);
console.log('PASS: V223 unit assessment coverage and V224 bounded selectable study routines');
}


{
const f=new Function(part(tablet,'  function repeatedPracticeNeeds(','  function practiceAnalysis(')+';return repeatedPracticeNeeds;')();
const q={question:'함수',expected:'정의',auto:true,status:'incorrect'},a={id:'a',at:1,scope:'exam:a',scopeTitle:'시험 A',range:{from:1,to:2},rows:[q,q]},b={...a,id:'b',at:2},c={...a,id:'c',at:3,rows:[{...q,status:'correct'}]},raw=JSON.stringify([a,b,c]);
assert.equal(f([a]).total,0);assert.equal(f([a,b]).rows[0].needs,2);assert.equal(f([a,b]).rows[0].attempts,2);assert.equal(f([a,a]).total,0);assert.equal(f([a,b,c]).total,0);assert.equal(f([a,{...b,scope:'exam:b'}]).total,0);assert.equal(f([a,{...b,rows:[{...q,expected:'다른 답'}]}]).total,0);assert.equal(JSON.stringify([a,b,c]),raw);
const srcR=src('review-recall.js'),bank=new Function(part(srcR,'  function section(','  function questions(')+part(srcR,'  function quizDefinitions(','  function questionBank(')+';return stagedBank;')(),filter=new Function(part(tablet,'  function bankTrackCards(','  function stagedBankMarkup(')+';return bankTrackCards;')();
const n=(track,q,a)=>({subject:'수학',sum:(track?'학습 구분: '+track+'\n':'')+'❓ 질문\n응용 Q: '+q+'\nA: '+a});
const notes=[n('내신','문제1','답1'),n('수능','문제1','답1'),n('공통','문제2','답2'),n('','문제3','답3'),n('수능','문제4','답4'),n('내신','문제4','다른 답')],before=JSON.stringify(notes),v=bank('수학',notes,[]);
assert.equal(v.conflicts,1);assert.deepEqual(v.stages.application[0].tracks,['school','suneung']);assert.equal(filter(v.stages.application,'school').length,2);assert.equal(filter(v.stages.application,'suneung').length,2);assert.equal(filter(v.stages.application,'both').length,1);assert.equal(filter(v.stages.application,'unclassified').length,1);assert.equal(filter(v.stages.application,'all').length,3);assert.equal(JSON.stringify(notes),before);assert.match(tablet,/data-desk-bank-track/);assert.match(tablet,/반복 재확인 문항/);
console.log('PASS: V225 repeated unresolved practice evidence and V226 explicit school/CSAT bank classification');
}


{
const b=src('diary-backup.js'),fn=new Function(part(b,'function checkedWrites(','function applyV2(')+';return checkedWrites;')();
const m=new Map([['a','original']]),disk={getItem:k=>m.has(k)?m.get(k):null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)};
fn(disk,[['a','new','original'],['b','added',null]]);assert.equal(m.get('a'),'new');assert.equal(m.get('b'),'added');
assert.ok(rejects(()=>fn(disk,[['a','other','original']]),'changed'));assert.equal(m.get('a'),'new');
const fail={...disk,setItem(k,v){if(k==='c')throw Error('quota');m.set(k,v)}};
assert.ok(rejects(()=>fn(fail,[['a','temp','new'],['c','value',null]]),'storage'));assert.equal(m.get('a'),'new');assert.equal(m.has('c'),false);
const concurrent={...disk,setItem(k,v){if(k==='c'){m.set('a','external');throw Error('quota')}m.set(k,v)}};
assert.ok(rejects(()=>fn(concurrent,[['a','temp','new'],['c','value',null]]),'rollback'));assert.equal(m.get('a'),'external');
m.set('a','new');const silent={...disk,setItem(k,v){if(k==='c')throw Error('quota');if(k==='a'&&v==='new')return;m.set(k,v)}};
assert.ok(rejects(()=>fn(silent,[['a','temp','new'],['c','value',null]]),'rollback'));assert.equal(m.get('a'),'temp');
assert.match(tablet,/desk-bank-stages desk-bank-tracks/);assert.match(src('tablet.css'),/desk-bank-stages\.desk-bank-tracks/);assert.match(src('tablet.css'),/prefers-reduced-motion:reduce/);
console.log('PASS: V227 wrapping iPad controls and V228 checked restore, rollback verification and concurrent-write preservation');
}


{
const f=new Function(part(study,'  function closingReview(','  function closingAnswer(')+';return closingReview;')();
const s={day:'2026-12-13',daily:{rows:[{rank:0,title:'제출 확인',reason:'오늘 마감'},{rank:2,title:'수학',reason:'계획'}]},current:{daily:[{date:'2026-12-12',min:50},{date:'2026-12-13',min:25}],pending:[{id:'a'}]}},before=JSON.stringify(s),v=f(s);
assert.equal(v.minutes,25);assert.equal(v.urgent,1);assert.equal(v.pending,1);assert.equal(v.next.length,2);assert.equal(f({day:s.day}).minutes,null);assert.equal(f(null),null);assert.equal(JSON.stringify(s),before);
let calls=0;const answer=new Function('document','window','PinGate','dashboardInsights',part(study,'  function closingReview(','  function routineAnswer(')+';return closingAnswer;');
const run=(locked,parent)=>answer({documentElement:{classList:{contains:()=>locked}}},{PinGate:true},{who:()=>parent?'parent':'child'},()=>{calls++;return s});
assert.equal(run(false,false)('오늘 공부 마무리').localOnly,true);assert.equal(calls,1);assert.equal(run(true,false)('오늘 공부 마무리').localOnly,true);assert.equal(run(false,true)('하루 학습 정리').localOnly,true);assert.equal(calls,1);assert.equal(run(false,false)('수학 풀이'),null);
const h=src('shiro-help.js'),lookup=new Function('S','faqs',part(h,'function diaryQuestion(','function route(')+';return answer;')(null,[]);
assert.equal(lookup('오늘 공부 마무리').localOnly,true);assert.equal(lookup('15분 학습 루틴').localOnly,true);assert.match(h,/requestEpoch!==chatEpoch/);assert.match(h,/chatEpoch\+\+/);assert.match(tablet,/data-desk-ask="오늘 공부 마무리"/);
console.log('PASS: V229 read-only closing reflection, local fail-closed shortcut and stale response isolation');
}


{
const b=src('diary-backup.js'),f=new Function(part(b,'function obj(','function showHealth(')+';return {recallHealth,scheduleHealth};')();
const day='2026-12-13',p={recall:{a:[{d:day,r:'bad',cause:'concept'},{d:day,r:'good'},{d:'2026-02-30',r:'meh'},{d:day,r:'unknown'},{d:day,r:'good',cause:'time'}],b:'invalid'},again:{a:[day,day,'2026-12-15','2026-02-30'],b:[]},againDone:{['a@'+day]:1,['old@'+day]:true,'bad':1,'a@2026-02-30':1}},raw=JSON.stringify(p);
assert.deepEqual(f.recallHealth(p),{valid:2,issues:4});assert.deepEqual(f.scheduleHealth(p),{valid:4,issues:4});assert.equal(JSON.stringify(p),raw);
assert.deepEqual(f.recallHealth({}),{valid:0,issues:0});assert.deepEqual(f.scheduleHealth({}),{valid:0,issues:0});assert.deepEqual(f.scheduleHealth({again:[],againDone:[]}),{valid:0,issues:2});
assert.deepEqual(f.recallHealth({recall:{a:Array.from({length:13},()=>({d:day,r:'meh'}))}}),{valid:13,issues:1});
assert.deepEqual(f.scheduleHealth({againDone:{['a@'+day]:0,['b@'+day]:false}}),{valid:2,issues:0});assert.ok(rejects(()=>f.recallHealth({recall:[]})));
assert.match(b,/복습 자기평가/);assert.match(b,/복습 예정·완료 기록/);assert.doesNotMatch(b,/\bfetch\s*\(/);
console.log('PASS: V232 read-only recall and schedule integrity checks, malformed dates and duplicate occurrences');
}


{
const b=src('textbook.js'),make=new Function(part(b,'  function inkWriteQueue(','  var inkWrites=')+';return inkWriteQueue;')();
let fail=true,writes=[],errors=[],q=make(async(k,v)=>{if(fail)throw Error('quota');writes.push([k,v])},()=>0,()=>{},k=>errors.push(k));
q.enqueue('a',1,{s:[1],n:[]});assert.deepEqual(await q.flushBook('a'),[false]);assert.deepEqual(q.peek('a',1),{s:[1],n:[]});assert.equal(errors.length,1);
const copy=q.peek('a',1);copy.s.push(9);assert.deepEqual(q.peek('a',1).s,[1]);fail=false;assert.deepEqual(await q.flushAll(),[true]);assert.equal(q.peek('a',1),null);assert.equal(writes.length,1);
let release;writes=[];q=make((k,v)=>new Promise(ok=>{writes.push(v.s[0]);release=ok}),()=>0,()=>{},()=>{});
q.enqueue('a',1,{s:[1]});const first=q.flushBook('a');await Promise.resolve();q.enqueue('a',1,{s:[2]});const second=q.flushBook('a');assert.deepEqual(writes,[1]);release();await first;for(let i=0;i<8&&writes.length<2;i++)await Promise.resolve();assert.deepEqual(writes,[1,2]);release();await second;assert.equal(q.peek('a',1),null);
q.enqueue('b',1,{s:[3]});const inflight=q.flushBook('b');await Promise.resolve();let discarded=false;const discard=q.discardBook('b').then(()=>{discarded=true});await Promise.resolve();assert.equal(discarded,false);release();await inflight;await discard;assert.equal(discarded,true);assert.equal(q.peek('b',1),null);
const w=src('sw.js'),f=new Function('Response',part(w,'async function warmAssets(','self.addEventListener(\'install\'')+';return offlineMatch;')(MockResponse),html=new MockResponse('bad',{type:'text/html'}),js=new MockResponse('valid',{type:'application/javascript'}),r={url:'tablet.js?x',mode:'cors'};
assert.equal((await f({match:async k=>typeof k==='string'?js:html},r,'tablet.js')).body,'valid');
assert.equal((await f({match:async k=>{if(typeof k!=='string')throw Error('lookup');return js}},r,'tablet.js')).body,'valid');
assert.match(b,/data-tbk-retry/);assert.match(b,/discardBook\(bk.id\)\.then/);
console.log('PASS: V233 retryable serial ink writes and deletion ordering; V234 valid alternate offline cache lookup');
}


{
const daily=new Function('addD',part(study,'  function buildDailyPlan(','  function dailyPlan(')+';return buildDailyPlan;')(plus),day='2026-12-13';
const pending=[{id:'a',subject:'수학',date:day},{id:'z',subject:'수학',date:day},{id:'m',subject:'수학',date:day},{id:'old',subject:'수학',date:'2026-12-12'}],concepts=[{id:'z',subject:'수학',rating:'bad'},{id:'m',subject:'수학',rating:'meh'},{id:'a',subject:'영어',rating:'bad'}],raw=JSON.stringify([pending,concepts]);
const d=daily(day,[],{},[{id:'d',date:day,title:'제출'}],[],pending,20,concepts);
assert.deepEqual(d.rows.map(x=>x.key),['date:d','review:old','review:z','review:m','review:a']);assert.equal(d.rows[2].recallPriority,0);assert.equal(d.rows[3].recallPriority,1);assert.equal(d.rows[4].recallPriority,2);assert.match(d.rows[2].reason,/모름/);assert.equal(d.allocation.assigned,20);assert.equal(JSON.stringify([pending,concepts]),raw);
const exam=new Function('addD',part(study,'  function examSprint(','  function examSprintInsights(')+';return examSprint;')(plus),dates=[{id:'a',kind:'시험',subject:'수학',date:'2026-12-14'}],run=meta=>exam(day,dates,{dmeta:{a:meta}},[],[],[]).rows[0];
assert.deepEqual(run({p1:10,p2:20,prog:15}).preparation,{total:11,covered:6,percent:55});assert.equal(run({p1:10,p2:20}).preparation.covered,null);assert.equal(run({p1:10,p2:20,prog:21}).preparation.percent,null);assert.equal(run({p1:10,p2:20,prog:9}).preparation.percent,0);assert.equal(run({p1:10,p2:20,prog:20}).preparation.percent,100);assert.equal(run({p1:10.5,p2:20}).preparation,null);assert.match(tablet,/등록 시험 범위 진도/);
console.log('PASS: V235 evidence-based tie break preserving deadlines and V236 explicit registered exam range progress');
}


{
const g=new Function('plus','validDay',part(tablet,'  function longitudinalGrowth(','  function longitudinalMarkup(')+';return longitudinalGrowth;')(plus,d=>typeof d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&Number.isFinite(Date.parse(d+'T12:00:00Z'))&&new Date(d+'T12:00:00Z').toISOString().slice(0,10)===d);
const day='2026-12-13',at=Date.parse(day+'T01:00:00+09:00'),p={focus:[{date:day,min:30,subject:'수학'},{date:day,min:10,subject:'영어'},{date:'2026-12-12',min:20,subject:'수학'}],recall:{r:[{d:day,r:'good'},{d:'2026-12-12',r:'bad'},...Array.from({length:13},()=>({d:'2026-12-14',r:'bad'}))]}},attempts=[{id:'a',at,subject:'수학'},{id:'a',at,subject:'수학'},{id:'b',at,subject:'수학'}],before=JSON.stringify([p,attempts]),v=g(day,7,p,[],[{id:'r',subject:'수학'}],attempts,true);
assert.equal(v.current.meanActive,30);assert.equal(v.rows.find(x=>x.subject==='수학').current.meanActive,25);assert.equal(v.current.ratings,2);assert.equal(v.current.recovered,1);assert.equal(v.current.attempts,2);assert.equal(g(day,7,{},[],[],[],false).current.meanActive,null);assert.equal(JSON.stringify([p,attempts]),before);
const h=src('shiro-help.js'),f=new Function('S','faqs',part(h,'function diaryQuestion(','function route(')+';return {privateStudyQuestion,answer};')(null,[]);
for(const q of ['내 성적을 알려줘','내 학습 기록 확인','15분 공부 루틴 추천','오늘 공부 마무리','과목별 학습시간 배분 알려줘']){assert.equal(f.privateStudyQuestion(q),true);assert.equal(f.answer(q).localOnly,true)}
for(const q of ['함수의 뜻','수능 수학 개념 설명','한국사 사건 순서'])assert.equal(f.privateStudyQuestion(q),false);
const x=new Function('S','faqs',part(h,'function diaryQuestion(','function route(')+';return answer;')({dynamic:()=>({text:'local result',links:[]})},[]);
assert.equal(x('내 시간표').localOnly,true);assert.match(h,/act&&!result.localOnly/);assert.match(tablet,/기록 있는 날 평균/);
console.log('PASS: V237 active-day averages and chronological recall evidence; V238 personal study query fail-closed handling');
}


{
const valid=d=>typeof d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&Number.isFinite(Date.parse(d+'T12:00:00Z'))&&new Date(d+'T12:00:00Z').toISOString().slice(0,10)===d;
let checks=0;const g=new Function('plus','validDay',part(tablet,'  function longitudinalGrowth(','  function longitudinalMarkup(')+';return longitudinalGrowth;')(plus,d=>{checks++;return valid(d)});
const day='2026-12-13',focus=Array.from({length:400},(_,i)=>({date:plus(day,-(i%90)),min:5,subject:i%2?'수학':'영어'})),p={focus,recall:{a:[{d:'2026-12-12',r:'bad'},{d:day,r:'good'},{d:'2026-02-30',r:'bad'}]}},reviews=[{id:'a',subject:'수학'}],raw=JSON.stringify([p,reviews]);
const a=g(day,90,p,[],reviews,[],false);assert.equal(a.current.minutes,2000);assert.equal(a.current.activeDays,90);assert.equal(a.current.ratings,2);assert.equal(a.current.recovered,1);assert.equal(a.weeks.reduce((n,w)=>n+w.minutes,0),2000);assert.equal(a.weeks.length,13);assert.equal(checks,1);assert.equal(a.canTrend,true);assert.equal(JSON.stringify([p,reviews]),raw);
const b=g(day,7,{focus:[{date:'2026-02-30',min:100},{date:'2026-12-06',min:20},{date:'2026-12-07',min:30},{date:day,min:40},{date:'2026-12-14',min:90}]},[],[],[],true);
assert.equal(b.current.minutes,70);assert.equal(b.previous.minutes,20);assert.equal(b.minuteDelta,50);assert.equal(b.weeks[0].minutes,30);assert.equal(b.weeks[6].minutes,40);assert.equal(g('2026-02-30',7,{},[],[],[],true),null);assert.match(tablet,/dateIndex\.get\(f.date\)\.week/);
console.log('PASS: V239 bounded date-index aggregation and V240 invalid-date, range boundary and retention regression');
}


{
const f=new Function(part(tablet,'  var deskSections=','  function clearWorkspace(')+';return {deskSections,workspaceModel};')();
const all=f.deskSections,ids=['plan','practice','record','library'];
for(const id of ids){const m=f.workspaceModel(all,id,'');assert.equal(m.selected,id);assert.equal(m.groups.length,4);assert.ok(m.items.length>0)}
assert.equal(new Set(ids.flatMap(id=>f.workspaceModel(all,id,'').items.map(x=>x[0]))).size,25);
assert.match(tablet,/groups\.dataset\.key!==groupKey/);assert.match(tablet,/if\(b\.getAttribute\('aria-pressed'\)!==pressed\)/);assert.match(tablet,/workspace=id;workspaceTarget='';sectionNav\(content\)/);
console.log('PASS: V241 stable workspace navigation state and V242 all 25 destinations');
}


{
const f=new Function(part(ink,' function clearReferenceOnChange(',' function load(')+';return clearReferenceOnChange;')();
let removed=0,dialog={querySelector:s=>s==='[data-ink-reference]'?{remove:()=>removed++}:null},p={date:'2026-12-13',subject:'수학'};
f(dialog,p,p.date,p.subject);assert.equal(removed,0);f(dialog,p,'2026-12-12',p.subject);assert.equal(removed,1);f(dialog,p,p.date,'영어');assert.equal(removed,2);f(null,p,p.date,'영어');assert.equal(removed,2);
const topic=new Function(part(study,"  var lastTopic='',lastTopicAt=0;","  function smartSchedule(")+';return {saveTopic,followup,resetConversation};')();
topic.saveTopic('exam');assert.equal(topic.followup('내일'),'내일 시험');topic.resetConversation();assert.equal(topic.followup('내일'),'내일');
const h=src('shiro-help.js');assert.match(h,/messages\.replaceChildren\(\);welcomeBubble=null;recentTalk\.length=0/);assert.match(h,/S\.resetConversation\(\)/);assert.match(h,/epoch!==chatEpoch/);assert.match(h,/parent&&privateStudyQuestion\(text\)/);assert.match(h,/locked&&!wasLocked/);assert.match(ink,/clearReferenceOnChange\(dlg,doc,d,s\)/);assert.match(ink,/data-ink-reference/);
console.log('PASS: V243 contextual note reference reset and V244 role-bound conversation cleanup');
}


{
const h=new Function(part(tablet,'  var practicePrefix=','  function repeatedPracticeNeeds(')+';return {savePracticeEntry,validatePracticeEntry,removePracticeEntry};')();
const row={question:'QA',answer:'A',expected:'A',source:'노트',auto:true,status:'correct'},a={version:1,id:'race',subject:'수학',scope:'',scopeTitle:'과목 전체',range:null,at:1000,minutes:5,elapsed:10,expired:false,rows:[row]},key='fc-practice-attempt-v1:race',other=JSON.stringify(h.validatePracticeEntry({...a,at:2000})),m=new Map(),disk={get length(){return m.size},key:i=>Array.from(m.keys())[i],getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)};
let scanned=false,writes=0;const race={...disk,get length(){if(!scanned){scanned=true;m.set(key,other)}return m.size},setItem(k,v){writes++;m.set(k,v)}};
assert.equal(h.savePracticeEntry(race,a),'conflict');assert.equal(m.get(key),other);assert.equal(writes,0);
assert.equal(h.removePracticeEntry(disk,a.id,'stale'),'conflict');assert.equal(m.get(key),other);assert.equal(h.removePracticeEntry(disk,a.id,other),'removed');assert.equal(m.has(key),false);
assert.equal(h.savePracticeEntry(disk,a),'saved');const raw=m.get(key);assert.equal(h.savePracticeEntry(disk,a),'saved');assert.equal(m.get(key),raw);assert.equal(h.removePracticeEntry({...disk,removeItem(){}},a.id,raw),'storage');assert.equal(m.get(key),raw);assert.equal(h.removePracticeEntry(disk,'bad key',raw),'invalid');assert.equal(h.removePracticeEntry(disk,a.id,null),'invalid');
console.log('PASS: V245 late same-ID conflict check and exact-snapshot deletion; V246 offline recovery journey registered');
}


{
const css=src('tablet.css');
assert.match(css,/V247: accessible diary controls/);
assert.match(css,/\.desk-workspace-groups,\.desk-workspace-links,\.desk-bank-tracks,\.desk-periods\) button\{min-height:44px/);
assert.match(css,/\.desk-exam-preparation progress\{display:block;width:100%;max-width:100%/);
assert.match(css,/@media\(min-width:768px\) and \(max-width:880px\)/);
assert.match(css,/\.desk-workspace-groups\{grid-template-columns:repeat\(2,minmax\(0,1fr\)\)\}/);
assert.match(css,/button:focus-visible\{outline:2px solid var\(--desk-green\)/);
console.log('PASS: V247 scoped tablet touch controls and responsive exam progress styling');
}


{
const h=src('shiro-help.js');
assert.match(h,/feedback\.replaceChildren\(\);feedback\.hidden=true/);
assert.match(h,/function showFeedback\(\)\{if\(document\.documentElement\.classList\.contains\('pin-locked'\)\)return/);
assert.match(h,/if\(form\.isConnected===false\)return;if\(!response\.ok\)/);
assert.match(h,/catch\{if\(form\.isConnected===false\)return;status\.textContent/);
console.log('PASS: V252 feedback draft isolation and detached response guard');
}


{
const b=src('diary-backup.js'),fn=new Function(part(b,'function checkedWrites(','function applyV2(')+';return checkedWrites;')();
let m=new Map([['a','old'],['b','old-b']]);
const disk={getItem:k=>m.get(k)??null,setItem(k,v){m.set(k,v);if(k==='b'&&v==='new-b')throw Error('after-write')},removeItem:k=>m.delete(k)};
assert.ok(rejects(()=>fn(disk,[['a','new','old'],['b','new-b','old-b']]),'storage'));assert.equal(m.get('a'),'old');assert.equal(m.get('b'),'old-b');
const concurrent={...disk,setItem(k,v){m.set(k,v);if(k==='b'&&v==='new-b')m.set('a','other-tab')}};
assert.ok(rejects(()=>fn(concurrent,[['a','new','old'],['b','new-b','old-b']]),'rollback'));assert.equal(m.get('a'),'other-tab');assert.equal(m.get('b'),'old-b');
console.log('PASS: V254 partial write rollback and final restore integrity verification');
}


{
const book=src('textbook.js'),keys=new Function(part(book,'  function bookRecordKeys(','  function removeBookRecords(')+';return bookRecordKeys;')();
assert.deepEqual(keys('qa',2),[['books','qa'],['files','qa'],['files','qa#0'],['ink','qa#1'],['files','qa#1'],['ink','qa#2']]);assert.equal(keys('qa',0).length,2);assert.ok(rejects(()=>keys('qa#bad',1)));assert.ok(rejects(()=>keys('qa',-1)));assert.ok(rejects(()=>keys('qa',20001)));assert.match(book,/transaction\(\['books','files','ink'\],'readwrite'\)/);assert.match(book,/pdfPages\(pdf\)\.then/);assert.match(book,/removeBookRecords\(id,pdf\?0:imgs.length\)/);
const f=new Function('addD',part(study,'  function examSprint(','  function examSprintInsights(')+';return examSprint;')(plus),day='2026-12-14',dates=[{id:'a',kind:'시험',date:'2026-12-13',title:'수학',done:true},{id:'b',kind:'시험',date:'2026-12-07',title:'영어'},{id:'c',kind:'시험',date:'2026-12-06'},{id:'d',kind:'시험',date:day},{id:'e',kind:'과제',date:'2026-12-13'}],raw=JSON.stringify(dates),v=f(day,dates,{},[],[],[]);
assert.deepEqual(v.recent.map(x=>[x.id,x.done]),[['a',true],['b',false]]);assert.equal(v.rows.length,1);assert.equal(v.rows[0].id,'exam:d');assert.equal(JSON.stringify(dates),raw);assert.match(tablet,/날짜 경과 · 완료 미확인/);assert.match(study,/아직 남은 시험은 계속 우선해/);
console.log('PASS: V255 book-scoped cleanup and V256 past registered exam transition');
}


{
const winter=new Function(part(study,'  function winterTemplate(','  function weeklyStrategy(')+';return winterTemplate;')();
const c={items:[{id:'a',subject:'수학',rating:'bad'},{id:'b',subject:'영어',rating:'meh'}]},p={s1:['수학',' 생명과학 ','생명과학','사회문화',null],s2:['경제수학']},raw=JSON.stringify([c,p]),v=winter(c,p);
assert.deepEqual(v.selected,['수학','생명과학','사회문화']);assert.deepEqual(v.preview,['생명과학']);assert.equal(v.days[4].subject,'생명과학');assert.equal(v.days[4].kind,'preview');assert.equal(v.days[0].subject,'수학');assert.equal(v.minutes,125);assert.equal(v.days.filter(x=>!x.minutes).length,2);assert.equal(JSON.stringify([c,p]),raw);assert.equal(winter(c,{s2:['경제수학']}).days.some(x=>x.kind==='preview'),false);assert.equal(winter(null,null).days[0].subject,null);
const school=new Function('window',src('school-config.js')+';return window.FC_SCHOOL;')({});
for(const [iso,year,g,sem] of [['2027-02-28T14:59:59Z',2026,1,2],['2027-02-28T15:00:00Z',2027,2,1],['2027-07-31T15:00:00Z',2027,2,2],['2028-02-29T14:59:59Z',2027,2,2],['2028-02-29T15:00:00Z',2028,3,1]]){
const x=school.info(new Date(iso));assert.equal(x.schoolYear,year);assert.equal(x.grade,g);assert.equal(x.semester,sem)}
assert.match(tablet,/block:'center',behavior:'auto'\}\);var b=n.querySelector/);assert.match(src('tablet.css'),/scroll-margin-top:160px/);
console.log('PASS: V257 selected-course winter preview and V258 KST school-year boundaries and navigation return');
}


{
let reads=0,portions=0,notes=0;const plan={s1:['생명과학'],s2:['경제수학']},day='2026-12-14',p={x:1},w={FC_PATH:{load(){reads++;return {plan}}},FC_NOTES:{diaryIndex(){notes++;return []}},FC_PLANNER:{portions(){portions++;return [p]}}};
const get=new Function('window','FC_PATH','FC_NOTES','FC_PLANNER','practiceEntries','localStorage','examDashboard','state',part(tablet,'  function sharedStudyData(','  var notebookKeys=')+';return sharedStudyData;')(w,w.FC_PATH,w.FC_NOTES,w.FC_PLANNER,()=>({entries:[],available:true}),{},()=>[],{dates:[]});
const a=get(day);assert.equal(reads,1);assert.equal(notes,1);assert.equal(portions,1);assert.equal(a.coursePlan,plan);assert.equal(a.portions[0],p);
const guard={documentElement:{classList:{contains:()=>false}}},st={tasks:[],dates:[],reviews:[]},planner={get:()=>({}),free:()=>10,portions:()=>[]};
let fallback=0;const dash=new Function('document','window','has','FC_PLANNER','today','state','dashboardSnapshot','savedWinterCourses',part(study,'  function dashboardInsights(','  function learningAnswer(')+';return dashboardInsights;')(guard,{},()=>true,planner,()=>day,st,(...args)=>args[7],()=>{fallback++;return plan});
assert.equal(dash([],a.coursePlan),plan);assert.equal(fallback,0);assert.equal(dash([],null),null);assert.equal(fallback,0);assert.equal(dash([]),plan);assert.equal(fallback,1);assert.match(tablet,/dashboardInsights\(shared\.portions,shared\.coursePlan\)/);assert.match(tablet,/shared\.exams,sprint,shared\.coursePlan\)/);
console.log('PASS: V259 one shared course-plan read per tablet refresh, independent fallback and missing-data handling');
}
