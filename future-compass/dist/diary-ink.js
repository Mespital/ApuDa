/* V157: local-only Apple Pencil / touch handwriting pages. No network or family-sync writes. */
(function(){
 'use strict';
 var KEY='fc_diary_ink_v1',W=1000,H=1300,MAX_PAGES=60,MAX_STROKES=250,MAX_POINTS=1200,MAX_BYTES=2000000;
 var dlg=null,canvas=null,ctx=null,doc=null,current=null,pointer=null,dirty=false,previousFocus=null,storageOK=true,redoStack=[],saveTimer=null,pageBaseline=null;
 function permitted(){return !document.documentElement.classList.contains('pin-locked')&&!(window.PinGate&&window.PinGate.who&&window.PinGate.who()==='parent')}
 function day(){return new Date(Date.now()+9*3600000).toISOString().slice(0,10)}
 function validDate(d){return /^\d{4}-\d{2}-\d{2}$/.test(d)&&Number.isFinite(Date.parse(d+'T12:00:00Z'))&&new Date(d+'T12:00:00Z').toISOString().slice(0,10)===d}
 function clean(v,n){return String(v||'').trim().slice(0,n)}
 function key(d,s){return d+'|'+s}
 function read(){
   try{var raw=localStorage.getItem(KEY),v=raw?JSON.parse(raw):{};if(!v||typeof v!=='object'||Array.isArray(v))throw Error('storage');storageOK=true;return v}
   catch(e){storageOK=false;return {}}
 }
 function validStroke(s){return s&&['#292929','#315eaa','#ad4545','#39745d'].includes(s.color)&&[2,4,7].includes(s.width)&&Array.isArray(s.points)&&s.points.length>0&&s.points.length<=MAX_POINTS&&s.points.every(function(p){return Array.isArray(p)&&p.length===2&&Number.isFinite(p[0])&&Number.isFinite(p[1])&&p[0]>=0&&p[0]<=W&&p[1]>=0&&p[1]<=H})}
 function pageStamp(all,k){return Object.prototype.hasOwnProperty.call(all,k)?JSON.stringify(all[k]):null}
 function pageChanged(all,k,baseline){return pageStamp(all,k)!==baseline}
 function getPage(d,s){var all=read(),r=all[key(d,s)];pageBaseline=pageStamp(all,key(d,s));return {date:d,subject:s,title:clean(r&&r.title,80),strokes:r&&Array.isArray(r.strokes)?r.strokes.slice(0,MAX_STROKES).filter(validStroke):[]}}
 function savedPages(all){
   return Object.keys(all||{}).map(function(k){return all[k]}).filter(function(p){return p&&validDate(p.date)&&typeof p.subject==='string'&&p.subject.trim()&&p.subject.length<=80})
     .sort(function(a,b){return String(b.updated||b.date).localeCompare(String(a.updated||a.date))||a.subject.localeCompare(b.subject)});
 }
 function subjectInkIndex(subject){
   if(!permitted())return null;
   var all=read();return {available:storageOK,rows:storageOK?savedPages(all).filter(function(p){return p.subject===subject}).map(function(p){return {date:p.date,subject:p.subject,title:clean(p.title,80)}}):[]};
 }
 function refreshPicker(){
   if(!dlg||!doc)return;
   var picker=dlg.querySelector('[data-ink-pages]');if(!picker)return;
   var all=read(),rows=storageOK?savedPages(all):[],currentKey=key(doc.date,doc.subject);
   var stamp=JSON.stringify([currentKey,rows.map(function(p){return [p.date,p.subject,p.title]})]);
   if(picker.dataset.stamp===stamp)return;
   picker.dataset.stamp=stamp;picker.replaceChildren();
   var first=document.createElement('option');first.value='';first.textContent=storageOK?'저장한 페이지 선택 ('+rows.length+'개)':'저장소 확인 필요';picker.append(first);
   rows.forEach(function(p){var opt=document.createElement('option');opt.value=key(p.date,p.subject);opt.textContent=p.date+' · '+p.subject+(p.title?' · '+clean(p.title,80):'');picker.append(opt)});
   picker.value=rows.some(function(p){return key(p.date,p.subject)===currentKey})?currentKey:'';
 }
 function acceptPointer(type,penOnly){return !penOnly||type==='pen'}
 // Batch hardware samples without changing the saved point format.
 function appendSamples(points,samples,limit){var added=[];for(var i=0;i<samples.length&&points.length<limit;i++){var next=samples[i],last=points[points.length-1];if(!last||last[0]!==next[0]||last[1]!==next[1]){points.push(next);added.push(next)}}return added}
 function pointerSamples(e){var samples=[];try{samples=e.getCoalescedEvents?e.getCoalescedEvents():[]}catch(err){}return samples.length?samples:[e]}
 function say(t){if(dlg)dlg.querySelector('[data-ink-status]').textContent=t}
 function persist(){
   clearTimeout(saveTimer);saveTimer=null;
   if(!permitted()||!doc)return false;
   if(!dirty)return true;
   var all=read();if(!storageOK){say('기존 저장소를 읽을 수 없어. PNG로 먼저 내보내 줘.');return false}
   var k=key(doc.date,doc.subject);
   if(pageChanged(all,k,pageBaseline)){say('다른 창에서 이 페이지가 변경됐어. 기존 기록을 보호하기 위해 저장을 멈췄어. 현재 필기는 PNG로 보관해 줘.');return false}
   if(!all[k]&&Object.keys(all).length>=MAX_PAGES){say('이 기기 필기 페이지 한도(60장). PNG로 내보낸 뒤 기존 페이지를 비워 줘.');return false}
   all[k]=Object.assign({},doc,{updated:new Date().toISOString()});
   try{var raw=JSON.stringify(all);if(raw.length>MAX_BYTES)throw Error('quota');localStorage.setItem(KEY,raw);pageBaseline=pageStamp(all,k);dirty=false;refreshPicker();say('이 기기에 저장됨 · 가족 공유/클라우드 미전송');return true}
   catch(e){say('저장 공간 부족 또는 저장 실패. PNG로 내보내고 저장 상태를 확인해 줘.');return false}
 }
 function drawStroke(s){var p=s.points;if(!p.length)return;ctx.strokeStyle=s.color;ctx.fillStyle=s.color;ctx.lineWidth=s.width;ctx.lineCap='round';ctx.lineJoin='round';ctx.beginPath();if(p.length===1){ctx.arc(p[0][0],p[0][1],s.width/2,0,Math.PI*2);ctx.fill();return}ctx.moveTo(p[0][0],p[0][1]);for(var i=1;i<p.length;i++)ctx.lineTo(p[i][0],p[i][1]);ctx.stroke()}
 function updateUndo(){if(!dlg||!doc)return;dlg.querySelector('[data-ink-undo]').disabled=!doc.strokes.length;dlg.querySelector('[data-ink-redo]').disabled=!redoStack.length;}
 function paint(){if(!ctx||!doc)return;ctx.fillStyle='#fffefa';ctx.fillRect(0,0,W,H);ctx.strokeStyle='#e5e2db';ctx.lineWidth=1;for(var y=40;y<H;y+=40){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(W,y);ctx.stroke()}doc.strokes.forEach(drawStroke);if(current)drawStroke(current);updateUndo()}
 function point(e){var r=canvas.getBoundingClientRect();return [Math.round(Math.max(0,Math.min(W,(e.clientX-r.left)*W/r.width))*10)/10,Math.round(Math.max(0,Math.min(H,(e.clientY-r.top)*H/r.height))*10)/10]}
 function finish(){if(!current)return;if(!permitted()){current=null;pointer=null;return}doc.strokes.push(current);redoStack=[];current=null;pointer=null;dirty=true;paint();persist()}
 function end(force){if(!dlg)return;if(!force&&current&&permitted())finish();if(!force&&!persist()&&!confirm('저장되지 않은 필기가 있어. 저장하지 않고 닫을까?'))return;clearTimeout(saveTimer);saveTimer=null;redoStack=[];dlg.remove();dlg=null;canvas=null;ctx=null;doc=null;current=null;pointer=null;dirty=false;if(!force&&previousFocus&&previousFocus.isConnected)previousFocus.focus();previousFocus=null;window.dispatchEvent(new Event('fc-ink-index'))}
 function clearReferenceOnChange(dialog,previous,d,s){if(!dialog||!previous||previous.date===d&&previous.subject===s)return;var hint=dialog.querySelector('[data-ink-reference]');if(hint)hint.remove()}
 function load(d,s){if(!validDate(d)||!s)return;if(!persist())return;clearReferenceOnChange(dlg,doc,d,s);doc=getPage(d,s);redoStack=[];dlg.querySelector('[data-ink-title]').value=doc.title;paint();refreshPicker();say(storageOK?'필기할 수 있어. 획을 그릴 때마다 이 기기에 자동 저장돼.':'저장소를 읽지 못했어. PNG 내보내기를 사용해 줘.')}
 function open(initialSubject,initialDate){
   if(!permitted()||dlg||document.querySelector('dialog[open]'))return;
   previousFocus=document.activeElement;
   dlg=document.createElement('dialog');dlg.className='diary-ink-dialog';dlg.setAttribute('aria-label','손글씨 공부 노트');
   dlg.innerHTML='<div class="ink-head"><b>손글씨 공부 노트</b><button type="button" data-ink-close>닫기</button></div><p class="ink-info">Apple Pencil 또는 손가락으로 직접 쓰기. 화면 필기는 이 기기에만 저장되며 기존 사진·음성 노트와 별도로 관리돼.</p><div class="ink-page-picker"><label>저장한 필기<select data-ink-pages></select></label></div><div class="ink-fields"><label>날짜<input type="date" data-ink-date></label><label>과목<select data-ink-subject></select></label><label>제목<input data-ink-title maxlength="80" placeholder="단원·주제"></label></div><div class="ink-tools"><label>펜 색<select data-ink-color><option value="#292929">검정</option><option value="#315eaa">파랑</option><option value="#ad4545">빨강</option><option value="#39745d">초록</option></select></label><label>굵기<select data-ink-width><option value="2">얇게</option><option value="4" selected>보통</option><option value="7">굵게</option></select></label><label class="ink-pen-mode"><input type="checkbox" data-ink-pen-only> 펜만 쓰기 (손가락 입력 차단)</label><button type="button" data-ink-undo>한 획 취소</button><button type="button" data-ink-redo>다시 실행</button><button type="button" data-ink-clear>페이지 비우기</button><button type="button" data-ink-export>PNG 내보내기</button></div><p class="ink-info" role="status" data-ink-status></p><div class="ink-paper"><canvas width="1000" height="1300" aria-label="손글씨 필기 영역"></canvas></div>';
   document.body.append(dlg);var d=dlg.querySelector('[data-ink-date]'),s=dlg.querySelector('[data-ink-subject]');
   var subjects=['국어','수학','영어','한국사','통합과학','통합사회','기타'];
   try{var extra=window.FC_PLANNER&&FC_PLANNER.subjects?FC_PLANNER.subjects():[];if(Array.isArray(extra))extra.forEach(function(x){if(typeof x==='string'&&x.trim()&&!subjects.includes(x.trim()))subjects.push(x.trim().slice(0,40))})}catch(e){}
   Object.values(read()).forEach(function(x){if(x&&typeof x.subject==='string'&&!subjects.includes(x.subject))subjects.push(x.subject)});
   var initial=typeof initialSubject==='string'?initialSubject.trim().slice(0,40):'';
   if(initial&&!subjects.includes(initial))subjects.push(initial);
   subjects.forEach(function(x){var o=document.createElement('option');o.value=x;o.textContent=x;s.append(o)});
   if(initial&&subjects.includes(initial))s.value=initial;
   d.value=validDate(initialDate)?initialDate:day();canvas=dlg.querySelector('canvas');ctx=canvas.getContext('2d');doc=getPage(d.value,s.value);
   if(!ctx){end(true);return}
   dlg.querySelector('[data-ink-title]').value=doc.title;paint();refreshPicker();say(storageOK?'획마다 이 기기에 자동 저장돼.':'저장소 확인 실패. PNG 내보내기를 사용해 줘.');
   var penMode=dlg.querySelector('[data-ink-pen-only]');function syncPenMode(){canvas.classList.toggle('ink-pen-only-canvas',penMode.checked)}penMode.onchange=syncPenMode;syncPenMode();
   d.onchange=s.onchange=function(){if(current)finish();load(d.value,s.value);d.value=doc.date;s.value=doc.subject;refreshPicker()};
   dlg.querySelector('[data-ink-pages]').onchange=function(){
     if(!permitted()||!this.value)return;
     if(current)finish();var all=read(),p=all[this.value];
     if(storageOK&&p&&validDate(p.date)&&typeof p.subject==='string'){load(p.date,p.subject);d.value=doc.date;s.value=doc.subject;}
     refreshPicker();
   };
   dlg.querySelector('[data-ink-title]').oninput=function(){doc.title=clean(this.value,80);dirty=true;clearTimeout(saveTimer);saveTimer=setTimeout(persist,600)};
   dlg.querySelector('[data-ink-title]').onchange=function(){persist()};
   canvas.addEventListener('pointerdown',function(e){if(!permitted()||current||e.button!==0||!acceptPointer(e.pointerType,dlg.querySelector('[data-ink-pen-only]').checked))return;if(doc.strokes.length>=MAX_STROKES){say('한 페이지 최대 250획. 다음 페이지를 사용하거나 PNG로 내보내 줘.');return}e.preventDefault();pointer=e.pointerId;try{canvas.setPointerCapture(pointer)}catch(err){}current={color:dlg.querySelector('[data-ink-color]').value,width:Number(dlg.querySelector('[data-ink-width]').value),points:[point(e)]};paint()});
   canvas.addEventListener('pointermove',function(e){if(!current||e.pointerId!==pointer)return;e.preventDefault();if(current.points.length<MAX_POINTS){var last=current.points[current.points.length-1],added=appendSamples(current.points,pointerSamples(e).map(point),MAX_POINTS);if(added.length)drawStroke({color:current.color,width:current.width,points:[last].concat(added)})}else say('한 획의 길이 한도에 도달했어. 펜을 떼고 다시 그려 줘.')});
   ['pointerup','pointercancel','lostpointercapture'].forEach(function(n){canvas.addEventListener(n,function(e){if(current&&e.pointerId===pointer)finish()})});
   dlg.querySelector('[data-ink-undo]').onclick=function(){if(current)finish();if(doc.strokes.length){redoStack.push(doc.strokes.pop());dirty=true;paint();persist()}};
   dlg.querySelector('[data-ink-redo]').onclick=function(){if(current)finish();if(redoStack.length&&doc.strokes.length<MAX_STROKES){doc.strokes.push(redoStack.pop());dirty=true;paint();persist()}};
   dlg.querySelector('[data-ink-clear]').onclick=function(){if(current)finish();if(!confirm('이 날짜·과목의 필기를 모두 지울까?'))return;var all=read();if(!storageOK){say('저장소 오류. 삭제하지 않았어.');return}if(pageChanged(all,key(doc.date,doc.subject),pageBaseline)){say('다른 창에서 페이지가 변경됐어. 삭제하지 않았어.');return}delete all[key(doc.date,doc.subject)];try{localStorage.setItem(KEY,JSON.stringify(all));pageBaseline=null;doc.strokes=[];redoStack=[];doc.title='';dlg.querySelector('[data-ink-title]').value='';dirty=false;paint();refreshPicker();say('페이지를 비웠어.')}catch(e){say('삭제 실패. 기존 필기는 유지됐어.')}};
   dlg.querySelector('[data-ink-export]').onclick=function(){if(!permitted())return;if(current)finish();var a=document.createElement('a');a.download=doc.date+'-'+doc.subject.replace(/[^\p{L}\p{N}_-]/gu,'_')+'.png';a.href=canvas.toDataURL('image/png');a.click();say('PNG 내보내기 요청 완료. 기기의 파일 저장 여부를 확인해 줘.')};
   dlg.querySelector('[data-ink-close]').onclick=function(){end(false)};dlg.addEventListener('cancel',function(e){e.preventDefault();end(false)});
   if(typeof dlg.showModal==='function')dlg.showModal();else dlg.setAttribute('open','');
 }
 // V207: contextual hint only, never overwrite existing title or strokes.
 function referenceLabel(ref){
   if(!ref||typeof ref.subject!=='string'||!ref.subject.trim()||typeof ref.title!=='string'||!Number.isInteger(ref.from)||!Number.isInteger(ref.to)||ref.from<1||ref.to<ref.from||ref.to-ref.from>1)return null;
   return '읽던 자료: '+ref.title.slice(0,80)+' · 파일 '+ref.from+(ref.to!==ref.from?'~'+ref.to:'')+'쪽 (인쇄 쪽수와 다를 수 있어)';
 }
 function openReference(ref){
   var label=referenceLabel(ref);
   if(!label||!permitted()||dlg||document.querySelector('dialog[open]'))return;
   open(ref.subject);
   if(!dlg)return;
   var hint=document.createElement('p');hint.className='ink-info';hint.setAttribute('data-ink-reference','');hint.textContent=label;dlg.querySelector('.ink-head').after(hint);
 }
 window.FC_DIARY_INK={subjectIndex:subjectInkIndex,openReference:openReference};
 document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-diary-ink]');if(b&&permitted())open(b.dataset.inkInitialSubject,b.dataset.inkInitialDate)});
 window.addEventListener('pin-who',function(){end(true)});
 if(window.MutationObserver)new MutationObserver(function(){if(!permitted())end(true)}).observe(document.documentElement,{attributes:true,attributeFilter:['class']});
 document.addEventListener('visibilitychange',function(){if(document.hidden&&dlg&&permitted()){if(current)finish();persist()}});
 window.addEventListener('pagehide',function(){if(dlg&&permitted()){if(current)finish();persist()}});
})();
