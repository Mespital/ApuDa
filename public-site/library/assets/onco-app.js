(function(){
'use strict';
var O=window.APUDA_ONC, C=O.CANCERS, PAGE=document.body.dataset.page;
// 허브 주소(쿼리 없음)는 HTML의 고정 제목을 유지한다. 검색엔진은 JS가 바꾼 제목을 쓴다.
var BASE_TITLE=document.title;
var ORDER=Object.keys(C).sort(function(a,b){return C[a].vol-C[b].vol});
function coverOf(c){return '/assets/books/first30/'+c+'.webp?v=20261105-landscape-v2'}
function guideOf(c){return C[c].vol<=12?{href:'/library/mini/?cancer='+c,label:'진단 첫 30일 MINI (무료)'}:{href:'/library/first30/books/'+String(C[c].vol).padStart(2,'0'),label:'진단 첫 30일 핵심안내 (무료)'}}
var DRUG=Object.fromEntries(O.DRUGS.map(function(d){return [d.id,d]}));
var MK=Object.fromEntries(O.MARKERS.map(function(m){return [m.id,m]}));
var KIND={target:'표적치료 연결',io:'면역항암 연결',hormone:'호르몬치료 연결',monitor:'추적·진단 지표'};
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function $(s){return document.querySelector(s)}
function qs(){return new URLSearchParams(location.search)}
function setQS(obj,push){var p=qs();Object.keys(obj).forEach(function(k){obj[k]?p.set(k,obj[k]):p.delete(k)});var u=location.pathname+(p.toString()?'?'+p:'');(push?history.pushState:history.replaceState).call(history,null,'',u)}
function norm(s){return String(s||'').toLowerCase().replace(/\s+/g,'')}
function typeBadge(t){var T=O.TYPES[t];return '<span class="type" style="background:'+T.color+'">'+esc(T.label)+'</span>'}
function ctxC(){var c=qs().get('cancer');return C[c]?c:''}
function draftBox(){return '<p class="draft-note" role="note" data-review-status="pending"><strong>전문의 검토 대기 안내</strong><br>이 자료에는 암종별 전문의 검토를 기다리는 내용이 포함되어 있습니다. AI 자료 정리는 실제 임상 승인을 의미하지 않습니다. 치료 결정은 담당 의료진과 상의하세요. <a href="/library/review/">자료 출처·검토 범위</a></p>'}
function hasDraftCancer(x){return Array.isArray(x.cancers)&&x.cancers.some(function(c){return C[c]&&C[c].draft===true})}
function isNewOnly(x){return x.cancers.length&&x.cancers.every(function(c){return C[c]&&C[c].draft})}
function byList(x,ctx,f){if(!x.by)return '';var ks=Object.keys(x.by).sort(function(a,b){return (a===ctx?-1:0)-(b===ctx?-1:0)});return '<div class="sec"><h4>암종별 쓰임</h4>'+ks.map(function(c){var e=x.by[c];return '<div class="bycan'+(c===ctx?' on':'')+'"><b>'+esc(C[c].name)+'</b><p>'+esc(e[f]||'')+'</p>'+(e.note?'<p class="bynote">'+esc(e.note)+'</p>':'')+(e.result&&f!=='result'?'<p class="bynote">결과 의미: '+esc(e.result)+'</p>':'')+'</div>'}).join('')+'</div>'}
function cancerTags(list,link){return list.map(function(c){return link?'<a class="tag" href="/library/treatment-map/?cancer='+c+'">'+esc(C[c].name)+'</a>':'<span class="tag">'+esc(C[c].name)+'</span>'}).join('')}
/* 여러 암종에 쓰는 약은 바이오마커가 어느 암종 기준인지 괄호로 밝힌다(예: 세툭시맙 KRAS/RAS는 대장암 기준). */
function markerLabel(x,cancers){if(!Array.isArray(cancers)||cancers.length<2||!Array.isArray(x.cancers))return x.name;var hit=cancers.filter(function(c){return x.cancers.indexOf(c)>=0&&C[c]});if(!hit.length||hit.length===cancers.length)return x.name;return x.name+' ('+hit.map(function(c){return C[c].name}).join('·')+')'}
function markerTags(list,link,cancers){return list.map(function(m){var x=MK[m];if(!x)return '';return link?'<a class="tag m" href="/library/biomarkers/?id='+encodeURIComponent(m)+'">'+esc(markerLabel(x,cancers))+'</a>':'<span class="tag m">'+esc(markerLabel(x,cancers))+'</span>'}).join('')}
function fmtDate(s){if(!s)return '';var d=new Date(s);if(isNaN(d))return String(s).slice(0,10);return d.getFullYear()+'.'+String(d.getMonth()+1).padStart(2,'0')+'.'+String(d.getDate()).padStart(2,'0')}

/* ── header ── */
var NAV=[['map','/library/treatment-map/','🗺️ 치료결정 지도'],['drugs','/library/drugs/','💊 Drug Hub'],['biomarkers','/library/biomarkers/','🧬 바이오마커'],['about','/about/','💡 소개']];
$('#top').innerHTML='<a class="brand" href="/">ApuDa<small>아프지만, 다행이다.</small></a>'+
  '<nav class="nav">'+NAV.map(function(n){return '<a href="'+n[1]+'"'+(n[0]===PAGE?' class="on"':'')+'>'+n[2]+'</a>'}).join('')+'</nav>'+
  '<a class="back" href="/#floor-2">2F 서재로</a>';
$('#foot').innerHTML='<b>ApuDa는 치료를 결정하지 않습니다.</b> [안내] 이 정보는 일반적인 건강 정보를 알기 쉽게 정리한 참고 자료이며, 의사의 진료·진단·처방을 대신하지 않습니다. 치료 일정·용량·검사·부작용 대처는 환자의 상태와 의료기관에 따라 다르므로 담당 의료진의 판단과 안내를 따르세요. 이 페이지는 “왜 사람마다 치료가 달라지는지”를 이해하도록 돕는 환자교육용 자료이며, 개인의 진단·처방·예후 판단을 대신하지 않습니다. 국내 허가·급여 조건은 적응증과 치료 단계마다 다르고 수시로 바뀌므로 실제 사용 가능 여부는 담당 의료진과 <a href="https://nedrug.mfds.go.kr" target="_blank" rel="noopener">식약처 의약품안전나라</a>·<a href="https://www.hira.or.kr" target="_blank" rel="noopener">건강보험심사평가원</a>에서 확인하세요.<br>'+esc(O.BASIS);

/* ── live data (뉴스·공급부족) ── */
var NEWS=null, SUPPLY=null, SUPPLY_ASOF='';
function loadNews(){
  if(NEWS) return Promise.resolve(NEWS);
  var urls=['/news/data/oncology-30d.json','/news/data/period-highlights.json','/news/data/latest.json'];
  return Promise.all(urls.map(function(u){return fetch(u,{cache:'no-store'}).then(function(r){return r.ok?r.json():null}).catch(function(){return null})}))
  .then(function(rs){
    var items=[];
    if(rs[0]&&rs[0].items) items=items.concat(rs[0].items);
    if(rs[1]&&rs[1].periods) ['today','week','month'].forEach(function(k){var p=rs[1].periods[k];if(p&&p.items) items=items.concat(p.items)});
    var p2=rs[2]&&rs[2].path?fetch(rs[2].path,{cache:'no-store'}).then(function(r){return r.ok?r.json():null}).catch(function(){return null}):Promise.resolve(null);
    return p2.then(function(day){
      if(day&&Array.isArray(day.top_news)) items=items.concat(day.top_news);
      var seen={};NEWS=[];
      items.forEach(function(it){var t=it&&it.title;if(!t||seen[t])return;seen[t]=1;
        var url=(it.source_links&&it.source_links[0]&&it.source_links[0].url)||(it.source_urls&&it.source_urls[0])||'';
        var on=it.oncology||{};
        var hay=norm([t,(it.summary||[])[0],(on.drug_generic||[]).join(' '),(on.drug_brand||[]).join(' '),(on.biomarkers||[]).join(' '),(on.targets||[]).join(' ')].join(' '));
        NEWS.push({title:t.replace(/\s-\s[^-]+$/,''),url:url,date:it.published_at,pub:(it.publishers||[])[0]||'',hay:hay});
      });
      NEWS.sort(function(a,b){return String(b.date).localeCompare(String(a.date))});
      return NEWS;
    });
  });
}
function parseCSV(text){
  var rows=[],row=[],f='',q=false;
  for(var i=0;i<text.length;i++){var c=text[i];
    if(q){if(c==='"'){if(text[i+1]==='"'){f+='"';i++}else q=false}else f+=c}
    else if(c==='"')q=true;else if(c===','){row.push(f);f=''}
    else if(c==='\n'){row.push(f);rows.push(row);row=[];f=''}else if(c!=='\r')f+=c}
  if(f||row.length){row.push(f);rows.push(row)}
  var h=(rows.shift()||[]).map(function(x){return x.replace(/^﻿/,'').trim()});
  return rows.filter(function(r){return r.length>3}).map(function(r){var o={};h.forEach(function(k,i){o[k]=(r[i]||'').trim()});return o});
}
function loadSupply(){
  if(SUPPLY) return Promise.resolve(SUPPLY);
  return fetch('/news/downloads/mfds-drug-supply-issues.csv',{cache:'no-store'}).then(function(r){
    SUPPLY_ASOF=r.headers.get('last-modified')||'';return r.ok?r.text():'';
  }).then(function(t){SUPPLY=t?parseCSV(t):[];return SUPPLY}).catch(function(){SUPPLY=[];return SUPPLY});
}
function drugKeys(d){
  return d.match.filter(function(k){return k&&k.length>=2&&k.indexOf('(')<0&&k.indexOf('억제제')<0&&k.indexOf('요법')<0}).concat([d.en.split(/[\s(\/+]/)[0]].filter(function(x){return x&&x.length>4}));
}
function newsFor(keys,limit){
  var ks=keys.map(norm).filter(function(k){return k.length>=2});
  return (NEWS||[]).filter(function(n){return ks.some(function(k){return n.hay.indexOf(k)>=0})}).slice(0,limit||5);
}
function newsHtml(list){
  if(!list.length) return '<p style="color:var(--muted);font-size:12.5px">최근 30일 ApuDa 뉴스 데이터에서 관련 기사를 찾지 못했습니다.</p>';
  return '<div class="news">'+list.map(function(n){return '<a href="'+esc(n.url||'/news/')+'" target="_blank" rel="noopener"><b>'+esc(n.title)+'</b><small>'+esc(n.pub)+' · '+fmtDate(n.date)+'</small></a>'}).join('')+'</div>';
}

/* ═══════════ Drug Hub ═══════════ */
function pageDrugs(){
  var st={q:qs().get('q')||'',cancer:qs().get('cancer')||'',type:qs().get('type')||''};
  var root=$('#app');
  root.innerHTML=
   '<section class="hero"><div><span class="kicker">ApuDa DRUG HUB</span><h1>항암제 하나를 한눈에</h1><p>약 이름을 검색하면 <b>기전 → 관련 암종 → 바이오마커 → 공급상태 → 최근 뉴스</b>가 한 화면에 연결됩니다. 같은 약이라도 암종·병기·바이오마커·이전 치료에 따라 쓰이는 조건이 다릅니다.</p></div>'+
   '<div class="hero-stats"><div><b>'+O.DRUGS.length+'</b><small>약물·요법</small></div><div><b>'+ORDER.length+'</b><small>암종 연결</small></div></div></section>'+
   '<div id="dview"></div>'+
   '<div id="lview"><div class="tools"><label class="search">🔎<input id="q" type="search" placeholder="약 이름·영문명 검색 (예: 펨브롤리주맙, 오시머티닙, HER2)" value="'+esc(st.q)+'"></label>'+
   '<div class="chips" id="cchips"></div><div class="chips" id="tchips"></div></div><div class="grid" id="grid"></div></div>';
  var cch=$('#cchips'),tch=$('#tchips');
  cch.innerHTML='<button class="chip" data-c="">전체 암종</button>'+ORDER.map(function(c){return '<button class="chip" data-c="'+c+'">'+esc(C[c].name)+'</button>'}).join('');
  tch.innerHTML='<button class="chip" data-t="">전체 유형</button>'+Object.keys(O.TYPES).map(function(t){return '<button class="chip" data-t="'+t+'"><span class="dot" style="background:'+O.TYPES[t].color+'"></span>'+esc(O.TYPES[t].label)+'</button>'}).join('')+'<span class="count" id="cnt"></span>';
  cch.onclick=function(e){var b=e.target.closest('.chip');if(!b)return;st.cancer=b.dataset.c;setQS({cancer:st.cancer});list()};
  tch.onclick=function(e){var b=e.target.closest('.chip');if(!b)return;st.type=b.dataset.t;setQS({type:st.type});list()};
  $('#q').oninput=function(){st.q=this.value;setQS({q:st.q});list()};
  function list(){
    cch.querySelectorAll('.chip').forEach(function(b){b.classList.toggle('on',b.dataset.c===st.cancer)});
    tch.querySelectorAll('.chip').forEach(function(b){b.classList.toggle('on',b.dataset.t===st.type)});
    var q=norm(st.q);
    var arr=O.DRUGS.filter(function(d){
      if(st.cancer&&d.cancers.indexOf(st.cancer)<0)return false;
      if(st.type&&d.type!==st.type)return false;
      if(!q)return true;
      return norm([d.ko,d.en,d.brand,d.moa,d.markers.map(function(m){return MK[m]?MK[m].name:m}).join(' '),d.match.join(' ')].join(' ')).indexOf(q)>=0;
    });
    if(st.cancer){arr=arr.slice().sort(function(a,b){function sc(d){return (d.by&&d.by[st.cancer])||isNewOnly(d)?0:1}return sc(a)-sc(b)})}
    $('#cnt').textContent=arr.length+'개';
    $('#grid').innerHTML=arr.length?arr.map(function(d){
      return '<button class="card" data-id="'+d.id+'">'+typeBadge(d.type)+'<div><h3>'+esc(d.ko)+'</h3><span class="en">'+esc(d.en)+'</span></div>'+
        ''+'<p>'+esc(d.moa)+'</p>'+(st.cancer&&d.by&&d.by[st.cancer]?'<p class="byline"><b>'+esc(C[st.cancer].name)+'에서:</b> '+esc(d.by[st.cancer].use)+'</p>':'')+'<div class="tags">'+cancerTags(d.cancers)+markerTags(d.markers,false,d.cancers)+'</div></button>';
    }).join(''):'<div class="empty">조건에 맞는 약물이 없습니다. 검색어를 줄이거나 필터를 해제해 보세요.</div>';
  }
  $('#grid').onclick=function(e){var b=e.target.closest('.card');if(!b)return;setQS({id:b.dataset.id},true);route()};
  function detail(d){
    var dv=$('#dview'), ctx=ctxC(), be=ctx&&d.by&&d.by[ctx], showDraft=(ctx&&C[ctx].draft)||hasDraftCancer(d);
    dv.innerHTML='<div class="detail"><div><section class="panel"><div class="d-head"><div>'+typeBadge(d.type)+'<h2>'+esc(d.ko)+'</h2><div class="en">'+esc(d.en)+''+'</div></div><button class="closebtn" id="dclose">← 목록으로</button></div>'+
     '<div class="sec"><h4>기전 <span class="ev">허가사항 요약</span></h4><p>'+esc(d.moa)+'</p><p style="color:var(--muted);font-size:12.5px;margin-top:4px">'+esc(O.TYPES[d.type].label)+' — '+esc(O.TYPES[d.type].desc)+'</p></div>'+
     '<div class="sec"><h4>관련 암종</h4><div class="tags">'+cancerTags(d.cancers,true)+'</div></div>'+
     (d.markers.length?'<div class="sec"><h4>주요 바이오마커</h4><div class="tags">'+markerTags(d.markers,true,d.cancers)+'</div><p class="note">연결된 지표는 직접 표적·약물 선택 조건·참고 검사로 역할이 서로 다릅니다. 해당 암종의 허가·급여 기준을 진료팀과 확인하세요.</p></div>':'')+
     (showDraft?draftBox():'')+(be?'<div class="sec"><h4>'+esc(C[ctx].name)+'에서 쓰이는 상황</h4><p>'+esc(be.use)+'</p>'+(be.note?'<p class="bynote">'+esc(be.note)+'</p>':'')+'</div>':'')+'<div class="sec"><h4>'+(be?'다른 암종에서 주로 쓰이는 상황':'주로 쓰이는 상황')+' <span class="ev guide">가이드라인</span></h4><p>'+esc(d.use)+'</p></div>'+byList(d,ctx,'use')+
     '<div class="sec"><h4>흔히 알려진 부작용</h4><ul>'+d.se.map(function(x){return '<li>'+esc(x)+'</li>'}).join('')+'</ul></div>'+
     '<div class="sec meaning"><b>환자에게 의미</b><p>'+esc(d.note||'같은 약이라도 암종·병기·바이오마커·이전 치료에 따라 사용할 수 있는 조건이 다릅니다.')+'</p></div>'+
     '</section><section class="panel"><div class="sec" style="margin-top:0"><h4>최근 뉴스 <span class="ev press">언론보도</span></h4><div id="dnews"><p style="color:var(--muted);font-size:12.5px">불러오는 중…</p></div></div></section></div>'+
     '<aside class="side-sticky"><section class="panel"><div class="sec" style="margin-top:0"><h4>국내 상태</h4><div class="status">'+
       '<div class="st"><div class="st-h">허가 <span class="light na">적응증별 상이</span></div><p>암종·치료 단계마다 허가 범위가 다릅니다. 품목별 허가사항은 식약처에서 확인하세요.</p><a class="ext" href="https://nedrug.mfds.go.kr/searchDrug?itemName='+encodeURIComponent(drugKeys(d)[0]||d.ko)+'" target="_blank" rel="noopener">의약품안전나라 ↗</a></div>'+
       '<div class="st"><div class="st-h">건강보험 급여 <span class="light na">조건 확인 필요</span></div><p>같은 약도 적응증·바이오마커·치료차수에 따라 급여 여부가 다릅니다. 담당 의료진·원무과에 확인하세요.</p><a class="ext" href="https://www.hira.or.kr" target="_blank" rel="noopener">심평원 ↗</a><a class="ext" href="/news/">ApuDa 급여 변화 ↗</a></div>'+
       '<div class="st" id="dsupply"><div class="st-h">공급 <span class="light na">확인 중</span></div></div>'+
     '</div><div class="caution">공급 부족 소식이 있어도 치료 일정이나 약제를 임의로 변경하지 말고 치료기관에 확인하세요.</div></div></section></aside></div>';
    $('#dclose').onclick=function(){setQS({id:''},true);route()};
    loadSupply().then(function(rows){
      var keys=drugKeys(d), now=new Date(), cut=new Date(now.getFullYear()-3,now.getMonth(),now.getDate());
      var hit=rows.filter(function(r){return keys.some(function(k){return r['품목명'].indexOf(k)>=0})});
      var recent=hit.filter(function(r){var a=new Date(r['신고일']||r['공급부족예상일']);var b=new Date(r['정상화예상일']);return (a>=cut)||(b>=now)});
      recent.sort(function(a,b){return String(b['신고일']||b['공급부족예상일']).localeCompare(String(a['신고일']||a['공급부족예상일']))});
      // 신고 이력은 실제 재고·공급 정상화 여부를 입증하지 않음.
      var light=recent.length?'<span class="light warn">신고 이력 '+recent.length+'건</span>':'<span class="light na">최근 신고 이력 없음</span>';
      var html='<div class="st-h">공급 관련 신고 이력 <span class="ev official">식약처 보고자료</span> '+light+'</div>';
      html+='<p class="caution"><b>현재 공급 가능 여부를 나타내는 실시간 정보가 아닙니다.</b> 과거 신고와 정상화 <em>예정</em> 날짜만으로 현재 공급부족 또는 정상화를 확정할 수 없습니다. 투약 일정 변경 전 병원 약제부·처방 의료진에게 확인하세요.</p>';
      if(!rows.length) html='<div class="st-h">공급 신고 이력 <span class="light na">데이터 없음</span></div><p>식약처 공급부족 신고자료를 불러오지 못했습니다. 현재 공급 여부는 병원에 확인하세요.</p>';
      else if(!recent.length) html+='<p>이 데이터에서 최근 3년 내 일치하는 신고를 찾지 못했습니다.'+(hit.length?' (그 이전 신고 이력 '+hit.length+'건)':'')+' 신고가 없다는 뜻이 공급을 보증하지는 않습니다.</p>';
      else html+=recent.slice(0,4).map(function(r){var b=new Date(r['정상화예상일']);var past=!isNaN(b)&&b<now;
        return '<div class="supply-row"><b>'+esc(r['품목명'])+'</b><br>'+esc(r['업체명'])+' · 신고일 '+esc(r['신고일']||'-')+'<br>신고 당시 정상화 <b>예정일</b> '+esc(r['정상화예상일']||'미기재')+(past?' <span class="light na">예정일 경과 · 실제 상태 미확인</span>':'')+(r['공급부족사유']?'<br><span style="color:#7a8ea3">신고 사유: '+esc(r['공급부족사유'].slice(0,70))+(r['공급부족사유'].length>70?'…':'')+'</span>':'')+'</div>'}).join('')+(recent.length>4?'<p>외 '+(recent.length-4)+'건의 신고 이력</p>':'');
      html+='<a class="ext" href="/news/downloads/mfds-drug-supply-issues.xlsx">공식 신고 목록 내려받기 ↓</a>';
      $('#dsupply').innerHTML=html;
    });
    loadNews().then(function(){var el=$('#dnews');if(el)el.innerHTML=newsHtml(newsFor(drugKeys(d),6))}).catch(function(){var el=$('#dnews');if(el)el.innerHTML=newsHtml([])});
    document.title=d.ko+' | ApuDa Drug Hub';
  }
  function route(){
    var id=qs().get('id'), d=id&&DRUG[id];
    $('#lview').style.display=d?'none':'';$('.hero').style.display=d?'none':'';
    if(d){detail(d);window.scrollTo(0,0)}else{$('#dview').innerHTML='';document.title=BASE_TITLE;list()}
  }
  addEventListener('popstate',function(){st.cancer=qs().get('cancer')||'';st.type=qs().get('type')||'';st.q=qs().get('q')||'';$('#q').value=st.q;route()});
  route();
}

/* ═══════════ Biomarker Navigator ═══════════ */
function pageMarkers(){
  var st={cancer:qs().get('cancer')||'',kind:''};
  var root=$('#app');
  root.innerHTML='<section class="hero"><div><span class="kicker">ApuDa BIOMARKER NAVIGATOR</span><h1>왜 이 검사를 하나요?</h1><p>약 이름보다 먼저 알아야 할 것은 <b>“내 암에 어떤 표지가 있는가”</b>입니다. 검사 하나를 누르면 <b>어떤 암에서 → 왜 검사하는지 → 결과가 치료와 어떻게 연결되는지 → 관련 약물 → 최근 뉴스</b>로 이어집니다.</p></div>'+
   '<div class="hero-stats"><div><b>'+O.MARKERS.length+'</b><small>바이오마커</small></div><div><b>'+O.DRUGS.length+'</b><small>연결 약물</small></div></div></section>'+
   '<div id="dview"></div><div id="lview"><div class="tools"><div class="chips" id="cchips"></div><div class="chips" id="kchips"></div></div><div class="grid" id="grid"></div></div>';
  $('#cchips').innerHTML='<button class="chip" data-c="">전체 암종</button>'+ORDER.map(function(c){return '<button class="chip" data-c="'+c+'">'+esc(C[c].name)+'</button>'}).join('');
  $('#kchips').innerHTML='<button class="chip" data-k="">전체</button>'+Object.keys(KIND).map(function(k){return '<button class="chip" data-k="'+k+'">'+KIND[k]+'</button>'}).join('');
  $('#cchips').onclick=function(e){var b=e.target.closest('.chip');if(!b)return;st.cancer=b.dataset.c;setQS({cancer:st.cancer});list()};
  $('#kchips').onclick=function(e){var b=e.target.closest('.chip');if(!b)return;st.kind=b.dataset.k;list()};
  function list(){
    document.querySelectorAll('#cchips .chip').forEach(function(b){b.classList.toggle('on',b.dataset.c===st.cancer)});
    document.querySelectorAll('#kchips .chip').forEach(function(b){b.classList.toggle('on',b.dataset.k===st.kind)});
    var arr=O.MARKERS.filter(function(m){return (!st.cancer||m.cancers.indexOf(st.cancer)>=0)&&(!st.kind||m.kind===st.kind)});
    $('#grid').innerHTML=arr.map(function(m){return '<button class="card" data-id="'+esc(m.id)+'"><span class="mk-kind '+m.kind+'">'+KIND[m.kind]+'</span><div><h3>'+esc(m.name)+'</h3><span class="en">'+esc(m.full)+'</span></div><p>'+esc(((st.cancer&&m.by&&m.by[st.cancer])?m.by[st.cancer].why:m.why).split('. ')[0].replace(/\.$/,''))+'.</p><div class="tags">'+cancerTags(m.cancers)+'</div></button>'}).join('')||'<div class="empty">해당 조건의 바이오마커가 없습니다.</div>';
  }
  $('#grid').onclick=function(e){var b=e.target.closest('.card');if(!b)return;setQS({id:b.dataset.id},true);route()};
  function detail(m){
    var ctx=ctxC(), be=ctx&&m.by&&m.by[ctx], showDraft=(ctx&&C[ctx].draft)||hasDraftCancer(m);
    var drugs=m.drugs.map(function(x){return DRUG[x]}).filter(Boolean);
    $('#dview').innerHTML='<div class="detail"><div><section class="panel"><div class="d-head"><div><span class="mk-kind '+m.kind+'">'+KIND[m.kind]+'</span><h2>'+esc(m.name)+'</h2><div class="en">'+esc(m.full)+'</div></div><button class="closebtn" id="dclose">← 목록으로</button></div>'+
      '<div class="sec"><h4>① 어떤 암에서 검사하나요?</h4><div class="tags">'+cancerTags(m.cancers,true)+'</div></div>'+
      '<div class="sec"><h4>② 어떻게 검사하나요?</h4><p>'+esc(be&&be.test?be.test:m.test)+'</p></div>'+
      (showDraft?draftBox():'')+'<div class="sec"><h4>③ 왜 검사하나요?'+(be?' ('+esc(C[ctx].name)+')':'')+' <span class="ev guide">가이드라인</span></h4><p>'+esc(be?be.why:m.why)+'</p></div>'+
      '<div class="sec meaning"><b>④ 결과는 치료와 어떻게 연결되나요?</b><p>'+esc(be?be.result:m.result)+'</p></div>'+byList(m,ctx,'why')+
      '<div class="sec"><h4>⑤ 관련 약물</h4>'+(drugs.length?'<div class="grid" style="margin-top:0">'+drugs.map(function(d){return '<a class="card" href="/library/drugs/?id='+d.id+'">'+typeBadge(d.type)+'<div><h3>'+esc(d.ko)+'</h3><span class="en">'+esc(d.en)+'</span></div></a>'}).join('')+'</div>':'<p style="color:var(--muted)">이 지표는 약을 고르는 기준이라기보다 진단·추적에 쓰입니다.</p>')+'</div>'+
      '</section><section class="panel"><div class="sec" style="margin-top:0"><h4>⑥ 최근 뉴스 <span class="ev press">언론보도</span></h4><div id="dnews"><p style="color:var(--muted);font-size:12.5px">불러오는 중…</p></div></div></section></div>'+
      '<aside class="side-sticky"><section class="panel"><div class="sec" style="margin-top:0"><h4>진료실에서 이렇게 물어보세요</h4><ol class="qlist"><li>'+esc(be&&be.q?be.q:m.q)+'</li><li>검사 결과지는 사본으로 받을 수 있나요?</li><li>결과가 나오기 전에 치료를 시작해도 되나요?</li></ol></div>'+
      '<div class="sec"><h4>암종별 치료결정 지도에서 보기</h4><div class="mini-links">'+m.cancers.map(function(c){return '<a href="/library/treatment-map/?cancer='+c+'">🗺️ '+esc(C[c].name)+' 치료결정 지도<i>→</i></a>'}).join('')+'</div></div></section></aside></div>';
    $('#dclose').onclick=function(){setQS({id:''},true);route()};
    var keys=[m.name.split(/[\s\/·]/)[0],m.id].concat(m.id==='PDL1'?['PD-L1']:[]).concat(m.id==='MSI'?['MSI-H','dMMR']:[]).concat(m.id==='CLDN18'?['클라우딘','CLDN18']:[]).filter(function(k){return k&&k.length>=3});
    loadNews().then(function(){var el=$('#dnews');if(el)el.innerHTML=newsHtml(newsFor(keys,6))}).catch(function(){});
    document.title=m.name+' 바이오마커 | ApuDa';
  }
  function route(){var id=qs().get('id'),m=id&&MK[id];$('#lview').style.display=m?'none':'';$('.hero').style.display=m?'none':'';if(m){detail(m);scrollTo(0,0)}else{$('#dview').innerHTML='';document.title=BASE_TITLE;list()}}
  addEventListener('popstate',function(){st.cancer=qs().get('cancer')||'';route()});
  route();
}

/* ═══════════ 치료결정 지도 ═══════════ */
function pageMap(){
  function mapCancer(){var p=qs().getAll('cancer');if(!p.length)return 'breast';var c=p.length===1?p[0].trim().toLowerCase():'';if(c==='pancreatic')c='pancreas';return Object.prototype.hasOwnProperty.call(C,c)?c:'';}
  var cur=mapCancer();
  var root=$('#app');
  root.innerHTML='<section class="hero"><div><span class="kicker">ApuDa TREATMENT DECISION MAP</span><h1>왜 사람마다 치료가 다를까요?</h1><p>같은 암이라도 <b>종류 → 병기 → 수술 가능성 → 바이오마커 → 이전 치료</b>에 따라 치료의 길이 갈립니다. 암종을 고르면 치료가 결정되는 순서를 한눈에 보여 드립니다.</p>'+
   '<div class="principle">⚖️ <span><b>ApuDa는 “이 약을 쓰세요”라고 결정하지 않습니다.</b> 내 치료가 왜 그렇게 정해졌는지 이해하고, 진료실에서 더 좋은 질문을 하도록 돕습니다.</span></div></div>'+
   '<div class="hero-stats"><div><b>'+ORDER.length+'</b><small>암종</small></div><div><b>단계별</b><small>결정 흐름</small></div></div></section>'+
   (O.GROUPS?'<label class="pick">내 암 고르기 <select id="pick" aria-label="암종 선택">'+O.GROUPS.map(function(G){return '<optgroup label="'+esc(G[0])+'">'+G[1].filter(function(c){return C[c]}).map(function(c){return '<option value="'+c+'">'+esc(C[c].name)+'</option>'}).join('')+'</optgroup>'}).join('')+'</select></label>':'')+'<div class="cancer-tabs" id="tabs">'+ORDER.map(function(c){return '<button class="ctab" data-c="'+c+'"><i style="--cover:url(\''+coverOf(c)+'\')"></i><span>'+esc(C[c].name)+'</span></button>'}).join('')+'</div><div id="map"></div>';
  $('#tabs').onclick=function(e){var b=e.target.closest('.ctab');if(!b)return;cur=b.dataset.c;setQS({cancer:cur},true);draw(true)};
  if($('#pick'))$('#pick').onchange=function(){cur=this.value;setQS({cancer:cur},true);draw(true)};
  function draw(scroll){
    document.querySelectorAll('.ctab').forEach(function(b){b.classList.toggle('on',b.dataset.c===cur);b.setAttribute('aria-pressed',String(b.dataset.c===cur));});
    if($('#pick')){$('#pick').value=cur;if(!cur)$('#pick').selectedIndex=-1;}
    if(!cur){$('#map').innerHTML='<p class="principle" role="status">공유 링크의 암종을 찾을 수 없어요. 위에서 암종을 다시 골라 주세요.</p>';return;}
    var M=O.MAPS[cur], name=C[cur].name;
    var on=document.querySelector('.ctab.on'); if(on&&on.scrollIntoView&&matchMedia('(max-width:640px)').matches) on.scrollIntoView({block:'nearest',inline:'center'});
    var mks=O.MARKERS.filter(function(m){return m.cancers.indexOf(cur)>=0});
    var drugs=O.DRUGS.filter(function(d){return d.cancers.indexOf(cur)>=0});
    var byType={};drugs.forEach(function(d){(byType[d.type]=byType[d.type]||[]).push(d)});
    $('#map').innerHTML='<div class="map-wrap"><section class="panel"><span class="kicker">'+esc(name)+' 치료결정 지도 · Vol. '+C[cur].vol+'</span>'+(C[cur].draft?draftBox():'')+(window.APUDA_EMERG?APUDA_EMERG.html(cur):'')+'<p class="lead">'+esc(M.lead)+'</p>'+
      '<div class="flowline" style="margin-top:14px">'+M.steps.map(function(s,i){return (i?'<em>→</em>':'')+'<span>'+esc(s.t)+'</span>'}).join('')+'</div>'+
      '<div class="flow">'+M.steps.map(function(s,i){return '<div class="step"><div class="node">'+(i+1)+'</div><div class="step-body"><small>STEP '+(i+1)+' · '+esc(s.t)+'</small><h3>'+esc(s.q)+'</h3><p>'+esc(s.d)+'</p>'+(s.m&&s.m.length?'<div class="tags">'+markerTags(s.m,true)+'</div>':'')+'</div></div>'}).join('')+'</div></section>'+
      '<aside class="side-sticky"><section class="panel"><div class="sec" style="margin-top:0"><h4>치료의 큰 축</h4><div class="axes">'+M.axes.map(function(a){return '<span>'+esc(a)+'</span>'}).join('')+'</div></div>'+
      '<div class="sec"><h4>진료실 질문 3가지</h4><ol class="qlist">'+M.qs.map(function(q){return '<li>'+esc(q)+'</li>'}).join('')+'</ol>'+(O.GOAL_Q?'<p class="goalq">함께 물어보면 좋은 질문: '+esc(O.GOAL_Q)+'</p>':'')+'</div>'+
      '<div class="sec"><h4>관련 바이오마커</h4><div class="tags">'+markerTags(mks.map(function(m){return m.id}),true)+'</div></div>'+
      '<div class="sec"><h4>관련 약물 <a href="/library/drugs/?cancer='+cur+'" style="margin-left:auto;color:var(--blue);font-size:11px">Drug Hub에서 전체 보기 →</a></h4>'+Object.keys(O.TYPES).filter(function(t){return byType[t]}).map(function(t){return '<div class="drug-group"><b>'+esc(O.TYPES[t].label)+'</b><div class="tags">'+byType[t].map(function(d){return '<a class="tag" href="/library/drugs/?cancer='+cur+'&id='+d.id+'">'+esc(d.ko.replace(/\(.*\)/,''))+'</a>'}).join('')+'</div></div>'}).join('')+'</div>'+
      '<div class="sec"><h4>'+esc(name)+' 더 읽기</h4><div class="mini-links"><a href="'+guideOf(cur).href+'">📖 '+esc(name)+' '+guideOf(cur).label+'<i>→</i></a><a href="/library/faq/?cancer='+cur+'">❓ '+esc(name)+' FAQ<i>→</i></a></div></div></section></aside></div>';
    document.title=qs().has('cancer')?name+' 치료결정 지도 | ApuDa':BASE_TITLE;
    if(scroll){var t=$('#map').getBoundingClientRect().top+scrollY-130;scrollTo({top:t,behavior:'smooth'})}
  }
  addEventListener('popstate',function(){cur=mapCancer();draw()});
  draw(false);
}

if(PAGE==='drugs') pageDrugs(); else if(PAGE==='biomarkers') pageMarkers(); else pageMap();
})();
