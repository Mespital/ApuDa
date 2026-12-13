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
function inspect(raw){need(typeof raw==='string'&&raw.length<=MAX_FILE);var x=JSON.parse(raw);need(obj(x)&&x.app===APP&&x.version===1&&typeof x.createdAt==='string'&&Number.isFinite(Date.parse(x.createdAt)));return {ink:validateInk(x.ink),favorites:validateFavorites(x.favorites)}}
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
 var completed=[];
 try{writes.forEach(function(x){storage.setItem(x[0],x[1]);completed.push(x)})}
 catch(e){var failed=false;completed.reverse().forEach(function(x){try{if(x[2]===null)storage.removeItem(x[0]);else storage.setItem(x[0],x[2])}catch(err){failed=true}});if(failed)throw Error('rollback');throw Error('storage')}
}
function message(t){if(dlg)dlg.querySelector('[data-diary-backup-status]').textContent=t}
function reset(){preview=null;epoch++;if(dlg)dlg.querySelector('[data-diary-backup-confirm]').disabled=true}
function close(restoreFocus){reset();if(dlg){dlg.remove();dlg=null}if(restoreFocus===true&&allowed()&&returnFocus&&returnFocus.isConnected)returnFocus.focus({preventScroll:true});returnFocus=null}
function exportLocal(){
 if(!allowed())return;
 try{var x=current(),raw=JSON.stringify({app:APP,version:1,createdAt:new Date().toISOString(),ink:x.ink,favorites:x.favorites});need(raw.length<=MAX_FILE);
 var url=URL.createObjectURL(new Blob([raw],{type:'application/json'})),a=document.createElement('a');a.href=url;a.download='study-diary-local-'+new Date(Date.now()+9*3600000).toISOString().slice(0,10)+'.json';document.body.append(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(url)},30000);message('백업 다운로드를 요청했어. 파일 앱에서 저장 여부를 확인해 줘.')}
 catch(e){message('저장소가 손상되었거나 백업 한도를 초과했어. 원본은 변경하지 않았어.')}
}
function open(){
 if(!allowed()||dlg||document.querySelector('dialog[open]'))return;
 returnFocus=document.activeElement;dlg=document.createElement('dialog');dlg.className='diary-local-backup';dlg.setAttribute('aria-label','다이어리 기기 기록 백업');
 dlg.innerHTML='<div class="diary-backup-head"><h2>다이어리 백업</h2><button type="button" data-diary-backup-close>닫기</button></div><p>이 파일은 손글씨 페이지와 즐겨찾기 ID만 포함해. 시간표·할 일·시험·복습·기존 사진·음성 노트는 기존 공부방 백업을 따로 이용해 줘. 사진·음성 원본 파일은 별도 보관이 필요할 수 있어.</p><p>가족 동기화 자료, 인증 정보, API 키는 포함하지 않아. JSON 파일은 암호화되지 않으니 안전한 위치에 저장해.</p><button type="button" data-diary-backup-export>기기 기록 JSON 저장</button><label>백업 파일 선택<input type="file" accept=".json,application/json" data-diary-backup-file></label><p>복원은 새 페이지와 즐겨찾기만 추가해. 같은 날짜·과목의 필기가 다르면 기존 페이지를 유지해.</p><button type="button" data-diary-backup-confirm disabled>확인한 기록 추가</button><p role="status" aria-live="polite" data-diary-backup-status>파일을 선택하면 추가될 기록과 충돌 개수를 먼저 확인할 수 있어.</p>';
 document.body.append(dlg);if(typeof dlg.showModal==='function')dlg.showModal();else dlg.setAttribute('open','');
 dlg.addEventListener('cancel',function(e){e.preventDefault();close(true)});
 dlg.querySelector('[data-diary-backup-close]').onclick=function(){close(true)};
 dlg.querySelector('[data-diary-backup-export]').onclick=exportLocal;
 dlg.querySelector('[data-diary-backup-file]').onchange=async function(){
   reset();var id=epoch,file=this.files[0];if(!file||!allowed())return;
   if(file.size>MAX_FILE){message('4MB 이하의 다이어리 백업 파일을 선택해 줘.');return}
   try{var imported=inspect(await file.text());if(!dlg||id!==epoch||!allowed())return;var before=current(),result=merge(before,imported);preview={before:before,result:result};dlg.querySelector('[data-diary-backup-confirm]').disabled=!(result.added||result.newFavorites);message('추가 필기 '+result.added+'장 · 동일 '+result.identical+'장 · 충돌(기존 유지) '+result.conflicts+'장 · 추가 즐겨찾기 '+result.newFavorites+'개. '+(result.added||result.newFavorites?'확인 후 추가해 줘.':'새로 추가할 기록이 없어.'))}
   catch(e){if(id===epoch)message('파일 형식·저장소·60페이지/500개 한도를 확인해 줘. 기록은 변경하지 않았어.')}
 };
 dlg.querySelector('[data-diary-backup-confirm]').onclick=function(){
   if(!allowed()||!preview)return;
   try{apply(localStorage,preview.before,preview.result);reset();message('새 기록을 추가했어. 기존 페이지와 가족 동기화 기록은 변경하지 않았어.');window.dispatchEvent(new Event('fc-diary-backup-restored'))}
   catch(e){reset();message(e.message==='changed'?'미리보기 이후 기록이 변경됐어. 파일을 다시 선택해 줘.':e.message==='rollback'?'저장 중 오류와 복구 오류가 발생했어. 기기 기록과 원본 백업을 확인해 줘.':'저장 공간을 확인해 줘. 기존 기록 복구를 시도했어.')}
 };
}
document.addEventListener('click',function(e){if(e.target.closest&&e.target.closest('[data-diary-backup-open]'))open()});
window.addEventListener('pin-who',close);
if(window.MutationObserver)new MutationObserver(function(){if(!allowed())close()}).observe(document.documentElement,{attributes:true,attributeFilter:['class']});
})();
