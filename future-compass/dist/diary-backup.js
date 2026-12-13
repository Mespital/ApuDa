/* V167: portable device-only diary backup. Merge only; existing ink wins conflicts. */
(function(){
'use strict';
var INK='fc_diary_ink_v1', FAV='fc-diary-favorites-v1', APP='future-compass-diary-local', MAX_FILE=4*1024*1024, MAX_INK=2000000;
var dlg=null, preview=null, epoch=0, returnFocus=null;
function allowed(){return !document.documentElement.classList.contains('pin-locked')&&!(window.PinGate&&PinGate.who&&PinGate.who()==='parent')}
function obj(x){return x!==null&&typeof x==='object'&&!Array.isArray(x)}
function need(ok){if(!ok)throw Error('invalid')}
function validDate(d){return typeof d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&Number.isFinite(Date.parse(d+'T12:00:00Z'))&&new Date(d+'T12:00:00Z').toISOString().slice(0,10)===d}
function validateInk(pages){
 need(obj(pages)&&Object.keys(pages).length<=60);
 var out=Object.create(null);
 Object.keys(pages).forEach(function(k){
  var p=pages[k];need(obj(p)&&validDate(p.date)&&typeof p.subject==='string'&&p.subject.trim()===p.subject&&p.subject.length>0&&p.subject.length<=80&&k===p.date+'|'+p.subject&&typeof p.title==='string'&&p.title.length<=80&&Array.isArray(p.strokes)&&p.strokes.length<=250);
  var strokes=p.strokes.map(function(s){need(obj(s)&&['#292929','#315eaa','#ad4545','#39745d'].includes(s.color)&&[2,4,7].includes(s.width)&&Array.isArray(s.points)&&s.points.length>0&&s.points.length<=1200);
   return {color:s.color,width:s.width,points:s.points.map(function(v){need(Array.isArray(v)&&v.length===2&&Number.isFinite(v[0])&&Number.isFinite(v[1])&&v[0]>=0&&v[0]<=1000&&v[1]>=0&&v[1]<=1300);return [v[0],v[1]]})};
  });
  var clean={date:p.date,subject:p.subject,title:p.title,strokes:strokes};
  if(typeof p.updated==='string'&&p.updated.length<=40&&Number.isFinite(Date.parse(p.updated)))clean.updated=p.updated;
  out[k]=clean;
 });
 need(JSON.stringify(out).length<=MAX_INK);return out;
}
function validateFavorites(a){need(Array.isArray(a)&&a.length<=500&&a.every(function(x){return typeof x==='string'&&x.length>0&&x.length<=200}));return Array.from(new Set(a))}
function inspect(raw,validate){need(typeof raw==='string'&&raw.length<=MAX_FILE);var x=JSON.parse(raw);need(obj(x)&&x.app===APP&&[1,2].includes(x.version)&&typeof x.createdAt==='string'&&Number.isFinite(Date.parse(x.createdAt)));var v={ink:validateInk(x.ink),favorites:validateFavorites(x.favorites)};if(x.version===2)v.attempts=validateAttempts(x.attempts,validate);return v}
function validateAttempts(rows,validate){
 need(Array.isArray(rows)&&rows.length<=60&&typeof validate==='function');var seen=new Set();
 return rows.map(function(x){var v=validate(x);need(v&&typeof v.id==='string'&&/^[-a-zA-Z0-9]{1,100}$/.test(v.id)&&!seen.has(v.id)&&JSON.stringify(v).length<=100000);seen.add(v.id);return v});
}
function attemptSnapshot(storage,validate){
 var raw=Object.create(null),rows=[];
 for(var i=0;i<storage.length;i++){var k=storage.key(i);if(typeof k!=='string'||k.indexOf('fc-practice-attempt-v1:')!==0)continue;var v=storage.getItem(k);need(typeof v==='string'&&v.length<=100000);raw[k]=v;var row=validate(JSON.parse(v));need(row&&k==='fc-practice-attempt-v1:'+row.id);rows.push(row)}
 return {raw:raw,rows:validateAttempts(rows,validate)};
}
function attemptStamp(raw){return JSON.stringify(Object.keys(raw).sort().map(function(k){return [k,raw[k]]}))}
function attemptMerge(before,imported,validate){
 var existing=new Map(before.rows.map(function(x){return [x.id,x]})),added=[],conflicts=0,identical=0;
 validateAttempts(imported,validate).forEach(function(x){var old=existing.get(x.id);if(old){if(JSON.stringify(old)===JSON.stringify(x))identical++;else conflicts++;return}existing.set(x.id,x);added.push(x)});
 need(existing.size<=60);return {added:added,conflicts:conflicts,identical:identical};
}
function practiceValidator(x){return window.FC_PRACTICE_BACKUP&&FC_PRACTICE_BACKUP.validate?FC_PRACTICE_BACKUP.validate(x):null}
function currentV2(){var v=current();v.attemptSnapshot=attemptSnapshot(localStorage,practiceValidator);return v}
function mergeV2(before,imported,validate){var v=merge(before,imported);v.practice=attemptMerge(before.attemptSnapshot,imported.attempts||[],validate);return v}
// V228: shared checked write/rollback; never overwrite a concurrent external change.
function checkedWrites(storage,writes){
 var completed=[];
 try{writes.forEach(function(x){
   if(storage.getItem(x[0])!==x[2])throw Error('changed');
   try{storage.setItem(x[0],x[1])}catch(e){if(storage.getItem(x[0])===x[1])completed.push(x);throw e}
   completed.push(x);
   if(storage.getItem(x[0])!==x[1])throw Error('storage');
 });
 // Verify the whole restore after the final write; another tab may have changed an earlier key.
 completed.forEach(function(x){if(storage.getItem(x[0])!==x[1])throw Error('changed')})}
 catch(e){
   var failed=false;
   completed.reverse().forEach(function(x){try{
     if(storage.getItem(x[0])!==x[1]){failed=true;return}
     if(x[2]===null)storage.removeItem(x[0]);else storage.setItem(x[0],x[2]);
     if(storage.getItem(x[0])!==x[2])failed=true;
   }catch(err){failed=true}});
   if(failed)throw Error('rollback');
   throw Error(e.message==='changed'?'changed':'storage');
 }
}
function applyV2(storage,before,result,validate){
 if(storage.getItem(INK)!==before.rawInk||storage.getItem(FAV)!==before.rawFavorites||attemptStamp(attemptSnapshot(storage,validate).raw)!==attemptStamp(before.attemptSnapshot.raw))throw Error('changed');
 var writes=[];if(result.added)writes.push([INK,JSON.stringify(result.ink),before.rawInk]);if(result.newFavorites)writes.push([FAV,JSON.stringify(result.favorites),before.rawFavorites]);
 result.practice.added.forEach(function(x){writes.push(['fc-practice-attempt-v1:'+x.id,JSON.stringify(x),null])});
 checkedWrites(storage,writes);
}
function current(){var a=localStorage.getItem(INK),b=localStorage.getItem(FAV);return {rawInk:a,rawFavorites:b,ink:validateInk(a===null?{}:JSON.parse(a)),favorites:validateFavorites(b===null?[]:JSON.parse(b))}}
function samePage(a,b){return a.date===b.date&&a.subject===b.subject&&a.title===b.title&&JSON.stringify(a.strokes)===JSON.stringify(b.strokes)}
function merge(before,imported){
 var ink=Object.assign(Object.create(null),before.ink),added=0,conflicts=0,identical=0;
 Object.keys(imported.ink).forEach(function(k){if(Object.prototype.hasOwnProperty.call(ink,k)){if(samePage(ink[k],imported.ink[k]))identical++;else conflicts++;return}ink[k]=imported.ink[k];added++});
 var favorites=Array.from(new Set(before.favorites.concat(imported.favorites)));
 // Fail rather than silently truncating existing or imported records.
 validateInk(ink);validateFavorites(favorites);
 return {ink:ink,favorites:favorites,added:added,conflicts:conflicts,identical:identical,newFavorites:favorites.length-before.favorites.length};
}
function apply(storage,before,result){
 if(storage.getItem(INK)!==before.rawInk||storage.getItem(FAV)!==before.rawFavorites)throw Error('changed');
 var writes=[];if(result.added)writes.push([INK,JSON.stringify(result.ink),before.rawInk]);if(result.newFavorites)writes.push([FAV,JSON.stringify(result.favorites),before.rawFavorites]);
 checkedWrites(storage,writes);
}
// V194: read-only integrity report, never modifies or reveals records.
// V232: validate persisted review history and scheduled occurrences without repairing records.
function recallHealth(p){
 need(obj(p));var valid=0,issues=0;
 if(p.recall===undefined)return {valid:0,issues:0};
 need(obj(p.recall));
 Object.keys(p.recall).forEach(function(id){
   var a=p.recall[id];if(!id||!Array.isArray(a)){issues++;return}
   if(a.length>12)issues++;
   a.forEach(function(x){
     if(!obj(x)||!validDate(x.d)||!['good','meh','bad'].includes(x.r)){issues++;return}
     if(x.cause!==undefined&&x.cause!==''&&(x.r==='good'||!['concept','confusion','calculation','interpretation','time','other'].includes(x.cause))){issues++;return}
     valid++;
   });
 });
 return {valid:valid,issues:issues};
}
function scheduleHealth(p){
 need(obj(p));var valid=0,issues=0;
 if(p.again!==undefined){
   if(!obj(p.again))issues++;
   else Object.keys(p.again).forEach(function(id){
     var a=p.again[id];if(!id||!Array.isArray(a)){issues++;return}
     var seen=new Set();a.forEach(function(d){if(!validDate(d)||seen.has(d)){issues++;return}seen.add(d);valid++});
   });
 }
 if(p.againDone!==undefined){
   if(!obj(p.againDone))issues++;
   else Object.keys(p.againDone).forEach(function(k){
     var at=k.lastIndexOf('@');if(at<=0||!validDate(k.slice(at+1))||![1,true,0,false].includes(p.againDone[k]))issues++;else valid++;
   });
 }
 return {valid:valid,issues:issues};
}
function localHealth(storage,validate){
 var report=[];
 function row(label,status,valid,issues,limit){return {label:label,status:status,valid:valid,issues:issues,limit:limit}}
 function check(key,label,fn,limit){var raw;try{raw=storage.getItem(key)}catch(e){return row(label,'unavailable',null,null,limit)}try{if(raw===null)return row(label,'empty',0,0,limit);need(typeof raw==='string'&&raw.length<=MAX_FILE);var n=fn(JSON.parse(raw));return row(label,n.issues?'review':n.valid?'ok':'empty',n.valid,n.issues,limit)}catch(e){return row(label,'review',0,1,limit)}}
 report.push(check(INK,'손글씨',function(v){need(obj(v));var keys=Object.keys(v),ok=0,bad=0;keys.forEach(function(k){try{validateInk({[k]:v[k]});ok++}catch(e){bad++}});if(keys.length>60||JSON.stringify(v).length>MAX_INK)bad++;return {valid:ok,issues:bad}},60));
 report.push(check(FAV,'즐겨찾기',function(v){need(Array.isArray(v));var seen=new Set(),bad=0;v.forEach(function(x){if(typeof x!=='string'||!x.length||x.length>200||seen.has(x)){bad++;return}seen.add(x)});if(v.length>500)bad++;return {valid:seen.size,issues:bad}},500));
 try{var good=0,bad=0,count=0;for(var i=0;i<storage.length;i++){var k=storage.key(i);if(typeof k!=='string'||k.indexOf('fc-practice-attempt-v1:')!==0)continue;count++;try{var raw=storage.getItem(k);need(typeof raw==='string'&&raw.length<=100000);var x=validate(JSON.parse(raw));need(x&&k==='fc-practice-attempt-v1:'+x.id);good++}catch(e){bad++}}if(count>60)bad++;report.push(row('시험 연습',bad?'review':good?'ok':'empty',good,bad,60))}catch(e){report.push(row('시험 연습','unavailable',null,null,60))}
 report.push(check('compass-study-v1','기본 학습 목록',function(v){need(obj(v));var valid=0,issues=0;['tasks','reviews','dates'].forEach(function(k){if(v[k]===undefined)return;if(!Array.isArray(v[k])){issues++;return}var seen=new Set();v[k].forEach(function(x){if(!obj(x)||typeof x.id!=='string'||!x.id||seen.has(x.id)){issues++;return}seen.add(x.id);valid++})});return {valid:valid,issues:issues}},null));
 report.push(check('fc_planner_v1','집중 기록',function(v){need(obj(v));if(v.focus===undefined)return {valid:0,issues:0};need(Array.isArray(v.focus));var valid=0,issues=0;v.focus.forEach(function(x){if(!obj(x)||!validDate(x.date)||!Number.isFinite(Number(x.min))||Number(x.min)<=0||Number(x.min)>600){issues++;return}valid++});if(v.focus.length>400)issues++;return {valid:valid,issues:issues}},400));
 report.push(check('fc_planner_v1','복습 자기평가',recallHealth, null));
 report.push(check('fc_planner_v1','복습 예정·완료 기록',scheduleHealth,null));
 return report;
}
function showHealth(){
 if(!allowed()||!dlg)return;
 var target=dlg.querySelector('[data-diary-health-status]'),rows;try{rows=localHealth(localStorage,practiceValidator)}catch(e){target.textContent='저장소를 확인할 수 없어. 원본은 변경하지 않았어.';return}
 target.replaceChildren();var list=document.createElement('ul');
 rows.forEach(function(x){var li=document.createElement('li'),label=x.status==='review'?'확인 필요':x.status==='unavailable'?'확인 불가':x.status==='empty'?'기록 없음':'형식 검사 통과';li.textContent=x.label+': '+label+(x.valid===null?'':' · 형식 일치 '+x.valid+'건 · 점검 항목 '+x.issues+'건')+(x.limit?' · 기록 한도 '+x.limit:'');list.append(li)});target.append(list);
 var p=document.createElement('p');p.textContent='읽기 전용 형식 진단이야. 복습 일정과 자기평가의 날짜·형식도 확인해. 삭제한 항목의 과거 기록은 오류로 단정하지 않아. 저장 가능 용량·교과서 원본·서버·가족 동기화는 검사하지 않아. 이상이 있어도 자동 삭제하거나 수정하지 않아. 원본 보존 후 기존 백업을 확인해 줘.';target.append(p);
}
function message(t){if(dlg)dlg.querySelector('[data-diary-backup-status]').textContent=t}
function reset(){preview=null;epoch++;if(dlg)dlg.querySelector('[data-diary-backup-confirm]').disabled=true}
function close(restoreFocus){reset();if(dlg){dlg.remove();dlg=null}if(restoreFocus===true&&allowed()&&returnFocus&&returnFocus.isConnected)returnFocus.focus({preventScroll:true});returnFocus=null}
function exportLocal(){
 if(!allowed())return;
 try{var x=currentV2(),raw=JSON.stringify({app:APP,version:2,createdAt:new Date().toISOString(),ink:x.ink,favorites:x.favorites,attempts:x.attemptSnapshot.rows});need(new Blob([raw]).size<=MAX_FILE);
 var url=URL.createObjectURL(new Blob([raw],{type:'application/json'})),a=document.createElement('a');a.href=url;a.download='study-diary-local-'+new Date(Date.now()+9*3600000).toISOString().slice(0,10)+'.json';document.body.append(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(url)},30000);message('백업 다운로드를 요청했어. 파일 앱에서 저장 여부를 확인해 줘.')}
 catch(e){message('저장소가 손상되었거나 백업 한도를 초과했어. 원본은 변경하지 않았어.')}
}
function open(){
 if(!allowed()||dlg||document.querySelector('dialog[open]'))return;
 returnFocus=document.activeElement;dlg=document.createElement('dialog');dlg.className='diary-local-backup';dlg.setAttribute('aria-label','다이어리 기기 기록 백업');
 dlg.innerHTML='<div class="diary-backup-head"><h2>다이어리 백업</h2><button type="button" data-diary-backup-close>닫기</button></div><p>이 파일은 손글씨 페이지, 즐겨찾기 ID, 저장한 시험 연습 답안·결과(최대 60회)를 포함해. 교과서 PDF·교과서 위 필기는 포함하지 않아. 시간표·할 일·시험·복습·기존 사진·음성 노트는 기존 공부방 백업을 따로 이용해 줘. 사진·음성 원본 파일은 별도 보관이 필요할 수 있어.</p><p>가족 동기화 자료, 인증 정보, API 키는 포함하지 않아. JSON 파일은 암호화되지 않으니 안전한 위치에 저장해.</p><button type="button" data-diary-health>기기 기록 상태 점검</button><div data-diary-health-status role="status" aria-live="polite"></div><button type="button" data-diary-backup-export>기기 기록 JSON 저장</button><label>백업 파일 선택<input type="file" accept=".json,application/json" data-diary-backup-file></label><p>복원은 새 페이지·즐겨찾기·시험 연습만 추가해. 동일 날짜·과목 필기 또는 동일 연습 ID가 다르면 기존 기록을 유지해. 이전 버전 백업도 읽을 수 있어.</p><button type="button" data-diary-backup-confirm disabled>확인한 기록 추가</button><p role="status" aria-live="polite" data-diary-backup-status>파일을 선택하면 추가될 기록과 충돌 개수를 먼저 확인할 수 있어.</p>';
 document.body.append(dlg);if(typeof dlg.showModal==='function')dlg.showModal();else dlg.setAttribute('open','');
 dlg.addEventListener('cancel',function(e){e.preventDefault();close(true)});
 dlg.querySelector('[data-diary-backup-close]').onclick=function(){close(true)};
 dlg.querySelector('[data-diary-backup-export]').onclick=exportLocal;
 dlg.querySelector('[data-diary-health]').onclick=showHealth;
 dlg.querySelector('[data-diary-backup-file]').onchange=async function(){
   reset();var id=epoch,file=this.files[0];if(!file||!allowed())return;
   if(file.size>MAX_FILE){message('4MB 이하의 다이어리 백업 파일을 선택해 줘.');return}
   try{var raw=await file.text();if(!dlg||id!==epoch||!allowed())return;var imported=inspect(raw,practiceValidator),before=currentV2(),result=mergeV2(before,imported,practiceValidator);preview={before:before,result:result};dlg.querySelector('[data-diary-backup-confirm]').disabled=!(result.added||result.newFavorites||result.practice.added.length);message('추가 필기 '+result.added+'장 · 동일 '+result.identical+'장 · 충돌(기존 유지) '+result.conflicts+'장 · 추가 즐겨찾기 '+result.newFavorites+'개 · 추가 시험 연습 '+result.practice.added.length+'회 · 동일 '+result.practice.identical+'회 · 충돌(기존 유지) '+result.practice.conflicts+'회. '+(result.added||result.newFavorites||result.practice.added.length?'확인 후 추가해 줘.':'새로 추가할 기록이 없어.'))}
   catch(e){if(id===epoch)message('파일 형식·저장소·60페이지/500개 즐겨찾기/60회 연습 한도를 확인해 줘. 기록은 변경하지 않았어.')}
 };
 dlg.querySelector('[data-diary-backup-confirm]').onclick=function(){
   if(!allowed()||!preview)return;
   try{applyV2(localStorage,preview.before,preview.result,practiceValidator);reset();message('새 기록을 추가했어. 기존 페이지와 가족 동기화 기록은 변경하지 않았어.');window.dispatchEvent(new Event('fc-diary-backup-restored'))}
   catch(e){reset();message(e.message==='changed'?'미리보기 이후 기록이 변경됐어. 파일을 다시 선택해 줘.':e.message==='rollback'?'저장 중 오류와 복구 오류가 발생했어. 기기 기록과 원본 백업을 확인해 줘.':'저장 공간을 확인해 줘. 기존 기록 복구를 시도했어.')}
 };
}
document.addEventListener('click',function(e){if(e.target.closest&&e.target.closest('[data-diary-backup-open]'))open()});
window.addEventListener('pin-who',close);
if(window.MutationObserver)new MutationObserver(function(){if(!allowed())close()}).observe(document.documentElement,{attributes:true,attributeFilter:['class']});
})();
