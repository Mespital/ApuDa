/* 승준 한국사 학생용 P1 · 2026-11-29 · 기존 저장키 및 채점 보존 */
(()=>{
'use strict';
if(window.__SJH_P1__)return;window.__SJH_P1__=true;
const $i=id=>document.getElementById(id);
const css=document.createElement('style');
css.textContent='.sjp-actions{display:flex;gap:9px;flex-wrap:wrap;margin:16px 0}.sjp-actions button{min-height:44px}.sjp-card{background:#fff;border:1px solid #d7d8ed;border-radius:15px;padding:18px;margin:16px 0}.sjp-card h2{font-size:21px;margin:0 0 9px}.sjp-card p{line-height:1.75;color:#525a77}.sjp-home{display:inline-flex;padding:9px 13px;background:#eeeafb;color:#423482;text-decoration:none;border-radius:9px;font-weight:800}.sjp-source{color:#65758a;font-size:12px;line-height:1.65}@media(max-width:650px){.app{padding:12px 12px 65px!important}header nav,#lesson .tabs{display:flex!important;flex-wrap:nowrap!important;overflow-x:auto;-webkit-overflow-scrolling:touch;max-width:100%;padding-bottom:7px}header nav button,#lesson .tab{flex:0 0 auto;white-space:nowrap;min-height:44px}.list{grid-template-columns:1fr!important}.sjp-actions button{flex:1 1 145px}}';
document.head.append(css);
if($i('nlink')){$i('nlink').style.display='none';$i('nlink').setAttribute('aria-hidden','true')}
const title=document.querySelector('header h1 span');if(title)title.textContent='만화 한국사';
for(const [id,label] of [['nhome','만화 학습'],['nexam','내신 시험'],['nreview','오답 복습'],['nadvanced','심화 문제']]){
 const el=$i(id);if(el)el.textContent=label;
}
const h=document.querySelector('.app > header');
if(h&&!h.querySelector('.sjp-home')){const a=document.createElement('a');a.className='sjp-home';a.href='https://future.apuda.app/';a.textContent='공부방 홈';h.insertBefore(a,h.querySelector('nav'))}
const topic=DATA.find(x=>x.id==='H50');
if(topic){
 topic.q='[창작 사료 탐구] 제주 4·3 사건에 관한 정부 기록과 생존자 증언의 설명이 서로 다르다. 역사적 사실을 검토하는 방법으로 가장 적절한 것은?';
 topic.choices=['기록이 작성된 시점·목적·관점을 살피고 다른 자료와 교차 검증한다.','정부 기록만을 검토하고 모든 구술 자료는 배제한다.','생존자 증언만으로 모든 세부 사실을 확정한다.','서로 다른 서술이 있으면 어떤 역사적 사실도 알 수 없다고 판단한다.','당대 기록을 무시하고 오늘날의 평가만으로 사건을 설명한다.'];
 topic.why1='사료 비판(Source Criticism)은 자료의 생산 배경·관점을 살피고 서로 다른 자료를 대조하여 사실과 해석을 구분하는 방법입니다.';
 topic.q2='1948년 여수·순천 10·19 사건이 발생한 직접적 계기를 설명한 것으로 가장 적절한 것은?';
 topic.choices2=['여수 주둔 국군 제14연대 일부 군인이 제주 4·3 사건 진압 출동 명령을 거부하였다.','여수 주둔 부대가 6·25 전쟁의 정전 협정에 반대하였다.','4·19 혁명 직후 군대가 대통령 직선제를 요구하였다.','조선 총독부가 한국군에 제주도 파병을 지시하였다.','고려 정부가 여수 항구에서 군사 반란을 진압하였다.'];
 topic.why2='여수·순천 10·19 사건은 1948년 여수 주둔 국군 제14연대 일부의 제주 4·3 사건 진압 출동 명령 거부에서 시작되었습니다. 민간인 피해도 함께 살펴야 합니다.';
 const oldQuestion=question;
 question=function(r,j){const q=oldQuestion(r,j);
  if(r.id==='H50'&&j===0)q.analysis=['정답. 출처와 관점을 대조하여 검증합니다.','오답. 관청 문서도 비판적으로 검토해야 합니다.','오답. 증언도 다른 자료와 대조해야 합니다.','오답. 자료 간 차이는 추가 검토가 필요합니다.','오답. 당시의 역사적 자료를 분석해야 합니다.'];
  if(r.id==='H50'&&j===1)q.analysis=['정답. 1948년 10월 19일 사건의 직접적 계기입니다.','오답. 6·25 전쟁은 이후에 일어났습니다.','오답. 4·19 혁명은 1960년 사건입니다.','오답. 1948년은 광복 이후입니다.','오답. 고려 시대 사건이 아닙니다.'];
  return q;
 };
}
let last='';try{last=localStorage.getItem('sj-history-last-unit')||''}catch(e){}
const oldOpen=openLesson;
openLesson=function(id){if(DATA.some(x=>x.id===id)){last=id;try{localStorage.setItem('sj-history-last-unit',id)}catch(e){}}return oldOpen(id)};
function resume(){openLesson(DATA.some(x=>x.id===last)?last:DATA.find(x=>!state.done[x.id])?.id||DATA[0].id)}
function due(now=Date.now()){
 const db=new Map(),days=[0,1,3,7,14,30];
 const hs=Array.isArray(state.history)?state.history:[];
 for(const x of hs.filter(a=>a&&typeof a.ok==='boolean'&&/^H\d{2}-[012]$/.test(a.id)&&Number.isFinite(Date.parse(a.when))).slice(-20000).sort((a,b)=>Date.parse(a.when)-Date.parse(b.when))){
  const at=Date.parse(x.when);if(at>now+86400000)continue;const pre=db.get(x.id);
  const streak=x.ok?Math.min((pre?.streak||0)+1,5):0;db.set(x.id,{due:at+days[streak]*86400000});
 }
 return [...db.entries()].filter(([id,v])=>v.due<=now).sort((a,b)=>a[1].due-b[1].due).map(([id])=>id);
}
function startReview(){
 const qs=due().map(id=>{const [unit,num]=id.split('-');const r=DATA.find(x=>x.id===unit);return r?question(r,Number(num)):null}).filter(Boolean).slice(0,20);
 if(!qs.length){go('review');return}
 go('exam');examQs=qs;examAnswer={};
 $i('examArea').innerHTML='<div class="card"><h2>오늘의 간격 복습 · '+qs.length+'문항</h2><p>맞힌 문항은 1·3·7·14·30일 후 복습하고, 틀린 문항은 다시 풀어봅니다.</p></div>'+
  qs.map((q,j)=>'<div class="question"><b>'+(j+1)+'번 · '+esc(q.title)+'</b><h3>'+esc(q.text)+'</h3>'+seededShuffle(q.opts,q.id+'sjp').map((o,k)=>'<label class="option"><input type="radio" name="ex'+j+'" value="'+o.i+'" onchange="examAnswer['+j+']='+o.i+'"> '+'①②③④⑤'[k]+' '+esc(o.x)+'</label>').join('')+'</div>').join('')+
  '<button class="btn" onclick="finishExam()">복습 제출·채점</button>';
}
function button(text,cb,ghost=false){const b=document.createElement('button');b.type='button';b.className=ghost?'btn ghost':'btn';b.textContent=text;b.onclick=cb;return b}
function refresh(){
 const home=$i('home'),metrics=$i('metrics');if(!home||!metrics)return;
 let card=$i('sjp-today');if(!card){card=document.createElement('section');card.id='sjp-today';card.className='sjp-card';metrics.after(card)}
 const n=due().length,done=Object.keys(state.done||{}).filter(k=>state.done[k]).length;
 card.innerHTML='<h2>오늘의 한국사 공부</h2><p>학습한 단원 <b>'+done+'/'+DATA.length+'</b> · 복습할 문제 <b>'+n+'개</b></p><p>만화 → 개념 → 5지선다 → 오답 복습</p>';
 const actions=document.createElement('div');actions.className='sjp-actions';
 actions.append(button('이어 공부하기',resume),button(n?'오늘 복습 '+Math.min(n,20)+'문항':'오답·리포트',n?startReview:()=>go('review'),true));
 card.append(actions);
 const note=document.createElement('p');note.className='sjp-source';note.textContent='서초고 2026 기말고사 공식 범위 미확인 · 자체 창작 문제 · 기록은 이 기기에 저장됩니다.';card.append(note);
}
const oldHome=renderHome;renderHome=function(){const result=oldHome();refresh();return result};
if(topic){const oldTab=showTab;showTab=function(tab){
 const result=oldTab(tab);if(current?.id==='H50'&&(tab==='concept'||tab==='questions')){
 const p=document.createElement('p');p.className='sjp-source';p.textContent='H50 문항: 자체 창작 · 사실 확인: ';
 const a=document.createElement('a');a.href='https://contents.history.go.kr/mobile/kc/view.do?code=kc_age_50&levelId=kc_i502800';a.target='_blank';a.rel='noopener noreferrer';a.textContent='국사편찬위원회 우리역사넷';p.append(a);$i('content')?.append(p);
 }return result;
};}
try{renderHome()}catch(e){console.error('sj study P1 initialization',e)}
})();