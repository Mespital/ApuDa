/* 📓 태블릿 화면 (2026-10-19) — 노션처럼 왼쪽 메뉴 + 넓은 본문 + 다이어리 느낌
   - 폰(768px 미만)에서는 아무것도 바꾸지 않는다.
   - 768~1099px(아이패드 세로): 아이콘 줄 메뉴(접힌 사이드바) + 가운데 넓은 한 단
   - 1100px 이상(아이패드 가로·노트북): 펼친 사이드바 + 오늘·학교·내신·기록·진로 화면은 2단 카드 배치
   - 사이드바 접기/펼치기는 기기별로 기억(fc-side-v1)
   - 메뉴 목록은 app-nav.js(FC_APPNAV)의 하단 메뉴·전체 메뉴를 그대로 써서 승준·엄마 메뉴가 같이 바뀐다 */
(function () {
  'use strict';
  var root = document.documentElement, KEY = 'fc-side-v1';
  var mq = window.matchMedia ? matchMedia('(min-width: 768px)') : null, wideMq = window.matchMedia ? matchMedia('(min-width: 1100px)') : null;
  function ls(k, d) { try { var v = localStorage.getItem(k); return v == null ? d : v; } catch (e) { return d; } }
  function lset(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function e(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  var onStudy = /study\.html$/.test(location.pathname);
  var TWO = { today: 1, school: 1, grades: 1, stats: 1, path: 1, review: 1, week: 0 };

  function groups(who) {
    var A = window.FC_APPNAV; if (!A || !A.NAV) return [];
    var main = A.NAV[who].filter(function (x) { return x[0] !== 'more'; }).map(function (x) { return [x[0] === 'cheer' ? 'study.html#today' : 'study.html#' + x[0], x[1], x[2], x[0] === 'cheer' ? 'cheer' : '']; });
    var more = A.MORE[who], study = [], career = [], etc = [];
    more.forEach(function (x) {
      var h = x[0]; if (h === '#group') return;
      if (main.some(function (m) { return m[0] === h; })) return;
      if (/#(path|career|courses|school|grades|examplan)$/.test(h) || /^\.\/$|future|know-me/.test(h)) career.push(x);
      else if (/^gichul\//.test(h) || /^study\.html#/.test(h) && !/#settings$/.test(h)) study.push(x);
      else etc.push(x);
    });
    return [['공부', main.concat(study)], ['진로·학교', career], ['더 보기', etc]];
  }
  function active(href) {
    if (!onStudy) return href.indexOf(location.pathname.split('/').pop()) === 0 && href.indexOf('#') < 0;
    var h = href.split('#')[1]; return href.indexOf('study.html#') === 0 && (location.hash.slice(1) || 'today') === h;
  }
  function today() { var d = new Date(Date.now() + 9 * 3600e3); return d.getUTCMonth() + 1 + '월 ' + d.getUTCDate() + '일 ' + '일월화수목금토'[d.getUTCDay()] + '요일'; }
  function side() {
    var who = window.FC_APPNAV && FC_APPNAV.who ? FC_APPNAV.who() : 'child';
    var html = '<div class="tb-top"><button type="button" class="tb-fold" data-tb-fold aria-label="' + (root.classList.contains('tb-rail') ? '메뉴 펼치기' : '메뉴 접기') + '">' + (root.classList.contains('tb-rail') ? '»' : '«') + '</button><div class="tb-brand"><b>' + (who === 'parent' ? '승준이 다이어리' : '승준 공부 다이어리') + '</b><small>' + e(today()) + '</small></div></div>';
    groups(who).forEach(function (g) {
      if (!g[1].length) return;
      html += '<p class="tb-h">' + e(g[0]) + '</p><ul>' + g[1].map(function (x) {
        var on = active(x[0]);
        return '<li><a href="' + e(x[0]) + '" class="tb-a' + (on ? ' on' : '') + '"' + (on ? ' aria-current="page"' : '') + (x[3] ? ' data-tb-cheer' : '') + ' title="' + e(x[2]) + '"><i aria-hidden="true">' + x[1] + '</i><span>' + e(x[2]) + '</span></a></li>';
      }).join('') + '</ul>';
    });
    return html;
  }
  var nav = null;   // <nav> 태그에는 공부방 공통 스타일(가로 줄·sticky)이 걸려 있어 div + role=navigation 으로 만든다
  function draw() {
    var on = mq && mq.matches;
    root.classList.toggle('tb', !!on);
    if (!on) { if (nav) { nav.remove(); nav = null; } return; }
    var rail = !wideMq.matches ? ls(KEY, 'rail') !== 'open' : ls(KEY, 'open') === 'rail';
    root.classList.toggle('tb-rail', rail);
    if (!nav) { nav = document.createElement('div'); nav.className = 'tb-side'; nav.setAttribute('role', 'navigation'); nav.setAttribute('aria-label', '전체 메뉴'); document.body.appendChild(nav); }
    nav.innerHTML = side();
    layout();
  }
  /* 본문 2단: 넓은 화면 + 해당 탭에서만 */
  function layout() {
    var t = onStudy ? (location.hash.slice(1) || 'today') : '';
    var two = !!(mq && mq.matches && wideMq.matches && TWO[t]);
    root.classList.toggle('tb-two', two);
    root.setAttribute('data-tb-tab', t);
    var c = document.getElementById('content'); if (!c) return;
    document.querySelectorAll('.tb-grid').forEach(function (x) { x.classList.remove('tb-grid'); });
    if (!two) return;
    var kids = Array.prototype.filter.call(c.children, function (x) { return x.offsetParent !== null || x.tagName === 'DETAILS'; });
    var box = kids.length <= 2 && kids[kids.length - 1] && kids[kids.length - 1].children.length > 3 && /^(DIV|SECTION)$/.test(kids[kids.length - 1].tagName) && !kids[kids.length - 1].classList.contains('card') ? kids[kids.length - 1] : c;   // .sl-wrap 같은 감싸개가 있으면 그 안을 2단으로
    box.classList.add('tb-grid');
  }
  document.addEventListener('click', function (ev) {
    var a = ev.target.closest && ev.target.closest('.tb-side a, .tb-side [data-tb-fold]'); if (!a) return;
    if (a.hasAttribute('data-tb-fold')) { var r = !root.classList.contains('tb-rail'); lset(KEY, r ? 'rail' : 'open'); draw(); return; }
    var href = a.getAttribute('href');
    if (href === '#lock') { ev.preventDefault(); if (window.PinGate) PinGate.lock(); return; }
    if (href === '#who') { ev.preventDefault(); if (window.PinGate) PinGate.switchWho(); return; }
    if (a.hasAttribute('data-tb-cheer')) { ev.preventDefault(); if (!onStudy) { location.href = 'study.html#today'; return; } if (window.FC_APPNAV) FC_APPNAV.go('today'); setTimeout(function () { window.dispatchEvent(new Event('fc-open-cheer')); }, 250); return; }
    if (onStudy && href.indexOf('study.html#') === 0) { ev.preventDefault(); if (window.FC_APPNAV) FC_APPNAV.go(href.split('#')[1]); }
  });
  ['hashchange', 'pin-unlocked', 'pin-who', 'resize'].forEach(function (n) { window.addEventListener(n, function () { setTimeout(draw, 0); }); });
  if (mq && mq.addEventListener) { mq.addEventListener('change', draw); wideMq.addEventListener('change', draw); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', draw); else draw();
  /* 공부방 화면이 다시 그려질 때 2단 여부 갱신 */
  if (onStudy && typeof render === 'function') { var prev = render; render = function () { prev(); layout(); }; }
  else document.addEventListener('DOMContentLoaded', function () { if (onStudy && typeof render === 'function') { var p2 = render; render = function () { p2(); layout(); }; } });
  window.FC_TABLET = { redraw: draw };
})();


/* ApuDa study desk mode: device-only preferences, portrait/landscape iPad, no changes to stored study records. */
(function(){
  'use strict';
  if(!/\/study(?:\.html)?\/?$/.test(location.pathname))return;
  var root=document.documentElement, key='fc-desk-display-v1', wake=null, requested=false, pending=false, modeButton=null;
  var large=matchMedia('(min-width: 960px)'), tablet=matchMedia('(min-width: 768px)'), reflectionDraft=null, selectedDate='', monthOpen=false, subjectFilter='', noteQuery='', searchTimer=null, studyPeriod='최근7일', favoritesOnly=false, noteLimit=12;
  function get(){try{return localStorage.getItem(key)||'auto'}catch(e){return 'auto'}}
  function set(v){try{localStorage.setItem(key,v)}catch(e){}}
  function isTouch(){return matchMedia('(any-pointer: coarse)').matches||navigator.maxTouchPoints>1;}
  function enabled(){return tablet.matches&&(get()==='desk'||(get()==='auto'&&large.matches&&isTouch()));}
  function child(){return !(window.PinGate&&PinGate.who&&PinGate.who()==='parent');}
  function allowed(){return enabled()&&child()&&!root.classList.contains('pin-locked')&&(location.hash.slice(1)||'today')==='today';}
  // V166: display preferences only, independent of family study records.
  var viewKey='fc-desk-view-v1', immersive=false, viewButton=null, viewPanel=null;
  function normalizeView(v){return {size:v&&v.size==='large'?'large':'normal',density:v&&v.density==='compact'?'compact':'comfortable'};}
  function loadView(){try{return normalizeView(JSON.parse(localStorage.getItem(viewKey)||'{}'))}catch(e){return normalizeView(null)}}
  var view=loadView();
  function applyView(active){
    var permitted=active&&child()&&!root.classList.contains('pin-locked');
    if(!permitted)immersive=false;
    var desired={'tb-immersive':permitted&&immersive,'tb-large-text':permitted&&view.size==='large','tb-compact':permitted&&view.density==='compact'};
    Object.keys(desired).forEach(function(k){if(root.classList.contains(k)!==!!desired[k])root.classList.toggle(k,!!desired[k])});
    if(!permitted&&viewPanel){viewPanel.remove();viewPanel=null;}
  }
  function updateViewControls(bar,active){
    var permitted=active&&child()&&!root.classList.contains('pin-locked');
    // The focused Today renderer can hide the legacy appbar. Keep the controls in the visible diary.
    var host=allowed()?document.querySelector('.desk-view-actions'):null;
    if(host)bar=host;
    if(!bar||!permitted){if(viewButton){viewButton.remove();viewButton=null}if(viewPanel){viewPanel.remove();viewPanel=null}return}
    if(!viewButton||!viewButton.isConnected){
      viewButton=document.createElement('button');viewButton.type='button';viewButton.className='desk-view-toggle';viewButton.setAttribute('aria-expanded','false');viewButton.textContent='화면 설정';bar.append(viewButton);
      viewButton.onclick=function(){if(viewPanel){closeView(true);return}openView()};
    }
    if(viewButton.parentElement!==bar)bar.append(viewButton);
    viewButton.textContent=immersive?'화면 설정 · 몰입 중':'화면 설정';
    viewButton.setAttribute('aria-expanded',String(!!viewPanel));
  }
  function closeView(focus){if(viewPanel){viewPanel.remove();viewPanel=null}if(viewButton){viewButton.setAttribute('aria-expanded','false');if(focus)viewButton.focus({preventScroll:true})}}
  function openView(){
    if(!enabled()||!child()||root.classList.contains('pin-locked')||!viewButton)return;
    viewPanel=document.createElement('section');viewPanel.className='desk-view-panel';viewPanel.setAttribute('aria-label','다이어리 화면 설정');
    viewPanel.innerHTML='<div class="desk-notebook-head"><h2>화면 설정</h2><button type="button" data-desk-view-close>닫기</button></div><button type="button" data-desk-immersive aria-pressed="'+immersive+'">'+(immersive?'메뉴 다시 표시':'몰입 화면 · 메뉴 숨기기')+'</button><label>글자 크기<select data-desk-view-size><option value="normal">기본</option><option value="large">크게</option></select></label><label>화면 여백<select data-desk-view-density><option value="comfortable">여유 있게</option><option value="compact">촘촘하게</option></select></label><p class="desk-muted">글자·여백은 이 기기에만 저장돼. 몰입 화면은 화면 설정에서 해제하거나 Esc 키로 나갈 수 있어. 브라우저 자체 전체 화면 기능은 아니야.</p>';
    document.body.append(viewPanel);viewPanel.querySelector('[data-desk-view-size]').value=view.size;viewPanel.querySelector('[data-desk-view-density]').value=view.density;
    viewButton.setAttribute('aria-expanded','true');viewPanel.querySelector('button').focus({preventScroll:true});
    viewPanel.addEventListener('click',function(e){var b=e.target.closest('button');if(!b||!child()||root.classList.contains('pin-locked'))return;if(b.hasAttribute('data-desk-view-close'))closeView(true);if(b.hasAttribute('data-desk-immersive')){immersive=!immersive;applyView(enabled());updateViewControls(document.querySelector('body.app .appbar'),enabled());closeView(true)}});
    viewPanel.addEventListener('change',function(e){if(!child()||root.classList.contains('pin-locked'))return;view=normalizeView({size:viewPanel.querySelector('[data-desk-view-size]').value,density:viewPanel.querySelector('[data-desk-view-density]').value});try{localStorage.setItem(viewKey,JSON.stringify(view))}catch(err){var msg=viewPanel.querySelector('.desk-muted');if(msg)msg.textContent='기기 저장에 실패했어. 이번 화면에만 적용돼.'}applyView(enabled())});
  }
  document.addEventListener('keydown',function(e){if(e.key!=='Escape'||e.defaultPrevented||document.querySelector('dialog[open],.rc-sheet'))return;if(viewPanel){closeView(true);return}if(immersive){immersive=false;applyView(enabled());updateViewControls(document.querySelector('body.app .appbar'),enabled())}});
  function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]});}
  function iso(d){return new Date(d.getTime()+9*3600000).toISOString().slice(0,10)}
  function plus(d,n){return new Date(Date.parse(d+'T12:00:00Z')+n*86400000).toISOString().slice(0,10)}
  // V169: memoize school calendar scans until the day or source revision changes.
  var examMemo=null;
  function invalidateExam(){examMemo=null}
  function exam(day){
    var cal=window.FC_CAL;
    if(examMemo&&examMemo.day===day&&examMemo.cal===cal)return examMemo.value;
    var value=scanExam(day,cal);examMemo={day:day,cal:cal,value:value};return value;
  }
  function scanExam(day,cal){
    var rows=[];
    if(cal&&typeof cal.schoolEvents==='function'){
      for(var i=-14;i<=90;i++){
        var date=plus(day,i);
        (cal.schoolEvents(date)||[]).forEach(function(title){
          if(/중간고사|기말고사|정기고사|지필평가/.test(title)&&(!/[23]학년/.test(title)||/1학년|1[·,~]2학년|전학년/.test(title)))rows.push({date:date,title:title});
        });
      }
    }
    // Group consecutive dates with identical school event titles; never promote an expired group.
    rows.sort(function(a,b){return a.date.localeCompare(b.date)});
    var groups=[];
    rows.forEach(function(r){
      var prev=groups[groups.length-1];
      if(prev&&prev.title===r.title&&(r.date===prev.end||r.date===plus(prev.end,1)))prev.end=r.date;
      else groups.push({start:r.date,end:r.date,title:r.title});
    });
    var next=groups.find(function(g){return g.end>=day});
    if(!next)return {label:'시험 일정',value:'확인 필요',detail:'학교 최신 일정 확인'};
    var diff=Math.round((Date.parse(next.start)-Date.parse(day))/86400000);
    return {label:next.title,value:diff>0?'D-'+diff:diff===0?'D-day':'시험 기간',detail:next.start.slice(5).replace('-','/')+(next.end!==next.start?' ~ '+next.end.slice(5).replace('-','/'):'')};
  }
  function stopWake(){
    if(wake){var old=wake;wake=null;try{old.release().catch(function(){})}catch(e){}}
  }
  function status(){
    var b=document.querySelector('[data-desk-wake]');if(!b)return;
    b.setAttribute('aria-pressed',String(!!wake));
    b.textContent=wake?'화면 유지 중 · 끄기':pending?'화면 유지 요청 중':requested?'화면 유지 재요청':'화면 켜두기';
    var msg=document.querySelector('.desk-wake-status');
    if(msg)msg.textContent=wake?'화면 자동 잠금 방지 중':requested&&!pending?'유지 실패 또는 해제됨. 다시 눌러 확인하세요.':'필요할 때만 켜세요. 배터리가 소모될 수 있어요.';
  }
  function grab(){
    if(!requested||!allowed()||document.visibilityState!=='visible'||wake||pending||!navigator.wakeLock)return;
    pending=true;status();
    navigator.wakeLock.request('screen').then(function(lock){
      pending=false;
      if(!requested||!allowed()||document.visibilityState!=='visible'){lock.release().catch(function(){});status();return;}
      wake=lock;lock.addEventListener('release',function(){if(wake===lock)wake=null;status()});status();
    }).catch(function(){pending=false;status()});
  }
  function tick(){
    var el=document.querySelector('.desk-clock');if(!el)return;
    var now=new Date(), kst=new Date(now.getTime()+9*3600000);
    el.textContent=String(kst.getUTCHours()).padStart(2,'0')+':'+String(kst.getUTCMinutes()).padStart(2,'0');
    var day=iso(now), date=document.querySelector('.desk-date');
    if(date)date.textContent=(kst.getUTCMonth()+1)+'월 '+kst.getUTCDate()+'일 '+['일','월','화','수','목','금','토'][kst.getUTCDay()]+'요일';
    var box=document.querySelector('.desk-overview');
    if(box&&box.dataset.day!==day){if(selectedDate===box.dataset.day)selectedDate=day;sync();}
  }
  function nav(t){if(window.FC_APPNAV&&FC_APPNAV.go)FC_APPNAV.go(t);}

  /* V154: date pages are read-only views of the existing study planner, not duplicate records. */
  function monday(day){return plus(day,-((new Date(day+'T12:00:00Z').getUTCDay()+6)%7))}
  function validDay(d){return /^\d{4}-\d{2}-\d{2}$/.test(d)&&Number.isFinite(Date.parse(d+'T12:00:00Z'))&&new Date(d+'T12:00:00Z').toISOString().slice(0,10)===d}
  function labelDay(d){return Number(d.slice(5,7))+'월 '+Number(d.slice(8))+'일 '+['일','월','화','수','목','금','토'][new Date(d+'T12:00:00Z').getUTCDay()]+'요일'}
  function readModel(d){try{return window.FC_TODAY_FOCUS?FC_TODAY_FOCUS.model({date:d,parent:false}):null}catch(e){return null}}
  function weeklySummary(day,planner,read){
    var start=monday(day), total=0,done=0, recorded=0, rocks=((planner.weeks||{})[start]||{}).rocks||[];
    for(var i=0;i<7;i++){var m=read(plus(start,i));if(m&&Array.isArray(m.tasks)&&Array.isArray(m.left)){recorded++;total+=m.tasks.length;done+=m.tasks.length-m.left.length}}
    return {start:start,end:plus(start,6),total:total,done:done,recorded:recorded,goals:rocks.slice(0,3),goalsDone:rocks.filter(function(r){return r.st==='done'}).length};
  }
  // Weekly totals require task data only, not seven full school/academy schedules.
  function weeklyTaskReader(tasks,planner){
    var byDate=new Map(),pri=planner.pri||{};
    (tasks||[]).forEach(function(t){if(!t||!validDay(t.date)||(pri[t.id]||{}).st==='no')return;var list=byDate.get(t.date)||[];list.push(t);byDate.set(t.date,list)});
    return function(d){var tasks=byDate.get(d)||[];return {tasks:tasks,left:tasks.filter(function(t){return !t.done})}};
  }
  function recommendation(model){
    if(!model)return '공부 기록을 불러온 뒤 오늘 할 일을 정리해 보자.';
    if(model.left.length)return '추천: '+String(model.left[0].title||'첫 번째 할 일')+'부터 시작해 봐.';
    if(model.due.length)return '추천: 오늘까지 예정된 복습부터 확인해 보자.';
    return model.tasks.length?'오늘 등록한 할 일을 모두 완료했어. 잠깐 쉬거나 하루를 정리해 봐.':'오늘 등록된 할 일이 없어. 필요한 공부 한 가지를 추가해 봐.';
  }
  // V165: compare equal elapsed calendar days, never a partial month to a full month.
  function reportPeriods(day){
    var start=day.slice(0,7)+'-01',last=plus(start,-1),prev=last.slice(0,7)+'-01';
    var n=Math.min(Number(day.slice(8)),Number(last.slice(8)));
    return {current:{start:start,end:day},previous:{start:prev,end:plus(prev,n-1)},equalCurrent:{start:start,end:plus(start,n-1)},days:n};
  }
  function reportCounts(p,tasks,range){
    var inRange=function(d){return typeof d==='string'&&validDay(d)&&d>=range.start&&d<=range.end};
    var total=0,done=0,goals=0,goalsDone=0,ratings={good:0,meh:0,bad:0},reflect=0;
    (Array.isArray(tasks)?tasks:[]).forEach(function(t){if(!t||!inRange(t.date)||((p.pri||{})[t.id]||{}).st==='no')return;total++;if(t.done)done++});
    Object.keys(p.weeks||{}).filter(inRange).forEach(function(d){
      var list=(p.weeks[d]||{}).rocks;if(!Array.isArray(list))return;
      list.forEach(function(r){if(r&&String(r.title||'').trim()){goals++;if(r.st==='done')goalsDone++}});
    });
    Object.keys(p.recall||{}).forEach(function(id){
      var list=p.recall[id];if(!Array.isArray(list))return;
      list.forEach(function(r){if(r&&inRange(r.d)&&Object.prototype.hasOwnProperty.call(ratings,r.r))ratings[r.r]++});
    });
    Object.keys(p.days||{}).filter(inRange).forEach(function(d){if(p.days[d])reflect++});
    return {total:total,done:done,goals:goals,goalsDone:goalsDone,ratings:ratings,reflect:reflect};
  }
  function subjectChange(a,b){
    var map=new Map();
    (a||[]).forEach(function(x){map.set(x.subject,{subject:x.subject,current:x.min,previous:0})});
    (b||[]).forEach(function(x){var row=map.get(x.subject)||{subject:x.subject,current:0,previous:0};row.previous=x.min;map.set(x.subject,row)});
    return Array.from(map.values()).sort(function(a,b){return Math.max(b.current,b.previous)-Math.max(a.current,a.previous)||a.subject.localeCompare(b.subject)});
  }
  function growthReport(day,p,tasks,read){
    var ranges=reportPeriods(day),now=read(ranges.current),equal= ranges.current.end===ranges.equalCurrent.end?now:read(ranges.equalCurrent),prev=read(ranges.previous);
    if(!now||!equal||!prev)return null;
    return {ranges:ranges,now:now.minutes,recorded:now.activeDays,compareNow:equal.minutes,comparePrev:prev.minutes,compareDaysNow:equal.activeDays,compareDaysPrev:prev.activeDays,
      counts:reportCounts(p,tasks,ranges.current),priorCounts:reportCounts(p,tasks,ranges.previous),subjects:subjectChange(equal.subjects,prev.subjects)};
  }
  // V164: use the existing recall queue and rating history, never duplicate saved records.
  function reviewDeskData(queue,history,day){
    var labels={good:'잘 앎',meh:'헷갈림',bad:'모름'};
    return (queue||[]).map(function(x){
      var h=(history||{})[x.r.id],last=Array.isArray(h)?h[h.length-1]:null;
      return {id:String(x.r.id),title:String(x.r.title||'복습'),subject:String(x.r.subject||'기타'),date:x.date,
        overdue:x.date<day,last:last&&Object.prototype.hasOwnProperty.call(labels,last.r)?labels[last.r]:'첫 확인'};
    });
  }

  // V176: use the same task/review identifiers and action handlers as the original planner.
  function coachRowAction(x){
    var target=x.type==='review'?'review':x.type==='exam'?'exam-sprint':x.type==='deadline'?'daily-plan':'tasks';
    var out={target:target,title:x.title,reason:x.reason},key=typeof x.key==='string'?x.key:'';
    if(x.type==='task'&&key.startsWith('task:')&&key.length>5)out.taskId=key.slice(5);
    if(x.type==='review'&&key.startsWith('review:')&&key.length>7){out.reviewId=key.slice(7);out.due=x.date}
    return out;
  }
  function coachActionMarkup(x){
    if(x.taskId)return '<button type="button" data-pl-play="'+esc(x.taskId)+'">바로 집중</button>';
    if(x.reviewId)return '<button type="button" data-rc-open="'+esc(x.reviewId)+'" data-d="'+esc(x.due||'')+'"'+(x.quiz?' data-rc-quiz':'')+'>'+(x.quiz?'맞춤 문제':'기억 확인')+'</button>';
    return '<button type="button" data-desk-jump="'+esc(x.target)+'">지금 확인</button>';
  }
  // V175: derive coaching from existing records only; no new storage or network.
  function coachModel(day,model,daily,current,concepts,reviewRows,sprint,planner,growth){
    if(!model||!daily||!current||!concepts||!Array.isArray(reviewRows)||!sprint||!growth)return null;
    var rows=Array.isArray(daily.rows)?daily.rows:[],exams=Array.isArray(sprint.rows)?sprint.rows:[],weak=Array.isArray(concepts.items)?concepts.items:[];
    var urgent=rows.find(function(x){return x.rank===0}),exam=exams.find(function(x){return x.dday>=0&&x.dday<=3}),first=rows[0];
    var next=urgent?coachRowAction(urgent):exam?{target:'exam-sprint',title:exam.title,reason:exam.stage+' · 등록 일정 기준'}:first?coachRowAction(first):weak.length?{target:'concepts',title:weak[0].title,reason:'최근 복습 자기평가에서 보완 필요',reviewId:weak[0].id,due:day,quiz:true}:{target:'growth',title:'학습 기록 확인',reason:'등록된 미완료 우선 계획 없음'};
    var todayFocus=(current.daily||[]).find(function(x){return x.date===day}),mins=todayFocus?todayFocus.min:0;
    var ratings={good:0,meh:0,bad:0};
    Object.values((planner||{}).recall||{}).forEach(function(h){if(Array.isArray(h))h.forEach(function(x){if(x&&x.d===day&&Object.prototype.hasOwnProperty.call(ratings,x.r))ratings[x.r]++})});
    var quizIds=new Set();weak.concat(reviewRows).forEach(function(x){if(x&&x.id)quizIds.add(x.id)});
    var tasks=Array.isArray(model.tasks)?model.tasks:[],left=Array.isArray(model.left)?model.left:[];
    return {day:day,next:next,steps:[
      {label:'1. 학습 계획',detail:rows.length+'개 추천 · 오늘 할 일 '+(tasks.length-left.length)+' / '+tasks.length+' 완료',target:'daily-plan',button:'공부 순서'},
      {label:'2. 집중 공부',detail:mins+'분 기록 · 타이머·직접 입력 기준',go:'focus',button:'집중 시작'},
      {label:'3. 맞춤 문제',detail:quizIds.size+'개 복습 후보 · 노트 확인 필요',target:'quiz',button:'문제 풀기'},
      {label:'4. 오답·개념 분석',detail:'오늘 자기평가 '+(ratings.good+ratings.meh+ratings.bad)+'회 · 보완 '+weak.length+'개',target:'concepts',button:'보완 개념'},
      {label:'5. 반복 복습',detail:'오늘까지 '+reviewRows.length+'개 · 밀림 '+reviewRows.filter(function(x){return x.overdue}).length+'개',target:'review',button:'기억 확인'},
      {label:'6. 성장 보고서',detail:'이번 달 집중 '+growth.now+'분 · 기록 기준',target:'growth',button:'성장 확인'}
    ]};
  }
  function coachMarkup(c){
    if(!c)return '<section class="desk-coach" data-desk-section="coach"><h2>흰둥이 통합 학습 코치</h2><p class="desk-muted">학습 기록을 확인하는 중이야. 기존 메뉴를 이용해 줘.</p></section>';
    return '<section class="desk-coach" data-desk-section="coach"><div class="desk-notebook-head"><h2>흰둥이 통합 학습 코치</h2><small>오늘 · 실제 기록 기반</small></div>'+
      '<div class="desk-coach-next"><small>지금 추천하는 한 가지</small><h3>'+esc(c.next.title)+'</h3><p>'+esc(c.next.reason)+'</p>'+coachActionMarkup(c.next)+'</div>'+
      '<ol class="desk-coach-steps">'+c.steps.map(function(x){return '<li><div><b>'+esc(x.label)+'</b><small>'+esc(x.detail)+'</small></div><button type="button" '+(x.go?'data-desk-go="'+esc(x.go)+'"':'data-desk-jump="'+esc(x.target)+'"')+'>'+esc(x.button)+'</button></li>'}).join('')+'</ol>'+
      '<p class="desk-muted">추천 항목을 눌러 바로 시작할 수 있어. 시험 범위와 제출 일정은 먼저 확인해 줘. 복습 평가와 계획 변경은 기존 메뉴에 저장되며 추천도 다시 계산돼. 자기평가·기록은 시험 성적이나 실제 총 공부시간의 추정치가 아니야.</p><div class="desk-ask-list"><button type="button" data-desk-ask="오늘 뭐부터 해야 해?">흰둥이에게 질문</button></div></section>';
  }
  function causeSummary(concepts){
    if(!concepts||!concepts.causes||!window.FC_RECALL||!FC_RECALL.reasonDetails)return '';
    var rows=Object.keys(concepts.causes).filter(function(k){return concepts.causes[k]>0}).map(function(k){var detail=FC_RECALL.reasonDetails(k);return '<li><span>'+esc(detail?detail.label:'원인 미선택')+'</span><b>'+Number(concepts.causes[k])+'개</b></li>'});
    return '<div class="desk-cause-summary"><h3>오답 원인별 보완</h3><p class="desk-muted">최근 30일 · 현재 보완 대상의 마지막 자기평가 · 항목당 1개</p>'+(rows.length?'<ul>'+rows.join('')+'</ul>':'<p class="desk-muted">현재 보완 대상이 없어.</p>')+'<button type="button" data-desk-ask="오답 원인">흰둥이 원인별 전략</button></div>';
  }
  function causeAdvice(x){
    var detail=window.FC_RECALL&&FC_RECALL.reasonDetails?FC_RECALL.reasonDetails(x.cause):null;
    return '<small class="desk-cause-advice">'+esc(detail?'직접 선택: '+detail.label+' · '+detail.advice:'원인 미선택 · 기억 확인에서 직접 선택해 봐.')+'</small>';
  }
  function subjectGrowthMarkup(v){
    if(!v||!Array.isArray(v.rows))return '';
    function mins(b){return b.focusRecords?b.minutes+'분':'기록 없음'}
    function completion(b){return b.tasks?b.done+' / '+b.tasks+' ('+b.completion+'%)':'미등록'}
    return '<section class="desk-subject-growth" data-desk-section="subject-growth"><div class="desk-notebook-head"><h2>과목별 성장 분석</h2><small>등록된 학습 기록</small></div>'+
      '<p class="desk-muted">최근 7일 '+esc(v.start)+' ~ '+esc(v.end)+' / 직전 7일 '+esc(v.previousStart)+' ~ '+esc(v.previousEnd)+'</p>'+
      (v.rows.length?'<div class="desk-subject-cards">'+v.rows.slice(0,20).map(function(x){
        var c=x.current,p=x.previous,rt=c.ratings.good+c.ratings.meh+c.ratings.bad;
        var causes=Object.keys(x.causes).filter(function(k){return x.causes[k]>0}).map(function(k){var d=window.FC_RECALL&&FC_RECALL.reasonDetails?FC_RECALL.reasonDetails(k):null;return (d?d.label:'원인 미선택')+' '+x.causes[k]+'개'}).join(' · ');
        return '<article><h3>'+esc(x.subject)+'</h3><dl><dt>최근 집중</dt><dd>'+esc(mins(c))+'</dd><dt>직전 집중</dt><dd>'+esc(mins(p))+'</dd><dt>집중 기록 차이</dt><dd>'+esc(x.minuteDelta===null?'비교 기록 부족':(x.minuteDelta>0?'+':'')+x.minuteDelta+'분')+'</dd><dt>등록 계획 완료</dt><dd>'+esc(completion(c))+'</dd><dt>복습 자기평가</dt><dd>'+esc(rt?'잘 앎 '+c.ratings.good+' · 헷갈림 '+c.ratings.meh+' · 모름 '+c.ratings.bad:'기록 없음')+'</dd><dt>7일 내 어려웠다가 잘 앎</dt><dd>'+c.improved+'개</dd><dt>현재 보완 (최근 30일)</dt><dd>'+x.needs30+'개</dd></dl>'+(causes?'<p class="desk-muted">'+esc(causes)+'</p>':'')+'</article>';
      }).join('')+'</div>':'<p class="desk-muted">등록된 과목별 기록이 아직 없어.</p>')+
      (v.rows.length>20?'<p class="desk-muted">전체 '+v.rows.length+'과목 중 20개 표시.</p>':'')+
      '<p class="desk-muted">과목명은 등록된 이름 그대로 집계해. 완료율은 계획일과 현재 저장 상태, 복습은 항목별 최대 최근 12회 이력 기준이야. 기록이 없는 과목은 실력을 판단하지 않아.</p><button type="button" data-desk-ask="과목별 성장 분석">흰둥이에게 분석 요청</button></section>';
  }
  // V180: future records lead to their actual management tab, not an empty today panel.
  function strategyAction(x,start){
    if(x.type==='deadline')return {go:'dates'};
    if(x.date>start&&x.type==='task')return {go:'week'};
    if(x.date>start&&x.type==='review')return {go:'review'};
    return {jump:x.target};
  }
  function strategyButton(x,start){
    var a=strategyAction(x,start);
    return '<button type="button" '+(a.go?'data-desk-go="'+esc(a.go)+'"':'data-desk-jump="'+esc(a.jump)+'"')+'>확인</button>';
  }
  function winterMarkup(v,start){
    if(!v||!Array.isArray(v.days)||!/^\d{4}-(?:12|01|02)-\d{2}$/.test(start))return '';
    return '<details class="desk-winter-plan"><summary><b>겨울방학 7일 복습 예시</b></summary><p class="desk-muted">방학 일정 확인 후 시작 · 5일 '+v.minutes+'분 · 휴식 2일 · 자동 등록 안 함</p><ol class="desk-plan-list">'+v.days.map(function(d){return '<li><div><b>'+d.day+'일차 · '+esc(d.subject||(d.minutes?'과목 직접 선택':'휴식'))+'</b><small>'+esc(d.action)+'</small></div><span>'+d.minutes+'분</span></li>'}).join('')+'</ol><p class="desk-muted">최근 자기평가와 저장한 선택과목을 참고한 계획이야. 실제 개설·수강 확정, 가용 시간과 방학 날짜는 별도 확인해 줘.</p><button type="button" data-desk-ask="겨울방학 학습계획">흰둥이에게 설명 요청</button></details>';
  }
  function weeklyStrategyMarkup(v){
    if(!v||!Array.isArray(v.rows))return '';
    var duration=function(x){return x===null?'미확인':x+'분'};
    return '<section class="desk-week-strategy" data-desk-section="week-strategy"><div class="desk-notebook-head"><h2>향후 7일 학습 전략</h2><small>추천 · 자동 저장 안 함</small></div><p class="desk-muted">'+esc(v.start)+' ~ '+esc(v.end)+' · 오늘 포함</p>'+
      '<div class="desk-learning-metrics"><div><small>예상 분량</small><b>'+v.estimated+'분</b></div><div><small>최근 7일 집중 참고량</small><b>'+esc(duration(v.reference))+'</b></div><div><small>배분 예시</small><b>'+esc(duration(v.allocated))+'</b></div></div>'+
      '<p class="desk-muted">'+(v.reference===null?'최근 집중 기록이 없어 분 단위 배분 합계는 제안하지 않아.':v.estimated>v.reference?'예상 분량이 참고량보다 많아. 추가 공부 가능 시간과 우선순위를 확인해 줘.':'참고량 안의 배분 예시야. 실제 가용 시간은 아니야.')+' 일정 확인만 필요한 '+v.manual+'개는 예상 분량에서 제외했어.</p>'+
      (v.first.length?'<h3>먼저 확인할 3가지</h3><ol class="desk-week-priorities">'+v.first.map(function(x){return '<li><div><b>'+esc(x.subject)+' · '+esc(x.title)+'</b><small>'+esc(x.reason)+' · '+esc(x.date)+'</small><small>'+esc(x.min===null?'시간 확인 필요':x.proposed===null?'예상 '+x.min+'분':x.proposed===0?'추가 시간 확인':x.proposed+'분 제안 / 예상 '+x.min+'분')+'</small></div>'+strategyButton(x,v.start)+'</li>'}).join('')+'</ol>':'<p class="desk-muted">등록된 미완료 계획이나 보완할 개념이 없어.</p>')+
      (v.groups.length?'<h3>과목별 분량</h3><div class="desk-week-allocation">'+v.groups.slice(0,20).map(function(x){return '<div><b>'+esc(x.subject)+'</b><small>대상 '+x.count+'개 · 예상 '+x.minutes+'분 · 일정 확인 '+x.manual+'개</small><small>배분 예시 '+esc(duration(x.proposed))+'</small></div>'}).join('')+'</div>':'')+
      (v.groups.length>20?'<p class="desk-muted">과목 '+v.groups.length+'개 중 20개 표시.</p>':'')+
      '<p class="desk-muted">최근 등록 집중 시간은 참고량이야. 실제 가용 시간, 학교·학원 일정, 충분한 휴식과 수면을 먼저 확인해. 날짜를 자동 변경하지 않아.</p><button type="button" data-desk-ask="주간 학습 전략">흰둥이에게 주간 전략 질문</button>'+winterMarkup(v.winter,v.start)+'</section>';
  }
  // V182: read-only subject workspace, exact registered names; no automatic schedule changes.
  var subjectWorkspace='',questionStage='concept',bankTrack='all';
  function subjectWorkspaceModel(day,selected,weekly,growth,notes,reviews,exams,sprint,coursePlan){
    var groups=new Map();
    function group(s){var name=String(s||'').trim()||'과목 미지정';if(!groups.has(name))groups.set(name,{subject:name,plans:[],notes:[],reviews:[],exams:[],growth:null,semesters:[]});return groups.get(name)}
    function array(x){return Array.isArray(x)?x:[]}
    array(weekly&&weekly.rows).forEach(function(x){if(x&&x.key&&x.type!=='review'&&x.type!=='exam')group(x.subject).plans.push(x)});
    array(growth&&growth.rows).forEach(function(x){if(x&&x.subject)group(x.subject).growth=x});
    // V213: use only explicitly saved course selections, never infer enrollment.
    [1,2].forEach(function(sem){var list=coursePlan&&coursePlan['s'+sem];array(list).slice(0,100).forEach(function(x){if(typeof x!=='string'||!x.trim()||x.trim().length>80)return;var g=group(x.trim());if(!g.semesters.includes(sem))g.semesters.push(sem)})});
    var noteIds=new Set(),reviewIds=new Set(),examIds=new Set(),examPairs=new Set(),pending=new Map();
    array(weekly&&weekly.rows).forEach(function(x){if(x&&x.type==='review'&&typeof x.key==='string')pending.set(x.key.slice(7),x)});
    array(notes).forEach(function(x){if(!x||!x.id||noteIds.has(x.id))return;noteIds.add(x.id);group(x.subject).notes.push({id:String(x.id),title:String(x.topic||String(x.summary||'').split('\n')[0]||'수업 노트').slice(0,80),date:String(x.date||'')})});
    array(reviews).forEach(function(x){if(!x||!x.id||x.done||reviewIds.has(x.id))return;reviewIds.add(x.id);var w=pending.get(x.id);group(x.subject).reviews.push({id:String(x.id),title:String(x.title||'복습'),date:w?w.date:String(x.date||day),priority:!!w,reason:w?w.reason:'등록된 미완료 복습'})});
    array(exams).forEach(function(x){if(!x||!x.id||examIds.has(x.id)||x.date<day)return;examIds.add(x.id);var g=group(x.subject);examPairs.add(g.subject+'|'+x.date);g.exams.push({id:x.id,title:String(x.title||'시험'),date:x.date,dday:x.dday,portion:x.portion||null,source:'등록 시험'})});
    array(sprint&&sprint.rows).forEach(function(x){if(!x||!x.id||x.date<day)return;var name=String(x.subject||'').trim()||'과목 미지정';if(examPairs.has(name+'|'+x.date))return;examPairs.add(name+'|'+x.date);group(name).exams.push({id:x.id,title:String(x.title||'시험'),date:x.date,dday:x.dday,portion:x.portion||null,source:x.source||'등록 시험 시간표'})});
    var rows=Array.from(groups.values()).sort(function(a,b){return a.subject.localeCompare(b.subject,'ko')});
    rows.forEach(function(g){g.notes.sort(function(a,b){return b.date.localeCompare(a.date)||a.id.localeCompare(b.id)});g.reviews.sort(function(a,b){return Number(b.priority)-Number(a.priority)||a.date.localeCompare(b.date)||a.id.localeCompare(b.id)});g.exams.sort(function(a,b){return a.date.localeCompare(b.date)||String(a.id).localeCompare(String(b.id))})});
    // V214: explicit title markers only; untagged work stays unclassified.
    rows.forEach(function(g){
      g.tracks={school:0,suneung:0,both:0,unclassified:0};
      g.plans.forEach(function(x){var m=/^\s*\[(내신|수능|공통)\]/.exec(String(x.title||''));var key=!m?'unclassified':m[1]==='내신'?'school':m[1]==='수능'?'suneung':'both';g.tracks[key]++});
    });
    var row=rows.find(function(x){return x.subject===selected})||rows.find(function(x){return x.plans.length||x.notes.length||x.reviews.length||x.exams.length||x.growth})||rows[0]||null;
    return {subjects:rows.map(function(x){return x.subject}),selected:row?row.subject:'',row:row,courses:rows.filter(function(x){return x.semesters.length}).map(function(x){return {subject:x.subject,semesters:x.semesters,plans:x.plans.length,notes:x.notes.length,reviews:x.reviews.length,exams:x.exams.length}})};
  }
  // V199: preserve disclosures only for the same subject, stage and unique unchanged card.
  function retainedBankDisclosures(before,after){
    if(!before||!after||before.subject!==after.subject||before.stage!==after.stage)return [];
    var old=new Map(),next=new Map();before.cards.forEach(function(x){var a=old.get(x.key)||[];a.push(x);old.set(x.key,a)});after.cards.forEach(function(x){next.set(x.key,(next.get(x.key)||0)+1)});
    var indices=[];after.cards.forEach(function(x,i){var a=old.get(x.key);if(a&&a.length===1&&a[0].open&&next.get(x.key)===1)indices.push(i)});return indices;
  }
  var bankMemory=null; // session memory only; never persisted or shared
  function bankDisclosureState(host){
    var bank=host&&host.querySelector('.desk-staged-bank');if(!bank)return null;
    return {subject:bank.dataset.bankSubject,stage:bank.dataset.bankStage,cards:Array.from(bank.querySelectorAll('.desk-bank-cards details')).map(function(d){return {key:d.innerHTML,open:d.open}})};
  }
  function restoreBankDisclosures(host,before){
    var after=bankDisclosureState(host);if(!after)return;
    var cards=host.querySelectorAll('.desk-bank-cards details');retainedBankDisclosures(before,after).forEach(function(i){if(cards[i])cards[i].open=true});
  }
  function bankTrackCards(cards,track){
    return (Array.isArray(cards)?cards:[]).filter(function(x){return track==='all'||(Array.isArray(x.tracks)?x.tracks:['unclassified']).some(function(t){return t===track||t==='both'&&(track==='school'||track==='suneung')})});
  }
  function stagedBankMarkup(bank,stage){
    if(!bank)return '';
    var names={concept:'개념 이해',basic:'기본 문제',application:'응용 문제',practice:'실전 연습'};
    var cards=bankTrackCards(bank.stages[stage],bankTrack),tracks={all:'전체',school:'내신',suneung:'수능',both:'공통',unclassified:'미분류'};
    return '<section class="desk-staged-bank" data-bank-subject="'+esc(bank.subject)+'" data-bank-stage="'+esc(stage)+'" aria-label="과목별 단계형 문제은행"><div class="desk-notebook-head"><h3>단계형 문제은행</h3><small>저장 자료 기반 · '+esc(bank.subject)+'</small></div>'+
      '<div class="desk-bank-stages" role="group" aria-label="학습 단계">'+Object.keys(names).map(function(k){return '<button type="button" data-desk-bank-stage="'+k+'" aria-pressed="'+(k===stage)+'">'+esc(names[k])+' ('+bank.stages[k].length+')</button>'}).join('')+'</div>'+
      '<div class="desk-bank-stages desk-bank-tracks" role="group" aria-label="학습 목적">'+Object.keys(tracks).map(function(k){return '<button type="button" data-desk-bank-track="'+k+'" aria-pressed="'+(k===bankTrack)+'">'+tracks[k]+'</button>'}).join('')+'</div><p class="desk-muted">노트에 학습 구분: 내신 / 수능 / 공통 중 하나를 한 줄로 적어 줘. 공통은 내신·수능 양쪽에 표시돼. 미분류는 그대로 유지하며 기출문제라고 추정하지 않아.</p>'+
      '<p class="desk-muted">개념·기본은 노트 용어 정리를 사용해. 응용·실전은 직접 등록한 질문·답만 표시하며 실제 기출문제나 검증된 정답이라는 뜻은 아니야.</p>'+
      (bank.conflicts?'<p class="desk-plan-warning">저장된 답이 서로 다른 질문 '+bank.conflicts+'개(단계별 집계)를 제외했어. 원본 노트에서 답을 확인해 줘.</p>':'')+
      (cards.length?'<div class="desk-bank-cards">'+cards.map(function(x,i){return '<details><summary><b>문제 '+(i+1)+'</b> '+esc(x.question)+'</summary><p><b>저장된 답:</b> '+esc(x.answer)+'</p><small>'+esc(x.source)+' · '+esc((x.tracks||['unclassified']).map(function(t){return tracks[t]||'미분류'}).join(' / '))+' · 교과서와 비교해 스스로 확인</small></details>'}).join('')+'</div>':'<p class="desk-muted">이 단계에 등록된 문제가 없어. 노트에 용어: 뜻을 기록하거나, 질문 항목에 응용 Q: 질문 / A: 답 또는 실전 Q: 질문 / A: 답을 각각 한 줄씩 등록해 줘.</p>')+
      '<p class="desk-muted">단계별 최대 30개 · 답을 확인해도 학습 완료나 성적은 자동으로 기록되지 않아.</p></section>';
  }
  function transferMarkup(v,day){
    if(!v)return '';
    return '<section class="desk-transfer-bank" aria-label="오답 기반 변형 문제"><div class="desk-notebook-head"><h3>오답 기반 변형 문제</h3><small>최근 30일 자기평가 · '+v.total+'개</small></div><p class="desk-muted">학생이 헷갈림·모름으로 표시한 복습을 기준으로 추천해. 일차함수와 비교우위는 공식으로 계산한 새 연습 문제이며, 원래 문제와 동일한 유형인지 직접 확인해 줘.</p>'+
      (v.rows.length?v.rows.map(function(x){return '<article class="desk-transfer-item"><h4>'+esc(x.title)+'</h4><small>'+esc(x.date+' · '+(x.rating==='bad'?'모름':'헷갈림')+' · '+x.cause)+'</small><p>'+esc(x.advice)+'</p>'+
        (x.variants.length?x.variants.map(function(q,i){return '<details><summary>변형 '+(i+1)+' · '+esc(q.question)+'</summary><p><b>정답:</b> '+esc(q.answer)+'</p><p>'+esc(q.explanation)+'</p></details>'}).join(''):'<p class="desk-muted">이 개념은 자동 변형 지원 전이야. 원래 복습 자료에서 확인해 줘.</p>')+
        '<button type="button" data-rc-open="'+esc(x.id)+'" data-d="'+esc(day)+'" data-rc-quiz>원래 복습 열기</button></article>'}).join(''):'<p class="desk-muted">최근 보완할 자기평가 기록이 없어. 기존 복습에서 헷갈림·모름을 선택하면 추천에 반영돼.</p>')+
      (v.total>10?'<p class="desk-muted">최근 기록 10개 표시 · 전체는 복습 메뉴에서 확인</p>':'')+'<p class="desk-muted">답 확인은 기록을 변경하지 않으며 시험 점수로 계산하지 않아.</p></section>';
  }
  // V185: session-local examination; no timer or grade mutations.
  var practiceDialog=null,practiceSession=null,practiceTick=null,practiceReturn=null,practicePending=null;
  // V186: one local key per attempt. No family sync, automatic eviction or school grade write.
  var practicePrefix='fc-practice-attempt-v1:',practiceLimit=60;
  function validatePracticeEntry(x){
    function str(v,max){return typeof v==='string'&&v.length<=max}
    if(!x||x.version!==1||!str(x.id,100)||!/^[-a-zA-Z0-9]+$/.test(x.id)||!str(x.subject,80)||!x.subject.trim()||!str(x.scope,120)||!str(x.scopeTitle,180)||!Number.isFinite(x.at)||x.at<=0||![5,10,20].includes(x.minutes)||!Number.isInteger(x.elapsed)||x.elapsed<0||x.elapsed>x.minutes*60||typeof x.expired!=='boolean'||!Array.isArray(x.rows)||!x.rows.length||x.rows.length>20)return null;
    var range=x.range;if(range!==null&&(!range||!Number.isInteger(range.from)||!Number.isInteger(range.to)||range.from<1||range.to<range.from||range.to>2000))return null;
    var rows=[],counts={correct:0,incorrect:0,manual:0,blank:0};
    for(var i=0;i<x.rows.length;i++){
      var q=x.rows[i];if(!q||!str(q.question,300)||!q.question.trim()||!str(q.answer,400)||!str(q.expected,400)||!q.expected.trim()||!str(q.source,200)||typeof q.auto!=='boolean'||!Object.prototype.hasOwnProperty.call(counts,q.status))return null;
      var same=q.answer.normalize('NFKC').replace(/\s/g,'').toLowerCase()===q.expected.normalize('NFKC').replace(/\s/g,'').toLowerCase();
      var expected=!q.answer.trim()?'blank':q.auto?(same?'correct':'incorrect'):'manual';if(q.status!==expected)return null;
      counts[q.status]++;rows.push({question:q.question,answer:q.answer,expected:q.expected,source:q.source,auto:q.auto,status:q.status});
    }
    return {version:1,id:x.id,subject:x.subject,scope:x.scope,scopeTitle:x.scopeTitle,range:range?{from:range.from,to:range.to}:null,at:x.at,minutes:x.minutes,elapsed:x.elapsed,expired:x.expired,rows:rows,counts:counts};
  }
  function practiceEntries(storage){
    var entries=[],bad=0,count=0;
    try{
      for(var i=0;i<storage.length;i++){var k=storage.key(i);if(typeof k!=='string'||k.indexOf(practicePrefix)!==0)continue;count++;try{var raw=storage.getItem(k);if(typeof raw!=='string'||raw.length>100000)throw Error('size');var x=validatePracticeEntry(JSON.parse(raw));if(!x||practicePrefix+x.id!==k)throw Error('invalid');entries.push(x)}catch(e){bad++}}
      entries.sort(function(a,b){return b.at-a.at||b.id.localeCompare(a.id)});return {entries:entries,bad:bad,count:count,available:true};
    }catch(e){return {entries:[],bad:0,count:0,available:false}}
  }
  function savePracticeEntry(storage,entry){
    var x=validatePracticeEntry(entry);if(!x)return 'invalid';
    try{
      var key=practicePrefix+x.id,raw=JSON.stringify(x),old=storage.getItem(key);
      if(old!==null){try{if(JSON.stringify(validatePracticeEntry(JSON.parse(old)))===raw)return 'saved'}catch(e){}return 'conflict'}
      var list=practiceEntries(storage);if(!list.available)return 'storage';
      // V245: check again after the potentially lengthy scan, preserving newly arrived same-ID records.
      old=storage.getItem(key);if(old!==null){try{if(JSON.stringify(validatePracticeEntry(JSON.parse(old)))===raw)return 'saved'}catch(e){}return 'conflict'}
      if(list.count>=practiceLimit)return 'full';
      storage.setItem(key,raw);return storage.getItem(key)===raw?'saved':'storage';
    }catch(e){return 'storage'}
  }
  // V245: delete only the exact snapshot selected by the student.
  function removePracticeEntry(storage,id,expected){
    if(typeof id!=='string'||!/^[-a-zA-Z0-9]+$/.test(id)||typeof expected!=='string')return 'invalid';
    try{var k=practicePrefix+id;if(storage.getItem(k)!==expected)return 'conflict';storage.removeItem(k);return storage.getItem(k)===null?'removed':'storage'}catch(e){return 'storage'}
  }
  // V225: repeated unresolved responses across distinct saved attempts.
  function repeatedPracticeNeeds(rows){
    var groups=new Map(),seen=new Set(),ordered=rows.slice().sort(function(a,b){return b.at-a.at||b.id.localeCompare(a.id)});
    ordered.forEach(function(a){
      if(seen.has(a.id))return;seen.add(a.id);
      var local=new Map();
      a.rows.forEach(function(q){
        var key=JSON.stringify([a.scope,a.range,q.question,q.expected,q.auto]),old=local.get(key);
        if(!old)local.set(key,q);else if(old.status!==q.status)local.set(key,Object.assign({},q,{status:'ambiguous'}));
      });
      local.forEach(function(q,key){
        var g=groups.get(key)||{question:q.question,expected:q.expected,scopeTitle:a.scopeTitle,latest:q.status,at:a.at,attempts:0,needs:0};
        g.attempts++;if(q.status==='incorrect'||q.status==='blank'||q.status==='manual')g.needs++;groups.set(key,g);
      });
    });
    var list=Array.from(groups.values()).filter(function(x){return x.needs>=2&&['incorrect','blank','manual'].includes(x.latest)});
    list.sort(function(a,b){return b.needs-a.needs||b.at-a.at||a.question.localeCompare(b.question,'ko')});
    return {total:list.length,rows:list.slice(0,10)};
  }
  function practiceAnalysis(entries,subject){
    var rows=entries.filter(function(x){return x.subject===subject}).sort(function(a,b){return b.at-a.at||b.id.localeCompare(a.id)}),latest=rows[0]||null,previous=null,delta=null;
    function signature(x){return JSON.stringify([x.scope,x.range,x.rows.map(function(q){return [q.question,q.expected,q.auto]}).sort(function(a,b){return JSON.stringify(a).localeCompare(JSON.stringify(b))})])}
    function rate(x){var n=x.counts.correct+x.counts.incorrect;return n?Math.round(100*x.counts.correct/n):null}
    if(latest){var latestSignature=signature(latest);previous=rows.slice(1).find(function(x){return signature(x)===latestSignature&&x.counts.correct+x.counts.incorrect===latest.counts.correct+latest.counts.incorrect&&x.counts.blank===latest.counts.blank&&x.counts.manual===latest.counts.manual})||null;if(previous&&rate(latest)!==null&&rate(previous)!==null)delta=rate(latest)-rate(previous)}
    var needs=latest?latest.rows.filter(function(q){return q.status==='incorrect'||q.status==='blank'||q.status==='manual'}):[];
    return {subject:subject,count:rows.length,latest:latest,previous:previous,rate:latest?rate(latest):null,delta:delta,needs:needs,repeated:repeatedPracticeNeeds(rows),recent:rows.slice(0,5)};
  }
  // V187: export aggregate counts only, not stored answers/questions.
  function practiceCoachSummary(entries,day){
    var end=Date.parse(day+'T23:59:59+09:00'),start=Date.parse(day+'T00:00:00+09:00')-29*86400000;
    if(!Number.isFinite(end)||!Number.isFinite(start))return [];
    var subjects=Array.from(new Set(entries.filter(function(x){return x.at>=start&&x.at<=end}).map(function(x){return x.subject})));
    return subjects.map(function(subject){
      var rows=entries.filter(function(x){return x.subject===subject&&x.at>=start&&x.at<=end}),h=practiceAnalysis(rows,subject),v=h.latest;
      return {subject:subject,count:h.count,date:new Date(v.at+9*3600000).toISOString().slice(0,10),rate:h.rate,delta:h.delta,incorrect:v.counts.incorrect,manual:v.counts.manual,blank:v.counts.blank,total:v.rows.length};
    }).sort(function(a,b){return b.date.localeCompare(a.date)||a.subject.localeCompare(b.subject,'ko')});
  }
  if(typeof window!=='undefined')window.FC_PRACTICE_COACH={summary:function(day){
    if(!child()||root.classList.contains('pin-locked'))return null;
    var v=practiceEntries(localStorage);return v.available?{available:true,subjects:practiceCoachSummary(v.entries,day),bad:v.bad}:{available:false,subjects:[],bad:0};
  }};
  // V191: single shared validator for portable local backups, never exposes data itself.
  if(typeof window!=='undefined')window.FC_PRACTICE_BACKUP={validate:function(x){if(!child()||root.classList.contains('pin-locked'))return null;return validatePracticeEntry(x)}};
  function practiceHistoryMarkup(h,store){
    if(!h)return '';
    var v=h.latest,counts=v&&v.counts;
    return '<section class="desk-practice-history"><div class="desk-notebook-head"><h3>시험 연습 기록</h3><small>기기 전용 · '+h.count+'회</small></div><p class="desk-muted">학교 시험 점수가 아니야. 표기 일치율은 응답한 자동 비교 문항만 계산하고, 동일 범위·동일 문항·동일 응답 분류 수에서만 이전 결과와 비교해.</p>'+
      (!store.available?'<p>기기 저장소를 읽을 수 없어.</p>':store.bad?'<p>읽을 수 없는 저장 기록 '+store.bad+'개가 있어. 자동 삭제하지 않아.</p>':'')+
      (v?'<div class="desk-learning-metrics"><div><small>최근 표기 일치율</small><b>'+(h.rate===null?'비교 없음':h.rate+'%')+'</b></div><div><small>비교 가능한 이전 대비</small><b>'+(h.delta===null?'비교 기록 부족':(h.delta>0?'+':'')+h.delta+'%p')+'</b></div><div><small>재확인 문항</small><b>'+h.needs.length+'개</b></div></div><p>최근 연습: '+esc(new Date(v.at).toLocaleDateString('ko-KR',{timeZone:'Asia/Seoul'}))+' · 일치 '+counts.correct+' · 불일치 '+counts.incorrect+' · 직접 채점 '+counts.manual+' · 미응답 '+counts.blank+'</p>'+
      (h.needs.length?'<h4>다음 학습에서 확인할 문항</h4><ul class="desk-note-list">'+h.needs.slice(0,5).map(function(q){return '<li><b>'+esc(q.question)+'</b><small>'+esc(q.status==='manual'?'직접 채점':q.status==='blank'?'미응답':'표기 불일치')+'</small></li>'}).join('')+'</ul><button type="button" data-desk-jump="week-strategy">주간 학습 전략 확인</button>':'<p class="desk-muted">최근 연습에서 추가 확인할 문항이 없어.</p>')+
      (h.repeated&&h.repeated.total?'<h4>반복 재확인 문항</h4><p class="desk-muted">같은 범위·질문·저장 답 기준으로 서로 다른 저장 연습에서 2회 이상 재확인이 필요했고 최근에도 해결되지 않은 문항이야. 미응답과 직접 채점은 오답으로 단정하지 않아.</p><ul class="desk-note-list">'+h.repeated.rows.map(function(q){return '<li><div><b>'+esc(q.question)+'</b><small>'+esc(q.scopeTitle)+' · 재확인 '+q.needs+'/'+q.attempts+'회 · 최근 '+esc(q.latest==='incorrect'?'표기 불일치':q.latest==='blank'?'미응답':'직접 채점')+'</small></div></li>'}).join('')+'</ul>':'')+
      '<h4>최근 기록</h4>'+h.recent.map(function(x){return '<details><summary>'+esc(new Date(x.at).toLocaleString('ko-KR',{timeZone:'Asia/Seoul'}))+' · '+esc(x.scopeTitle)+' · '+x.rows.length+'문항</summary>'+x.rows.map(function(q){return '<article><b>'+esc(q.question)+'</b><p>내 답: '+esc(q.answer||'미응답')+'</p><p>저장 답: '+esc(q.expected)+'</p><small>'+esc(q.status==='correct'?'표기 일치':q.status==='incorrect'?'표기 불일치':q.status==='manual'?'직접 채점':'미응답')+'</small></article>'}).join('')+'<button type="button" data-desk-practice-delete="'+esc(x.id)+'">이 연습 기록 삭제</button></details>'}).join(''):'<p class="desk-muted">아직 저장한 연습 기록이 없어.</p>')+
      '<p class="desk-muted">최대 '+practiceLimit+'회 · 최근 5회 표시 · 기기 저장소 삭제 시 사라질 수 있어. 가족 동기화에는 포함되지 않아. 다이어리 백업으로 별도 보관할 수 있어.</p></section>';
  }
  function closePractice(restore){
    clearInterval(practiceTick);practiceTick=null;practiceSession=null;practicePending=null;
    if(practiceDialog)practiceDialog.remove();practiceDialog=null;
    if(restore&&allowed()&&practiceReturn&&practiceReturn.isConnected)practiceReturn.focus({preventScroll:true});
    practiceReturn=null;
  }
  function practiceSetup(subject,exams){
    var out='<section class="desk-practice-launch"><div class="desk-notebook-head"><h3>시험 범위별 연습</h3></div><p class="desk-muted">등록 시험의 ID와 출처 쪽수가 일치하는 문제만 범위 연습에 포함해. 과목 전체 연습은 시험 범위 검증과 구분해.</p>';
    out+='<label>연습 범위 <select data-desk-practice-scope><option value="">과목 전체 · 범위 미검증</option>'+exams.filter(function(x){return x&&x.id&&String(x.id).indexOf('table:')!==0}).map(function(x){return '<option value="'+esc(String(x.id).indexOf('exam:')===0?x.id:'exam:'+x.id)+'">'+esc(x.title+' · '+x.date)+'</option>'}).join('')+'</select></label>';
    return out+'<label>문제 수 <select data-desk-practice-count><option>5</option><option selected>10</option><option>20</option></select></label> <label>제한시간 <select data-desk-practice-minutes><option>5</option><option selected>10</option><option>20</option></select></label><button type="button" data-desk-practice-start="'+esc(subject)+'">연습 시작</button></section>';
  }
  function updatePracticeClock(){
    if(!practiceDialog||!practiceSession)return;
    if(!allowed()){closePractice(false);return}
    var seconds=Math.max(0,Math.ceil((practiceSession.end-Date.now())/1000)),clock=practiceDialog.querySelector('[data-practice-clock]');
    if(clock)clock.textContent=Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0');
    if(seconds===0)finishPractice(true);
  }
  function practiceExpired(end,now,signal){return !!signal||(Number.isFinite(end)&&Number.isFinite(now)&&now>=end)}
  function finishPractice(expired){
    if(!practiceDialog||!practiceSession||!allowed())return;
    clearInterval(practiceTick);practiceTick=null;
    var inputs=Array.from(practiceDialog.querySelectorAll('[data-practice-answer]')).map(function(x){return x.value}),v=FC_RECALL.practiceResult(practiceSession.items,inputs);
    var session=practiceSession,now=Date.now();expired=practiceExpired(session.end,now,expired);
    practicePending=validatePracticeEntry({version:1,id:session.id,subject:session.subject,scope:session.scope,scopeTitle:session.scopeTitle,range:session.range,at:now,minutes:session.minutes,elapsed:Math.min(session.minutes*60,Math.max(0,Math.round((now-session.start)/1000))),expired:!!expired,rows:v.rows.map(function(q,i){return Object.assign({},q,{auto:!!session.items[i].auto})})});
    practiceSession=null;
    var labels={correct:'노트 용어 일치',incorrect:'표기 불일치 · 직접 확인',manual:'직접 채점 필요',blank:'미응답'};
    practiceDialog.innerHTML='<div class="desk-notebook-head"><h2>연습 결과</h2><button type="button" data-practice-close>닫기</button></div><p>'+(expired?'제한시간 종료 · ':'제출 완료 · ')+'총 '+v.total+'문항</p><p>일치 '+v.correct+' · 불일치 '+v.incorrect+' · 직접 채점 '+v.manual+' · 미응답 '+v.blank+'</p><p class="desk-muted">노트 용어 표기 비교이며 실제 시험 점수가 아니야. 저장 버튼을 누르면 이 기기에만 기록돼.</p><button type="button" data-practice-save>연습 결과 저장</button><p data-practice-save-status role="status"></p>'+v.rows.map(function(x,i){return '<article><h3>'+ (i+1)+'. '+esc(labels[x.status])+'</h3><p>'+esc(x.question)+'</p><p>내 답: '+esc(x.answer||'미응답')+'</p><p>저장된 답: '+esc(x.expected)+'</p><small>'+esc(x.source)+'</small></article>'}).join('');
    practiceDialog.querySelector('[data-practice-close]').focus({preventScroll:true});
  }
  function openPractice(button){
    if(!allowed()||practiceDialog||document.querySelector('dialog[open]')||!window.FC_RECALL||!FC_RECALL.practicePool)return;
    var host=button.closest('.desk-practice-launch'),subject=button.dataset.deskPracticeStart;if(!host||subject!==subjectWorkspace)return;
    var scope=host.querySelector('[data-desk-practice-scope]').value,count=Number(host.querySelector('[data-desk-practice-count]').value),minutes=Number(host.querySelector('[data-desk-practice-minutes]').value);
    if(![5,10,20].includes(count)||![5,10,20].includes(minutes))return;
    var pool=FC_RECALL.practicePool(subject,scope);
    practiceReturn=button;practiceDialog=document.createElement('dialog');practiceDialog.className='desk-practice-dialog';practiceDialog.setAttribute('aria-label','시험 연습');
    practiceDialog.addEventListener('cancel',function(e){e.preventDefault();closePractice(true)});
    practiceDialog.addEventListener('beforeinput',function(e){if(practiceSession&&e.target.matches('[data-practice-answer]')&&practiceExpired(practiceSession.end,Date.now(),false)){e.preventDefault();finishPractice(true)}});
    practiceDialog.addEventListener('click',function(e){if(!allowed()){closePractice(false);return}var b=e.target.closest('button');if(!b)return;if(b.hasAttribute('data-practice-close'))closePractice(true);if(b.hasAttribute('data-practice-submit'))finishPractice(false);if(b.hasAttribute('data-practice-save')&&practicePending){var status=savePracticeEntry(localStorage,practicePending),msg=practiceDialog.querySelector('[data-practice-save-status]');msg.textContent=status==='saved'?'이 기기에 저장했어.':status==='full'?'최대 60회에 도달했어. 기존 기록을 확인한 뒤 다시 저장해 줘.':'저장 실패. 기존 기록은 변경하지 않았어.';if(status==='saved'){b.disabled=true;sync()}}});
    document.body.append(practiceDialog);
    if(!pool||!pool.items.length){
      practiceDialog.innerHTML='<div class="desk-notebook-head"><h2>문제 자료 부족</h2><button type="button" data-practice-close>닫기</button></div><p>선택 범위에 확인된 문제가 없어. 과목 전체 연습으로 바꾸거나 노트에 시험 ID와 출처 쪽수를 명시해 줘.</p>'+(scope?'<p>시험 ID: '+esc(scope)+'</p>':'')+(pool&&pool.exam&&pool.exam.range?'<p>등록 범위 p.'+pool.exam.range.from+'~'+pool.exam.range.to+'</p>':'');
    }else{
      var items=pool.items.slice(0,count);
      var start=Date.now(),id=window.crypto&&typeof crypto.randomUUID==='function'?crypto.randomUUID():start+'-'+Math.random().toString(36).slice(2);
      practiceSession={id:id,subject:subject,scope:scope,scopeTitle:pool.exam?pool.exam.title:'과목 전체',range:pool.exam?pool.exam.range:null,items:items,minutes:minutes,start:start,end:start+minutes*60000};
      practiceDialog.innerHTML='<div class="desk-notebook-head"><h2>'+esc(subject)+' · '+(scope?'시험 범위 연습':'과목 전체 연습')+'</h2><button type="button" data-practice-close>종료</button></div><p>요청 '+count+'문항 / 실제 '+items.length+'문항 · '+minutes+'분 · 남은 시간 <b data-practice-clock role="timer"></b></p><p class="desk-muted">다른 집중 타이머와 별개이며 화면을 닫으면 답안은 저장되지 않아.</p>'+items.map(function(q,i){return '<article><h3>문제 '+(i+1)+'</h3><p>'+esc(q.question)+'</p><label>내 답<textarea data-practice-answer maxlength="400" rows="2"></textarea></label></article>'}).join('')+'<button type="button" data-practice-submit>답안 제출</button>';
    }
    if(typeof practiceDialog.showModal==='function')practiceDialog.showModal();else practiceDialog.setAttribute('open','');
    if(practiceSession){updatePracticeClock();practiceTick=setInterval(updatePracticeClock,250)}
  }
  function resourceMarkup(subject,resources){
    if(!resources)return '';
    var books=resources.books,ink=resources.ink,rows=books&&books.rows||[],pages=ink&&ink.rows||[];
    return '<section class="desk-resource-space"><div class="desk-notebook-head"><h3>전자 학습 공간</h3><small>'+esc(subject)+' · 기기 전용</small></div><p class="desk-muted">원본과 필기는 기존 저장소에 보존돼. 과목명이 정확히 같은 자료만 표시해.</p><div class="desk-resource-grid"><article><h4>내 교과서</h4>'+
      (books&&books.status==='ready'?(rows.length?rows.slice(0,5).map(function(x){return '<button type="button" data-desk-book-open="'+esc(x.id)+'"><b>'+esc(x.title)+'</b><small>'+x.page+'/'+x.pages+'쪽 · 책갈피 '+x.marks+'개 · 이어 읽기</small></button>'+((x.bookmarks||[]).length?'<div class="desk-bookmarks">'+x.bookmarks.slice(-3).map(function(m){return '<button type="button" data-desk-book-open="'+esc(x.id)+'" data-desk-book-page="'+m.page+'">'+esc(m.label)+' · 파일 '+m.page+'쪽</button>'}).join('')+'</div>':'')}).join(''):'<p class="desk-muted">이 과목에 등록된 교과서가 없어.</p>'):'<p class="desk-muted">'+(books&&books.status==='loading'?'책장 확인 중':'책장 확인 불가')+'</p>')+
      '<button type="button" data-desk-go="books">내 교과서·공식 자료 열기</button></article><article><h4>저장한 손글씨</h4>'+
      (ink&&ink.available?(pages.length?pages.slice(0,5).map(function(x){return '<button type="button" data-diary-ink data-ink-initial-subject="'+esc(x.subject)+'" data-ink-initial-date="'+esc(x.date)+'"><b>'+esc(x.title||'손글씨 노트')+'</b><small>'+esc(x.date)+' · 이어 쓰기</small></button>'}).join(''):'<p class="desk-muted">저장한 손글씨가 없어.</p>'):'<p class="desk-muted">필기 저장소 확인 불가</p>')+
      '<button type="button" data-diary-ink data-ink-initial-subject="'+esc(subject)+'">오늘 필기 열기</button></article></div><div class="desk-ask-list"><button type="button" data-desk-resource-practice>문제은행으로 이동</button><button type="button" data-desk-resource-exam>시험 연습으로 이동</button></div><p class="desk-muted">교과서에서 문제나 시험 범위를 자동 추출하지 않아. 실제 인쇄 쪽수와 파일 쪽수는 다를 수 있어.</p></section>';
  }
  // V197: exact, explicit unit labels only. No guessed curriculum or exam-range coverage.
  function unitEvidence(day,subject,notes,reviews,planner){
    if(!validDay(day)||!subject)return null;
    var start=plus(day,-29),name=function(x){return String(x||'').trim()||'과목 미지정'},units=new Map(),links=new Map(),seen=new Set(),unclassified=[],conflicts=[],total=0;
    function tags(text){var out=[];if(typeof text!=='string')return out;text.split(/\r?\n/).forEach(function(line){var m=/^\s*(?:[-*]\s*|#{1,6}\s*)?단원\s*[:：]\s*(.{1,80})\s*$/.exec(line);if(!m)return;var v=m[1].normalize('NFKC').trim().replace(/\s+/g,' ');if(v&&!/미확인|확인 필요|미지정|불확실/.test(v)&&!out.includes(v))out.push(v)});return out}
    (Array.isArray(notes)?notes:[]).forEach(function(n){if(!n||name(n.subject)!==subject||typeof n.review!=='string'||!n.review||!validDay(n.date)||n.date>day)return;var a=links.get(n.review)||[];a.push.apply(a,tags(n.topic).concat(tags(n.summary)));links.set(n.review,a)});
    (Array.isArray(reviews)?reviews:[]).forEach(function(r){
      if(!r||typeof r.id!=='string'||!r.id||r.done||name(r.subject)!==subject||seen.has(r.id))return;seen.add(r.id);total++;
      var raw=((planner||{}).recall||{})[r.id],h=(Array.isArray(raw)?raw:[]).filter(function(x){return x&&validDay(x.d)&&x.d>=start&&x.d<=day&&['good','meh','bad'].includes(x.r)}).sort(function(a,b){return a.d.localeCompare(b.d)}).slice(-12),last=h[h.length-1],status=last?last.r:'unrated',prior=h.slice(0,-1).some(function(x){return x.r!=='good'}),row={id:r.id,title:String(r.title||'복습').slice(0,120),status:status,date:last?last.d:null,checks:h.length,difficult:h.filter(function(x){return x.r!=='good'}).length,improved:status==='good'&&prior};
      var labels=Array.from(new Set(tags(r.note).concat(tags(r.title),links.get(r.id)||[])));
      if(labels.length!==1){(labels.length?conflicts:unclassified).push(row);return}
      var g=units.get(labels[0])||{unit:labels[0],total:0,bad:0,meh:0,good:0,unrated:0,improved:0,difficult:0,items:[]};g.total++;g[status]++;g.difficult+=row.difficult;if(row.improved)g.improved++;g.items.push(row);units.set(g.unit,g);
    });
    var rows=Array.from(units.values());rows.forEach(function(g){g.needs=g.bad+g.meh;g.rated=g.total-g.unrated;g.coverage=g.total?Math.round(g.rated/g.total*100):null;g.items.sort(function(a,b){var rank={bad:0,meh:1,unrated:2,good:3};return rank[a.status]-rank[b.status]||b.difficult-a.difficult||a.id.localeCompare(b.id)})});
    rows.sort(function(a,b){return b.bad-a.bad||b.needs-a.needs||b.difficult-a.difficult||a.unit.localeCompare(b.unit,'ko')});
    return {subject:subject,start:start,end:day,total:total,classified:total-unclassified.length-conflicts.length,units:rows,unclassified:unclassified,conflicts:conflicts};
  }
  function unitEvidenceMarkup(v,day){
    if(!v)return '';
    function list(items){return items.slice(0,3).map(function(x){return '<li><b>'+esc(x.title)+'</b><small>'+esc({bad:'모름',meh:'헷갈림',good:'잘 앎',unrated:'최근 평가 없음'}[x.status])+' · '+x.checks+'회 평가</small><button type="button" data-rc-open="'+esc(x.id)+'" data-d="'+esc(day)+'">기억 확인</button></li>'}).join('')}
    return '<section class="desk-unit-evidence"><div class="desk-notebook-head"><h3>시험 대비 단원별 복습 분석</h3><small>최근 30일 자기평가</small></div><p class="desk-muted">미완료 복습 '+v.total+'개 중 단원 확인 '+v.classified+'개 · 미분류 '+v.unclassified.length+'개 · 단원 표기 충돌 '+v.conflicts.length+'개. 저장 메모 또는 연결 노트에 명시된 단원만 분류해.</p>'+
      (v.units.length?v.units.slice(0,10).map(function(g){return '<details'+(g.needs?' open':'')+'><summary><b>'+esc(g.unit)+'</b><small>보완 '+g.needs+'개 · 평가 없음 '+g.unrated+'개</small></summary><p>평가 기록 '+g.rated+'/'+g.total+'개 ('+g.coverage+'%)</p><progress max="'+g.total+'" value="'+g.rated+'" aria-label="'+esc(g.unit)+' 평가 기록 비율"></progress><p>모름 '+g.bad+' · 헷갈림 '+g.meh+' · 잘 앎 '+g.good+' · 평가 없음 '+g.unrated+' · 같은 기간 내 보완 후 잘 앎 '+g.improved+'</p><ul class="desk-note-list">'+list(g.items)+'</ul>'+(g.items.length>3?'<p>3개 표시 · 전체 복습 '+g.total+'개</p>':'')+'</details>'}).join(''):'<p class="desk-muted">확인된 단원이 없어. 복습 메모나 연결된 노트의 한 줄에 예: 단원: 함수와 그래프 를 적어 봐.</p>')+
      (v.unclassified.length?'<details><summary>단원 미분류 '+v.unclassified.length+'개</summary><ul class="desk-note-list">'+list(v.unclassified)+'</ul></details>':'')+
      (v.conflicts.length?'<details><summary>단원 표기 충돌 '+v.conflicts.length+'개 · 원본 확인</summary><ul class="desk-note-list">'+list(v.conflicts)+'</ul></details>':'')+
      '<p class="desk-muted">실제 학교 시험 출제 범위, 단원 전체 이해도 또는 예상 점수는 판단하지 않아. 평가 기록 비율은 등록 복습 중 최근 평가가 있는 비율이며 진도율이나 성취율이 아니야. 최근 12회 이력 중 30일 평가만 집계해.</p><button type="button" data-desk-go="review">전체 복습·단원 표기 확인</button></section>';
  }
  // V198: repeated difficulty means distinct dates, not duplicate clicks on one day.
  function repeatedRecall(day,subject,reviews,planner,unitData){
    if(!validDay(day)||!subject)return null;
    var p=planner||{},start=plus(day,-29),seen=new Set(),unitById=new Map(),rows=[];
    (unitData&&Array.isArray(unitData.units)?unitData.units:[]).forEach(function(g){(g.items||[]).forEach(function(x){unitById.set(x.id,g.unit)})});
    (Array.isArray(reviews)?reviews:[]).forEach(function(r){
      if(!r||typeof r.id!=='string'||!r.id||r.done||(String(r.subject||'').trim()||'과목 미지정')!==subject||seen.has(r.id))return;seen.add(r.id);
      var raw=(p.recall||{})[r.id],h=(Array.isArray(raw)?raw:[]).filter(function(x){return x&&validDay(x.d)&&x.d>=start&&x.d<=day&&['good','meh','bad'].includes(x.r)}).sort(function(a,b){return a.d.localeCompare(b.d)}).slice(-12),last=h[h.length-1];
      if(!last||last.r==='good')return;
      var days=new Set(h.filter(function(x){return x.r!=='good'}).map(function(x){return x.d})),byDay=new Map();h.forEach(function(x){byDay.set(x.d,x.r)});
      var rawDue=(p.again||{})[r.id],due=(Array.isArray(rawDue)?rawDue:[]).filter(function(d){return validDay(d)&&d<=day&&!(p.againDone||{})[r.id+'@'+d]}).sort()[0]||null;
      var causes=['concept','confusion','calculation','interpretation','time','other'],cause=causes.includes(last.cause)?last.cause:'unknown';
      rows.push({id:r.id,title:String(r.title||'복습').slice(0,120),unit:unitById.get(r.id)||null,rating:last.r,date:last.d,checks:h.length,difficultyDays:days.size,repeated:days.size>=2,due:due,cause:cause,recent:Array.from(byDay.entries()).slice(-5).map(function(x){return {date:x[0],rating:x[1]}})});
    });
    rows.sort(function(a,b){return Number(!!b.due)-Number(!!a.due)||(a.due&&b.due?a.due.localeCompare(b.due):0)||Number(b.repeated)-Number(a.repeated)||Number(b.rating==='bad')-Number(a.rating==='bad')||b.difficultyDays-a.difficultyDays||a.date.localeCompare(b.date)||a.id.localeCompare(b.id)});
    return {subject:subject,start:start,end:day,total:rows.length,repeated:rows.filter(function(x){return x.repeated}).length,due:rows.filter(function(x){return !!x.due}).length,rows:rows.slice(0,8)};
  }
  function repeatedRecallMarkup(v,day){
    function nextAction(cause){var actions={concept:'교과서 정의를 한 문장으로 설명하고 기본 문제 1개 풀기',confusion:'헷갈린 두 개념의 차이를 적고 예시를 하나씩 비교하기',calculation:'식을 한 줄씩 다시 쓰고 부호와 단위를 검산하기',interpretation:'조건과 구하는 값을 표시한 뒤 문제를 다시 읽기',time:'시간을 재기 전에 풀이 순서를 정리하고 다시 풀기',other:'막힌 단계 한 가지를 적고 그 부분부터 다시 풀기'};return Object.prototype.hasOwnProperty.call(actions,cause)?actions[cause]:'정답을 가린 채 풀고 어려웠던 원인을 선택하기'}
    if(!v)return '';
    var rating={bad:'모름',meh:'헷갈림',good:'잘 앎'},causes={concept:'개념 부족',confusion:'개념 혼동',calculation:'계산 실수',interpretation:'문제 해석 오류',time:'시간 부족',other:'기타',unknown:'원인 미선택'};
    return '<section class="desk-repeat-recall"><div class="desk-notebook-head"><h3>반복 오답 우선 복습</h3><small>최근 30일 · 유효 평가 최대 12회</small></div><p>보완 '+v.total+'개 · 서로 다른 날 반복 어려움 '+v.repeated+'개 · 오늘 또는 밀린 복습 '+v.due+'개</p><p class="desk-muted">같은 날 여러 번 평가해도 반복 어려움 날짜는 한 번만 계산해. 예정 복습을 먼저, 다음으로 반복 어려움과 최근 모름을 우선해.</p>'+
      (v.rows.length?'<ol class="desk-repeat-list">'+v.rows.map(function(x){return '<li><div><b>'+esc(x.title)+'</b><small>'+esc(x.unit||'단원 미분류')+' · '+esc(rating[x.rating])+' · '+esc(causes[x.cause])+'</small><small class="desk-repeat-action">다음 행동: '+esc(nextAction(x.cause))+'</small><small>어려웠던 날 '+x.difficultyDays+'일 / 평가 '+x.checks+'회 · '+esc(x.due?(x.due<day?'밀림 '+x.due:'오늘 예정'):'자율 복습')+'</small><div class="desk-repeat-history" aria-label="최근 날짜별 마지막 평가">'+x.recent.map(function(h){return '<span class="desk-repeat-'+h.rating+'">'+esc(h.date.slice(5))+' '+esc(rating[h.rating])+'</span>'}).join('')+'</div></div><button type="button" data-rc-open="'+esc(x.id)+'" data-d="'+esc(x.due||day)+'" data-rc-quiz>다시 풀기</button></li>'}).join('')+'</ol>':'<p class="desk-muted">최근 보완할 자기평가 기록이 없어.</p>')+
      (v.total>8?'<p class="desk-muted">우선 8개 표시 · 전체 '+v.total+'개</p>':'')+'<p class="desk-muted">저장된 자기평가를 보여 줘. 실제 시험 오답 여부나 실력을 단정하지 않고, 추천을 열기만 해서는 평가나 일정을 변경하지 않아.</p><button type="button" data-desk-go="review">전체 오답·복습 열기</button></section>';
  }
  // V221: counts are preparation evidence only, not readiness scores or enrollment.
  function coursePreparation(courses){
    var rows=(Array.isArray(courses)?courses:[]).filter(function(x){return x&&Array.isArray(x.semesters)&&x.semesters.length&&typeof x.subject==='string'});
    return {total:rows.length,withRecords:rows.filter(function(x){return x.plans>0||x.notes>0||x.reviews>0||x.exams>0}).length,semesters:[1,2].map(function(n){return {sem:n,rows:rows.filter(function(x){return x.semesters.includes(n)})}})};
  }
  function coursePreparationMarkup(courses){
    var v=coursePreparation(courses);
    return '<details class="desk-course-plan"><summary><b>고2 선택과목 준비 공간</b></summary><p class="desk-muted">저장한 선택 계획 '+v.total+'개 과목 중 '+v.withRecords+'개에 현재 확인 가능한 학습 기록이 있어. 실제 수강 확정·학습 완료 여부를 의미하지 않아.</p>'+v.semesters.map(function(s){return '<h4>2학년 '+s.sem+'학기</h4>'+(s.rows.length?'<ul class="desk-note-list">'+s.rows.map(function(x){return '<li><div><b>'+esc(x.subject)+'</b><small>계획 '+x.plans+' · 노트 '+x.notes+' · 미완료 복습 '+x.reviews+' · 예정 시험 '+x.exams+'</small></div><button type="button" data-desk-course-subject="'+esc(x.subject)+'">학습 공간</button></li>'}).join('')+'</ul>':'<p class="desk-muted">선택 계획 미등록</p>')}).join('')+'<p class="desk-muted">기존 기록을 이동하거나 삭제하지 않아. 계획은 향후 7일 및 밀린 항목 기준이야.</p><button type="button" data-desk-go="courses">선택과목 확인·등록</button></details>';
  }
  function subjectWorkspaceMarkup(v,day,bank,transfer,history,historyStore,resources,unitData,repeatData){
    if(!v||!v.row)return '<section class="desk-subject-home" data-desk-section="subject-home"><h2>과목별 공부방</h2><p class="desk-muted">등록된 과목 기록이 아직 없어. 할 일, 노트, 복습 또는 시험을 등록해 봐.</p><button type="button" data-desk-go="courses">고2 선택과목 확인·등록</button></section>';
    var g=v.row,c=g.growth&&g.growth.current;
    var coursePanel=coursePreparationMarkup(v.courses);
    var t=g.tracks||{school:0,suneung:0,both:0,unclassified:0},trackPanel='<div class="desk-study-tracks"><h3>내신·수능 학습 구분</h3><p>내신 '+t.school+'개 · 수능 '+t.suneung+'개 · 공통 '+t.both+'개 · 미분류 '+t.unclassified+'개</p><p class="desk-muted">학습 계획 제목 앞에 [내신], [수능], [공통]을 붙이면 구분돼. 향후 7일과 밀린 계획만 집계하며 시험 성적이나 수능 과목을 추정하지 않아.</p><button type="button" data-desk-go="week">학습 계획 확인</button></div>';
    function list(items,render){return items.length?'<ul class="desk-note-list">'+items.slice(0,5).map(function(x){return '<li>'+render(x)+'</li>'}).join('')+'</ul>'+(items.length>5?'<p class="desk-muted">전체 '+items.length+'개 중 5개 표시</p>':''):'<p class="desk-muted">해당 기록 없음</p>'}
    return '<section class="desk-subject-home" data-desk-section="subject-home"><div class="desk-notebook-head"><h2>과목별 공부방</h2><label>과목 선택 <select data-desk-subject-home-select>'+v.subjects.map(function(x){return '<option value="'+esc(x)+'"'+(x===v.selected?' selected':'')+'>'+esc(x)+'</option>'}).join('')+'</select></label></div>'+
      coursePanel+trackPanel+'<p class="desk-muted">등록된 과목명 기준 · 계획은 향후 7일과 밀린 항목 · 시험은 예정 기록 · 노트와 미완료 복습은 전체 저장 목록 기준</p><div class="desk-learning-metrics"><div><small>최근 7일 집중</small><b>'+(c&&c.focusRecords?c.minutes+'분':'기록 없음')+'</b></div><div><small>미완료 복습</small><b>'+g.reviews.length+'개</b></div><div><small>학습 노트</small><b>'+g.notes.length+'개</b></div></div>'+
      '<div class="desk-subject-home-grid"><article><h3>학습 계획</h3>'+list(g.plans,function(x){return '<b>'+esc(x.title)+'</b><small>'+esc(x.date+' · '+x.reason)+'</small>'+strategyButton(x,day)})+'<button type="button" data-desk-go="week">전체 계획</button></article>'+
      '<article><h3>오답·맞춤 문제</h3>'+list(g.reviews,function(x){return '<b>'+esc(x.title)+'</b><small>'+esc(x.reason)+'</small><button type="button" data-rc-open="'+esc(x.id)+'" data-d="'+esc(day)+'" data-rc-quiz>맞춤 문제</button>'})+'<button type="button" data-desk-go="review">전체 복습</button></article>'+
      '<article><h3>학습 노트</h3>'+list(g.notes,function(x){return '<b>'+esc(x.title)+'</b><small>'+esc(x.date)+'</small>'})+(g.notes.length?'<button type="button" data-desk-subject-notes="'+esc(g.subject)+'">이 과목 노트 보기</button>':'')+'<button type="button" data-diary-ink data-ink-initial-subject="'+esc(g.subject)+'">이 과목 손글씨</button></article>'+
      '<article><h3>시험·성장 기록</h3>'+list(g.exams,function(x){return '<b>'+esc(x.title)+'</b><small>'+esc(x.date+' · '+(x.dday===0?'D-day':'D-'+x.dday)+' · '+x.source)+'</small><small>'+esc(x.portion?'오늘 범위 '+x.portion.from+'~'+x.portion.to+' '+(x.portion.unit||'p.'):'등록 범위 확인 필요')+'</small>'})+
      '<p>'+esc(c&&c.tasks?'최근 7일 계획 완료 '+c.done+'/'+c.tasks:'최근 7일 계획 기록 없음')+'</p><p>최근 보완 개념 '+esc(g.growth?String(g.growth.needs30)+'개':'기록 없음')+'</p><button type="button" data-desk-go="dates">시험·범위 등록</button><button type="button" data-desk-jump="subject-growth">성장 분석</button></article></div>'+resourceMarkup(g.subject,resources)+unitEvidenceMarkup(unitData,day)+repeatedRecallMarkup(repeatData,day)+stagedBankMarkup(bank,questionStage)+transferMarkup(transfer,day)+practiceSetup(g.subject,g.exams)+practiceHistoryMarkup(history,historyStore)+'</section>';
  }
  function coachSessionMarkup(v){
    if(!v)return '';
    var target=function(x){return ['daily-plan','exam-sprint','review','concepts','subject-home'].includes(x)?x:'daily-plan'};
    return '<div class="desk-coach-session"><h3>지금 시작하는 최대 25분 학습</h3><p class="desk-muted">'+esc(v.budget===null?'실제 여유 시간이 있을 때만 이용해.':'가용 시간 추정 '+v.budget+'분 중 '+v.allocated+'분 제안')+' · 제출 및 준비물 확인 시간은 별도야.</p>'+
      (v.checks.length?'<div class="desk-coach-checks"><b>먼저 시간·상태 확인</b>'+v.checks.map(function(x){return '<div>'+esc(x.title)+' · '+esc(x.reason)+' <button type="button" data-desk-jump="'+target(x.target)+'">확인</button></div>'}).join('')+'</div>':'')+
      (v.blocks.length?'<ol>'+v.blocks.map(function(x){return '<li><div><b>'+esc(x.subject?x.subject+' · '+x.title:x.title)+'</b><small>'+esc(x.reason)+' · '+(x.estimated?'제안 시간':'등록 예상 시간')+(x.partial?' · 일부만 시작':'')+'</small></div><strong>'+x.minutes+'분</strong><button type="button" data-desk-jump="'+target(x.target)+'">열기</button></li>'}).join('')+'</ol>':'<p class="desk-muted">배정 가능한 등록 항목이 없어. 일정을 먼저 확인해.</p>')+
      '<p class="desk-muted">타이머는 자동 시작하지 않고 기존 계획·성적·복습 기록을 변경하지 않아.</p></div>';
  }
  function personalCoachMarkup(v){
    if(!v)return '';
    return '<section class="desk-personal-coach" aria-label="흰둥이 개인 맞춤 학습 코치"><div class="desk-notebook-head"><h2>흰둥이 맞춤 학습 코치</h2><small>기기 내 분석 · '+esc(v.day)+'</small></div><p class="desk-muted">등록된 일정과 학습 기록에 기반한 추천이야. 학교 성적이나 실력을 추정하지 않아.</p>'+
      '<div class="desk-learning-metrics"><div><small>최근 7일 집중</small><b>'+(v.activeDays?v.minutes+'분':'기록 없음')+'</b></div><div><small>보완할 복습</small><b>'+v.weakCount+'개</b></div><div><small>최근 30일 연습 기록</small><b>'+(v.practiceAvailable?v.attempts+'회':'확인 불가')+'</b></div></div>'+
      (v.next.length?'<ol class="desk-note-list">'+v.next.map(function(x){return '<li><b>'+esc(x.title)+'</b><small>'+esc(x.reason)+'</small></li>'}).join('')+'</ol>':'<p class="desk-muted">추천할 등록 기록이 없어. 할 일이나 시험 범위를 먼저 등록해 봐.</p>')+
      coachSessionMarkup(v.session)+'<div class="desk-ask-list" aria-label="학습 루틴 시간 선택">'+[10,15,25].map(function(n){return '<button type="button" data-desk-ask="'+n+'분 학습 루틴">'+n+'분 루틴</button>'}).join('')+'</div><p class="desk-muted">시간을 선택하면 흰둥이가 실제 등록 항목으로 다시 배정해. 자동으로 시작하지 않아.</p>'+ '<p class="desk-muted">'+esc(v.budget===null?'오늘 가용 시간 미확인': '오늘 일정 기반 가용 시간 추정 '+v.budget+'분')+' · 추천은 계획을 자동 변경하지 않아.</p><button type="button" data-desk-ask="개인 맞춤 학습 코치">흰둥이에게 분석 요청</button><button type="button" data-desk-ask="시험 연습 결과 분석">시험 연습 분석</button><button type="button" data-desk-ask="오늘 공부 마무리">오늘 공부 마무리</button></section>';
  }
  // V189: rolling equal windows, recorded evidence only; retain existing storage limits.
  var longDays=30;
  function longitudinalGrowth(day,days,p,tasks,reviews,attempts,practiceAvailable){
    if(![7,30,90].includes(days)||!validDay(day))return null;
    p=p||{};var start=plus(day,1-days),previousEnd=plus(start,-1),previousStart=plus(start,-days),subjects=new Map(),weeks=[],step=days===7?1:7;
    // V239: bounded calendar index, shared across tasks, focus, recall and attempts.
    var dateIndex=new Map();for(var date=previousStart;date<=day;date=plus(date,1))dateIndex.set(date,{period:date<start?'previous':'current',week:null});
    function period(d){var x=dateIndex.get(d);return x?x.period:''}
    function bucket(){return {minutes:0,focusRecords:0,active:new Set(),tasks:0,done:0,ratings:0,recovered:0,attempts:0}}
    function group(s){var name=String(s||'').trim()||'과목 미지정';if(!subjects.has(name))subjects.set(name,{subject:name,current:bucket(),previous:bucket()});return subjects.get(name)}
    for(var d=start;d<=day;d=plus(d,step)){var end=plus(d,step-1),w={start:d,end:end>day?day:end,minutes:0,records:0};weeks.push(w);for(var q=d;q<=w.end;q=plus(q,1))dateIndex.get(q).week=w}
    var focus=Array.isArray(p.focus)?p.focus:[],oldest=null,cap=focus.length>=400;focus.forEach(function(f){if(f&&typeof f.date==='string'&&f.date<=day&&(!oldest||f.date<oldest)&&(dateIndex.has(f.date)||validDay(f.date)))oldest=f.date});
    // 90-day prior comparison exceeds existing 112-day retention; cap can truncate shorter periods too.
    var canCompare=days!==90&&!(cap&&(!oldest||oldest>previousStart)),canTrend=!(cap&&(!oldest||oldest>start));
    focus.forEach(function(f){var k=f&&period(f.date),m=Number(f&&f.min);if(!k||!Number.isFinite(m)||m<=0||m>600)return;var b=group(f.subject)[k];b.minutes+=m;b.focusRecords++;b.active.add(f.date);if(k==='current'){var w=dateIndex.get(f.date).week;if(w){w.minutes+=m;w.records++}}});
    var seen=new Set();
    (Array.isArray(tasks)?tasks:[]).forEach(function(x){var k=x&&period(x.date);if(!k||!x.id||seen.has(x.id)||((p.pri||{})[x.id]||{}).st==='no')return;seen.add(x.id);var b=group(x.subject)[k];b.tasks++;if(x.done)b.done++});
    seen.clear();
    (Array.isArray(reviews)?reviews:[]).forEach(function(x){if(!x||!x.id||seen.has(x.id))return;seen.add(x.id);var raw=(p.recall||{})[x.id],h=(Array.isArray(raw)?raw:[]).filter(function(y){return y&&period(y.d)&&['good','meh','bad'].includes(y.r)}).sort(function(a,b){return a.d.localeCompare(b.d)}).slice(-12);['current','previous'].forEach(function(k){var v=h.filter(function(y){return period(y.d)===k});if(!v.length)return;var b=group(x.subject)[k];b.ratings+=v.length;if(v[v.length-1].r==='good'&&v.slice(0,-1).some(function(y){return y.r!=='good'}))b.recovered++})});
    var attemptSeen=new Set();if(practiceAvailable)(Array.isArray(attempts)?attempts:[]).forEach(function(x){if(!x||!Number.isFinite(x.at)||x.at<=0)return;if(typeof x.id==='string'&&x.id){if(attemptSeen.has(x.id))return;attemptSeen.add(x.id)}var d;try{d=new Date(x.at+9*3600000).toISOString().slice(0,10)}catch(e){return}var k=period(d);if(k)group(x.subject)[k].attempts++});
    var totals={current:bucket(),previous:bucket()};
    function output(b){return {minutes:Math.round(b.minutes),focusRecords:b.focusRecords,activeDays:b.active.size,meanActive:b.active.size?Math.round(b.minutes/b.active.size):null,tasks:b.tasks,done:b.done,completion:b.tasks?Math.round(b.done*100/b.tasks):null,ratings:b.ratings,recovered:b.recovered,attempts:practiceAvailable?b.attempts:null}}
    var rows=Array.from(subjects.values()).map(function(g){['current','previous'].forEach(function(k){var b=g[k],a=totals[k];['minutes','focusRecords','tasks','done','ratings','recovered','attempts'].forEach(function(n){a[n]+=b[n]});b.active.forEach(function(d){a.active.add(d)})});return {subject:g.subject,current:output(g.current),previous:output(g.previous),minuteDelta:canCompare&&g.current.focusRecords&&g.previous.focusRecords?Math.round(g.current.minutes-g.previous.minutes):null}});
    rows.sort(function(a,b){return b.current.minutes-a.current.minutes||b.current.tasks-a.current.tasks||a.subject.localeCompare(b.subject,'ko')});
    weeks.forEach(function(w){w.minutes=Math.round(w.minutes)});
    return {days:days,start:start,end:day,previousStart:previousStart,previousEnd:previousEnd,current:output(totals.current),previous:output(totals.previous),minuteDelta:canCompare&&totals.current.focusRecords&&totals.previous.focusRecords?Math.round(totals.current.minutes-totals.previous.minutes):null,canCompare:canCompare,canTrend:canTrend,cap:cap,practiceAvailable:!!practiceAvailable,rows:rows,weeks:weeks};
  }
  function longitudinalMarkup(v){
    if(!v)return '';
    var c=v.current,peak=Math.max(1,...v.weeks.map(function(w){return w.minutes})),time=function(b){return b.focusRecords?b.minutes+'분':'기록 없음'};
    return '<section class="desk-long-growth" aria-label="장기 학습 성장"><div class="desk-notebook-head"><h2>장기 학습 성장</h2><small>등록 기록 기준</small></div><div class="desk-periods" role="group" aria-label="장기 분석 기간">'+[7,30,90].map(function(n){return '<button type="button" data-desk-long-days="'+n+'" aria-pressed="'+(n===v.days)+'">'+n+'일</button>'}).join('')+'</div><p class="desk-muted">'+esc(v.start)+' ~ '+esc(v.end)+'</p>'+
    '<div class="desk-learning-metrics"><div><small>등록 집중</small><b>'+time(c)+'</b></div><div><small>계획 현재 완료율</small><b>'+(c.completion===null?'미등록':c.completion+'%')+'</b></div><div><small>기기 시험 연습</small><b>'+(c.attempts===null?'확인 불가':c.attempts+'회')+'</b></div></div>'+
    '<p>집중 기록일 '+c.activeDays+'/'+v.days+'일 · 기록 있는 날 평균 '+(c.meanActive===null?'기록 없음':c.meanActive+'분')+' · 계획 '+c.done+'/'+c.tasks+'개 · 복습 평가 '+c.ratings+'회 · 같은 기간 내 보완 후 잘 앎 '+c.recovered+'개</p>'+
    '<p class="desk-muted">'+esc(v.minuteDelta===null?(v.canCompare?'직전 동일 기간 비교 기록 부족':'기존 기록 보존 한도로 직전 기간 비교 제한'):'직전 동일 기간 등록 집중 대비 '+(v.minuteDelta>0?'+':'')+v.minuteDelta+'분')+'</p>'+
    '<div class="desk-long-trend" aria-label="기간별 등록 집중시간">'+v.weeks.map(function(w){return '<div><small>'+esc(w.start.slice(5))+'~'+esc(w.end.slice(5))+'</small><span class="desk-long-track"><i style="width:'+Math.round(w.minutes/peak*100)+'%"></i></span><b>'+ (w.records?w.minutes+'분':'기록 없음')+'</b></div>'}).join('')+'</div>'+
    (!v.canTrend?'<p class="desk-muted">400건 보존 제한으로 선택 기간 일부 기록이 누락될 수 있어.</p>':'')+
    (v.rows.length?'<h3>과목별 기록</h3><div class="desk-long-subjects">'+v.rows.slice(0,20).map(function(x){var b=x.current;return '<article><b>'+esc(x.subject)+'</b><small>집중 '+time(b)+' · 계획 '+b.done+'/'+b.tasks+' · 평가 '+b.ratings+'회 · 보완 후 잘 앎 '+b.recovered+'개</small><small>시험 연습 '+(b.attempts===null?'확인 불가':b.attempts+'회')+' · 집중 변화 '+(x.minuteDelta===null?'비교 없음':(x.minuteDelta>0?'+':'')+x.minuteDelta+'분')+'</small></article>'}).join('')+'</div>':'<p class="desk-muted">등록한 학습 기록이 없어.</p>')+
    '<p class="desk-muted">최근 16주·400건 집중 기록, 복습 항목별 최근 12회, 기기 시험 연습 최대 60회 기준. 완료율은 현재 저장 상태이며, 기록 없음은 공부를 하지 않았다는 뜻이 아니야. 실제 성적이나 정답률을 추정하지 않아.</p></section>';
  }
  // V193: per-render memoization only; data is discarded after sync.
  function memoRange(read,initial){
    var ranges=new Map();
    if(initial&&initial.start&&initial.end)ranges.set(initial.start+'|'+initial.end,initial);
    return function(r){if(!r||!r.start||!r.end)return read(r);var key=r.start+'|'+r.end;if(!ranges.has(key))ranges.set(key,read(r));return ranges.get(key)}
  }
  function sharedStudyData(day){
    var notes=[],portions=[],coursePlan=null,history={entries:[],bad:0,count:0,available:false};
    try{if(window.FC_NOTES&&FC_NOTES.diaryIndex)notes=FC_NOTES.diaryIndex()}catch(e){}
    try{if(window.FC_PLANNER&&FC_PLANNER.portions)portions=FC_PLANNER.portions()}catch(e){}
    try{history=practiceEntries(localStorage)}catch(e){}
    try{if(window.FC_PATH&&FC_PATH.load)coursePlan=(FC_PATH.load()||{}).plan||null}catch(e){}
    return {notes:notes,portions:portions,coursePlan:coursePlan,exams:examDashboard(day,typeof state!=='undefined'?state.dates:[],portions),history:history}
  }
  var notebookKeys=new WeakMap(),libraryKeys=new WeakMap();
  function drawNotebook(content,day,planner,model,shared){
    var chosen=selectedDate||day, week=weeklySummary(chosen,planner,typeof state!=='undefined'&&Array.isArray(state.tasks)?weeklyTaskReader(state.tasks,planner):readModel), m=chosen===day?model:readModel(chosen);
    var history=(planner.days||{})[chosen], el=content.querySelector('.desk-notebook');
    var snapshot=null;try{if(window.SHIRO_STUDY&&SHIRO_STUDY.dashboardInsights)snapshot=SHIRO_STUDY.dashboardInsights(shared.portions,shared.coursePlan);if(snapshot&&snapshot.day!==day)snapshot=null}catch(e){snapshot=null}
    var insights=null,currentInsights=null,period=null,readPeriod=null;try{
      if(window.SHIRO_STUDY&&SHIRO_STUDY.learningInsights){
        currentInsights=snapshot?snapshot.current:SHIRO_STUDY.learningInsights();
        if(SHIRO_STUDY.learningPeriod)period=SHIRO_STUDY.learningPeriod(day,studyPeriod);
        readPeriod=memoRange(function(r){return SHIRO_STUDY.learningInsights(r)},currentInsights);
        insights=studyPeriod==='최근7일'?currentInsights:period?readPeriod(period):currentInsights;
      }
    }catch(e){}
    var growth=null;try{if(window.SHIRO_STUDY&&SHIRO_STUDY.learningInsights)growth=growthReport(day,planner,typeof state!=='undefined'?state.tasks:[],readPeriod||function(r){return SHIRO_STUDY.learningInsights(r)})}catch(e){}
    var daily=snapshot?snapshot.daily:null;try{if(!snapshot&&window.SHIRO_STUDY&&SHIRO_STUDY.dailyPlan)daily=SHIRO_STUDY.dailyPlan()}catch(e){}
    var concepts=snapshot?snapshot.concepts:null;try{if(!snapshot&&window.SHIRO_STUDY&&SHIRO_STUDY.conceptInsights)concepts=SHIRO_STUDY.conceptInsights()}catch(e){}
    var sprint=snapshot?snapshot.sprint:null;try{if(!snapshot&&window.SHIRO_STUDY&&SHIRO_STUDY.examSprintInsights)sprint=SHIRO_STUDY.examSprintInsights()}catch(e){}
    var reviewRows=null;try{if(window.FC_PLANNER&&FC_PLANNER.again)reviewRows=reviewDeskData(FC_PLANNER.again(),planner.recall,day)}catch(e){}
    var coach=coachModel(day,model,daily,currentInsights,concepts,reviewRows,sprint,planner,growth),subjectGrowth=snapshot?snapshot.subject:null;
    try{if(!snapshot&&window.SHIRO_STUDY&&SHIRO_STUDY.subjectGrowthInsights)subjectGrowth=SHIRO_STUDY.subjectGrowthInsights()}catch(e){}
    var weeklyStrategy=snapshot?snapshot.weekly:null;try{if(!snapshot&&window.SHIRO_STUDY&&SHIRO_STUDY.weeklyStrategyInsights)weeklyStrategy=SHIRO_STUDY.weeklyStrategyInsights()}catch(e){}
    var subjectHome=null;try{
      subjectHome=subjectWorkspaceModel(day,subjectWorkspace,weeklyStrategy,subjectGrowth,shared.notes,typeof state!=='undefined'?state.reviews:[],shared.exams,sprint,shared.coursePlan);
      subjectWorkspace=subjectHome.selected;
    }catch(e){}
    var bank=null;try{if(subjectHome&&subjectHome.selected&&window.FC_RECALL&&FC_RECALL.questionBank)bank=FC_RECALL.questionBank(subjectHome.selected)}catch(e){}
    var transfer=null;try{if(subjectHome&&subjectHome.selected&&window.FC_RECALL&&FC_RECALL.transferBank)transfer=FC_RECALL.transferBank(subjectHome.selected)}catch(e){}
    var historyStore=shared.history,practiceHistory=null;try{if(subjectHome&&subjectHome.selected)practiceHistory=practiceAnalysis(historyStore.entries,subjectHome.selected)}catch(e){}
    var personalCoach=null;try{if(window.SHIRO_STUDY&&SHIRO_STUDY.personalCoachInsights)personalCoach=SHIRO_STUDY.personalCoachInsights(snapshot,{available:historyStore.available,subjects:historyStore.available?practiceCoachSummary(historyStore.entries,day):[],bad:historyStore.bad})}catch(e){}
    var resources=null;try{if(subjectHome&&subjectHome.selected)resources={books:window.FC_BOOKS&&FC_BOOKS.subjectIndex?FC_BOOKS.subjectIndex(subjectHome.selected):null,ink:window.FC_DIARY_INK&&FC_DIARY_INK.subjectIndex?FC_DIARY_INK.subjectIndex(subjectHome.selected):null}}catch(e){}
    var longGrowth=longitudinalGrowth(day,longDays,planner,state.tasks,state.reviews,historyStore.entries,historyStore.available);
    var unitData=subjectHome&&subjectHome.selected?unitEvidence(day,subjectHome.selected,shared.notes,state.reviews,planner):null;
    var repeatData=subjectHome&&subjectHome.selected?repeatedRecall(day,subjectHome.selected,state.reviews,planner,unitData):null;
    var data=JSON.stringify([repeatData,unitData,longGrowth,resources,personalCoach,practiceHistory,historyStore.bad,historyStore.available,transfer,bank,questionStage,bankTrack,subjectHome,weeklyStrategy,subjectGrowth,coach,sprint,concepts,daily,growth,reviewRows,chosen,day,week,history,m?m.tasks.map(function(x){return [x.id,x.title,x.subject,x.done]}):null,m?m.due.length:null,recommendation(model),insights,currentInsights&&currentInsights.pending.length,studyPeriod]);
    if(el&&notebookKeys.get(el)===data)return;
    if(!el){el=document.createElement('section');el.className='desk-notebook';el.setAttribute('aria-label','다이어리 기록과 학습 비서');content.insertBefore(el,content.querySelector('.tf-layout'))}
    var oldDisclosures=bankDisclosureState(el)||bankMemory;
    notebookKeys.set(el,data);
    var goals=week.goals.map(function(r){return '<li><span aria-label="'+(r.st==='done'?'완료':'미완료')+'">'+(r.st==='done'?'✓':'○')+'</span> '+esc(r.title)+'</li>'}).join('');
    var historyHtml='';
    if(chosen!==day){
      var tasks=m?m.tasks.map(function(x){return '<li><span aria-label="'+(x.done?'완료':'미완료')+'">'+(x.done?'✓':'○')+'</span> '+esc(x.title)+(x.subject?' <small>'+esc(x.subject)+'</small>':'')+'</li>'}).join(''):'';
      var fields=[['오늘 잘한 것','good'],['내일 바꿀 것','change'],['내일 첫 할 일','a1']];
      historyHtml='<section class="desk-day-page"><div class="desk-notebook-head"><h2>'+esc(labelDay(chosen))+' '+(chosen<day?'기록':'계획')+'</h2><button type="button" data-desk-date="'+day+'">오늘로</button></div><p class="desk-muted">선택 날짜의 손글씨를 직접 열 수 있어.</p><button type="button" data-diary-ink data-ink-initial-date="'+esc(chosen)+'">이 날짜 손글씨 열기</button>'+
        '<p class="desk-muted">등록된 할 일 기준 · 읽기 전용'+(chosen<day?' · 과거 시간표는 현재 반복 일정으로 재구성하지 않음':'')+'</p>'+
        (tasks?'<ul class="desk-note-list">'+tasks+'</ul>':'<p class="desk-muted">'+(m?'이 날짜에 등록된 할 일이 없어.':'기록을 불러오지 못했어.')+'</p>')+
        (history?'<dl class="desk-reflection-read">'+fields.filter(function(x){return history[x[1]]}).map(function(x){return '<dt>'+esc(x[0])+'</dt><dd>'+esc(history[x[1]])+'</dd>'}).join('')+'</dl>':'<p class="desk-muted">저장된 하루 마무리 기록 없음</p>')+'</section>';
    }
    var periodOptions=[['최근7일','최근 7일'],['이번주','이번 주'],['이번달','이번 달'],['지난달','지난달']];
    var periodName=period?period.label:'최근 7일',range=insights?Math.round((Date.parse(insights.end)-Date.parse(insights.start))/86400000)+1:7;
    var dailyTrend=insights&&Array.isArray(insights.daily)?insights.daily:[],peak=Math.max(1,...dailyTrend.map(function(x){return x.min}));
    var graph=dailyTrend.length?'<div class="desk-trend" role="group" aria-label="날짜별 등록 집중 시간">'+dailyTrend.map(function(x){return '<div class="desk-trend-day" title="'+esc(x.date+' '+x.min+'분')+'" aria-label="'+esc(x.date+' '+x.min+'분')+'"><span class="desk-trend-bar"><i style="height:'+Math.round(x.min/peak*100)+'%"></i></span><small>'+Number(x.date.slice(8))+'</small></div>'}).join('')+'</div>':'';
    var learning=insights?'<section class="desk-learning"><div class="desk-notebook-head"><h2>'+esc(periodName)+' 학습 기록</h2><button type="button" data-desk-go="stats">전체 기록</button></div><div class="desk-periods" aria-label="학습 기록 기간">'+periodOptions.map(function(x){return '<button type="button" data-desk-period="'+x[0]+'" aria-pressed="'+(studyPeriod===x[0])+'">'+x[1]+'</button>'}).join('')+'</div><p class="desk-muted">'+esc(insights.start)+' ~ '+esc(insights.end)+'</p><div class="desk-learning-metrics"><div><small>등록된 집중 시간</small><b>'+Math.floor(insights.minutes/60)+'시간 '+insights.minutes%60+'분</b></div><div><small>공부 시간 기록일</small><b>'+insights.activeDays+' / '+range+'일</b></div><div><small>현재 미완료 복습</small><b>'+(currentInsights?currentInsights.pending.length:0)+'개</b></div></div>'+
      graph+(insights.subjects.length?'<ul class="desk-note-list">'+insights.subjects.slice(0,6).map(function(x){return '<li>'+esc(x.subject)+' <small>'+x.min+'분</small><progress max="'+Math.max(1,insights.minutes)+'" value="'+x.min+'" aria-label="'+esc(x.subject)+' 집중 시간 비중"></progress></li>'}).join('')+'</ul>':'<p class="desk-muted">등록된 집중 시간 없음</p>')+
      '<p class="desk-muted">타이머·직접 입력 기록만 집계. 실제 전체 공부 시간이나 성적을 추정하지 않아.</p><div class="desk-ask-list"><button type="button" data-desk-ask="복습 추천">복습 추천 받기</button><button type="button" data-desk-ask="최근 7일 공부시간">흰둥이 7일 분석</button></div></section>':'';
    var reviewPanel='<section class="desk-review-queue" data-desk-section="review"><div class="desk-notebook-head"><h2>오답·기억 확인</h2><button type="button" data-desk-go="review">전체 복습</button></div>'+
      (reviewRows?'<div class="desk-review-counts"><span>오늘까지 미완료 <b>'+reviewRows.length+'개</b></span><span>밀린 복습 <b>'+reviewRows.filter(function(x){return x.overdue}).length+'개</b></span></div>'+
        (reviewRows.length?'<ul class="desk-note-list">'+reviewRows.slice(0,5).map(function(x){
          return '<li><div class="desk-review-row"><div><b>'+esc(x.subject)+' · '+esc(x.title)+'</b><small>'+esc(x.overdue?x.date+' 예정 · 밀림':'오늘 예정')+' · '+esc(x.last)+'</small></div><button type="button" data-rc-open="'+esc(x.id)+'" data-d="'+esc(x.date)+'">기억 확인</button></div></li>';
        }).join('')+'</ul>':'<p class="desk-muted">오늘까지 예정된 미완료 복습이 없어. 새로 헷갈린 내용을 복습 목록에 추가해 봐.</p>')+
        (reviewRows.length>5?'<p class="desk-muted">오래 밀린 순서로 5개 표시 · 전체 복습에서 나머지 확인</p>':''):'<p class="desk-muted">복습 자료를 아직 확인하지 못했어.</p>')+
      '<p class="desk-muted">노트를 덮고 답한 후 잘 앎·헷갈림·모름을 고르면 기존 복습 일정이 자동 조정돼. 결과는 자기 평가이며 시험 성적을 의미하지 않아.</p></section>';
    var mins=function(n){return Math.floor(n/60)+'시간 '+n%60+'분'};
    var signed=function(n){return (n>0?'+':n<0?'−':'')+Math.abs(n)+'분'};
    var report='';
    if(growth){
      var c=growth.counts,pc=growth.priorCounts,rt=c.ratings.good+c.ratings.meh+c.ratings.bad,pt=pc.ratings.good+pc.ratings.meh+pc.ratings.bad;
      var compare=growth.compareDaysNow>0&&growth.compareDaysPrev>0;
      report='<section class="desk-growth" data-desk-section="growth"><div class="desk-notebook-head"><h2>월간 학습 성장 보고서</h2><small>저장된 기록 기준</small></div>'+
        '<p class="desk-muted">'+esc(growth.ranges.current.start)+' ~ '+esc(day)+' · 오늘 포함</p><div class="desk-learning-metrics"><div><small>이번 달 집중 기록</small><b>'+mins(growth.now)+'</b></div><div><small>등록된 할 일 완료</small><b>'+c.done+' / '+c.total+'</b></div><div><small>하루 기록 작성</small><b>'+c.reflect+'일</b></div></div>'+
        '<h3>지난달 같은 기간과 비교</h3><p class="desk-muted">'+esc(growth.ranges.previous.start)+' ~ '+esc(growth.ranges.previous.end)+' / '+esc(growth.ranges.equalCurrent.start)+' ~ '+esc(growth.ranges.equalCurrent.end)+'</p>'+
        '<p>지난달 '+mins(growth.comparePrev)+' → 이번 달 '+mins(growth.compareNow)+(compare?' · '+signed(growth.compareNow-growth.comparePrev):' · 양쪽 기간 기록이 있어야 변화량을 판단할 수 있어.')+'</p>'+
        (growth.subjects.length?'<table class="desk-growth-table"><thead><tr><th>과목</th><th>지난달</th><th>이번 달</th><th>차이</th></tr></thead><tbody>'+growth.subjects.slice(0,12).map(function(x){return '<tr><th scope="row">'+esc(x.subject)+'</th><td>'+x.previous+'분</td><td>'+x.current+'분</td><td>'+(compare?signed(x.current-x.previous):'—')+'</td></tr>'}).join('')+'</tbody></table>':'<p class="desk-muted">비교할 과목별 집중 기록 없음</p>')+
        '<h3>주간 목표와 복습 기록</h3><p>이번 달 시작한 주의 목표 '+c.goalsDone+' / '+c.goals+' 완료'+(c.goals?' ('+Math.round(c.goalsDone/c.goals*100)+'%)':' · 목표 미등록')+'</p>'+
        '<p>복습 자기평가 '+rt+'회 · 잘 앎 '+c.ratings.good+' · 헷갈림 '+c.ratings.meh+' · 모름 '+c.ratings.bad+'</p>'+
        '<p class="desk-muted">지난달 같은 기간 자기평가 '+pt+'회 (잘 앎 '+pc.ratings.good+' · 헷갈림 '+pc.ratings.meh+' · 모름 '+pc.ratings.bad+'). 복습 기록은 항목별 최근 12회만 보존되며, 할 일·목표는 현재 저장 상태야. 기록량 변화는 성적이나 실력의 변화가 아니야.</p></section>';
    }
    var dailyPanel='';
    if(daily&&Array.isArray(daily.rows)&&Array.isArray(daily.first)){
      dailyPanel='<section class="desk-daily-plan" data-desk-section="daily-plan"><div class="desk-notebook-head"><h2>오늘의 맞춤 공부 순서</h2><small>등록된 학습 기록 기준</small></div>'+
        '<div class="desk-learning-metrics"><div><small>추천 대상</small><b>'+daily.rows.length+'개</b></div><div><small>예상 공부 분량</small><b>'+daily.minutes+'분</b></div><div><small>남은 가용 시간 추정</small><b>'+(daily.free===null?'미확인':daily.free+'분')+'</b></div></div>'+
        (daily.allocation&&daily.allocation.subjects.length?'<h3>과목별 시간 배분</h3><table class="desk-growth-table"><thead><tr><th scope="col">과목</th><th scope="col">예상 분량</th><th scope="col">배정 제안</th></tr></thead><tbody>'+daily.allocation.subjects.map(function(g){return '<tr><th scope="row">'+esc(g.subject)+'</th><td>'+g.requested+'분</td><td>'+(g.allocated===null?'미확인':g.allocated+'분')+'</td></tr>'}).join('')+'</tbody></table><p class="desk-muted">'+(daily.allocation.remaining===null?'가용 시간을 확인한 뒤 배정해 줘.':'배정 후 남은 시간 '+daily.allocation.remaining+'분. 등록된 우선순위 순으로 배정했어.')+' 제출 시각과 휴식은 별도로 확인하고 실제 시간표를 자동 변경하지 않아.</p>':'')+
        (daily.unknown?'<p class="desk-muted">소요 시간 미등록 제출 일정 '+daily.unknown+'개는 분량 합계에서 제외했어.</p>':'')+
        (daily.over?'<p class="desk-plan-warning">예상 공부 분량이 남은 가용 시간보다 많아. 마감부터 확인하고 긴 공부는 나눠서 진행해.</p>':'')+
        (daily.first.length?'<ol class="desk-plan-list">'+daily.first.map(function(x){
          return '<li><div><b>'+esc(x.title)+'</b><small>'+esc(x.reason)+' · '+(x.min===null?'시간 미등록':x.min+'분 '+(x.estimated?'기본 예상':'등록 예상'))+'</small></div><button type="button" data-desk-'+(x.type==='review'?'jump="review"':x.type==='exam'?'jump="exam"':x.type==='deadline'?'go="dates"':'jump="tasks"')+'>확인</button></li>';
        }).join('')+'</ol>':'<p class="desk-muted">등록된 미완료 학습 계획이 없어. 필요한 공부 한 가지를 추가해 봐.</p>')+
        (daily.rows.length>3?'<p class="desk-muted">우선 3개 표시 · 나머지 '+(daily.rows.length-3)+'개는 기존 할 일·시험·복습 메뉴에서 확인.</p>':'')+
        '<div class="desk-ask-list"><button type="button" data-desk-go="focus">집중 시작</button><button type="button" data-desk-ask="오늘 뭐부터 해야 해?">흰둥이에게 확인</button><button type="button" data-desk-ask="과목별 학습시간 배분">시간 배분 설명</button></div><p class="desk-muted">가용 시간은 학교·학원·이동·생활 일정에 따른 추정치야. 공부시간은 계획용이며, 등록된 일정이나 학습 기록을 자동 변경하지 않아.</p></section>';
    }
    var conceptPanel='';
    if(concepts&&Array.isArray(concepts.items)&&Array.isArray(concepts.subjects)){
      conceptPanel='<section class="desk-concepts" data-desk-section="concepts"><div class="desk-notebook-head"><h2>보완할 개념</h2><small>최근 30일 · 복습 자기평가</small></div><div class="desk-learning-metrics"><div><small>다시 확인할 개념</small><b>'+concepts.items.length+'개</b></div><div><small>어려웠다가 잘 앎</small><b>'+concepts.improved+'개</b></div><div><small>최근 평가 미기록</small><b>'+concepts.unrated+'개</b></div></div>'+
      (concepts.subjects.length?'<table class="desk-growth-table"><thead><tr><th>과목</th><th>보완</th><th>평가함</th><th>미기록</th></tr></thead><tbody>'+concepts.subjects.slice(0,12).map(function(x){return '<tr><th scope="row">'+esc(x.subject)+'</th><td>'+x.needs+'</td><td>'+x.rated+'</td><td>'+x.unrated+'</td></tr>'}).join('')+'</tbody></table>':'<p class="desk-muted">등록된 미완료 복습 항목이 없어.</p>')+
      causeSummary(concepts)+
      (concepts.items.length?'<ul class="desk-note-list">'+concepts.items.slice(0,5).map(function(x){return '<li><div class="desk-review-row"><div><b>'+esc(x.subject)+' · '+esc(x.title)+'</b><small>'+esc(x.rating==='bad'?'모름':'헷갈림')+' · '+esc(x.date)+' · 최근 '+x.difficult+'/'+x.checks+'회 어려움</small>'+causeAdvice(x)+'</div><button type="button" data-rc-open="'+esc(x.id)+'" data-d="'+esc(day)+'">기억 확인</button><button type="button" data-rc-open="'+esc(x.id)+'" data-d="'+esc(day)+'" data-rc-quiz>맞춤 문제</button></div></li>'}).join('')+'</ul>':'<p class="desk-muted">'+(concepts.checks?'최근 평가에서 다시 확인할 개념으로 표시된 항목이 없어.':'최근 평가 기록이 없어. 기억 확인부터 시작해 봐.')+'</p>')+
      (concepts.items.length>5?'<p class="desk-muted">우선 5개 표시 · 전체 복습에서 다른 항목 확인</p>':'')+
      '<div class="desk-ask-list"><button type="button" data-desk-ask="취약 개념">흰둥이에게 개념 확인</button><button type="button" data-desk-go="review">전체 복습</button></div><p class="desk-muted">'+esc(concepts.from)+' ~ '+esc(concepts.end)+' · 미완료 복습 항목별 최근 최대 12회 저장 이력. 자기평가이며 성적이나 과목 실력을 판정하지 않아. 평가가 없으면 취약으로 분류하지 않아.</p></section>';
    }
    var quizPanel='';
    if(concepts&&Array.isArray(concepts.items)&&Array.isArray(reviewRows)){
      var candidates=[],used=new Set();
      concepts.items.concat(reviewRows).forEach(function(x){if(x&&x.id&&!used.has(x.id)){used.add(x.id);candidates.push(x)}});
      quizPanel='<section class="desk-quiz" data-desk-section="quiz"><div class="desk-notebook-head"><h2>오늘의 맞춤 문제</h2><small>노트 기반 · 보완 개념 우선</small></div>'+
      (candidates.length?'<ul class="desk-note-list">'+candidates.slice(0,3).map(function(x){return '<li><div class="desk-review-row"><div><b>'+esc(x.subject||'과목 미지정')+' · '+esc(x.title||'복습')+'</b><small>'+esc(x.rating?'최근 자기평가에서 보완 필요':'예정 복습')+'</small></div><button type="button" data-rc-open="'+esc(x.id)+'" data-d="'+esc(day)+'" data-rc-quiz>문제 풀기</button></div></li>'}).join('')+'</ul>':'<p class="desk-muted">추천할 복습 항목이 없어. 전체 복습에서 먼저 개념을 등록해 줘.</p>')+
      '<p class="desk-muted">각 항목에서 명확한 용어 정의가 있을 때 최대 3문제를 출제해. 자료가 부족하면 기존 회상 질문을 보여줘. 기록된 노트와 비교하는 연습이며 정답의 학술적 검증이나 시험 점수 예측은 아니야.</p></section>';
    }
    var sprintPanel='';
    if(sprint&&Array.isArray(sprint.rows)){
      sprintPanel='<section class="desk-exam-sprint" data-desk-section="exam-sprint"><div class="desk-notebook-head"><h2>시험 직전 집중 복습</h2><small>오늘 ~ 7일 이내</small></div>'+
      (sprint.rows.length?'<div class="desk-sprint-list">'+sprint.rows.slice(0,7).map(function(x){
        return '<section class="desk-sprint-item"><div class="desk-notebook-head"><h3>'+esc(x.title)+'</h3><b>'+esc(x.dday===0?'D-day':'D-'+x.dday)+'</b></div><small>'+esc(x.date)+' · '+esc(x.source)+' · '+esc(x.stage)+'</small><p>'+esc(x.advice)+'</p>'+
          (x.quick?'<h4>여유가 있을 때 '+x.quick.minutes+'분 압축 복습</h4><ol class="desk-plan-list">'+x.quick.steps.map(function(s){return '<li><div><b>'+esc(s.text)+'</b><small>'+s.minutes+'분</small></div></li>'}).join('')+'</ol><p class="desk-muted">시험 시각과 실제 범위를 먼저 확인하고 시간이 부족하면 생략해.</p>':'')+
          (x.range?'<p>등록 범위 '+esc(x.range.from)+'~'+esc(x.range.to)+' '+esc(x.range.unit)+' · 남은 '+esc(x.range.remaining)+' '+esc(x.range.unit)+'</p>':'<p class="desk-muted">등록 범위 미확인 · 실제 시험 범위 확인 필요</p>')+
          (x.preparation?'<div class="desk-exam-preparation"><p>등록 범위 진도 '+(x.preparation.covered===null?'미기록':x.preparation.covered+'/'+x.preparation.total+' · '+x.preparation.percent+'%')+'</p>'+(x.preparation.covered===null?'':'<progress max="'+x.preparation.total+'" value="'+x.preparation.covered+'" aria-label="등록 시험 범위 진도"></progress>')+'<small>등록한 진도 기준 · 이해도나 예상 성적이 아님</small></div>':'')+
          (x.portion?'<p>오늘 분량 '+esc(x.portion.from)+'~'+esc(x.portion.to)+' '+esc(x.portion.unit)+(x.portion.done?' · 완료 기록':'')+'</p>':'')+
          (x.reviews.length?'<ul class="desk-note-list">'+x.reviews.slice(0,3).map(function(r){return '<li><div class="desk-review-row"><div><b>'+esc(r.title)+'</b><small>'+esc(r.reason)+'</small></div><button type="button" data-rc-open="'+esc(r.id)+'" data-d="'+esc(day)+'" data-rc-quiz>다시 풀기</button></div></li>'}).join('')+'</ul>':'<p class="desk-muted">같은 과목의 보완·예정 복습 기록 없음.</p>')+
          (x.reviews.length>3?'<p class="desk-muted">같은 과목 '+x.reviews.length+'개 중 우선 3개 표시</p>':'')+'</section>';
      }).join('')+'</div>':'<p class="desk-muted">7일 이내 등록된 미완료 시험·시험 과목이 없어. 학교 일정과 실제 시험 범위를 확인해 줘.</p>')+
      (sprint.rows.length>7?'<p class="desk-muted">가까운 시험 7개 표시 · 전체 시험 '+sprint.rows.length+'개</p>':'')+
      (Array.isArray(sprint.recent)&&sprint.recent.length?'<div class="desk-exam-preparation"><h3>시험 후 기록 확인 · 최근 7일</h3><ul class="desk-note-list">'+sprint.recent.slice(0,5).map(function(x){return '<li><div><b>'+esc(x.title)+'</b><small>'+esc(x.date)+' · '+(x.done?'완료 기록':'날짜 경과 · 완료 미확인')+'</small></div></li>'}).join('')+'</ul><p class="desk-muted">실제 시험지와 오답을 확인해 줘. 남은 시험이 있으면 계속 우선해.</p></div>':'')+
      '<div class="desk-ask-list"><button type="button" data-desk-go="dates">시험 일정·범위</button><button type="button" data-desk-ask="시험 직전 복습">흰둥이에게 확인</button></div><p class="desk-muted">과목명이 정확히 같은 복습만 연결해. 실제 시험 범위 포함 여부는 직접 확인해 줘. 학교 공지만으로 과목·범위를 추정하지 않아.</p></section>';
    }
    el.innerHTML=historyHtml+coachMarkup(coach)+subjectWorkspaceMarkup(subjectHome,day,bank,transfer,practiceHistory,historyStore,resources,unitData,repeatData)+personalCoachMarkup(personalCoach)+weeklyStrategyMarkup(weeklyStrategy)+dailyPanel+sprintPanel+conceptPanel+quizPanel+'<div class="desk-notebook-grid"><section class="desk-week-goals"><div class="desk-notebook-head"><h2>'+esc(week.start.slice(5).replace('-','/'))+' ~ '+esc(week.end.slice(5).replace('-','/'))+' 주간 목표</h2><button type="button" data-desk-go="week">주간 계획</button></div>'+
      '<p class="desk-muted">목표 '+week.goalsDone+' / '+week.goals.length+' 완료 · 주간 할 일 '+(week.recorded===7?week.done+' / '+week.total+' 완료':'확인 필요')+'</p>'+
      (goals?'<ul class="desk-note-list">'+goals+'</ul>':'<p class="desk-muted">저장된 주간 목표가 없어. 주간 계획에서 3개 이내로 정해 봐.</p>')+'</section>'+
      '<section class="desk-assistant"><div class="desk-notebook-head"><h2>흰둥이 학습 비서</h2><small>공부방 기록 기반</small></div><p>'+esc(recommendation(model))+'</p><div class="desk-ask-list"><button type="button" data-desk-ask="오늘 뭐부터 해야 해?">오늘 뭐부터?</button><button type="button" data-desk-ask="시험일정">시험 일정</button><button type="button" data-desk-ask="학원은?">학원 일정</button><button type="button" data-desk-ask="오늘 할 일">할 일 확인</button></div><small class="desk-muted">질문을 누르면 흰둥이가 답해. 개인 기록은 자동으로 외부 AI에 전송하지 않아.</small></section></div>'+reviewPanel+learning+subjectGrowthMarkup(subjectGrowth)+longitudinalMarkup(longGrowth)+report;
    restoreBankDisclosures(el,oldDisclosures);
    bankMemory=bankDisclosureState(el);
  }


  /* V155/V156 — reuse saved notes and exam planning; no new database or automatic AI upload. */
  function monthDates(day){
    var first=day.slice(0,7)+'-01', offset=(new Date(first+'T12:00:00Z').getUTCDay()+6)%7;
    var end=new Date(Date.UTC(Number(day.slice(0,4)),Number(day.slice(5,7)),0)).getUTCDate();
    return Array.from({length:Math.ceil((offset+end)/7)*7},function(_,i){return plus(first,i-offset)});
  }
  // V162: favorites contain only note IDs and remain on this device.
  var favoriteKey='fc-diary-favorites-v1';
  function readFavorites(){try{var a=JSON.parse(localStorage.getItem(favoriteKey)||'[]');return Array.isArray(a)?a.filter(function(x){return typeof x==='string'&&x.length<=200}).slice(0,500):[]}catch(e){return []}}
  function toggleFavorite(ids,id){return ids.includes(id)?ids.filter(function(x){return x!==id}):ids.length<500?ids.concat(id):ids}
  function noteFolders(notes,favorites){
    var map=new Map(),marked=0;
    notes.forEach(function(n){map.set(n.subject,(map.get(n.subject)||0)+1);if(favorites.includes(n.id))marked++});
    return {all:notes.length,marked:marked,subjects:Array.from(map.entries()).sort(function(a,b){return a[0].localeCompare(b[0],'ko')})};
  }
  function filteredNotes(items,subject,q){
    q=String(q||'').trim().toLowerCase();
    return items.filter(function(n){return (!subject||n.subject===subject)&&(!q||[n.subject,n.topic,n.summary,n.date].join(' ').toLowerCase().includes(q))})
      .sort(function(a,b){return b.date.localeCompare(a.date)||b.id.localeCompare(a.id)});
  }
  // Monthly cells use the same task inclusion rule as the Today model.
  // One pass over tasks/notes, without building 35–42 full daily schedules.
  function monthCellFacts(dates,tasks,pri,notes,days,focus,todayDate){
    var counts=Object.create(null);
    dates.forEach(function(d){counts[d]={date:d,count:0,done:0,hasNote:false,hasReflection:!!(days||{})[d],focusMinutes:0,focusRecords:0}});
    (Array.isArray(tasks)?tasks:[]).forEach(function(x){
      if(!x||!counts[x.date]||((pri||{})[x.id]||{}).st==='no')return;
      counts[x.date].count++;if(x.done)counts[x.date].done++;
    });
    (notes||[]).forEach(function(n){if(n&&counts[n.date])counts[n.date].hasNote=true});
    (Array.isArray(focus)?focus:[]).forEach(function(f){if(f&&counts[f.date]&&f.date<=todayDate&&typeof f.min==='number'&&Number.isFinite(f.min)&&f.min>0&&f.min<=1440){counts[f.date].focusMinutes+=f.min;counts[f.date].focusRecords++}});
    return dates.map(function(d){return counts[d]});
  }
  // V163: distinguish a registered exam from an available workload calculation.
  function examDashboard(day,dates,portions){
    var byId=new Map((portions||[]).map(function(p){return [p.id,p]}));
    return (Array.isArray(dates)?dates:[]).filter(function(x){return x&&!x.done&&x.kind==='시험'&&validDay(x.date)&&x.date>=day})
      .map(function(x){var p=byId.get(x.id),dday=Math.round((Date.parse(x.date)-Date.parse(day))/86400000);
        return {id:x.id,title:String(x.title||'시험'),subject:String(x.subject||''),date:x.date,dday:dday,portion:p||null};})
      .sort(function(a,b){return a.date.localeCompare(b.date)||a.title.localeCompare(b.title)});
  }
  function drawStudyLibrary(content,day,planner,shared){
    var el=content.querySelector('.desk-library');
    if(!el){el=document.createElement('section');el.className='desk-library';el.setAttribute('aria-label','과목 노트와 월간 학습 계획');content.append(el)}
    var notes=shared.notes, selected=selectedDate||day;
    var favorites=readFavorites(),folders=noteFolders(notes,favorites),subjects=folders.subjects.map(function(x){return x[0]});
    if(subjectFilter&&!subjects.includes(subjectFilter))subjectFilter='';
    var portions=shared.portions,examRows=shared.exams,schoolExam=exam(day);
    var dates=monthOpen?monthDates(selected):[];
    var cells=monthCellFacts(dates,typeof state!=='undefined'?state.tasks:[],planner.pri,notes,planner.days,planner.focus,day);
    var key=JSON.stringify([day,selected,monthOpen,subjectFilter,noteQuery,notes,portions,cells,favorites,favoritesOnly,noteLimit,examRows,schoolExam]);
    if(libraryKeys.get(el)===key)return;
    var focused=document.activeElement, editing=focused&&el.contains(focused)&&focused.matches('[data-desk-note-query]'), caret=editing?focused.selectionStart:null;
    var expanded=Array.from(el.querySelectorAll('details.desk-note-item[open]')).map(function(n){return n.dataset.noteId});
    libraryKeys.set(el,key);
    var datesHTML=cells.map(function(cell){
      var d=cell.date,count=cell.count,done=cell.done,hasNote=cell.hasNote,hasReflection=cell.hasReflection,disabled=d<plus(day,-90)||d>plus(day,30);
      return '<button type="button" class="desk-month-day'+(d.slice(0,7)!==selected.slice(0,7)?' outside':'')+(d===selected?' is-selected':'')+'" data-desk-date="'+d+'" aria-pressed="'+(d===selected)+'" aria-label="'+esc(labelDay(d)+(count?' 할 일 '+done+'/'+count:'')+(hasNote?' 노트 있음':'')+(hasReflection?' 하루 기록 있음':'')+(cell.focusRecords?' 집중 기록 '+Math.round(cell.focusMinutes)+'분':''))+'"'+(disabled?' disabled':'')+'><b>'+Number(d.slice(8))+'</b><small>'+(count?done+'/'+count:'&nbsp;')+(hasNote?' · 노트':'')+(hasReflection?' · 기록':'')+'</small>'+(cell.focusRecords?'<small class="desk-cell-focus">'+Math.round(cell.focusMinutes)+'분</small>':'')+'</button>';
    }).join('');
    var match=filteredNotes(notes,subjectFilter,noteQuery).filter(function(n){return !favoritesOnly||favorites.includes(n.id)});
    var cards=match.slice(0,noteLimit).map(function(n){
      return '<details class="desk-note-item" data-note-id="'+esc(n.id)+'"'+(expanded.includes(n.id)?' open':'')+'><summary><span><small>'+esc(n.subject)+' · '+esc(n.date)+'</small><b>'+esc(n.topic||n.summary.split('\n')[0].slice(0,55)||'수업 노트')+'</b></span></summary><p>'+esc(n.summary||'글로 저장된 요약이 없어. 사진 또는 원본 노트를 확인해 줘.')+'</p><button type="button" class="desk-note-star" data-desk-favorite="'+esc(n.id)+'" aria-pressed="'+favorites.includes(n.id)+'">'+(favorites.includes(n.id)?'★ 즐겨찾기 해제':'☆ 즐겨찾기 추가')+'</button>'+(n.photo?'<button type="button" data-tn-view="'+esc(n.id)+'">사진 보기</button>':'')+'</details>';
    }).join('');
    var exams=examRows.slice(0,10).map(function(x){
      var p=x.portion,label=x.dday===0?'D-day':'D-'+x.dday;
      return '<li><div class="desk-exam-row"><b>'+esc(x.subject||x.title)+'</b><strong>'+label+'</strong></div><small>'+esc(x.date)+' · '+(x.dday===0?'오늘 시험':p?p.done?'오늘 분량 완료':'오늘 '+esc(p.from)+'~'+esc(p.to)+' '+esc(p.unit||'p.')+' ('+esc(p.per)+' '+esc(p.unit||'p.')+')':'계산 가능한 범위 없음 · 등록 내용 확인')+'</small></li>';
    }).join('');
    el.innerHTML='<div class="desk-section-label">STUDY LIBRARY <span>과목별 노트와 계획</span></div>'+
      '<section class="desk-library-block" data-desk-section="calendar"><div class="desk-notebook-head"><h2>월간 캘린더</h2><button type="button" data-desk-month-toggle aria-expanded="'+monthOpen+'">'+(monthOpen?'접기':'달력 열기')+'</button></div>'+
      (monthOpen?'<div class="desk-month-nav"><button type="button" data-desk-month="-1" aria-label="이전 달">‹</button><b>'+esc(selected.slice(0,7).replace('-','년 '))+'월</b><button type="button" data-desk-month="1" aria-label="다음 달">›</button><button type="button" data-desk-date="'+day+'">오늘</button></div><div class="desk-month-grid">'+['월','화','수','목','금','토','일'].map(function(x){return '<span class="desk-muted">'+x+'</span>'}).join('')+datesHTML+'</div><p class="desk-muted">완료/등록 할 일 · 노트 · 하루 기록 · 등록 집중 시간 표시. 날짜를 누르면 위의 날짜별 다이어리에서 확인.</p>':'<p class="desk-muted">날짜별 학습 기록과 남은 계획을 한 달 단위로 확인해.</p>')+'</section>'+
      '<section class="desk-library-block" data-desk-section="notes"><div class="desk-notebook-head"><h2>과목별 학습 노트</h2><button type="button" data-desk-go="review">전체 복습 노트</button></div><div class="desk-folder-grid"><button type="button" data-desk-folder="" aria-pressed="'+(!subjectFilter&&!favoritesOnly)+'"><b>전체 노트</b><small>'+folders.all+'개</small></button><button type="button" data-desk-favorites-only aria-pressed="'+favoritesOnly+'"><b>★ 즐겨찾기</b><small>'+folders.marked+'개</small></button>'+folders.subjects.map(function(x){return '<button type="button" data-desk-folder="'+esc(x[0])+'" aria-pressed="'+(subjectFilter===x[0]&&!favoritesOnly)+'"><b>'+esc(x[0])+'</b><small>'+x[1]+'개</small></button>'}).join('')+'</div><div class="desk-note-filters"><label>과목 <select data-desk-subject><option value="">모든 과목</option>'+subjects.map(function(x){return '<option value="'+esc(x)+'"'+(subjectFilter===x?' selected':'')+'>'+esc(x)+'</option>'}).join('')+'</select></label><label>검색 <input type="search" data-desk-note-query maxlength="80" value="'+esc(noteQuery)+'" placeholder="단원·내용·날짜"></label></div><p class="desk-muted">검색 결과 '+match.length+'개'+(match.length>noteLimit?' · '+noteLimit+'개 표시':'')+'</p>'+
      (cards||'<p class="desk-muted">조건에 맞는 노트가 없어. 검색 조건을 바꾸거나 노트를 추가해 봐.</p>')+(match.length>noteLimit?'<button type="button" data-desk-more-notes>노트 12개 더 보기</button>':'')+
      '<div class="desk-ask-list"><button type="button" data-tn-open="talk">글·1분 말하기 기록</button><button type="button" data-tn-open="photo">사진 노트 추가</button><button type="button" data-diary-ink>손글씨 노트 열기</button><button type="button" data-diary-backup-open>다이어리 백업</button></div><p class="desk-muted">손글씨·즐겨찾기는 기기 전용 · JSON 백업 및 필기 PNG 저장을 이용해 줘.</p></section>'+
      '<section class="desk-library-block" data-desk-section="exam"><div class="desk-notebook-head"><h2>시험 역산 학습</h2><button type="button" data-desk-go="dates">시험·범위 등록</button></div>'+
      '<div class="desk-exam-summary"><span>학교 학사일정</span><b>'+esc(schoolExam.label)+' · '+esc(schoolExam.value)+'</b><small>'+esc(schoolExam.detail)+'</small></div>'+
      '<p class="desk-muted">개인 등록 시험 '+examRows.length+'개 · 오늘 분량 미완료 '+examRows.filter(function(x){return x.portion&&!x.portion.done}).length+'개</p>'+
      (exams?'<ul class="desk-note-list">'+exams+'</ul>':'<p class="desk-muted">개인 등록 시험이 없어. 시험 날짜와 범위를 등록하면 남은 날에 맞춰 분량을 계산해.</p>')+
      (examRows.length>10?'<p class="desk-muted">가까운 10개 표시 · 시험·과제에서 전체 확인</p>':'')+
      '<div class="desk-ask-list"><button type="button" data-desk-go="focus">집중 시작</button><button type="button" data-desk-ask="복습 추천">복습 추천</button></div>'+
      '<button type="button" class="desk-examplan-link" data-desk-go="examplan">기말 학습 계획 열기</button><p class="desk-muted">시험 범위가 미확정이면 학교 공지를 먼저 확인해. 이미 지난 시험은 오늘 분량으로 표시하지 않아.</p></section>';
    if(editing){var input=el.querySelector('[data-desk-note-query]');if(input){input.focus({preventScroll:true});try{input.setSelectionRange(caret,caret)}catch(e){}}}
  }

  // V160: section navigation without changing the selected date or stored records.
  var deskSections=[['subject-home','과목별 공부방','.desk-subject-home'],['coach','학습 코치','.desk-coach'],['week-strategy','주간 전략','.desk-week-strategy'],['daily-plan','공부 순서','.desk-daily-plan'],['exam-sprint','시험 집중','.desk-exam-sprint'],['tasks','오늘 할 일','.tf-layout'],['notebook','학습 비서','.desk-notebook'],['review','오답·복습','.desk-review-queue'],['concepts','보완 개념','.desk-concepts'],['quiz','맞춤 문제','.desk-quiz'],['subject-growth','과목별 성장','.desk-subject-growth'],['growth','성장 보고서','.desk-growth'],['calendar','달력','.desk-library-block[data-desk-section="calendar"]'],['notes','노트','.desk-library-block[data-desk-section="notes"]'],['exam','시험 계획','.desk-library-block[data-desk-section="exam"]'],['reflection','하루 기록','.desk-journal'],['personal-coach','맞춤 코칭','.desk-personal-coach'],['unit-evidence','단원별 분석','.desk-unit-evidence'],['repeat-recall','반복 오답','.desk-repeat-recall'],['staged-bank','단계형 문제','.desk-staged-bank'],['transfer-bank','변형 문제','.desk-transfer-bank'],['practice-launch','시험 연습','.desk-practice-launch'],['practice-history','연습 기록','.desk-practice-history'],['long-growth','장기 성장','.desk-long-growth'],['resources','전자 학습 공간','.desk-resource-space']];
  function deskTarget(key,content){var row=deskSections.find(function(x){return x[0]===key});return row&&content?content.querySelector(row[2]):null;}
  // V181: four study workspaces, no hidden study records or new persistent storage.
  var workspaceGroups=[['plan','계획·집중',['subject-home','tasks','daily-plan','coach','personal-coach','week-strategy','exam-sprint']],['practice','문제·복습',['quiz','review','concepts','unit-evidence','repeat-recall','staged-bank','transfer-bank','practice-launch']],['record','학습 기록',['subject-growth','growth','long-growth','practice-history','reflection','notebook']],['library','학습 자료',['resources','calendar','notes','exam']]];
  var workspace='plan',workspaceTarget='',workspaceReturn=null;
  function workspaceModel(available,selected,active){
    var rows=workspaceGroups.map(function(g){return {id:g[0],label:g[1],items:g[2].map(function(k){return available.find(function(x){return x[0]===k})}).filter(Boolean)}}).filter(function(g){return g.items.length});
    var group=rows.find(function(g){return g.id===selected})||rows[0]||null;
    return {groups:rows,selected:group?group.id:'',items:group?group.items:[],active:group&&group.items.some(function(x){return x[0]===active})?active:''};
  }
  function workspaceFor(key){var g=workspaceGroups.find(function(x){return x[2].includes(key)});return g?g[0]:''}
  function clearWorkspace(){
    if(workspaceReturn)workspaceReturn.remove();workspaceReturn=null;workspace='plan';workspaceTarget='';
  }
  function ensureWorkspaceReturn(){
    if(!workspaceReturn||!workspaceReturn.isConnected){
      workspaceReturn=document.createElement('button');workspaceReturn.type='button';workspaceReturn.className='desk-workspace-return';workspaceReturn.textContent='학습 메뉴 ↑';workspaceReturn.setAttribute('aria-label','학습 메뉴로 돌아가기');
      workspaceReturn.onclick=function(){if(!allowed())return;var n=document.querySelector('.desk-section-nav');if(n){n.scrollIntoView({block:'center',behavior:'auto'});var b=n.querySelector('[data-desk-workspace][aria-pressed="true"]');if(b)b.focus({preventScroll:true})}};
      document.body.append(workspaceReturn);
    }
  }
  function sectionNav(content){
    var bar=content.querySelector('.desk-section-nav'), overview=content.querySelector('.desk-overview');
    if(!overview)return;
    var rows=deskSections.filter(function(x){return deskTarget(x[0],content)}),v=workspaceModel(rows,workspace,workspaceTarget);
    workspace=v.selected||'plan';var key=JSON.stringify([v,!!deskTarget('notes',content)]);
    if(!bar){bar=document.createElement('nav');bar.className='desk-section-nav';bar.setAttribute('aria-label','다이어리 빠른 이동');overview.after(bar);}
    // V241: retain workspace buttons when only selection or submenu content changes.
    var groups=bar.querySelector('.desk-workspace-groups'),links=bar.querySelector('.desk-workspace-links');
    if(!groups||!links){bar.innerHTML='<div class="desk-workspace-groups" role="group" aria-label="학습 공간"></div><div class="desk-workspace-links" role="group" aria-label="선택한 학습 공간 메뉴"></div>';groups=bar.querySelector('.desk-workspace-groups');links=bar.querySelector('.desk-workspace-links')}
    var groupKey=JSON.stringify(v.groups.map(function(g){return [g.id,g.label]}));
    if(groups.dataset.key!==groupKey){groups.dataset.key=groupKey;groups.innerHTML=v.groups.map(function(g){return '<button type="button" data-desk-workspace="'+g.id+'" aria-pressed="false">'+esc(g.label)+'</button>'}).join('')}
    Array.from(groups.querySelectorAll('[data-desk-workspace]')).forEach(function(b){var pressed=String(b.dataset.deskWorkspace===v.selected);if(b.getAttribute('aria-pressed')!==pressed)b.setAttribute('aria-pressed',pressed)});
    if(bar.dataset.key!==key){
      bar.dataset.key=key;
      links.innerHTML=v.items.map(function(x){return '<button type="button" data-desk-jump="'+x[0]+'"'+(v.active===x[0]?' aria-current="location"':'')+'>'+esc(x[1])+'</button>'}).join('')+
        (v.selected==='library'&&deskTarget('notes',content)?'<button type="button" data-desk-ink-shortcut>손글씨 바로 열기</button>':'');
    }
    ensureWorkspaceReturn();
  }
  function prioritizeSections(content,layout,day){
    var book=content.querySelector('.desk-notebook');if(!book||!layout)return;
    if((selectedDate||day)===day){if(layout.nextElementSibling!==book)layout.after(book);}
    else if(book.nextElementSibling!==layout)layout.before(book);
  }
  function jumpSection(key){
    var content=document.getElementById('content'), target=deskTarget(key,content);
    if(!target)return;
    var group=workspaceFor(key);if(group){workspace=group;workspaceTarget=key;sectionNav(content)}
    target.setAttribute('tabindex','-1');target.focus({preventScroll:true});target.scrollIntoView({block:'start',behavior:'auto'});
  }

  function sync(){
    var active=enabled();if(root.classList.contains('tb-desk')!==active)root.classList.toggle('tb-desk',active);
    // Do not trap the user on another tab with its navigation hidden.
    if(!allowed()&&immersive){immersive=false;closeView(false)}
    applyView(active);
    var bar=document.querySelector('body.app .appbar');
    if(bar&&tablet.matches){
      if(!modeButton||!modeButton.isConnected){
        modeButton=document.createElement('button');modeButton.type='button';modeButton.className='desk-mode-toggle';bar.append(modeButton);
        modeButton.onclick=function(){set(enabled()?'standard':'desk');sync()};
      }
      modeButton.textContent=active?'기본 화면':'다이어리 모드';modeButton.setAttribute('aria-pressed',String(active));modeButton.hidden=false;
    }else if(modeButton)modeButton.hidden=true;
    updateViewControls(bar,active);
    var old=document.querySelector('.desk-overview');
    if(!allowed()){bankMemory=null;requested=false;stopWake();selectedDate='';if(!child()||root.classList.contains('pin-locked'))reflectionDraft=null;if(old)old.remove();var journal=document.querySelector('.desk-journal');if(journal)journal.remove();var notebook=document.querySelector('.desk-notebook');if(notebook)notebook.remove();var library=document.querySelector('.desk-library');if(library)library.remove();var sections=document.querySelector('.desk-section-nav');if(sections)sections.remove();closePractice(false);clearWorkspace();subjectWorkspace='';monthOpen=false;questionStage='concept';longDays=30;subjectFilter='';noteQuery='';studyPeriod='최근7일';favoritesOnly=false;noteLimit=12;clearTimeout(searchTimer);return;}
    var content=document.getElementById('content'),layout=content&&content.querySelector('.tf-layout');
    if(!layout)return;
    var model=null;try{if(window.FC_TODAY_FOCUS)model=FC_TODAY_FOCUS.model({parent:false})}catch(e){}
    var day=iso(new Date()),e=exam(day);if(!validDay(selectedDate)||selectedDate<plus(day,-90)||selectedDate>plus(day,30))selectedDate=day;
    var total=model?model.tasks.length:0, done=model?total-model.left.length:0, percent=total?Math.round(done/total*100):0;
    var planner=window.FC_PLANNER&&FC_PLANNER.get?FC_PLANNER.get():{},mission=String(planner.mission||'').slice(0,60);
    var data=[day,e.label,e.value,e.detail,total,done,model?model.left.length:'-',model?model.due.length:'-',model?model.schedule.length:'-',mission,selectedDate].join('|');
    if(!old||old.dataset.key!==data){
      var el=old||document.createElement('section');el.className='desk-overview';el.setAttribute('aria-label','책상 거치용 오늘의 공부 요약');el.dataset.key=data;el.dataset.day=day;
      var start=monday(selectedDate),week='';
      for(var i=0;i<7;i++){var d=plus(start,i),disabled=d<plus(day,-90)||d>plus(day,30);week+='<button type="button" data-desk-date="'+d+'" class="desk-weekday'+(d===day?' is-current':'')+(d===selectedDate?' is-selected':'')+'"'+(d===day?' aria-current="date"':'')+' aria-pressed="'+(d===selectedDate)+'" aria-label="'+esc(labelDay(d))+'"'+(disabled?' disabled':'')+'><span>'+['월','화','수','목','금','토','일'][i]+'</span><b>'+Number(d.slice(8))+'</b></button>';}
      el.innerHTML='<div class="desk-page-toolbar"><div class="desk-page-label">공부 다이어리 <span> / </span> 오늘</div><div class="desk-view-actions"></div></div><div class="desk-top"><div><div class="desk-kicker">MY STUDY JOURNAL</div><div class="desk-clock"></div><div class="desk-date"></div></div><div class="desk-exam"><small>'+esc(e.label)+'</small><strong>'+esc(e.value)+'</strong><span>'+esc(e.detail)+'</span><button type="button" data-desk-go="dates">시험 확인</button></div></div>'+
      '<div class="desk-week-nav"><button type="button" data-desk-week="-7" aria-label="지난 주"'+(plus(selectedDate,-7)<plus(day,-90)?' disabled':'')+'>‹</button><span>'+esc(start.slice(0,7).replace('-','.'))+' · 날짜별 기록</span><button type="button" data-desk-week="7" aria-label="다음 주"'+(plus(selectedDate,7)>plus(day,30)?' disabled':'')+'>›</button><button type="button" data-desk-date="'+day+'">오늘</button></div><div class="desk-week-strip" aria-label="선택한 주의 날짜">'+week+'</div>'+
      (mission?'<p class="desk-mission">'+esc(mission)+'</p>':'')+
      '<div class="desk-progress"><div><span>오늘의 진행률</span><b>'+(model?done+' / '+total+' 완료':'기록 확인 중')+'</b></div><progress max="100" value="'+percent+'" aria-label="오늘 할 일 완료율"></progress></div>'+
      '<div class="desk-metrics"><div><span>남은 할 일</span><strong>'+esc(model?model.left.length:'–')+'<small>개</small></strong></div><div><span>오늘까지 복습</span><strong>'+esc(model?model.due.length:'–')+'<small>개</small></strong></div><div><span>오늘 일정</span><strong>'+esc(model?model.schedule.length:'–')+'<small>개</small></strong></div></div>'+
      '<div class="desk-actions"><button type="button" data-desk-go="focus">집중 시작</button><button type="button" data-desk-go="table">학교 시간표</button><button type="button" data-desk-shiro>흰둥이에게 질문</button><button type="button" data-desk-wake>화면 켜두기</button></div><div class="desk-wake-status" role="status"></div>';
      if(!old)content.insertBefore(el,layout);
      var btn=el.querySelector('[data-desk-wake]');btn.hidden=!navigator.wakeLock;
      if(!navigator.wakeLock)el.querySelector('.desk-wake-status').hidden=true;
    }
    // Reattach after overview redraw; keep the one settings button available in immersive mode.
    updateViewControls(bar,active);
    var shared=sharedStudyData(day);
    drawNotebook(content,day,planner,model,shared);
    var journal=content.querySelector('.desk-journal');
    if(journal&&journal.dataset.day!==day){journal.remove();journal=null;reflectionDraft=null;}
    if(!journal&&window.FC_PLANNER&&typeof FC_PLANNER.dailyReflection==='function'){
      journal=document.createElement('div');journal.className='desk-journal';journal.dataset.day=day;
      journal.innerHTML='<div class="desk-section-label">DAILY REFLECTION <span>하루를 돌아보기</span></div>'+FC_PLANNER.dailyReflection();
      if(journal.querySelector('.pl-close')){
        var form=journal.querySelector('form[data-pl-close]');
        if(form&&reflectionDraft&&reflectionDraft.day===day)restoreReflectionDraft(form,reflectionDraft);
        if(form){var hint=document.createElement('p');hint.className='desk-muted';hint.textContent='작성 중인 내용은 현재 화면 세션에서만 유지돼. 저장 버튼을 눌러 기록을 남겨 줘.';form.append(hint);}
        content.append(journal);
      }
    }
    drawStudyLibrary(content,day,planner,shared);
    prioritizeSections(content,layout,day);sectionNav(content);
    tick();status();
  }
  document.addEventListener('click',function(ev){
    var b=ev.target.closest&&ev.target.closest('.desk-section-nav [data-desk-workspace]');if(!b||!allowed())return;
    var id=b.dataset.deskWorkspace;if(!workspaceGroups.some(function(g){return g[0]===id}))return;
    var content=document.getElementById('content');if(!content||!content.contains(b))return;
    workspace=id;workspaceTarget='';sectionNav(content);
    var active=content.querySelector('[data-desk-workspace][aria-pressed="true"]');if(active)active.focus({preventScroll:true});
  },true);
  document.addEventListener('click',function(ev){
    // Capture the user's disclosure choice synchronously, before any full app redraw.
    var summary=ev.target.closest&&ev.target.closest('.desk-bank-cards details > summary');
    if(summary&&allowed()){var details=summary.parentElement,host=summary.closest('.desk-notebook');if(host&&details){ev.preventDefault();details.open=!details.open;bankMemory=bankDisclosureState(host)}return}
    var b=ev.target.closest&&ev.target.closest('.desk-overview button,.desk-notebook button,.desk-library button,.desk-section-nav button');if(!b||!allowed())return;
    if(b.dataset.deskWorkspace)return; // handled in capture phase before other app handlers
    if(b.hasAttribute('data-desk-ink-shortcut')){var ink=document.querySelector('.desk-library [data-diary-ink]');if(ink)ink.click();return}
    if(b.hasAttribute('data-desk-book-open')){var index=window.FC_BOOKS&&FC_BOOKS.subjectIndex&&FC_BOOKS.subjectIndex(subjectWorkspace),row=index&&index.rows.find(function(x){return x.id===b.dataset.deskBookOpen});if(row){var pg=b.hasAttribute('data-desk-book-page')?Number(b.dataset.deskBookPage):null;if(pg===null||(row.bookmarks||[]).some(function(m){return m.page===pg}))FC_BOOKS.open(row.id,pg)}return}
    if(b.hasAttribute('data-desk-resource-practice')||b.hasAttribute('data-desk-resource-exam')){jumpSection(b.hasAttribute('data-desk-resource-practice')?'staged-bank':'practice-launch');return}
    if(b.hasAttribute('data-desk-practice-start')){openPractice(b);return}
    if(b.hasAttribute('data-desk-practice-delete')){
      var id=b.dataset.deskPracticeDelete,list=practiceEntries(localStorage),entry=list.entries.find(function(x){return x.id===id&&x.subject===subjectWorkspace});
      if(entry){try{var expected=localStorage.getItem(practicePrefix+entry.id),actual=expected===null?null:validatePracticeEntry(JSON.parse(expected));if(!actual||JSON.stringify(actual)!==JSON.stringify(entry)){sync();return}if(confirm('이 기기의 선택한 연습 기록만 삭제할까?')){var result=removePracticeEntry(localStorage,entry.id,expected);if(result==='removed')sync();else b.textContent=result==='conflict'?'기록 변경됨 · 다시 확인':'삭제 실패 · 다시 시도'}}catch(e){b.textContent='삭제 실패 · 다시 시도'}}return;
    }
    if(b.dataset.deskBankTrack&&['all','school','suneung','both','unclassified'].includes(b.dataset.deskBankTrack)){bankMemory=null;bankTrack=b.dataset.deskBankTrack;sync();var chosenTrack=document.querySelector('[data-desk-bank-track][aria-pressed="true"]');if(chosenTrack)chosenTrack.focus({preventScroll:true});return;}
    if(b.dataset.deskBankStage&&['concept','basic','application','practice'].includes(b.dataset.deskBankStage)){
      if(questionStage!==b.dataset.deskBankStage)bankMemory=null;questionStage=b.dataset.deskBankStage;sync();var selected=document.querySelector('[data-desk-bank-stage][aria-pressed="true"]');if(selected)selected.focus({preventScroll:true});return;
    }
    if(b.hasAttribute('data-desk-course-subject')){
      var field=document.querySelector('[data-desk-subject-home-select]'),name=b.dataset.deskCourseSubject;
      if(field&&Array.from(field.options).some(function(o){return o.value===name})){field.value=name;field.dispatchEvent(new Event('change',{bubbles:true}));jumpSection('subject-home')}return;
    }
    if(b.hasAttribute('data-desk-subject-notes')){
      var name=b.dataset.deskSubjectNotes,notes=window.FC_NOTES&&FC_NOTES.diaryIndex?FC_NOTES.diaryIndex():[];
      if(!notes.some(function(n){return n.subject===name}))return;
      subjectFilter=name;noteQuery='';favoritesOnly=false;noteLimit=12;sync();jumpSection('notes');return;
    }
    if(b.dataset.deskJump){jumpSection(b.dataset.deskJump);return}
    if(b.dataset.deskLongDays&&[7,30,90].includes(Number(b.dataset.deskLongDays))){longDays=Number(b.dataset.deskLongDays);sync();var active=document.querySelector('[data-desk-long-days][aria-pressed="true"]');if(active)active.focus({preventScroll:true});return}
    if(b.dataset.deskPeriod&&['최근7일','이번주','이번달','지난달'].includes(b.dataset.deskPeriod)){studyPeriod=b.dataset.deskPeriod;sync();var btn=document.querySelector('[data-desk-period][aria-pressed="true"]');if(btn)btn.focus({preventScroll:true});return}
    if(b.hasAttribute('data-desk-folder')){subjectFilter=b.dataset.deskFolder;favoritesOnly=false;noteLimit=12;sync();return}
    if(b.hasAttribute('data-desk-favorites-only')){favoritesOnly=!favoritesOnly;subjectFilter='';noteLimit=12;sync();return}
    if(b.hasAttribute('data-desk-more-notes')){noteLimit+=12;sync();return}
    if(b.hasAttribute('data-desk-favorite')){
      var id=b.dataset.deskFavorite,notes=window.FC_NOTES&&FC_NOTES.diaryIndex?FC_NOTES.diaryIndex():[];
      if(!notes.some(function(n){return n.id===id})||id.length>200)return;
      try{var ids=readFavorites(),next=toggleFavorite(ids,id);if(next===ids){b.textContent='즐겨찾기 500개 한도';return}localStorage.setItem(favoriteKey,JSON.stringify(next));sync()}catch(e){b.textContent='저장 실패 · 다시 시도'}
      return;
    }
    if(b.hasAttribute('data-desk-month-toggle')){monthOpen=!monthOpen;sync();return}
    if(b.dataset.deskMonth){var now=iso(new Date()),d=new Date((selectedDate||now).slice(0,7)+'-01T12:00:00Z');d.setUTCMonth(d.getUTCMonth()+Number(b.dataset.deskMonth));var next=d.toISOString().slice(0,10);if(next<plus(now,-90))next=plus(now,-90);if(next>plus(now,30))next=plus(now,30);selectedDate=next;sync();return}
    if(b.dataset.deskDate||b.dataset.deskWeek){var now=iso(new Date()),d=b.dataset.deskDate||plus(selectedDate||now,Number(b.dataset.deskWeek));if(validDay(d)&&d>=plus(now,-90)&&d<=plus(now,30)){selectedDate=d;sync();var selected=document.querySelector('.desk-weekday.is-selected');if(b.classList.contains('desk-month-day')){var page=document.querySelector('.desk-day-page')||document.querySelector('.desk-overview');if(page)page.scrollIntoView({block:'start'});}if(selected)selected.focus({preventScroll:true})}return}
    if(b.dataset.deskAsk){window.dispatchEvent(new CustomEvent('fc-desk-ask',{detail:{question:b.dataset.deskAsk}}));return}
    if(b.dataset.deskGo){nav(b.dataset.deskGo);return}
    if(b.hasAttribute('data-desk-shiro')){var launch=document.querySelector('.shiro-launch'),panel=document.querySelector('.shiro-panel');if(launch&&(!panel||panel.hidden))launch.click();else if(panel){var input=panel.querySelector('input');if(input)input.focus({preventScroll:true})}return}
    if(b.hasAttribute('data-desk-wake')){if(wake||pending){requested=false;stopWake();status()}else{requested=true;grab()}}
  });
  document.addEventListener('change',function(ev){if(!allowed())return;if(ev.target.matches('[data-desk-subject-home-select]')){bankMemory=null;subjectWorkspace=ev.target.value;questionStage='concept';bankTrack='all';sync();var field=document.querySelector('[data-desk-subject-home-select]');if(field)field.focus({preventScroll:true});return}if(ev.target.matches('[data-desk-subject]')){subjectFilter=ev.target.value;noteLimit=12;sync()}});
  document.addEventListener('input',function(ev){if(allowed()&&ev.target.matches('[data-desk-note-query]')){noteQuery=ev.target.value;noteLimit=12;clearTimeout(searchTimer);searchTimer=setTimeout(function(){if(allowed())sync()},250)}});
  function restoreReflectionDraft(form,draft){
    ['good','change','a1'].forEach(function(k){if(form.elements[k])form.elements[k].value=typeof draft[k]==='string'?draft[k]:''});
    ['good','a1'].forEach(function(k){Array.from(form.querySelectorAll('[data-pl-'+k+']')).forEach(function(b){var selected=!!form.elements[k]&&form.elements[k].value===b.getAttribute('data-pl-'+k);b.classList.toggle('on',selected);b.setAttribute('aria-pressed',String(selected))})});
  }
  function captureDraft(){
    var form=document.querySelector('.desk-journal form[data-pl-close]');
    if(form&&allowed()){
      var d=form.closest('.desk-journal').dataset.day;
      if(d!==iso(new Date()))return;
      reflectionDraft={day:d,good:form.elements.good.value,change:form.elements.change.value,a1:form.elements.a1.value};
    }
  }
  document.addEventListener('input',function(ev){if(ev.target.closest&&ev.target.closest('.desk-journal form'))captureDraft()});
  document.addEventListener('click',function(ev){if(ev.target.closest&&ev.target.closest('.desk-journal [data-pl-good],.desk-journal [data-pl-a1]'))captureDraft()});
  document.addEventListener('submit',function(ev){if(ev.target.closest&&ev.target.closest('.desk-journal form[data-pl-close]'))reflectionDraft=null;},true);
  window.addEventListener('pin-who',function(){bankMemory=null;closePractice(false);reflectionDraft=null;selectedDate='';subjectWorkspace='';questionStage='concept';bankTrack='all';immersive=false;clearWorkspace();closeView(false);applyView(enabled())});
  var scheduled=false;
  function queue(){if(scheduled||document.hidden)return;scheduled=true;requestAnimationFrame(function(){scheduled=false;if(!document.hidden)sync()})}
  var content=document.getElementById('content');
  if(content&&window.MutationObserver)new MutationObserver(function(records){
    // Only follow app re-renders, not clock text changes or our own insertions.
    if(records.some(function(r){return Array.from(r.addedNodes).concat(Array.from(r.removedNodes)).some(function(n){return n.nodeType===1&&!n.classList.contains('desk-overview')&&!n.classList.contains('desk-journal')&&!n.classList.contains('desk-notebook')&&!n.classList.contains('desk-library')&&!n.classList.contains('desk-section-nav')})}))queue();
  }).observe(content,{childList:true});
  ['resize','hashchange','pin-unlocked','pin-who','fc-schedule-updated','fc-diary-backup-restored','fc-books-index','fc-ink-index'].forEach(function(n){window.addEventListener(n,queue)});
  if(window.MutationObserver)new MutationObserver(queue).observe(root,{attributes:true,attributeFilter:['class']});
  document.addEventListener('visibilitychange',function(){if(document.hidden)stopWake();else {queue();grab()}});
  window.addEventListener('pagehide',function(){bankMemory=null;reflectionDraft=null;requested=false;stopWake()});
  if(window.FC_CAL){if(typeof FC_CAL.onUpdate==='function')FC_CAL.onUpdate(function(){invalidateExam();queue()});else if(FC_CAL.ready)FC_CAL.ready.then(function(){invalidateExam();queue()}).catch(function(){})}
  window.addEventListener('fc-schedule-updated',invalidateExam);
  window.addEventListener('online',function(){invalidateExam();queue()});
  // Background tabs do not need clock updates or full notebook calculations.
  setInterval(function(){if(document.hidden)return;tick();if(allowed())queue()},15000);
  queue();
})();
