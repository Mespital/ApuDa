/* 🧠 기억 확인(능동적 회상) + 엄마 화면 "오늘의 승준"
   - 다시 보기 항목을 누르면: 노트 안 보고 질문에 답 → 정리 보기 → 잘 앎/헷갈림/모름
   - 답에 따라 다음 다시 보기 날짜를 조절 (잘 앎: 간격 2배(7~60일), 헷갈림: 2일 뒤, 모름: 내일+3일 뒤)
   - 기록: fc_planner P.recall[reviewId] = [{d, r}]  (r: good|meh|bad)
   - 엄마 화면 맨 위 "오늘의 승준": 실제 기록으로만 문장을 만들고, 추천 응원도 기록 근거로 고름 */
(function () {
  'use strict';
  if (typeof state === 'undefined') return;
  function isParent() { return typeof PinGate !== 'undefined' && PinGate.who() === 'parent'; }
  function permitted(){return !isParent()&&!document.documentElement.classList.contains('pin-locked');}
  function ls(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function addD(d, n) { return new Date(Date.parse(d + 'T12:00:00Z') + n * 86400000).toISOString().slice(0, 10); }
  function diff(a, b) { return Math.round((Date.parse(b + 'T12:00:00Z') - Date.parse(a + 'T12:00:00Z')) / 86400000); }
  function josa(w) { var c = String(w).charCodeAt(String(w).length - 1); return c >= 0xAC00 && c <= 0xD7A3 && (c - 0xAC00) % 28 ? '이' : '가'; }   // 받침 있으면 이, 없으면 가
  function FP() { return window.FC_PLANNER; }
  function P() { return FP() ? FP().get() : {}; }

  /* ---------- 질문·정리 꺼내기 ---------- */
  function noteOf(r) {
    var ns = (ls('fc_notes_v1', []) || []).filter(function (n) { return n && n.review === r.id; });
    return ns[ns.length - 1] || null;
  }
  function section(text, mark) {
    var lines = String(text || '').split('\n'), out = [], on = false;
    lines.forEach(function (l) {
      l = l.replace(/^\s*#{1,6}\s*/, '').replace(/\*\*/g, '').trim();
      if (/^(📌|🔑|❓|➡|🧩|🧠|⚠)/.test(l)) { on = l.indexOf(mark) >= 0; return; }
      if (on && l) out.push(l.replace(/^(?:[-•·*]\s*|\d+[.)、]\s*)/, '').trim());
    });
    return out;
  }
  function questions(r) {
    var n = noteOf(r), src = (n && n.sum) || r.note || '', q = section(src, '❓').slice(0, 3);
    if (q.length) return q;
    var topic = r.title || '오늘 배운 것';
    return [topic + '에서 제일 중요한 개념 하나를 내 말로 설명해봐.', '그게 왜 그런지(이유·원리)를 한 문장으로 말해봐.', '헷갈리거나 틀리기 쉬운 부분은 어디였어?'];
  }
  function answerText(r) {
    var n = noteOf(r), src = (n && n.sum) || '', key = section(src, '📌'), terms = section(src, '🔑');
    if (key.length || terms.length) return (key.length ? '📌 핵심\n- ' + key.join('\n- ') : '') + (terms.length ? '\n🔑 용어\n- ' + terms.join('\n- ') : '');
    return String(r.note || (n && n.text) || '').trim() || '정리된 내용이 없어. 교과서·노트를 펴서 확인해봐.';
  }

  // V173: literal note definitions only; no invented factual answers or external AI.
  function quizDefinitions(review,note){
    var src=note&&typeof note.sum==='string'&&note.sum.trim()?note.sum:String(review&&review.note||'');
    var lines=section(src,'🔑'),out=[],seen=new Set();
    lines.forEach(function(line){
      var m=/^([^:：]{2,60})[:：]\s*(.{3,240})$/.exec(line);
      if(!m)return;
      var term=m[1].trim(),definition=m[2].trim();
      if(!term||!definition||/확인 필요|불확실|추정|오류 가능|미확인|확인할 것/.test(line)||/[?？]/.test(term+definition)||seen.has(term)||definition.includes(term))return;
      seen.add(term);out.push({term:term,definition:definition,source:note&&note.sum===src?'연결된 수업 노트 용어 정리':'등록된 복습 메모 용어 정리'});
    });
    return out.slice(0,3);
  }
  // V183: source-bound question bank; application and practice require explicitly recorded Q/A.
  function stagedBank(subject,notes,reviews){
    var stages={concept:[],basic:[],application:[],practice:[]},seen=new Set(),answers=new Map(),conflicts=new Set(),cardsByKey=new Map();
    var name=function(x){return String(x||'').trim()||'과목 미지정'};
    var uncertain=function(x){return /확인 필요|불확실|추정|오류 가능|미확인|확인할 것/.test(x)};
    function add(stage,q,a,source,track){
      q=String(q||'').trim();a=String(a||'').trim();
      if(!q||!a||q.length>300||a.length>400||uncertain(q+' '+a)||q===a)return;
      var qkey=stage+'|'+q.normalize('NFKC').replace(/\s+/g,' ').trim(),ak=a.normalize('NFKC').replace(/\s+/g,' ').trim();
      if(answers.has(qkey)&&answers.get(qkey)!==ak)conflicts.add(qkey);
      else answers.set(qkey,ak);
      var key=JSON.stringify([qkey,ak]);if(seen.has(key)){var old=cardsByKey.get(key);if(old&&!old.tracks.includes(track))old.tracks.push(track);return}seen.add(key);
      if(stages[stage].length<30){var card={question:q,answer:a,source:source,tracks:[track]};stages[stage].push(card);cardsByKey.set(key,card)}
    }
    function collect(text,source){
      if(typeof text!=='string'||!text.trim())return;
      // V226: explicit document metadata only; conflicting or absent labels stay unclassified.
      var labels=Array.from(new Set(text.split(/\r?\n/).map(function(line){var m=/^\s*학습 구분\s*[:：]\s*(내신|수능|공통)\s*$/.exec(line);return m?m[1]:null}).filter(Boolean)));
      var track=labels.length===1?{내신:'school',수능:'suneung',공통:'both'}[labels[0]]:'unclassified';
      quizDefinitions({note:text},null).forEach(function(x){
        add('concept',x.term+'의 뜻을 내 말로 설명해 봐.',x.definition,source,track);
        add('basic',x.definition,x.term,source,track);
      });
      var pending=null;
      section(text,'❓').forEach(function(line){
        var q=/^(응용|실전)\s*(?:Q|문제)\s*[:：]\s*(.+)$/i.exec(line);
        if(q){pending={stage:q[1]==='응용'?'application':'practice',question:q[2]};return}
        var a=/^(?:A|답|정답)\s*[:：]\s*(.+)$/i.exec(line);
        if(a&&pending)add(pending.stage,pending.question,a[1],source,track);
        pending=null;
      });
    }
    (Array.isArray(notes)?notes:[]).forEach(function(n){if(n&&name(n.subject)===subject)collect(n.sum,'저장 노트'+(typeof n.date==='string'?' · '+n.date:''))});
    (Array.isArray(reviews)?reviews:[]).forEach(function(r){if(r&&name(r.subject)===subject)collect(r.note,'복습 메모'+(typeof r.date==='string'?' · '+r.date:''))});
    Object.keys(stages).forEach(function(stage){stages[stage]=stages[stage].filter(function(q){return !conflicts.has(stage+'|'+q.question.normalize('NFKC').replace(/\s+/g,' ').trim())})});
    return {subject:subject,stages:stages,conflicts:conflicts.size};
  }
  function questionBank(subject){
    if(!permitted()||typeof subject!=='string'||!subject.trim()||subject.length>80)return null;
    return stagedBank(subject,ls('fc_notes_v1',[]),state.reviews);
  }
  // V184: narrow, deterministic, independently calculable practice templates.
  // Never reinterpret an arbitrary stored problem or claim a generated question is a past exam.
  function transferProblems(subject,reviews,notes,planner,day){
    var rows=[],seen=new Set(),hist=planner&&planner.recall||{},name=function(x){return String(x||'').trim()};
    var valid=function(d){return typeof d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&Number.isFinite(Date.parse(d+'T12:00:00Z'))&&new Date(d+'T12:00:00Z').toISOString().slice(0,10)===d};
    function linear(seed){
      var a=seed+2,b=2*seed-3,x=seed+1,y=a*x+b;
      return {kind:'linear',question:'일차함수 y = '+a+'x '+(b<0?'− '+(-b):'+ '+b)+'에서 x = '+x+'일 때 y의 값은?',answer:String(y),explanation:a+' × '+x+' '+(b<0?'− '+(-b):'+ '+b)+' = '+y,values:{a:a,b:b,x:x,y:y}};
    }
    function advantage(seed){
      var ax=2*seed+4,ay=seed+2,bx=seed+3,by=2*(seed+3);
      // maximum output under identical resources, opportunity cost of X = Ymax/Xmax.
      // Alternate the lower-cost country, using integer cross-products for exact comparison.
      if(seed%2===0){var x=ax,y=ay;ax=bx;ay=by;bx=x;by=y}
      var lhs=ay*bx,rhs=by*ax,winner=lhs<rhs?'갑국':'을국';
      var ratio=function(n,d){return n===d?'1':n===2*d?'2':2*n===d?'1/2':n+'/'+d};
      return {kind:'advantage',question:'같은 자원으로 갑국은 X재 '+ax+'개 또는 Y재 '+ay+'개, 을국은 X재 '+bx+'개 또는 Y재 '+by+'개를 최대 생산한다. 생산가능곡선이 직선일 때 X재 생산에 비교우위가 있는 국가는?',answer:winner,explanation:'X재 1개의 생산 기회비용은 갑국 Y재 '+ratio(ay,ax)+'개, 을국 Y재 '+ratio(by,bx)+'개. 기회비용이 작은 '+winner+'이 X재 생산에 비교우위를 가진다.',values:{ax:ax,ay:ay,bx:bx,by:by}};
    }
    (Array.isArray(reviews)?reviews:[]).forEach(function(r){
      if(!r||!r.id||r.done||name(r.subject)!==subject||seen.has(r.id))return;seen.add(r.id);
      var raw=hist[r.id],h=(Array.isArray(raw)?raw:[]).filter(function(x){return x&&valid(x.d)&&x.d<=day&&x.d>=addD(day,-29)&&['good','meh','bad'].includes(x.r)}).sort(function(a,b){return a.d.localeCompare(b.d)}).slice(-12),last=h[h.length-1];
      if(!last||last.r==='good'||last.d<addD(day,-29))return;
      var linked=(Array.isArray(notes)?notes:[]).filter(function(n){return n&&n.review===r.id&&name(n.subject)===subject});
      var evidence=[r.title,r.note].concat(linked.map(function(n){return n.sum})).filter(function(x){return typeof x==='string'}).join('\n');
      var kind=subject==='수학'&&/일차함수|일차 함수/.test(evidence)?'linear':(subject==='통합사회'||subject==='경제')&&/비교\s*우위/.test(evidence)?'advantage':'';
      var advice=reasonDetails(last.cause);
      var variants=kind?[1,2,3].map(kind==='linear'?linear:advantage):[];
      rows.push({id:String(r.id),title:String(r.title||'복습'),date:last.d,rating:last.r,cause:advice?advice.label:'원인 미선택',advice:advice?advice.advice:'원래 문제와 저장 노트를 비교해 봐.',kind:kind,variants:variants});
    });
    rows.sort(function(a,b){return b.date.localeCompare(a.date)||a.id.localeCompare(b.id)});
    return {subject:subject,rows:rows.slice(0,10),total:rows.length};
  }
  function transferBank(subject){
    if(!permitted()||typeof subject!=='string'||!subject.trim()||subject.length>80)return null;
    return transferProblems(subject,state.reviews,ls('fc_notes_v1',[]),P(),today());
  }
  // V185: exact exam/page evidence; no inferred syllabus coverage.
  function examPracticePool(subject,exam,notes,reviews){
    var range=exam&&exam.range,strict=!!exam,validRange=!!(range&&Number.isInteger(range.from)&&Number.isInteger(range.to)&&range.from>0&&range.to>=range.from&&range.to<=2000&&(range.unit||'p.')==='p.');
    var items=[],seen=new Set(),conflicts=new Set(),byQuestion=new Map();
    function collect(n,text,source){
      if(!n||String(n.subject||'').trim()!==subject||typeof text!=='string')return;
      // Explicit metadata, e.g. 시험 ID: exam:abc / 출처 쪽수: 32~34.
      var id=/^시험 ID\s*[:：]\s*([^\r\n]+)$/m.exec(text),p=/^출처 쪽수\s*[:：]\s*(\d{1,4})(?:\s*[~–-]\s*(\d{1,4}))?\s*$/m.exec(text),from=p?Number(p[1]):0,to=p?Number(p[2]||p[1]):0;
      var matched=validRange&&id&&id[1].trim()===String(exam.id)&&from>=range.from&&to<=range.to&&from<=to;
      if(strict&&!matched)return;
      var bank=stagedBank(subject,[{subject:subject,sum:text,date:n.date}],[]);
      ['basic','application','practice'].forEach(function(stage){
        bank.stages[stage].forEach(function(q){
          var key=q.question.normalize('NFKC').replace(/\s+/g,' ').trim(),a=q.answer.normalize('NFKC').trim();
          if(conflicts.has(key))return;
          if(byQuestion.has(key)&&byQuestion.get(key)!==a){conflicts.add(key);return}
          byQuestion.set(key,a);if(seen.has(key))return;seen.add(key);
          items.push({question:q.question,answer:q.answer,stage:stage,source:source+(matched?' · p.'+from+(to!==from?'~'+to:''):''),page:matched?{from:from,to:to}:null,auto:stage==='basic'});
        });
      });
    }
    (Array.isArray(notes)?notes:[]).forEach(function(n){collect(n,n&&n.sum,'저장 노트')});
    (Array.isArray(reviews)?reviews:[]).forEach(function(n){collect(n,n&&n.note,'복습 메모')});
    items=items.filter(function(q){return !conflicts.has(q.question.normalize('NFKC').replace(/\s+/g,' ').trim())}).slice(0,90);
    return {subject:subject,exam:exam?{id:String(exam.id),title:String(exam.title||'시험'),date:exam.date,range:validRange?{from:range.from,to:range.to}:null}:null,items:items,conflicts:conflicts.size};
  }
  function practicePool(subject,examId){
    if(!permitted()||typeof subject!=='string'||subject.length>80)return null;
    var exam=null;
    if(examId){
      var p=P(),x=state.dates.find(function(d){return d&&!d.done&&d.kind==='시험'&&'exam:'+d.id===examId&&String(d.subject||'').trim()===subject&&d.date>=today()});
      if(!x)return null;
      var m=(p.dmeta||{})[x.id]||{};
      exam={id:examId,title:x.title,date:x.date,range:{from:m.p1,to:m.p2,unit:m.unit||'p.'}};
    }
    return examPracticePool(subject,exam,ls('fc_notes_v1',[]),state.reviews);
  }
  function practiceResult(items,answers){
    var result={total:items.length,correct:0,incorrect:0,manual:0,blank:0,rows:[]};
    items.forEach(function(q,i){
      var answer=String(answers[i]||'').trim(),status=!answer?'blank':q.auto?(sameTerm(answer,q.answer)?'correct':'incorrect'):'manual';
      result[status]++;result.rows.push({question:q.question,answer:answer,expected:q.answer,source:q.source,status:status});
    });
    return result;
  }
  function quizCards(r){
    return quizDefinitions(r,noteOf(r));
  }
  function quizMarkup(cards){
    if(!cards.length)return '<p class="rc-quiz-empty">명확한 용어: 뜻 자료가 없어. 기존 확인 질문을 이용해 줘. 자료에 없는 정답은 만들지 않아.</p>';
    return '<div class="rc-quiz"><p>노트 속 정의를 보고 용어를 떠올려 봐. 정답은 저장한 노트와 비교하는 기준이며 교과서 검증을 대신하지 않아.</p>'+cards.map(function(x,i){
      return '<section class="rc-quiz-card"><b>문제 '+(i+1)+'</b><p>'+esc(x.definition)+'</p><label>내 답<input type="text" maxlength="120" data-rc-quiz-input autocomplete="off"></label><div class="rc-quiz-actions"><button type="button" data-rc-quiz-hint>힌트</button><button type="button" data-rc-quiz-answer>노트 정답 확인</button></div><p data-rc-quiz-hint-text hidden>용어의 첫 글자: '+esc(Array.from(x.term)[0])+' · '+Array.from(x.term.replace(/\s/g,'')).length+'글자 (공백 제외)</p><div data-rc-quiz-result hidden><b>노트에 기록된 용어: '+esc(x.term)+'</b><p>'+esc(x.source)+' · 표현이 달라도 뜻이 같으면 스스로 확인해 줘.</p><p data-rc-quiz-match></p></div></section>';
    }).join('')+'</div>';
  }
  function sameTerm(a,b){return String(a||'').normalize('NFKC').replace(/\s/g,'').toLowerCase()===String(b||'').normalize('NFKC').replace(/\s/g,'').toLowerCase()}
  /* ---------- 다음 날짜 정하기 ---------- */
  // V217: use recent distinct-day self-assessments, not predicted memory scores.
  function adaptiveDays(history,t,last,due,rating){
    var valid=function(d){return typeof d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&Number.isFinite(Date.parse(d+'T12:00:00Z'))&&new Date(d+'T12:00:00Z').toISOString().slice(0,10)===d};
    var byDay=new Map();
    (Array.isArray(history)?history:[]).forEach(function(x){if(x&&valid(x.d)&&x.d<=t&&x.d>=addD(t,-29)&&['good','meh','bad'].includes(x.r))byDay.set(x.d,x.r)});
    var recent=Array.from(byDay.keys()).sort().slice(-3).map(function(d){return byDay.get(d)});
    if(rating==='bad')return [1,3];
    if(rating==='meh')return recent.filter(function(x){return x!=='good'}).length>=2?[1,3]:[2];
    if(recent.length&&recent[recent.length-1]!=='good')return [3];
    var interval=valid(last)&&valid(due)?Math.max(1,diff(last,due)):1;
    return [Math.min(60,Math.max(7,interval*2))];
  }
  function preview(rid, due) {   // 고르기 전에 다음 날짜 미리 보기 (reschedule과 같은 계산)
    var p = P(), t = today(), r = state.reviews.find(function (x) { return x.id === rid; }) || {};
    var past = ((p.again || {})[rid] || []).slice().sort().filter(function (d) { return d <= t && d < due; });
    var last=past.pop()||r.date||addD(due,-1),hist=(p.recall||{})[rid];
    var f=function(rating){return adaptiveDays(hist,t,last,due,rating).map(function(n){var d=addD(t,n);return Number(d.slice(5,7))+'/'+Number(d.slice(8))}).join(' · ')+'에 다시'};
    return {good:f('good'),meh:f('meh'),bad:f('bad')};
  }
  // V177: optional student-selected cause, not an automated diagnosis.
  function reasonDetails(code){
    var rows={
      concept:['개념 부족','교과서·노트의 핵심 정의를 확인하고 내 말로 설명해 봐.'],
      confusion:['개념 혼동','비슷한 두 개념의 공통점·차이점과 예시를 비교해 봐.'],
      calculation:['계산 실수','풀이를 한 줄씩 적고 부호·단위·계산을 확인해 봐.'],
      interpretation:['문제 해석 오류','발문과 조건에 밑줄을 긋고 구할 것을 한 문장으로 써 봐.'],
      time:['시간 부족','시간 제한 없이 정확히 푼 뒤 익숙해지면 시간을 재 봐.'],
      other:['기타','막힌 단계를 직접 확인하고 한 가지를 다시 풀어 봐.']
    };
    return Object.prototype.hasOwnProperty.call(rows,code)?{code:code,label:rows[code][0],advice:rows[code][1]}:null;
  }
  function reasonMarkup(rid){
    var hist=(P().recall||{})[rid],last=Array.isArray(hist)?hist[hist.length-1]:null,prior=last&&last.r!=='good'?reasonDetails(last.cause):null;
    return '<fieldset class="rc-cause"><legend>어려웠던 이유 (선택)</legend>'+
      (prior?'<p>지난번 직접 선택한 이유: <b>'+esc(prior.label)+'</b> · '+esc(prior.advice)+'</p>':'')+
      '<label>이번에 어려웠다면 이유를 골라줘<select data-rc-cause><option value="">선택 안 함 / 아직 모르겠어</option>'+
      ['concept','confusion','calculation','interpretation','time','other'].map(function(code){var x=reasonDetails(code);return '<option value="'+code+'">'+esc(x.label)+'</option>'}).join('')+'</select></label>'+
      '<p data-rc-cause-advice role="status"></p><small>헷갈림·모름으로 저장할 때만 이유를 함께 기록해. 직접 선택이며 시험 점수가 아니야.</small></fieldset>';
  }
  function reschedule(rid, due, rating, cause) {
    if(!permitted()||!FP()||!['good','meh','bad'].includes(rating)||!state.reviews.some(function(x){return x.id===rid&&!x.done}))return null;
    var p = P(), t = today(); p.again = p.again || {}; p.againDone = p.againDone || {}; p.recall = p.recall || {};
    var r = state.reviews.find(function (x) { return x.id === rid; }) || {};
    p.againDone[rid + '@' + due] = 1;
    var hist = Array.isArray(p.recall[rid])?p.recall[rid]:(p.recall[rid]=[]),prior=hist.slice(); var entry={d:t,r:rating};if(rating!=='good'&&['concept','confusion','calculation','interpretation','time','other'].includes(cause))entry.cause=cause;hist.push(entry); if (hist.length > 12) hist.splice(0, hist.length - 12);
    var arr = (p.again[rid] || []).slice().sort(), past = arr.filter(function (d) { return d <= t; }), fut = arr.filter(function (d) { return d > t; });
    past.forEach(function (d) { p.againDone[rid + '@' + d] = 1; });   // 밀린 같은 복습도 함께 끝
    var prevDone = past.filter(function (d) { return d < due; }).pop(), last = prevDone || r.date || addD(due, -1), next;
    next=adaptiveDays(prior,t,last,due,rating).map(function(n){return addD(t,n)});
    fut=fut.filter(function(d){return d>next[next.length-1]});
    // Keep the nearest future dates before filling unused slots with historical dates.
    var future=Array.from(new Set(next.concat(fut))).sort().slice(0,12),old=Array.from(new Set(past)).sort();
    p.again[rid]=(future.length<12?old.slice(-(12-future.length)):[]).concat(future).sort();
    if (FP().save) FP().save();
    return next[0];
  }

  /* ---------- 시트 ---------- */
  var sheet = null;
  function close() { if (sheet) { sheet.remove(); sheet = null; } }
  function open(rid, due, quiz) {
    if(!permitted()||!FP())return;
    var r = state.reviews.find(function (x) { return x.id === rid; }); if (!r||r.done) return;
    var t=today(),pending=FP().again().find(function(x){return x.r.id===rid});
    due=pending?pending.date:t; // voluntary practice uses today, never a future scheduled date
    close();
    var pv = preview(rid, due || today());
    var qs = questions(r), cards=quiz?quizCards(r):[], ai = window.SHIRO_AI && SHIRO_AI.on && SHIRO_AI.on();
    sheet = document.createElement('div'); sheet.className = 'rc-wrap'; sheet.setAttribute('role', 'dialog'); sheet.setAttribute('aria-label', '기억 확인');
    sheet.innerHTML = '<div class="rc-sheet"><div class="rc-top"><b>🧠 기억 확인</b><button type="button" class="rc-x" data-rc-close aria-label="닫기">✕</button></div>' +
      '<p class="rc-title">' + esc((r.subject ? r.subject + ' · ' : '') + r.title) + '</p>' +
      '<p class="rc-how">노트는 덮고, 머릿속에서 꺼내서 답해봐. 말로 해도 되고 적어도 돼.</p>' + (quiz?quizMarkup(cards):'') +
      '<ol class="rc-qs">' + qs.map(function (q) { return '<li>' + esc(q) + '</li>'; }).join('') + '</ol>' +
      '<textarea class="rc-my" rows="3" maxlength="600" placeholder="(선택) 내 답 적기"></textarea>' +
      '<button type="button" class="primary rc-show" data-rc-show>정리 보고 맞춰보기</button>' +
      '<div class="rc-ans" hidden><pre>' + esc(answerText(r)) + '</pre>' +
      (window.FC_LESSON ? FC_LESSON.markup(FC_LESSON.forReview(rid), false) : '') +
      (ai ? '<button type="button" class="rc-ai" data-rc-ai>🧠 흰둥이에게 내 답 봐달라기</button><div class="rc-ai-out" hidden></div>' : '') +
      reasonMarkup(rid) + '<p class="rc-ask">어땠어?</p><div class="rc-rate">' +
      '<button type="button" data-rc-rate="good">😀<b>잘 앎</b><small>' + pv.good + '</small></button>' +
      '<button type="button" data-rc-rate="meh">🤔<b>헷갈림</b><small>' + pv.meh + '</small></button>' +
      '<button type="button" data-rc-rate="bad">😵<b>모름</b><small>' + pv.bad + '</small></button></div><p class="rc-how">최근 자기평가를 참고한 복습 간격이야. 기억력이나 시험 점수를 예측하지 않아.</p></div></div>';
    sheet.dataset.rid = rid; sheet.dataset.due = due; sheet._quizCards=cards;
    document.body.appendChild(sheet);
  }
  function aiCheck(btn) {
    if(!sheet||!permitted())return;
    var r = state.reviews.find(function (x) { return x.id === sheet.dataset.rid; }); if (!r) return;
    var my = sheet.querySelector('.rc-my').value.trim(), out = sheet.querySelector('.rc-ai-out');
    var q = my ? '복습 확인이야. 주제: ' + r.title + '\n질문: ' + questions(r).join(' / ') + '\n내 답: ' + my + '\n맞은 점, 빠진 점을 짧게 알려주고 정답은 2~3줄로 쉽게 설명해줘.'
      : '복습 확인이야. 주제: ' + r.title + '(' + (r.subject || '') + ')\n핵심 개념을 고1이 이해하게 3줄로 쉽게 설명해줘.';
    var n = noteOf(r);
    if (n && window.FC_LESSON) q += '\n[확인한 수업 자료]\n' + FC_LESSON.scope(n) + '\n' + FC_LESSON.text(n).slice(0, 1200) + '\n이 글과 메모만 근거로 확인해줘. 이 요청에 없는 사진 내용은 추측하지 마.';
    btn.disabled = true; btn.textContent = '🧠 보는 중… (최대 1~2분)'; out.hidden = false; out.textContent = '';
    SHIRO_AI.ask(q).then(function (a) { if (sheet) out.textContent = a || '지금은 답을 못 받았어. 정리 보고 스스로 맞춰봐.'; })
      .catch(function () { if (sheet) out.textContent = '지금은 흰둥이가 연결 안 돼. 정리 보고 스스로 맞춰봐.'; })
      .then(function () { if (sheet) { btn.disabled = false; btn.textContent = '🧠 다시 물어보기'; } });
  }

  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-rc-open],[data-rc-close],[data-rc-show],[data-rc-rate],[data-rc-ai],[data-rc-quiz-hint],[data-rc-quiz-answer]');
    if (!b) { if (sheet && e.target === sheet) close(); return; }
    var d = b.dataset;
    if (d.rcOpen) { e.preventDefault(); e.stopPropagation(); open(d.rcOpen, d.d,b.hasAttribute('data-rc-quiz')); return; }
    if(b.hasAttribute('data-rc-quiz-hint')||b.hasAttribute('data-rc-quiz-answer')){
      if(!sheet||!permitted()||!sheet.contains(b))return;
      var card=b.closest('.rc-quiz-card'),idx=Array.from(sheet.querySelectorAll('.rc-quiz-card')).indexOf(card),item=sheet._quizCards[idx];
      if(!card||!item)return;
      if(b.hasAttribute('data-rc-quiz-hint'))card.querySelector('[data-rc-quiz-hint-text]').hidden=false;
      else{var input=card.querySelector('[data-rc-quiz-input]').value.trim();card.querySelector('[data-rc-quiz-result]').hidden=false;card.querySelector('[data-rc-quiz-match]').textContent=!input?'답을 적지 않았어. 노트와 비교해 봐.':sameTerm(input,item.term)?'노트 용어와 일치해.':'노트 용어와 표기가 달라. 뜻이 같은지 직접 확인해 줘.'}
      return;
    }
    if (b.hasAttribute('data-rc-close')) { close(); return; }
    if (b.hasAttribute('data-rc-show')) { sheet.querySelector('.rc-ans').hidden = false; b.hidden = true; return; }
    if (b.hasAttribute('data-rc-ai')) { aiCheck(b); return; }
    if (d.rcRate) {
      if(!sheet||!permitted()||!sheet.contains(b)||sheet.querySelector('.rc-ans').hidden)return;
      var cause=sheet.querySelector('[data-rc-cause]');
      var next = reschedule(sheet.dataset.rid, sheet.dataset.due, d.rcRate,cause?cause.value:'');if(!next)return;
      var m = Number(next.slice(5, 7)) + '/' + Number(next.slice(8));
      close();
      notice(d.rcRate === 'good' ? '좋아! 다음 확인은 ' + m + '. 기억이 더 오래가 🧠' : d.rcRate === 'meh' ? '헷갈린 거 찾은 게 진짜 공부야. ' + m + '에 다시 볼게.' : '괜찮아, 모르는 걸 안 게 시작이야. 내일 다시 짧게 볼게.');
      setTimeout(render, 200);
    }
  }, true);

  document.addEventListener('change',function(e){
    if(!sheet||!permitted()||!sheet.contains(e.target)||!e.target.matches('[data-rc-cause]'))return;
    var detail=reasonDetails(e.target.value),out=sheet.querySelector('[data-rc-cause-advice]');
    if(out)out.textContent=detail?detail.advice:'';
  });
  window.addEventListener('pin-who',close);
  if(window.MutationObserver)new MutationObserver(function(){if(!permitted())close()}).observe(document.documentElement,{attributes:true,attributeFilter:['class']});

  /* ---------- 엄마 화면: 오늘의 승준 ---------- */
  function story() {
    var t = today(), fp = FP(), p = P(), share = p.share || {}, lines = [], recs = [];
    var L = fp ? fp.todays() : [], done = L.filter(function (x) { return x.t.done; });
    var foc = (p.focus || []).filter(function (f) { return f.date === t; }), fmin = foc.reduce(function (s, f) { return s + (f.min || 0); }, 0);
    var mood = ((ls('fc_kid_v1', {}) || {}).mood || {})[t];
    var hard = []; Object.keys(p.recall || {}).forEach(function (id) { var h = p.recall[id]; var x = h[h.length - 1]; if (x && x.d >= addD(t, -1) && x.r !== 'good') { var r = state.reviews.find(function (y) { return y.id === id; }); if (r) hard.push(r.subject || '복습'); } });
    hard = hard.filter(function (s, i, a) { return a.indexOf(s) === i; });
    var good = 0; Object.keys(p.recall || {}).forEach(function (id) { (p.recall[id] || []).forEach(function (x) { if (x.d === t && x.r === 'good') good++; }); });
    var notesT = (ls('fc_notes_v1', []) || []).filter(function (n) { return n && n.date === t; });
    var soon = state.dates.filter(function (x) { return !x.done && diff(t, x.date) >= 0 && diff(t, x.date) <= 2; }).sort(function (a, b) { return a.date.localeCompare(b.date); });

    if (L.length) lines.push(done.length === L.length ? '오늘 계획한 ' + L.length + '개를 모두 마쳤어요.' : done.length ? '오늘 계획한 ' + L.length + '개 중 ' + done.length + '개를 마쳤어요.' : '오늘 할 일 ' + L.length + '개를 정해뒀어요. 아직 시작 전이에요.');
    if (foc.length && share.flow) lines.push('집중 ' + foc.length + '번, 모두 ' + fmin + '분 했어요.');
    else if (foc.length) lines.push('오늘 집중 타이머를 썼어요.');
    if (notesT.length) lines.push(notesT.map(function (n) { return n.subject; }).filter(function (s, i, a) { return s && a.indexOf(s) === i; }).join('·') + ' 수업 정리를 남겼어요.');
    if (share.review && hard.length) lines.push(hard.join('·') + ' 복습에서 헷갈리는 부분이 있었어요.');
    else if (good) lines.push('복습 기억 확인을 ' + good + '개 했어요.');
    soon.forEach(function (x) { var g = diff(t, x.date); var nm0 = (x.subject && String(x.title).indexOf(x.subject) < 0 ? x.subject + ' ' : '') + x.title; lines.push((g === 0 ? '오늘은' : g === 1 ? '내일은' : '모레는') + ' ' + nm0 + (x.kind === '시험' ? josa(nm0) + ' 있어요.' : ' 준비가 필요해요.')); });
    if (mood === 'tired') lines.push('오늘 컨디션을 "지침"으로 남겼어요.');

    if (mood === 'tired') recs.push(['오늘은 많이 피곤했지. 충분히 쉬는 것도 공부야.', '컨디션을 "지침"으로 남겨서']);
    if (share.review && hard.length) recs.push(['어려운 부분은 내일 다시 해보면 돼. 오늘 찾은 것만으로도 충분해.', hard.join('·') + ' 복습이 헷갈렸다고 남겨서']);
    if (soon.some(function (x) { return x.kind === '시험'; })) recs.push(['시험 준비하는 데 필요한 거 있으면 말해줘.', '시험이 이틀 안이라서']);
    else if (soon.length) recs.push([soon[0].title + ' 준비하는 데 도울 거 있으면 말해줘.', '마감이 이틀 안이라서']);
    if (L.length && done.length === L.length) recs.push(['오늘 계획한 거 다 했네. 정말 수고했어.', '오늘 할 일을 모두 마쳐서']);
    else if (done.length) recs.push(['오늘도 수고했어. 남은 건 내일 해도 괜찮아.', '할 일 일부를 마쳐서']);
    if (notesT.length) recs.push(['수업 정리까지 해둔 거 멋지다.', '수업 정리를 남겨서']);
    if (!recs.length) recs.push(['오늘 하루 어땠어? 공부 얘기는 나중에 해도 돼.', '오늘 기록이 아직 적어서']);
    return { lines: lines, recs: recs.slice(0, 3) };
  }
  function storyCard() {
    var s = story();
    return '<section class="card pv-story"><h2>🌼 오늘의 승준</h2>' +
      (s.lines.length ? '<ul class="pv-story-l">' + s.lines.map(function (l) { return '<li>' + esc(l) + '</li>'; }).join('') + '</ul>' : '<p class="muted">오늘은 아직 남긴 기록이 없어요. 기록이 없다고 공부하지 않은 건 아니에요.</p>') +
      '<p class="pv-rocks-h">엄마에게 추천하는 한마디</p><ul class="pv-rec">' + s.recs.map(function (r) { return '<li><button type="button" data-pv-cheer="' + esc(r[0]) + '">' + esc(r[0]) + '</button><small>' + esc(r[1]) + ' 추천했어요 · 누르면 보내져요</small></li>'; }).join('') + '</ul>' +
      '<p class="pv-note">승준이가 남긴 기록과 공개 설정 안에서만 만들어요.</p></section>';
  }

  var prev = render;
  render = function () {
    prev();
    if (tab !== 'today' || !isParent()) return;
    var root = document.getElementById('content'), anchor = root.querySelector('.pv-motto') || root.querySelector('.pv-head');
    if (anchor && !root.querySelector('.pv-story')) anchor.insertAdjacentHTML('afterend', storyCard());
  };

  var css = document.createElement('style');
  css.textContent =
    'button.pl-rc{background:none!important;border:0!important;padding:0!important;min-height:0!important;text-align:left;color:inherit;font:inherit;box-shadow:none!important}' +
    '.rc-wrap{position:fixed;inset:0;z-index:1100;background:color-mix(in srgb,var(--u-solid) 40%,transparent);display:flex;align-items:flex-end;justify-content:center}' +
    '.rc-sheet{background:var(--u-surface);width:100%;max-width:520px;max-height:88vh;overflow:auto;border-radius:20px 20px 0 0;padding:16px 16px calc(18px + env(safe-area-inset-bottom));box-sizing:border-box}' +
    '.rc-top{display:flex;align-items:center;justify-content:space-between;font-size:17px}.rc-x{min-height:36px!important;padding:2px 12px!important;border-radius:999px!important}' +
    '.rc-title{margin:8px 0 2px;font-weight:700;color:var(--ink)}.rc-how{margin:0 0 8px;font-size:13.5px;color:var(--ink-3)}' +
    '.rc-qs{margin:0 0 10px;padding-left:20px;display:grid;gap:6px;font-size:15px}.rc-my{width:100%;box-sizing:border-box;margin-bottom:10px}.rc-show{width:100%}' +
    '.rc-ans pre{white-space:pre-wrap;font:inherit;font-size:15px;background:var(--u-soft);border-radius:12px;padding:10px 12px;margin:0 0 10px}' +
    '.rc-ai{width:100%;margin-bottom:8px}.rc-ai-out{white-space:pre-wrap;font-size:15px;background:var(--u-soft);border-radius:12px;padding:10px 12px;margin-bottom:8px}' +
    '.rc-ask{margin:6px 0;font-weight:700}.rc-rate{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}.rc-rate button{display:flex;flex-direction:column;align-items:center;gap:2px;padding:10px 4px!important;font-size:24px;border-radius:12px!important}.rc-rate b{font-size:15px}.rc-rate small{font-size:12.5px;color:var(--ink-3);font-weight:500}' +
    '.pv-story{border:2px solid var(--u-line);background:linear-gradient(var(--u-soft),var(--u-surface))}.pv-story-l{margin:0 0 8px;padding-left:18px;display:grid;gap:4px;font-size:15px}';
  document.head.appendChild(css);
  window.FC_RECALL = { open: open, reschedule: reschedule, story: story, questions: questions, answer: answerText, preview: preview, reasonDetails: reasonDetails, questionBank: questionBank, transferBank: transferBank, practicePool: practicePool, practiceResult: practiceResult };
  render();
})();
