/* ApuDa 길잡이 — 모든 층·모든 사이트 공용 통합 도우미 (v1.0, 2026-10-04)
 * 사용: <script src="https://apuda.app/assets/apuda-bot.js" data-context="home" defer></script>
 *   data-context : home | mini | faq | drugs | biomarkers | map | note | news | about | cancercheck | checkup | support | care | pet | farm | (생략 시 경로로 자동 판단)
 *   data-launcher: "none" 이면 떠 있는 버튼을 숨김 (window.ApudaBot.open() 으로 열기)
 *   data-pos     : "left" 이면 왼쪽 아래
 * 원칙: 진단·처방하지 않음 / 위기(자해) → 응급 → 안내 순서 / 서버 전송 없음(기기 안 규칙 기반)
 */
(function(){
'use strict';
if(window.ApudaBot)return;
var BASE=(function(){try{var s=document.currentScript&&document.currentScript.src;if(s&&/^https?:/.test(s)){var u=new URL(s);if(u.host!==location.host)return u.origin}}catch(e){}return ''})();
var SCRIPT=document.currentScript||{};
var DS=(SCRIPT.dataset)||{};
function A(p){return /^https?:/.test(p)?p:BASE+p}
/* 이동 화면(아프지만, 다행이다 · 이동 중입니다) 함께 불러오기 */
if(DS.globalSearch!=='true'&&!window.ApudaTransit&&!document.querySelector('script[src*="apuda-transit.js"]')){var tsc=document.createElement('script');tsc.src=A('/assets/apuda-transit.js');tsc.defer=true;(document.head||document.documentElement).appendChild(tsc)}

/* ── 사이트 지도 ── */
var SITES=[
 {id:'home',fl:'',ico:'🏢',name:'ApuDa 홈 (5층 빌딩)',url:'/',desc:'층을 눌러 필요한 서비스로 이동',kw:['홈','처음','메인','빌딩','첫화면']},
 {id:'about',fl:'',ico:'💡',name:'ApuDa 소개·사용법',url:'/about/',desc:'ApuDa.app이 무엇인지, 층별로 무엇을 하는지',kw:['소개','사용법','어떤곳','뭐하는','apuda가','아프다가','이용방법','도움말']},
 {id:'cancercheck',fl:'1F',ico:'🧭',name:'암 신호·검진 확인',url:'/risk/',desc:'국가암검진 대상·일정과 증상·위험요인 50문항 정리',kw:['위험도','위험요인','가능성','자가진단','암일까','걸릴','예방']},
 {id:'checkup',fl:'1F',ico:'🩺',name:'건강검진 선택 항목',url:'/checkup/',desc:'기본검진 외 추가로 고려할 검사 정리',kw:['검진','건강검진','종합검진','선택항목','추가검사','국가검진','내시경검사']},
 {id:'library',fl:'2F',ico:'📚',name:'암 정보 서재 (30종 가이드북)',url:'/#floor-2',desc:'암종별 첫 30일 핵심안내·MINI·FAQ·영상 (완전판 준비 중)',kw:['서재','가이드북','책','첫30일','첫 30일','미니','웹북','도서']},
 {id:'map',fl:'2F',ico:'🗺️',name:'치료결정 지도',url:'/library/treatment-map/',desc:'왜 사람마다 치료가 다른지, 암종별 6단계',kw:['치료결정','치료지도','치료순서','치료과정','병기','어떤치료','치료방법']},
 {id:'drugs',fl:'2F',ico:'💊',name:'항암제 Drug Hub',url:'/library/drugs/',desc:'약 기전·부작용·공급상태·최근 뉴스',kw:['항암제','약정보','약이름','부작용','공급부족','품절','표적치료제','면역항암제','drug']},
 {id:'regimens',fl:'2F',ico:'💉',name:'항암 요법별 관리 가이드',url:'/library/regimens/',desc:'주기·백혈구 낮은 시기·부작용 관리·연락 기준',kw:['항암요법','요법','폴폭스','folfox','젤록스','폴피리녹스','r-chop','알촙','항암주기','주기','다음항암','항암일정','nadir','호중구감소','부작용관리','며칠째']},
 {id:'markers',fl:'2F',ico:'🧬',name:'바이오마커 Navigator',url:'/library/biomarkers/',desc:'왜 이 검사를 하는지, 결과와 치료의 연결',kw:['바이오마커','유전자검사','유전자','ngs','변이','표지자','검사결과','결과지']},
 {id:'comic',fl:'2F',ico:'🖼️',name:'4컷 만화 암 정보',url:'https://product.kyobobook.co.kr/detail/S000219012641',ext:1,desc:'검사·병기·치료를 그림으로 쉽게',kw:['만화','4컷','그림으로']},
 {id:'support',fl:'3F',ico:'🤝',name:'암 환자 지원 정보',url:'/support/',desc:'산정특례·의료비·지원제도',kw:['산정특례','의료비','지원','지원금','치료비','비용','돈','보험','재난적','본인부담','장애','복지','휴직']},
 {id:'note',fl:'4F',ico:'📘',name:'암환자 노트',url:'/note/',desc:'말하듯 쓰면 정리 · 위험 신호 안내 · 진료요약',kw:['노트','기록','일지','체온','증상기록','일정','복약','약기록','진료요약','다이어리','수첩']},
 {id:'care',fl:'4F',ico:'🩹',name:'ApuDa Care (일상 건강)',url:'/care/',desc:'일반질환·예방접종·생활 건강',kw:['케어','감기','예방접종','백신','일반질환','생활건강']},
 {id:'cafe',fl:'5F',ico:'💬',name:'아프다 카페 (커뮤니티)',url:'https://cafe.naver.com/2ndpart',ext:1,desc:'환자·보호자 경험 나누기',kw:['카페','커뮤니티','후기','경험','모임','소통','다른환자','이야기']},
 {id:'news',fl:'',ico:'📰',name:'오늘의 뉴스 브리핑',url:'/news/',desc:'제약·헬스케어 뉴스',kw:['뉴스','브리핑','소식','기사']},
 {id:'oncnews',fl:'',ico:'🎗️',name:'항암제·암 뉴스',url:'/news/oncology/',desc:'허가·급여·임상·바이오마커 변화',kw:['항암제뉴스','신약','허가','급여','임상','승인']},
 {id:'pet',fl:'Family',ico:'🐾',name:'ApuDa.pet',url:'/pet/',desc:'반려동물 건강',kw:['반려','강아지','고양이','펫','반려동물']},
 {id:'farm',fl:'Family',ico:'🐄',name:'ApuDa.farm',url:'/farm/',desc:'축산 동물 건강',kw:['축산','농장','소','돼지','닭','가축']},
 {id:'my',fl:'',ico:'👤',name:'My ApuDa (로그인)',url:'https://my.apuda.app/my',ext:1,desc:'ApuDa ID 개인 건강기록',kw:['로그인','회원','마이','my','내계정','가입']}
];
var SITE=Object.fromEntries(SITES.map(function(s){return [s.id,s]}));
var CANCER=[['breast','유방암',['유방']],['lung','폐암',['폐']],['stomach','위암',['위암']],['colorectal','대장암',['대장','직장암','결장암','직장']],['thyroid','갑상선암',['갑상선','갑상샘']],['kidney','신장암',['신장','콩팥','신세포']],['prostate','전립선암',['전립선']],['pancreas','췌장암',['췌장']],['biliary','담도암',['담도','담관','담낭']],['liver','간암',['간암','간세포']],['lymphoma','림프종',['림프']],['cervical','자궁경부암',['자궁경부']]];

/* ── 페이지별 설정 ── */
function detect(){
  if(DS.context)return DS.context;var p=location.pathname,h=location.host;
  if(/cancercheck/.test(h)||/^\/risk/.test(p))return 'cancercheck';if(/apuda-check/.test(h)||/^\/checkup/.test(p))return 'checkup';if(/support/.test(h)||/^\/support/.test(p))return 'support';
  if(/^\/note/.test(p))return 'note';if(/\/library\/mini/.test(p))return 'mini';if(/\/library\/faq/.test(p))return 'faq';
  if(/\/library\/drugs/.test(p))return 'drugs';if(/\/library\/biomarkers/.test(p))return 'biomarkers';if(/treatment-map/.test(p))return 'map';
  if(/^\/news/.test(p))return 'news';if(/^\/about/.test(p))return 'about';if(/^\/care/.test(p))return 'care';if(/^\/pet/.test(p))return 'pet';if(/^\/farm/.test(p))return 'farm';
  return 'home';
}
var CTX=detect();
function curCancer(){var q=new URLSearchParams(location.search).get('cancer');return CANCER.find(function(c){return c[0]===q})}
var CONF={
 home:{t:'ApuDa 길잡이',g:'안녕하세요, <b>ApuDa 길잡이</b>예요. 아래에서 자료를 고르거나 “폐암 FAQ”, “선행요법 뜻”처럼 입력해 보세요.',chips:[['📖 진단 첫 30일 안내','첫 30일 책'],['❓ 암종별 FAQ','암종별 FAQ'],['🔎 암 용어 찾기','암 용어 찾기'],['🚨 응급 증상','응급'],['🎗️ 내 암종 정보','암종 고르기'],['📘 체온·증상 기록','노트'],['💰 치료비 지원','치료비 지원'],['💡 ApuDa 소개','ApuDa 소개']]},
 about:{t:'ApuDa 길잡이',g:'궁금한 서비스를 말씀하시면 사용법을 알려드리고 바로 데려다 드려요.',chips:[['🏢 층별 안내','전체 메뉴'],['🎗️ 내 암종 정보','암종 고르기'],['📘 노트 사용법','노트 사용법'],['💊 약 찾기','항암제']]},
 mini:{t:'무료 웹북 도우미',g:function(){var c=curCancer();return '<b>'+(c?c[1]+' ':'')+'첫 30일 웹북</b>을 보고 계세요. 웹에서 앞부분을 읽고, <b>책 전체 PDF도 코드 없이 무료</b>로 받을 수 있어요. 위쪽 PDF 받기를 눌러 주세요.'},chips:[['⬇ 다운로드 방법','다운로드 방법'],['❓ 이 암 FAQ','이 암 FAQ'],['🗺️ 이 암 치료결정 지도','이 암 치료지도'],['💊 관련 항암제','이 암 약'],['📚 다른 암종 책','다른 암종 책']]},
 faq:{t:'FAQ 도우미',g:'질문을 눌러 펼쳐 보세요. 진료 때 물어볼 질문은 <b>노트에 저장</b>해 두면 진료요약에 모여요.',chips:[['📖 첫 30일 책 읽기','이 암 책'],['🗺️ 치료결정 지도','이 암 치료지도'],['📘 질문 노트에 저장','질문 저장 방법']]},
 drugs:{t:'Drug Hub 도우미',g:'<b>약 이름을 그대로</b> 써 주세요(상품명·성분명 모두 OK). 기전·부작용·공급상태·뉴스를 바로 보여드려요.',chips:[['🔎 예: 펨브롤리주맙','펨브롤리주맙'],['📦 공급부족 표시란?','공급부족이란'],['🧬 바이오마커 보기','바이오마커'],['📘 내 약 노트에 기록','약 기록 방법']]},
 biomarkers:{t:'바이오마커 도우미',g:'검사 이름(EGFR, HER2, PD-L1, MSI…)을 쓰시면 그 검사가 왜 필요한지와 관련 약으로 연결해 드려요.',chips:[['🔎 예: HER2','HER2'],['📄 결과지 읽는 법','결과지 읽는 법'],['🗺️ 치료결정 지도','치료결정 지도']]},
 map:{t:'치료결정 지도 도우미',g:'위쪽 표지를 눌러 암종을 바꿀 수 있어요. 오른쪽 <b>진료실 질문 3가지</b>는 노트에 저장해 진료 때 꺼내 보세요.',chips:[['🎗️ 암종 바꾸기','암종 고르기'],['💊 이 암 관련 약','이 암 약'],['📘 질문 노트에 저장','질문 저장 방법']]},
 note:{t:'ApuDa 길잡이',g:'노트 기록은 아래 입력창(노트봇)에 쓰시면 돼요. 저는 <b>다른 층·서비스로 이동</b>과 사용법을 도와드려요.',chips:[['📘 노트 사용법','노트 사용법'],['🚨 응급 판단','응급'],['🎗️ 내 암종 정보','암종 고르기'],['🏢 다른 층으로','전체 메뉴']]},
 news:{t:'뉴스 도우미',g:'뉴스에 나온 약이나 검사가 궁금하면 이름을 써 주세요. Drug Hub·바이오마커로 연결해 드려요.',chips:[['🎗️ 항암제 뉴스','항암제 뉴스'],['💊 약 찾아보기','항암제'],['🧬 검사 찾아보기','바이오마커']]},
 cancercheck:{t:'1F 암 신호·검진 도우미',g:'<b>1F 암 신호·검진 확인</b>이에요. 결과는 <b>진단이 아니라</b> 생활습관·가족력을 돌아보는 참고용이에요. 걱정되는 결과가 나오면 검진으로 확인하세요.',chips:[['📊 결과 어떻게 봐요?','위험도 결과 해석'],['🧬 가족력이 있어요','가족력'],['🥗 위험 낮추는 습관','위험 낮추는 습관'],['🩺 나라 암검진 대상','국가암검진'],['🩺 추가 검진 항목','건강검진'],['🏢 ApuDa 홈','홈']]},
 checkup:{t:'1F 건강검진 도우미',g:'<b>1F 건강검진 선택 항목</b>이에요. 먼저 <b>국가암검진 대상</b>인지 확인하고, 나이·가족력·증상에 따라 추가 검사를 의사와 상의하세요.',chips:[['🩺 국가암검진 대상','국가암검진'],['➕ 추가 검사 고르는 법','추가 검사 고르는 법'],['🚩 검진 기다리면 안 되는 증상','검진보다 진료'],['🧭 암 신호·검진 확인','위험도'],['🏢 ApuDa 홈','홈']]},
 support:{t:'3F 지원 도우미',g:'<b>3F 나에게 맞는 지원</b>이에요. 암 진단 후 받을 수 있는 대표 제도를 쉽게 알려드리고, 필요한 서류는 노트에 적어 두게 도와드려요.',chips:[['🧾 산정특례란?','산정특례란'],['💰 의료비 지원 종류','의료비 지원 종류'],['📝 준비할 서류','준비할 서류'],['🏥 누구에게 물어보나','지원 상담처'],['💬 다른 환자 경험','카페'],['🏢 ApuDa 홈','홈']]},
 care:{t:'케어 길잡이',g:'일상 증상, 가까운 병원·약국, 예방접종 일정을 찾아드려요. 진단은 하지 않습니다.',chips:[['증상체크','증상 체크 시작'],['병원·약국 찾기','가까운 병원 찾기'],['예방접종','아이 예방접종 일정'],['질환 정보','질환 정보']]},
 pet:{t:'ApuDa.pet 도우미',g:'<b>ApuDa.pet</b> — 반려동물 건강 라인이에요. 급해 보이는 증상이면 먼저 동물병원에 연락하세요.',chips:[['🚨 반려동물 응급 신호','반려동물 응급'],['🐄 ApuDa.farm','팜'],['💡 ApuDa 패밀리','패밀리'],['🏢 ApuDa 홈','홈']]},
 farm:{t:'ApuDa.farm 도우미',g:'<b>ApuDa.farm</b> — 축산 동물 건강 라인이에요. 여러 마리가 동시에 아프거나 폐사가 있으면 바로 신고하세요.',chips:[['🚨 가축 이상·신고','가축 신고'],['🐾 ApuDa.pet','펫'],['💡 ApuDa 패밀리','패밀리'],['🏢 ApuDa 홈','홈']]}
};
var C=CONF[CTX]||CONF.home;

/* ── 안전 ── */
var CRISIS=['죽고싶','죽고파','자살','살기싫','사라지고싶','끝내고싶','자해','없어지고싶','죽어버리','살고싶지않','살아서뭐'];
var EMERG=['숨이차','숨이막','숨쉬기','호흡곤란','피를토','토혈','의식','쓰러','경련','말이어눌','가슴이조','가슴통증','입술이파','얼굴이부','혈변','검은변','피똥','변이까','까만변','변이검','짜장같은변','응급','119'];

/* ── 데이터 (약·바이오마커) 지연 로드 ── */
var ONC=null;
function loadOnc(){if(window.APUDA_ONC){ONC=window.APUDA_ONC;return Promise.resolve(ONC)}
  return new Promise(function(res){var s=document.createElement('script');s.src=A('/library/assets/onco-data.js');s.onload=function(){ONC=window.APUDA_ONC||null;res(ONC)};s.onerror=function(){res(null)};document.head.appendChild(s)})}
if(DS.globalSearch!=='true')loadOnc();

/* ── 응답 만들기 ── */
function esc(v){return String(v==null?'':v).replace(/[&<>"']/g,function(m){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]})}
function norm(s){return String(s||'').toLowerCase().replace(/\s+/g,'')}
function noteHandoff(text,label,primary){return '<button type="button" class="'+(primary?'go p':'go')+'" data-note-handoff="'+esc(text)+'">'+esc(label)+' →</button>'}
function link(url,label,primary,languageLabel,targetLang){if(url.indexOf('/note/?say=')===0){var text='';try{text=decodeURIComponent(url.slice('/note/?say='.length));}catch(ignore){}return noteHandoff(text,label,primary);}var ext=/^https?:/.test(url)&&url.indexOf(location.origin)!==0&&!(BASE&&url.indexOf(BASE)===0);return '<a class="'+(primary?'go p':'go')+'" href="'+esc(/^\//.test(url)?A(url):url)+'"' +(ext?' target="_blank" rel="noopener"':'')+(languageLabel?(targetLang==='en'?' hreflang="en" data-apuda-en-resource':' hreflang="ko" data-apuda-ko-resource'):'')+'>'+
  (languageLabel?'<span class="result-link-label">'+esc(label)+' <span aria-hidden="true">'+(ext?'↗':'→')+'</span></span> <span class="result-language">'+esc(languageLabel)+'</span>':esc(label)+(ext?' ↗':' →'))+'</a>'}
function koreanResourceLink(lang,url,label,primary){
  var language={en:'Korean',ja:'韓国語','zh-Hans':'韩语','zh-Hant':'韓文'}[lang];
  return link(url,label,primary,language);
}
function englishEducationLink(lang,url,label,primary){
  var badges={en:'English',ja:'英語','zh-Hans':'英语','zh-Hant':'英文'};
  var badge=badges[lang];
  return badge?link(url,label.replace(/（(?:英語|英文)）/g,'').trim(),primary,badge,'en'):link(url,label,primary);
}
function handoff(text){var destination=new URL(A('/note/?tab=today'),location.href);if(destination.origin===location.origin){try{sessionStorage.setItem('apuda_note_handoff_v1',JSON.stringify({text:String(text),at:Date.now()}));location.assign(destination.href);return;}catch(ignore){}}
  var copied=function(){destination.searchParams.set('paste','1');location.assign(destination.href);};
  var manual=function(){var box=add('bt','내용을 길게 눌러 복사한 뒤 노트 입력창에 붙여넣어 주세요.');var area=document.createElement('textarea');area.readOnly=true;area.value=String(text);area.setAttribute('aria-label','노트로 옮길 내용');area.style.cssText='display:block;width:100%;min-height:88px;margin:10px 0';box.appendChild(area);area.focus();area.select();var a=document.createElement('a');a.className='go p';a.href=destination.href+'\u0026paste=1';a.textContent='노트 열기 →';box.appendChild(a);};
  if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(String(text)).then(copied,manual);else manual();
}
function siteCard(s){return '<div class="site"><div class="si">'+s.ico+'</div><div class="sb"><b>'+(s.fl?'<em>'+s.fl+'</em> ':'')+esc(s.name)+'</b><small>'+esc(s.desc)+'</small></div>'+link(s.url,'열기')+'</div>'}
function q(label,text){return '<button class="qb" data-say="'+esc(text||label)+'">'+esc(label)+'</button>'}
function cancerCard(c){var s=c[0],n=c[1];return '<b>'+n+'</b> 관련해서 이렇게 볼 수 있어요.<div class="links">'+
  link('/library/mini/?cancer='+s,'📖 '+n+' 진단 첫 30일',true)+link('/library/faq/?cancer='+s,'❓ '+n+' FAQ')+link('/library/treatment-map/?cancer='+s,'🗺️ '+n+' 치료결정 지도')+link('/library/drugs/?cancer='+s,'💊 '+n+' 관련 항암제')+link('/library/biomarkers/?cancer='+s,'🧬 '+n+' 관련 바이오마커')+link('/library/regimens/?cancer='+s,'💉 '+n+' 항암 요법 가이드')+'</div>'}
function cancerPicker(){return '어떤 암종을 볼까요?<div class="qr">'+CANCER.map(function(c){return q(c[1])}).join('')+'</div>'}
function menu(){var groups=[['1F 확인센터',['cancercheck','checkup']],['2F 암 정보 서재',['library','map','drugs','markers','comic']],['3F 지원',['support']],['4F 치료 동행',['note','care']],['5F 커뮤니티',['cafe']],['뉴스',['news','oncnews']],['ApuDa 패밀리·계정',['pet','farm','my']],['안내',['home','about']]];
  return '<b>ApuDa 전체 메뉴</b>'+groups.map(function(g){return '<div class="grp">'+g[0]+'</div>'+g[1].map(function(id){return siteCard(SITE[id])}).join('')}).join('')}
var ABOUT='<b>ApuDa.app — 아프지만, 다행이다.</b><p>암검진·암 신호 확인부터 진단 첫 30일, 치료 중 기록, 비용 지원, 커뮤니티까지 <b>환자와 보호자가 다음에 할 일</b>을 한 건물 안에서 찾도록 만든 무료 서비스예요.</p><ul><li><b>1F</b> 암 신호·건강검진</li><li><b>2F</b> 암종별 첫 30일 책(미리보기·전체 PDF)·FAQ·치료결정 지도·Drug Hub·바이오마커</li><li><b>3F</b> 산정특례·의료비 지원</li><li><b>4F</b> 암환자 노트(기록·진료요약)</li><li><b>5F</b> 환자·보호자 카페</li></ul><p class="sm">모든 정보는 환자교육용이며 진단·처방을 대신하지 않아요.</p><div class="links">'+link('/about/','자세한 소개·사용법',true)+'</div>';
var NOTE_HOW='<b>암환자 노트 사용법</b><ol><li>아래 입력창에 말하듯 쓰기 — "열 37.8 통증 3점", "다음주 화 10시 항암 3차", "약: 카페시타빈 아침저녁 3알", "질문: 운동해도 되나요?"</li><li>잘못 저장되면 <b>↩ 마지막 기록 취소</b> (새 기록을 저장하기 전까지)</li><li>위험 신호(38°C·혈변·통증 7점↑)는 바로 연락 안내가 떠요</li><li>진료 갈 땐 <b>진료요약</b> 탭을 의료진에게 보여주기</li><li>⚙︎에서 병원 번호를 넣어두면 🚨 응급 화면에서 바로 전화</li></ol><p class="sm">기록은 이 기기 안에만 저장돼요. 폰을 바꾸기 전엔 ⚙︎ → 백업 파일 받기.</p>';

/* 정확히 일치하는 정보 검색만. 위기, 응급, 기록의 기존 흐름 뒤에서 실행한다. */
var infoRoutes=[
 [['aml','급성골수성백혈병','급성골수백혈병'],'급성골수성백혈병 (AML)',[['/library/first30/books/25.html','AML 첫 30일 안내'],['/library/faq/?cancer=aml','AML 자주 묻는 질문']]],
 [['cml','만성골수성백혈병','만성골수백혈병'],'만성골수성백혈병 (CML)',[['/library/first30/books/27.html','CML 첫 30일 안내'],['/library/faq/?cancer=cml','CML 자주 묻는 질문']]],
 [['all','급성림프모구백혈병','급성림프구성백혈병'],'급성림프모구백혈병 (ALL)',[['/library/first30/books/26.html','ALL 첫 30일 안내'],['/library/faq/?cancer=all','ALL 자주 묻는 질문']]],
 [['lc'],'폐암 자료 (LC로 검색)',[['/library/faq/?cancer=lung','폐암 자주 묻는 질문']]],
 [['bc'],'유방암 자료 (BC로 검색)',[['/library/faq/?cancer=breast','유방암 자주 묻는 질문']]],
 [['lcbc','lc bc','lc/bc','lc,bc','lc·bc','lc+bc'],'LC와 BC는 따로 찾아볼 수 있어요.',[['/library/faq/?cancer=lung','LC로 찾는 폐암 자료'],['/library/faq/?cancer=breast','BC로 찾는 유방암 자료']]],
 [['pc','피씨','피시'],'PC만으로는 어떤 뜻인지 알 수 없어요. 진료기록의 전체 이름을 확인해 주세요.',[['/library/faq/?cancer=pancreas','췌장암 자료를 찾는 경우'],['/library/faq/?cancer=prostate','전립선암 자료를 찾는 경우']]],
 [['ki67','ki-67','키67','키-67','ki67 증식지수'],'Ki-67 증식지수',[[null,'ki-67-proliferation-index']]],
 [['egfr','이지에프알','이쥐에프알','표피성장인자수용체'],'EGFR', [['/library/biomarkers/?id=EGFR','ApuDa EGFR 자료'],[null,'egfr']]],
 [['kras','케이라스','k라스','크라스'],'KRAS', [['/library/biomarkers/?id=KRAS','ApuDa KRAS 자료'],[null,'kras-gene']]],
 [['선행요법','선행항암','선행치료','수술 전 항암','네오어주번트','네오아주번트','네오애주번트','네오어쥬번트','내어 오즈번트','내어 오주번트','neoadjuvant','neoadjuvant therapy'],'선행요법',[[null,'neoadjuvant-therapy','선행요법']]],
 [['수술 후 보조요법','수술 후 항암','보조항암','어주번트','아주번트','어쥬번트','adjuvant','adjuvant therapy'],'수술 후 보조요법',[[null,'adjuvant-therapy','보조요법']]],
 [['지지요법','지지치료','supportive care'],'지지요법',[[null,'supportive-care','지지요법']]],
 [['보조요법','스스로 보조 요법','보조치료'],'어떤 자료를 찾으시나요?',[[null,'neoadjuvant-therapy','선행요법'],[null,'adjuvant-therapy','수술 후 보조요법'],[null,'supportive-care','지지요법']]]
];
/* Fixed reference links only; no symptom assessment. */
var educationTerms=[
  ["치료 과정 용어","케모포트",["케모포트","케모 포트","chemoport","항암 포트","항암포트","chemo port"],[["https://www.cancer.gov/publications/dictionaries/cancer-terms/def/port","용어 사전 (미국 국립암연구소·영문)"]],false],
  ["치료 과정 용어","중심정맥관",["중심정맥관","중심 정맥관","CVC","중심정맥 카테터","중심 정맥 카테터"],[["https://www.mskcc.org/ko/cancer-care/patient-education/continuous-infusion-elastomeric-pump","중심정맥관 유형 (MSK 한국어)"]],false],
  ["치료 과정 용어","말초삽입형 중심정맥관",["말초삽입형 중심정맥관","PICC","피아이씨씨","피크라인","피크 라인","말초 삽입형 중심정맥관"],[["https://www.mskcc.org/ko/cancer-care/patient-education/about-your-peripherally-inserted-central-catheter-picc","PICC 안내 (MSK 한국어)"],["https://www.cancer.gov/publications/dictionaries/cancer-terms/def/peripherally-inserted-central-catheter","용어 사전 (미국 국립암연구소·영문)"]],false],
  ["치료 과정 용어","유도요법",["유도요법","유도 요법","유도치료","유도 치료","인덕션","induction therapy"],[["https://www.cancer.gov/publications/dictionaries/cancer-terms/def/induction-therapy","용어 사전 (미국 국립암연구소·영문)"]],false],
  ["치료 과정 용어","공고요법",["공고요법","공고 요법","공고치료","공고 항암","콘솔리데이션","consolidation therapy"],[["https://www.cancer.gov/publications/dictionaries/cancer-terms/def/consolidation-therapy","용어 사전 (미국 국립암연구소·영문)"]],false],
  ["치료 과정 용어","유지요법",["유지요법","유지 요법","유지치료","유지 항암","메인터넌스","maintenance therapy"],[["https://www.cancer.gov/publications/dictionaries/cancer-terms/def/maintenance-therapy","용어 사전 (미국 국립암연구소·영문)"]],false],
  ["치료 과정 용어","구제요법",["구제요법","구제 요법","구제치료","구제 항암","샐비지","salvage therapy"],[["https://www.cancer.gov/publications/dictionaries/cancer-terms/def/salvage-therapy","용어 사전 (미국 국립암연구소·영문)"]],false],
  ["치료 과정 용어","치료 주기",["치료 주기","항암 주기","항암 사이클","치료 사이클","treatment cycle"],[["https://www.cancer.gov/publications/dictionaries/cancer-terms/def/treatment-cycle","용어 사전 (미국 국립암연구소·영문)"]],false],
  ["치료 과정 용어","1차 치료",["1차 치료","1차치료","1차 항암","일차치료","퍼스트라인","first-line therapy"],[["https://www.cancer.gov/publications/dictionaries/cancer-terms/def/first-line-therapy","용어 사전 (미국 국립암연구소·영문)"]],false],
  ["치료 과정 용어","2차 치료",["2차 치료","2차치료","2차 항암","이차치료","세컨드라인","second-line therapy"],[["https://www.cancer.gov/publications/dictionaries/cancer-terms/def/second-line-therapy","용어 사전 (미국 국립암연구소·영문)"]],false],
  ["치료 과정 용어","완전반응",["완전반응","완전 반응","complete response"],[["https://www.cancer.gov/publications/dictionaries/cancer-terms/def/complete-response","용어 사전 (미국 국립암연구소·영문)"]],false],
  ["치료 과정 용어","관해",["관해","remission","관해 상태"],[["https://www.cancer.gov/publications/dictionaries/cancer-terms/def/remission","용어 사전 (미국 국립암연구소·영문)"]],false],
  ["수술 용어","장루",["장루","ostomy","오스토미","장루 수술"],[["https://www.mskcc.org/ko/cancer-care/patient-education/caring-for-your-ileostomy-colostomy","회장루·결장루 안내 (MSK 한국어)"],["https://www.cancer.gov/publications/dictionaries/cancer-terms/def/ostomy","용어 사전 (미국 국립암연구소·영문)"]],false],
  ["수술 용어","결장루",["결장루","결장루 수술","colostomy"],[["https://www.mskcc.org/ko/cancer-care/patient-education/caring-for-your-ileostomy-colostomy","결장루 안내 (MSK 한국어)"],["https://www.cancer.gov/publications/dictionaries/cancer-terms/def/colostomy","용어 사전 (미국 국립암연구소·영문)"]],false],
  ["수술 용어","회장루",["회장루","회장루 수술","ileostomy"],[["https://www.mskcc.org/ko/cancer-care/patient-education/caring-for-your-ileostomy-colostomy","회장루 안내 (MSK 한국어)"],["https://www.cancer.gov/publications/dictionaries/cancer-terms/def/ileostomy","용어 사전 (미국 국립암연구소·영문)"]],false],
  ["수술 용어","절제면",["절제면","수술 절제면","외과적 절제면","surgical margin"],[["https://www.cancer.gov/publications/dictionaries/cancer-terms/def/margin","용어 사전 (미국 국립암연구소·영문)"]],false],
  ["수술 용어","감시림프절 생검",["감시림프절 생검","감시 림프절 생검","감시림프절 검사","센티넬 림프절 생검","SLNB","sentinel lymph node biopsy"],[["https://www.cancer.gov/publications/dictionaries/cancer-terms/def/sentinel-lymph-node-biopsy","용어 사전 (미국 국립암연구소·영문)"]],false],
  ["수술 용어","림프절 절제",["림프절 절제","림프절 절제술","림프절 곽청","림프절 곽청술","lymph node dissection"],[["https://www.cancer.gov/publications/dictionaries/cancer-terms/def/lymph-node-dissection","용어 사전 (미국 국립암연구소·영문)"]],false],
  ["수술 용어","배액관",["배액관","수술 배액관","수술 드레인","수술 드레인관","surgical drain"],[["https://www.mskcc.org/ko/cancer-care/patient-education/caring-your-jackson-pratt-drain","JP 배액관을 쓰는 경우 (MSK 한국어)"]],true],
  ["부작용 용어","구강점막염",["구강점막염","구강 점막염","oral mucositis"],[["https://www.cancer.gov/about-cancer/treatment/side-effects/mouth-throat/oral-complications-pdq","구강 합병증 안내 (미국 국립암연구소·영문)"]],true],
  ["부작용 용어","말초신경병증",["말초신경병증","말초 신경병증","peripheral neuropathy"],[["https://www.cancer.gov/publications/dictionaries/cancer-terms/def/peripheral-neuropathy","용어 사전 (미국 국립암연구소·영문)"]],true],
  ["부작용 용어","림프부종",["림프부종","림프 부종","lymphedema"],[["https://www.cancer.gov/publications/dictionaries/cancer-terms/def/lymphedema","용어 사전 (미국 국립암연구소·영문)"]],true],
  ["부작용 용어","탈모",["탈모","alopecia"],[["https://www.cancer.gov/publications/dictionaries/cancer-terms/def/alopecia","용어 사전 (미국 국립암연구소·영문)"]],true],
  ["부작용 용어","방사선 피부염",["방사선 피부염","방사선피부염","radiation dermatitis"],[["https://www.cancer.gov/publications/dictionaries/cancer-terms/def/radiation-dermatitis","용어 사전 (미국 국립암연구소·영문)"]],true],
  ["부작용 용어","미각 변화",["미각 변화","미각변화","미각 이상","dysgeusia"],[["https://www.cancer.gov/publications/dictionaries/cancer-terms/def/dysgeusia","용어 사전 (미국 국립암연구소·영문)"]],true],
  ["부작용 용어","구강건조증",["구강건조증","구강 건조증","xerostomia","입 마름"],[["https://www.cancer.gov/publications/dictionaries/cancer-terms/def/xerostomia","용어 사전 (미국 국립암연구소·영문)"]],true]
];
function infoKey(t){return norm(t.normalize('NFKC')).replace(/[?？!.。]+$/g,'').replace(/(?:뜻을알려주세요|뜻을알려줘|뜻이뭐예요|뜻이뭐야|뜻|무슨뜻인가요|무슨뜻|이란|란|뭐예요|뭔가요|정보)$/,'')}
/* Allowlisted public reference links only. Never include chatbot input in a link. */
var glossaryTermLinks={"고환 정상피종":"testis-seminoma","고환 비정상피종 생식세포종양(NSGCT)":"testis-nsgct","고환암 림프혈관 침범(LVI)":"testis-lvi","고환암에서 보는 알파태아단백(AFP)":"testis-afp","고환암에서 보는 베타 사람융모성선자극호르몬(β-hCG)":"testis-hcg","고환암에서 보는 젖산탈수소효소(LDH)":"testis-ldh","고환암 종양표지자의 반감기":"testis-marker-half-life","고환 혼합 생식세포종양":"testis-mixed-gct","원발불명암 면역염색":"cup-ihc","원발불명암 CK7·CK20 면역염색 조합":"cup-ck7-ck20","원발불명암 종양 차세대염기서열분석(NGS)":"cup-ngs","원발불명암 치료 후보와 연결될 수 있는 변이":"cup-actionable","원발불명암 혈액 순환 종양 DNA(ctDNA)":"cup-ctdna","원발불명암 원발 조직 추정":"cup-tissue-origin","원발불명암 유전자 발현 분석":"cup-expression","원발불명암 의미 불확실 변이(VUS)":"cup-vus","중추신경계 림프종 MRI 조영증강":"pcnsl-mri-enhancement","중추신경계 림프종 확산강조영상(DWI)":"pcnsl-mri-dwi","중추신경계 림프종 정위적 뇌생검":"pcnsl-stereotactic-biopsy","중추신경계 림프종 뇌척수액 세포검사":"pcnsl-csf-cytology","중추신경계 림프종 뇌척수액 유세포분석":"pcnsl-csf-flow","중추신경계 림프종 MYD88 L265P":"pcnsl-myd88-l265p","중추신경계 림프종 뇌척수액 IL-10":"pcnsl-csf-il10","중추신경계 림프종 유리체·망막 침범":"pcnsl-vitreoretinal","비인두암 조직 EBER 제자리부합검사":"npc-eber-ish","비인두암 혈장 EBV DNA 검사":"npc-plasma-ebv-dna","비인두암 관련 EBV 항체 검사":"npc-ebv-antibody","비인두암 비각화형":"npc-nonkeratinizing","비인두암 각화형":"npc-keratinizing","비인두암 혈장 EBV DNA 미검출":"npc-ebv-dna-undetected","비인두암 치료 전 혈장 EBV DNA 기준값":"npc-ebv-dna-baseline","비인두암 치료 후 EBV DNA 검출":"npc-ebv-dna-posttreatment","상부요로 요로상피암(UTUC)":"upper-tract-utuc","신우암 pT3":"upper-tract-pelvis-pt3","요관암 pT3":"upper-tract-ureter-pt3","상부요로암 고등급":"upper-tract-high-grade","상부요로암 요관내시경 조직검사":"upper-tract-biopsy","상부요로 선택적 소변 세포검사":"upper-tract-cytology","상부요로암 근치적 신요관절제술(RNU)":"upper-tract-rnu","상부요로암 방광 커프 절제":"upper-tract-bladder-cuff","수술 후 우연히 발견된 담낭암":"gallbladder-incidental","담낭암 점막 고유층 침범(pT1a)":"gallbladder-pt1a","담낭암 근육층 침범(pT1b)":"gallbladder-pt1b","담낭암 복막 쪽 침범(pT2a)":"gallbladder-pt2a","담낭암 간 쪽 침범(pT2b)":"gallbladder-pt2b","담낭암의 간 직접 침범":"gallbladder-direct-liver","담낭암 담낭관 절제연":"gallbladder-cystic-duct-margin","담낭암 간 조직 절제연":"gallbladder-liver-margin","담낭암 림프관·혈관 침범":"gallbladder-lvi","담낭암 신경 주위 침범":"gallbladder-pni","위암 로렌 장형":"gastric-lauren-intestinal","위암 로렌 미만형":"gastric-lauren-diffuse","위암 저응집성 암종":"gastric-poorly-cohesive","위암 인환세포암":"gastric-signet-ring","위암 장막하층 침범(pT3)":"gastric-pt3","위암 장막 침범(pT4a)":"gastric-pt4a","위암 검사·전이 림프절 수":"gastric-positive-nodes","위암 D2 림프절 절제":"gastric-d2","위암 근위 절제연":"gastric-proximal-margin","위암 원위 절제연":"gastric-distal-margin","직장암 원주 절제연(CRM)":"rectal-crm","대장암 근위·원위 절제연":"crc-longitudinal-margins","대장암 종양 침착물":"crc-tumor-deposit","대장암 병리 림프절 범주 pN1c":"crc-n1c","대장암 검사 림프절 수와 전이 림프절 수":"crc-nodes-examined","대장암 종양 출아":"crc-tumor-budding","대장암 장벽 밖 정맥 침범(EMVI)":"crc-emvi","직장암 전직장간막절제술(TME)":"rectal-tme","직장암 치료 반응 등급(TRG)":"rectal-trg","직장암 선행치료 후 병리 평가(ypTNM)":"rectal-yptnm","유방암 수술 후 병리학적 완전반응(pCR)":"breast-pcr-surgery","유방암 잔존암 부담(RCB)":"breast-rcb","유방암 잔존암 부담 등급(RCB 등급)":"breast-rcb-class","유방암 치료 후 종양자리(Tumor bed)":"breast-tumor-bed","유방암 선행치료 후 병리 평가(ypTNM)":"breast-yptnm","유방암 병리 표기 ypT0/is ypN0":"breast-yptis-ypn0","유방암 림프절 고립 종양세포(ITC)":"breast-node-itc","유방암 림프절 미세전이":"breast-node-micro","유방암 선행치료 후 잔존 침윤암":"breast-residual-invasive","폐암 PD-L1 종양세포 양성 비율(TPS)":"lung-pdl1-tps","폐암 PD-L1 22C3 검사":"lung-pdl1-22c3","폐암 PD-L1 검사 판독 불가":"lung-pdl1-unassessable","폐암 공기공간을 통한 종양 확산(STAS)":"lung-stas","폐암 장측 흉막 침범(VPI)":"lung-visceral-pleural-invasion","폐암 흉막 침범 PL1":"lung-pl1","폐암 흉막 침범 PL2":"lung-pl2","폐선암의 부착성 성장 양상":"lung-lepidic","폐선암의 미세유두상 성장 양상":"lung-micropapillary","폐선암 침윤부 크기":"lung-invasive-size","후두 성문":"larynx-glottis","후두 성문상부":"larynx-supraglottis","후두 성문하부":"larynx-subglottis","후두내시경 검사":"larynx-scopy","후두암 성대 움직임 저하":"larynx-impaired-mobility","후두암 성대 고정":"larynx-vocal-fixation","후두암 갑상연골 침범":"larynx-thyroid-cartilage","후두암 성문주위 공간 침범":"larynx-paraglottic","후두 보존 치료":"larynx-preservation","자궁내막암 MMR 면역조직화학검사":"endo-mmr-ihc","자궁내막암 MLH1·PMS2 발현 소실":"endo-mlh1-pms2-loss","자궁내막암 MSH2·MSH6 발현 소실":"endo-msh2-msh6-loss","자궁내막암 PMS2 단독 소실":"endo-isolated-pms2","자궁내막암 MSH6 단독 소실":"endo-isolated-msh6","자궁내막암 MLH1 프로모터 메틸화":"endo-mlh1-methylation","자궁내막암 고빈도 미세부수체 불안정성(MSI-H)":"endo-msih-result","자궁내막암 이후의 린치증후군 유전검사":"endo-lynch-germline","난소암 생식세포 BRCA 검사":"ovarian-germline-brca","난소암 종양 BRCA 검사":"ovarian-tumor-brca","난소암 BRCA 검사에서 의미가 불확실한 변이(VUS)":"ovarian-brca-vus","난소암 유전성 BRCA 검사 음성":"ovarian-germline-negative","난소암 상동재조합 결핍 검사 음성":"ovarian-hrd-negative","난소암 HRD 검사 판정 불가":"ovarian-hrd-inconclusive","난소암 추적검사의 CA-125 상승":"ovarian-ca125-trend","난소암 치료 전 CA-125가 정상인 경우":"ovarian-ca125-baseline","흑색종 브레슬로 두께":"melanoma-breslow","흑색종 병리의 궤양":"melanoma-ulceration","흑색종 유사분열 수":"melanoma-mitotic-rate","흑색종 생검에서 확인된 최소 두께":"melanoma-minimum-thickness","흑색종 미세위성 병변":"melanoma-microsatellites","흑색종 광범위 국소절제술":"melanoma-wide-excision","흑색종 감시림프절 생검(SLNB)":"melanoma-slnb","흑색종 감시림프절 생검 음성":"melanoma-sln-negative","흑색종 감시림프절 생검 양성":"melanoma-sln-positive","흑색종 추가 림프절 절제술":"melanoma-completion-ld","구강암 침윤 깊이(DOI)":"oral-depth-invasion","구강암 종양 두께":"oral-tumor-thickness","구강암 절제연 음성":"oral-negative-margin","구강암 절제연 양성":"oral-positive-margin","구강암 가까운 절제연":"oral-close-margin","구강암 림프절 밖 침범(ENE)":"oral-ene","구강암 신경주위 침범(PNI)":"oral-pni","구강암 림프혈관 침범(LVI)":"oral-lvi","구강암 병리 림프절 범주(pN)":"oral-pathologic-n","구강암 잠복 림프절 전이":"oral-occult-node","의미가 불확실한 비정형 편평세포(ASC-US)":"cervical-ascus","고등급 병변을 배제할 수 없는 비정형 편평세포(ASC-H)":"cervical-asch","저등급 편평상피내 병변(LSIL)":"cervical-lsil","고등급 편평상피내 병변(HSIL)":"cervical-hsil","비정형 샘세포(AGC)":"cervical-agc","고위험 HPV 16·18형":"cervical-hpv16-18","자궁경부 상피내종양 1등급(CIN 1)":"cervical-cin1","자궁경부 상피내종양 2등급(CIN 2)":"cervical-cin2","자궁경부 상피내종양 3등급(CIN 3)":"cervical-cin3","자궁경부 상피내선암(AIS)":"cervical-ais","질확대경 검사":"cervical-colposcopy","고리 전기절제술(LEEP)":"cervical-leep","신경교종 통합진단":"glioma-integrated-diagnosis","중추신경계 WHO 등급":"glioma-who-grade","신경교종 IDH 변이":"glioma-idh-mutant","신경교종 IDH 야생형":"glioma-idh-wildtype","신경교종 IDH1 R132H 검사":"glioma-idh1-r132h","1p/19q 동시결실":"glioma-1p19q","희소돌기아교종":"glioma-oligodendroglioma","신경교종 ATRX 소실":"glioma-atrx-loss","신경교종 CDKN2A/B 동형접합 결실":"glioma-cdkn2ab","교모세포종 MGMT 프로모터 메틸화":"glioma-mgmt","성상세포종, IDH 변이형":"glioma-astrocytoma","신경교종 가성진행":"glioma-pseudoprogression","림프종 루가노 분류":"lym-lugano","림프종 치료 중간 PET(iPET)":"lym-interim-pet","림프종 치료 종료 PET(EOT PET)":"lym-end-pet","림프종 완전 대사반응(CMR)":"lym-metabolic-response","림프종 이중 발현(Double expressor)":"lym-double-expressor","림프종 MYC·BCL2 이중 재배열":"lym-myc-bcl2","림프종 FISH 검사":"lym-fish","림프종에서 보는 젖산탈수소효소(LDH)":"lym-ldh","림프종 국제예후지수(IPI)":"lym-ipi","림프종 세포 표지 CD20":"lym-cd20","식도 편평세포암(ESCC)":"eso-squamous","식도선암(EAC)":"eso-adenocarcinoma","식도암 내시경초음파 병기 평가":"eso-eus-staging","바렛식도":"eso-barrett","바렛식도 저등급 이형성":"eso-barrett-lgd","바렛식도 고등급 이형성":"eso-barrett-hgd","식도암 T1a: 점막층 침범":"eso-t1a","식도암 T1b: 점막하층 침범":"eso-t1b","식도 내시경 점막절제술(EMR)":"eso-emr","식도 내시경 점막하박리술(ESD)":"eso-esd","식도 내시경 절제의 수직 절제연":"eso-vertical-margin","식도암 림프혈관 침범(LVI)":"eso-lymphovascular","간 CT·MRI 판독 분류(LI-RADS)":"liver-li-rads","LR-3: 중간 정도로 의심되는 간 영상 소견":"liver-lr3","LR-4: 간세포암 가능성이 높은 영상 소견":"liver-lr4","LR-5: 영상 기준에 맞는 간세포암 소견":"liver-lr5","LR-M: 악성이 의심되지만 간세포암에 특이적이지 않은 소견":"liver-lrm","LR-TIV: 정맥 안 종양이 보이는 소견":"liver-lrtiv","간 영상의 동맥기 과조영(APHE)":"liver-aphe","간 영상의 조영제 씻김 소견":"liver-washout","알파태아단백(AFP)":"liver-afp","간암 표지자 PIVKA-II(DCP)":"liver-pivka","차일드–푸 간기능 분류(Child-Pugh)":"liver-child-pugh","알부민–빌리루빈 등급(ALBI)":"liver-albi","신세포암(RCC)":"rcc-kidney","투명세포형 신세포암(ccRCC)":"clear-cell-rcc","유두상 신세포암(pRCC)":"papillary-rcc","혐색소성 신세포암(chRCC)":"chromophobe-rcc","신세포암 WHO/ISUP 등급":"isup-rcc","신세포암 육종양 분화":"sarcomatoid-rcc","부분 신절제술":"partial-nephrectomy","근치적 신절제술":"radical-nephrectomy","신장암 수술 절제연 양성":"kidney-positive-margin","신장 종괴 조직검사":"renal-mass-biopsy","난소암 종양표지자 CA-125":"ca125-ovarian","난소암 상동재조합 결핍(HRD)":"ovarian-hrd","고등급 장액성 난소암(HGSC)":"ovarian-hgsc","저등급 장액성 난소암(LGSC)":"ovarian-lgsc","경계성 난소종양":"ovarian-borderline","난소암 일차 종양감축수술":"ovarian-primary-debulking","난소암 중간 종양감축수술":"ovarian-interval-debulking","난소암 육안적 잔존종양 없음":"ovarian-no-visible-residual","대망절제술":"ovarian-omentectomy","원발성 복막암":"peritoneal-primary","자궁내막암 병적 POLE 변이(POLEmut)":"endo-polemut","자궁내막암 p53 이상(p53abn)":"endo-p53-abnormal","특정 분자 프로필 없음(NSMP)":"endo-nsmp","자궁내막암 불일치 복구 결핍(MMRd)":"endo-mmrd","자궁내막암 감시림프절 검사":"endo-sentinel","자궁내막암 림프혈관 공간 침범(LVSI)":"endo-lvsi","자궁내막양암":"endo-endometrioid","자궁 장액성암":"endo-serous","신세포암의 VHL 유전자":"kidney-vhl","전이성 신세포암 IMDC 위험군":"kidney-imdc","방광경 검사":"cystoscopy","소변 세포검사":"urine-cytology","비근육침윤성 방광암(NMIBC)":"nmibc","근육침윤성 방광암(MIBC)":"mibc","방광 상피내암(CIS)":"bladder-cis","경요도 방광종양 절제술(TURBT)":"turbt","경요도 방광종양 재절제술":"repeat-turbt","방광 내 BCG 치료":"bladder-bcg","Ki-67 증식지수":"ki67","EGFR":"egfr","KRAS":"kras","PC":"pc","ADC":"adc","pCR/PCR":"pcr","eGFR 수치":"egfr-kidney","선행요법":"neoadjuvant","수술 후 보조요법":"adjuvant","지지요법":"supportive-care","어떤 자료를 찾으시나요?":"adjunct","케모포트":"chemoport","유도요법":"induction","공고요법":"consolidation","유지요법":"maintenance","구제요법":"salvage","치료 주기":"cycle","1차 치료":"first-line","2차 치료":"second-line","완전반응":"complete-response","관해":"remission","장루":"ostomy","절제면":"margin","감시림프절 생검":"slnb","구강점막염":"mucositis","말초신경병증":"neuropathy","림프부종":"lymphedema","탈모":"alopecia","방사선 피부염":"radiation-dermatitis","미각 변화":"dysgeusia","구강건조증":"xerostomia","CINV":"cinv","CTCAE":"ctcae","G-CSF":"g-csf","급성골수성백혈병(AML)":"aml","급성림프모구백혈병(ALL)":"all","만성골수성백혈병(CML)":"cml","만성림프구성백혈병(CLL)":"cll","비소세포폐암(NSCLC)":"nsclc","소세포폐암(SCLC)":"sclc","삼중음성유방암(TNBC)":"tnbc","교모세포종(GBM)":"gbm","미만성 거대 B세포 림프종(DLBCL)":"dlbcl","원발성 중추신경계 림프종(PCNSL)":"pcnsl","폐암":"lung","유방암":"breast","LC":"lc","BC":"bc","LC·BC":"lcbc","암 성장에 관여하는 드라이버 변이":"lung-driver","EGFR 엑손 19 결실":"egfr-exon19-deletion","EGFR L858R":"egfr-l858r","EGFR 엑손 20 삽입":"egfr-exon20-insertion","EGFR T790M":"egfr-t790m","ROS1 유전자 융합":"ros1-fusion","RET 유전자 융합":"ret-fusion","MET 엑손 14 건너뛰기":"met-exon14-skipping","KRAS G12C":"kras-g12c","BRAF V600E":"braf-v600e","NTRK 유전자 융합":"ntrk-fusion","EML4–ALK 유전자 융합":"eml4-alk","불일치 복구 기능 보존(pMMR)":"pmmr","현미부수체 안정형(MSS)":"mss","저빈도 현미부수체 불안정성(MSI-L)":"msi-low","불일치 복구 단백질 면역조직화학검사(MMR IHC)":"mmr-ihc","현미부수체 불안정성 PCR 검사(MSI-PCR)":"msi-pcr","MLH1·PMS2 단백질 소실":"mlh1-pms2-loss","MSH2·MSH6 단백질 소실":"msh2-msh6-loss","PMS2 단독 소실":"pms2-only-loss","MSH6 단독 소실":"msh6-only-loss","MLH1 프로모터 메틸화":"mlh1-methylation","린치 증후군(Lynch syndrome)":"lynch-syndrome","RAS 야생형":"ras-wild-type","세포유리 DNA(cfDNA)":"cfdna","변이 대립유전자 비율(VAF)":"vaf","혈장 종양 DNA 분율":"plasma-tumor-fraction","조직 내 종양세포 비율":"tumor-cellularity","검출 한계(LoD)":"lod","염기서열 읽기 깊이":"read-depth","분석 범위 충족률":"coverage-breadth","검체량 부족(QNS)":"qns","유전자검사 판정 불가":"genomic-indeterminate","의미 불확실 클론성 조혈(CHIP)":"chip","종양·정상 검체 쌍 검사":"paired-tumor-normal","RNA 기반 차세대염기서열분석":"rna-based-ngs","위식도접합부(GEJ)":"gej","위식도접합부 선암(GEJ 선암)":"gej-adenocarcinoma","위암 HER2 단백질 염색":"gastric-her2-ihc","위암 HER2 IHC 2+":"gastric-her2-2plus","위암 HER2 유전자 증폭 검사":"gastric-her2-ish","위암 HER2 발현의 부위별 차이":"gastric-her2-heterogeneity","클라우딘 18.2(CLDN18.2)":"cldn18-2","CLDN18.2 단백질 염색":"cldn18-2-ihc","CLDN18.2 양성":"cldn18-2-positive","위암 PD-L1 종합 양성 점수(PD-L1 CPS)":"gastric-pdl1-cps","엡스타인–바 바이러스 관련 위암(EBV 관련 위암)":"ebv-gastric","EBER 제자리부합검사(EBER ISH)":"eber-ish","췌관선암(PDAC)":"pdac","절제 가능 췌장암":"pancreas-resectable","경계성 절제 가능 췌장암":"pancreas-borderline","국소 진행 췌장암":"pancreas-locally-advanced","췌장 전용 CT":"pancreas-protocol-ct","내시경초음파(EUS)":"pancreas-eus","내시경초음파 유도 조직생검(EUS-FNB)":"pancreas-eus-fnb","내시경 역행 담췌관 조영술(ERCP)":"pancreas-ercp","담도 스텐트":"biliary-stent","당항원 19-9(CA19-9)":"ca19-9","췌십이지장절제술(휘플 수술)":"whipple","원위부 췌장절제술":"distal-pancreatectomy","담도계 암(BTC)":"biliary-tract-cancer","담관암(CCA)":"cholangiocarcinoma","간내 담관암(iCCA)":"intrahepatic-cca","간문부 담관암(pCCA)":"perihilar-cca","원위부 담관암(dCCA)":"distal-cca","담낭암":"gallbladder-cancer","FGFR2 융합·재배열":"fgfr2-fusion","담관암 IDH1 R132 변이":"idh1-r132","담도암 HER2 단백질 염색":"biliary-her2-ihc","자기공명 담췌관조영술(MRCP)":"mrcp","경피경간 담도 배액술(PTBD)":"ptbd","담관 막힘":"biliary-obstruction","PSA 밀도(PSAD)":"psa-density","PSA 변화 속도(PSAV)":"psa-velocity","유리 PSA 비율(percent free PSA)":"percent-free-psa","전립선 MRI 판독 분류(PI-RADS)":"pi-rads","다중매개변수 전립선 MRI(mpMRI)":"prostate-mpmri","글리슨 점수(Gleason score)":"gleason-score","전립선암 병리 등급군(Grade Group)":"prostate-grade-group","글리슨 3+4=7":"gleason-3-plus-4","글리슨 4+3=7":"gleason-4-plus-3","전립선 MRI 표적 조직검사":"mri-targeted-prostate-biopsy","전립선 체계적 조직검사":"systematic-prostate-biopsy","PSMA PET 영상검사":"psma-pet","한국 갑상선 초음파 분류(K-TIRADS)":"k-tirads","K-TIRADS 3: 낮은 의심 소견":"k-tirads-3","K-TIRADS 4: 중간 의심 소견":"k-tirads-4","K-TIRADS 5: 높은 의심 소견":"k-tirads-5","갑상선 베데스다 세포검사 분류":"thyroid-bethesda","베데스다 I: 비진단":"bethesda-thyroid-1","베데스다 II: 양성":"bethesda-thyroid-2","베데스다 III: 의미 불확실 비정형":"bethesda-thyroid-3","베데스다 IV: 여포성 종양":"bethesda-thyroid-4","베데스다 V: 악성 의심":"bethesda-thyroid-5","베데스다 VI: 악성":"bethesda-thyroid-6","항갑상선글로불린 항체(TgAb)":"thyroglobulin-antibody"};
function glossaryTermLink(label){
 if(!Object.prototype.hasOwnProperty.call(glossaryTermLinks,label))return '';
 return link('/library/terms/#'+glossaryTermLinks[label],label==='EGFR'?'EGFR·eGFR 뜻 구분 보기':'ApuDa에서 뜻풀이 보기',true);
}
function glossaryQuestionKey(t){
 var key=norm(t.normalize('NFKC')).replace(/[?？!.。]+$/g,'');
 return key.replace(/(?:무슨뜻(?:이에요|인가요)?|어떤뜻(?:이에요|인가요)?|뭐(?:예요|에요|죠)|뭔가요|뜻)$/,'').replace(/(?:은|는|이|가|의)$/,'');
}
var reportTermLabels={"정상피종":"고환 정상피종","세미노마":"고환 정상피종","고환암정상피종":"고환 정상피종","seminoma":"고환 정상피종","순수정상피종":"고환 정상피종","비정상피종":"고환 비정상피종 생식세포종양(NSGCT)","비세미노마":"고환 비정상피종 생식세포종양(NSGCT)","nsgct":"고환 비정상피종 생식세포종양(NSGCT)","nonseminomatousgermcelltumor":"고환 비정상피종 생식세포종양(NSGCT)","고환암논세미노마":"고환 비정상피종 생식세포종양(NSGCT)","고환암lvi":"고환암 림프혈관 침범(LVI)","고환암림프혈관침범":"고환암 림프혈관 침범(LVI)","고환암림프관혈관침범":"고환암 림프혈관 침범(LVI)","lymphovascularinvasionintesticularcancer":"고환암 림프혈관 침범(LVI)","고환암림프혈관침범양성":"고환암 림프혈관 침범(LVI)","고환암afp":"고환암에서 보는 알파태아단백(AFP)","고환암알파태아단백":"고환암에서 보는 알파태아단백(AFP)","정상피종afp":"고환암에서 보는 알파태아단백(AFP)","alphafetoproteinintesticularcancer":"고환암에서 보는 알파태아단백(AFP)","고환암에이에프피":"고환암에서 보는 알파태아단백(AFP)","고환암betahcg":"고환암에서 보는 베타 사람융모성선자극호르몬(β-hCG)","고환암βhcg":"고환암에서 보는 베타 사람융모성선자극호르몬(β-hCG)","고환암베타hcg":"고환암에서 보는 베타 사람융모성선자극호르몬(β-hCG)","고환암hcg":"고환암에서 보는 베타 사람융모성선자극호르몬(β-hCG)","betahumanchorionicgonadotropin":"고환암에서 보는 베타 사람융모성선자극호르몬(β-hCG)","고환암베타에이치씨지":"고환암에서 보는 베타 사람융모성선자극호르몬(β-hCG)","고환암ldh":"고환암에서 보는 젖산탈수소효소(LDH)","고환암젖산탈수소효소":"고환암에서 보는 젖산탈수소효소(LDH)","고환암엘디에이치":"고환암에서 보는 젖산탈수소효소(LDH)","lactatedehydrogenaseintesticularcancer":"고환암에서 보는 젖산탈수소효소(LDH)","고환암ldh상승":"고환암에서 보는 젖산탈수소효소(LDH)","고환암표지자반감기":"고환암 종양표지자의 반감기","고환암afp반감기":"고환암 종양표지자의 반감기","고환암betahcg반감기":"고환암 종양표지자의 반감기","고환암βhcg반감기":"고환암 종양표지자의 반감기","tumormarkerhalflifeintesticularcancer":"고환암 종양표지자의 반감기","고환절제후표지자감소":"고환암 종양표지자의 반감기","고환암혼합생식세포종양":"고환 혼합 생식세포종양","정상피종비정상피종혼합":"고환 혼합 생식세포종양","고환암혼합형":"고환 혼합 생식세포종양","mixedgermcelltumorofthetestis":"고환 혼합 생식세포종양","고환암혼합형생식세포종양":"고환 혼합 생식세포종양","원발불명암면역염색":"원발불명암 면역염색","원발불명암면역조직화학":"원발불명암 면역염색","원발불명암ihc":"원발불명암 면역염색","immunohistochemistryincancerofunknownprimary":"원발불명암 면역염색","cup면역염색":"원발불명암 면역염색","원발불명암ck7ck20":"원발불명암 CK7·CK20 면역염색 조합","원발불명암씨케이7씨케이20":"원발불명암 CK7·CK20 면역염색 조합","cupck7ck20":"원발불명암 CK7·CK20 면역염색 조합","ck7andck20immunostainingpatternincancerofunknownprimary":"원발불명암 CK7·CK20 면역염색 조합","원발불명암ck7·ck20조합":"원발불명암 CK7·CK20 면역염색 조합","원발불명암ngs":"원발불명암 종양 차세대염기서열분석(NGS)","원발불명암차세대염기서열분석":"원발불명암 종양 차세대염기서열분석(NGS)","cupngs":"원발불명암 종양 차세대염기서열분석(NGS)","tumornextgenerationsequencingincancerofunknownprimary":"원발불명암 종양 차세대염기서열분석(NGS)","원발불명암종양유전자패널":"원발불명암 종양 차세대염기서열분석(NGS)","원발불명암치료표적변이":"원발불명암 치료 후보와 연결될 수 있는 변이","원발불명암액셔너블변이":"원발불명암 치료 후보와 연결될 수 있는 변이","cupactionablealteration":"원발불명암 치료 후보와 연결될 수 있는 변이","potentiallyactionablegenomicalterationincancerofunknownprimary":"원발불명암 치료 후보와 연결될 수 있는 변이","원발불명암치료가능한변이":"원발불명암 치료 후보와 연결될 수 있는 변이","원발불명암ctdna":"원발불명암 혈액 순환 종양 DNA(ctDNA)","원발불명암순환종양dna":"원발불명암 혈액 순환 종양 DNA(ctDNA)","cup액체생검":"원발불명암 혈액 순환 종양 DNA(ctDNA)","circulatingtumordnatestingincancerofunknownprimary":"원발불명암 혈액 순환 종양 DNA(ctDNA)","원발불명암혈액종양dna":"원발불명암 혈액 순환 종양 DNA(ctDNA)","원발불명암원발조직추정":"원발불명암 원발 조직 추정","원발불명암원발장기추정검사":"원발불명암 원발 조직 추정","cuptissueoforigin":"원발불명암 원발 조직 추정","tissueoforiginpredictionincancerofunknownprimary":"원발불명암 원발 조직 추정","원발불명암조직기원검사":"원발불명암 원발 조직 추정","원발불명암유전자발현분석":"원발불명암 유전자 발현 분석","원발불명암발현프로파일":"원발불명암 유전자 발현 분석","cupgeneexpression":"원발불명암 유전자 발현 분석","geneexpressionprofilingincancerofunknownprimary":"원발불명암 유전자 발현 분석","원발불명암rna발현패턴":"원발불명암 유전자 발현 분석","원발불명암vus":"원발불명암 의미 불확실 변이(VUS)","원발불명암의미불확실변이":"원발불명암 의미 불확실 변이(VUS)","cupvus":"원발불명암 의미 불확실 변이(VUS)","variantofuncertainsignificanceincancerofunknownprimary":"원발불명암 의미 불확실 변이(VUS)","원발불명암의미미확인변이":"원발불명암 의미 불확실 변이(VUS)","pcnslmri조영증강":"중추신경계 림프종 MRI 조영증강","중추신경계림프종조영증강":"중추신경계 림프종 MRI 조영증강","뇌림프종mri조영증강":"중추신경계 림프종 MRI 조영증강","contrastenhancementonmriinprimarycentralnervoussystemlymphoma":"중추신경계 림프종 MRI 조영증강","pcnslcontrastenhancement":"중추신경계 림프종 MRI 조영증강","pcnsldwi":"중추신경계 림프종 확산강조영상(DWI)","중추신경계림프종확산강조영상":"중추신경계 림프종 확산강조영상(DWI)","뇌림프종dwi":"중추신경계 림프종 확산강조영상(DWI)","diffusionweightedimaginginprimarycentralnervoussystemlymphoma":"중추신경계 림프종 확산강조영상(DWI)","pcnslmri확산제한":"중추신경계 림프종 확산강조영상(DWI)","pcnsl정위적뇌생검":"중추신경계 림프종 정위적 뇌생검","중추신경계림프종정위생검":"중추신경계 림프종 정위적 뇌생검","뇌림프종정위적조직검사":"중추신경계 림프종 정위적 뇌생검","stereotacticbrainbiopsyforprimarycentralnervoussystemlymphoma":"중추신경계 림프종 정위적 뇌생검","pcnslstereotacticbiopsy":"중추신경계 림프종 정위적 뇌생검","pcnsl뇌척수액세포검사":"중추신경계 림프종 뇌척수액 세포검사","중추신경계림프종csf세포검사":"중추신경계 림프종 뇌척수액 세포검사","뇌림프종뇌척수액세포진":"중추신경계 림프종 뇌척수액 세포검사","cerebrospinalfluidcytologyinprimarycentralnervoussystemlymphoma":"중추신경계 림프종 뇌척수액 세포검사","pcnslcsfcytology":"중추신경계 림프종 뇌척수액 세포검사","pcnsl뇌척수액유세포분석":"중추신경계 림프종 뇌척수액 유세포분석","중추신경계림프종유세포분석":"중추신경계 림프종 뇌척수액 유세포분석","뇌림프종csf유세포분석":"중추신경계 림프종 뇌척수액 유세포분석","cerebrospinalfluidflowcytometryinprimarycentralnervoussystemlymphoma":"중추신경계 림프종 뇌척수액 유세포분석","pcnslcsfflowcytometry":"중추신경계 림프종 뇌척수액 유세포분석","pcnslmyd88l265p":"중추신경계 림프종 MYD88 L265P","중추신경계림프종myd88":"중추신경계 림프종 MYD88 L265P","뇌림프종myd88변이":"중추신경계 림프종 MYD88 L265P","myd88l265pmutationinprimarycentralnervoussystemlymphoma":"중추신경계 림프종 MYD88 L265P","pcnslmyd88변이":"중추신경계 림프종 MYD88 L265P","pcnsl뇌척수액il10":"중추신경계 림프종 뇌척수액 IL-10","중추신경계림프종il10":"중추신경계 림프종 뇌척수액 IL-10","뇌림프종인터루킨10":"중추신경계 림프종 뇌척수액 IL-10","cerebrospinalfluidinterleukin10inprimarycentralnervoussystemlymphoma":"중추신경계 림프종 뇌척수액 IL-10","pcnslcsfil10":"중추신경계 림프종 뇌척수액 IL-10","pcnsl유리체망막침범":"중추신경계 림프종 유리체·망막 침범","중추신경계림프종눈침범":"중추신경계 림프종 유리체·망막 침범","뇌림프종유리체침범":"중추신경계 림프종 유리체·망막 침범","vitreoretinalinvolvementinprimarycentralnervoussystemlymphoma":"중추신경계 림프종 유리체·망막 침범","pcnslvitreoretinalinvolvement":"중추신경계 림프종 유리체·망막 침범","비인두암eberish":"비인두암 조직 EBER 제자리부합검사","비인두암eber결과":"비인두암 조직 EBER 제자리부합검사","비인두암조직eber":"비인두암 조직 EBER 제자리부합검사","ebvencodedrnainsituhybridizationinnasopharyngealcarcinoma":"비인두암 조직 EBER 제자리부합검사","비인두암eber제자리부합검사":"비인두암 조직 EBER 제자리부합검사","비인두암혈장ebvdna":"비인두암 혈장 EBV DNA 검사","비인두암혈액ebvdna검사":"비인두암 혈장 EBV DNA 검사","비인두암ebvdna검사":"비인두암 혈장 EBV DNA 검사","plasmaepsteinbarrvirusdnatestinginnasopharyngealcarcinoma":"비인두암 혈장 EBV DNA 검사","비인두암ebvpcr혈장":"비인두암 혈장 EBV DNA 검사","비인두암ebv항체":"비인두암 관련 EBV 항체 검사","비인두암ebv항체검사":"비인두암 관련 EBV 항체 검사","비인두암엡스타인바항체":"비인두암 관련 EBV 항체 검사","epsteinbarrvirusantibodytestinginnasopharyngealcarcinoma":"비인두암 관련 EBV 항체 검사","비인두암ebv혈청항체":"비인두암 관련 EBV 항체 검사","비인두암비각화형":"비인두암 비각화형","비각화형비인두암":"비인두암 비각화형","비인두암비각화암종":"비인두암 비각화형","nonkeratinizingnasopharyngealcarcinoma":"비인두암 비각화형","비인두암nonkeratinizing":"비인두암 비각화형","비인두암각화형":"비인두암 각화형","각화형비인두암":"비인두암 각화형","비인두각화형편평세포암":"비인두암 각화형","keratinizingsquamouscellcarcinomaofthenasopharynx":"비인두암 각화형","비인두암keratinizing":"비인두암 각화형","비인두암ebvdna미검출":"비인두암 혈장 EBV DNA 미검출","비인두암ebvdna검출안됨":"비인두암 혈장 EBV DNA 미검출","비인두암혈장ebvdna음성":"비인두암 혈장 EBV DNA 미검출","undetectableplasmaebvdnainnasopharyngealcarcinoma":"비인두암 혈장 EBV DNA 미검출","비인두암ebvdnanotdetected":"비인두암 혈장 EBV DNA 미검출","비인두암치료전ebvdna":"비인두암 치료 전 혈장 EBV DNA 기준값","비인두암ebvdna기준수치":"비인두암 치료 전 혈장 EBV DNA 기준값","비인두암기저ebvdna":"비인두암 치료 전 혈장 EBV DNA 기준값","pretreatmentplasmaebvdnalevelinnasopharyngealcarcinoma":"비인두암 치료 전 혈장 EBV DNA 기준값","비인두암baselineebvdna":"비인두암 치료 전 혈장 EBV DNA 기준값","비인두암치료후ebvdna검출":"비인두암 치료 후 EBV DNA 검출","비인두암치료뒤ebvdna재검출":"비인두암 치료 후 EBV DNA 검출","비인두암치료후혈장ebv검출":"비인두암 치료 후 EBV DNA 검출","detectableplasmaebvdnaafternasopharyngealcarcinomatreatment":"비인두암 치료 후 EBV DNA 검출","비인두암ebvdna재검출":"비인두암 치료 후 EBV DNA 검출","상부요로요로상피암":"상부요로 요로상피암(UTUC)","상부요로암":"상부요로 요로상피암(UTUC)","utuc":"상부요로 요로상피암(UTUC)","uppertracturothelialcarcinoma":"상부요로 요로상피암(UTUC)","신우요관요로상피암":"상부요로 요로상피암(UTUC)","신우암":"상부요로 요로상피암(UTUC)","요관암":"상부요로 요로상피암(UTUC)","신우·요관암":"상부요로 요로상피암(UTUC)","신우암pt3":"신우암 pT3","신우암t3":"신우암 pT3","신우요로상피암pt3":"신우암 pT3","pathologict3inrenalpelvisurothelialcarcinoma":"신우암 pT3","신우암신장실질침범":"신우암 pT3","요관암pt3":"요관암 pT3","요관암t3":"요관암 pT3","요관요로상피암pt3":"요관암 pT3","pathologict3inureteralurothelialcarcinoma":"요관암 pT3","요관암요관주변지방침범":"요관암 pT3","상부요로암고등급":"상부요로암 고등급","신우암고등급":"상부요로암 고등급","요관암고등급":"상부요로암 고등급","highgradeuppertracturothelialcarcinoma":"상부요로암 고등급","utuchighgrade":"상부요로암 고등급","상부요로암요관내시경조직검사":"상부요로암 요관내시경 조직검사","신우암요관내시경생검":"상부요로암 요관내시경 조직검사","요관암요관내시경조직검사":"상부요로암 요관내시경 조직검사","ureteroscopicbiopsyforuppertracturothelialcarcinoma":"상부요로암 요관내시경 조직검사","utucureteroscopicbiopsy":"상부요로암 요관내시경 조직검사","상부요로선택적소변세포검사":"상부요로 선택적 소변 세포검사","상부요로선택적요세포검사":"상부요로 선택적 소변 세포검사","신우선택적세포검사":"상부요로 선택적 소변 세포검사","selectiveupperurinarytractcytology":"상부요로 선택적 소변 세포검사","utucselectivecytology":"상부요로 선택적 소변 세포검사","상부요로암근치적신요관절제술":"상부요로암 근치적 신요관절제술(RNU)","신우암신요관절제술":"상부요로암 근치적 신요관절제술(RNU)","요관암신요관절제":"상부요로암 근치적 신요관절제술(RNU)","radicalnephroureterectomy":"상부요로암 근치적 신요관절제술(RNU)","상부요로암rnu":"상부요로암 근치적 신요관절제술(RNU)","상부요로암방광커프절제":"상부요로암 방광 커프 절제","신우암방광커프":"상부요로암 방광 커프 절제","요관암방광커프절제":"상부요로암 방광 커프 절제","bladdercuffexcisioninuppertracturothelialcarcinoma":"상부요로암 방광 커프 절제","utucbladdercuff":"상부요로암 방광 커프 절제","우연히발견된담낭암":"수술 후 우연히 발견된 담낭암","수술후우연히발견된담낭암":"수술 후 우연히 발견된 담낭암","담낭절제후발견된담낭암":"수술 후 우연히 발견된 담낭암","incidentalgallbladdercancer":"수술 후 우연히 발견된 담낭암","담낭암우연발견":"수술 후 우연히 발견된 담낭암","담낭암pt1a":"담낭암 점막 고유층 침범(pT1a)","담낭암t1a":"담낭암 점막 고유층 침범(pT1a)","담낭암점막고유층침범":"담낭암 점막 고유층 침범(pT1a)","pathologict1aingallbladdercancer":"담낭암 점막 고유층 침범(pT1a)","담낭암laminapropria":"담낭암 점막 고유층 침범(pT1a)","담낭암pt1b":"담낭암 근육층 침범(pT1b)","담낭암t1b":"담낭암 근육층 침범(pT1b)","담낭암근육층침범":"담낭암 근육층 침범(pT1b)","pathologict1bingallbladdercancer":"담낭암 근육층 침범(pT1b)","담낭암muscularlayer":"담낭암 근육층 침범(pT1b)","담낭암pt2a":"담낭암 복막 쪽 침범(pT2a)","담낭암t2a":"담낭암 복막 쪽 침범(pT2a)","담낭암복막쪽침범":"담낭암 복막 쪽 침범(pT2a)","pathologict2aingallbladdercancer":"담낭암 복막 쪽 침범(pT2a)","담낭암peritonealside":"담낭암 복막 쪽 침범(pT2a)","담낭암pt2b":"담낭암 간 쪽 침범(pT2b)","담낭암t2b":"담낭암 간 쪽 침범(pT2b)","담낭암간쪽침범":"담낭암 간 쪽 침범(pT2b)","pathologict2bingallbladdercancer":"담낭암 간 쪽 침범(pT2b)","담낭암hepaticside":"담낭암 간 쪽 침범(pT2b)","담낭암간직접침범":"담낭암의 간 직접 침범","담낭암인접간침범":"담낭암의 간 직접 침범","담낭암간으로직접자람":"담낭암의 간 직접 침범","directinvasionoftheliveringallbladdercancer":"담낭암의 간 직접 침범","담낭암directliverinvasion":"담낭암의 간 직접 침범","담낭암담낭관절제연":"담낭암 담낭관 절제연","담낭암낭관절제면":"담낭암 담낭관 절제연","담낭암담낭관절제면":"담낭암 담낭관 절제연","cysticductresectionmarginingallbladdercancer":"담낭암 담낭관 절제연","담낭암cysticductmargin":"담낭암 담낭관 절제연","담낭암간조직절제연":"담낭암 간 조직 절제연","담낭암간실질절제연":"담낭암 간 조직 절제연","담낭암간절제면":"담낭암 간 조직 절제연","liverparenchymalresectionmarginingallbladdercancer":"담낭암 간 조직 절제연","담낭암hepaticresectionmargin":"담낭암 간 조직 절제연","담낭암lvi":"담낭암 림프관·혈관 침범","담낭암림프관혈관침범":"담낭암 림프관·혈관 침범","담낭암림프혈관침범":"담낭암 림프관·혈관 침범","lymphaticorvascularinvasioningallbladdercancer":"담낭암 림프관·혈관 침범","담낭암lymphovascularinvasion":"담낭암 림프관·혈관 침범","담낭암pni":"담낭암 신경 주위 침범","담낭암신경주위침범":"담낭암 신경 주위 침범","담낭암신경주위침윤":"담낭암 신경 주위 침범","perineuralinvasioningallbladdercancer":"담낭암 신경 주위 침범","담낭암신경주변침범":"담낭암 신경 주위 침범","위암로렌장형":"위암 로렌 장형","위암라우렌장형":"위암 로렌 장형","위암로렌장형위선암":"위암 로렌 장형","intestinaltypeinlaurenclassificationofgastriccancer":"위암 로렌 장형","위암laurenintestinal":"위암 로렌 장형","위암로렌미만형":"위암 로렌 미만형","위암라우렌미만형":"위암 로렌 미만형","위암로렌분류미만형":"위암 로렌 미만형","diffusetypeinlaurenclassificationofgastriccancer":"위암 로렌 미만형","위암laurendiffuse":"위암 로렌 미만형","위암저응집성암종":"위암 저응집성 암종","위암저응집암":"위암 저응집성 암종","위암저응집성위암":"위암 저응집성 암종","gastricpoorlycohesivecarcinoma":"위암 저응집성 암종","위암poorlycohesive":"위암 저응집성 암종","위암인환세포암":"위암 인환세포암","위암인환세포":"위암 인환세포암","위암반지세포암":"위암 인환세포암","gastricsignetringcellcarcinoma":"위암 인환세포암","위암signetring":"위암 인환세포암","위암pt3":"위암 장막하층 침범(pT3)","위암장막하층침범":"위암 장막하층 침범(pT3)","위암장막하결합조직":"위암 장막하층 침범(pT3)","pathologict3withsubserosalinvasioningastriccancer":"위암 장막하층 침범(pT3)","위암subserosa":"위암 장막하층 침범(pT3)","위암pt4a":"위암 장막 침범(pT4a)","위암장막침범":"위암 장막 침범(pT4a)","위암위장막까지침범":"위암 장막 침범(pT4a)","pathologict4awithserosalinvasioningastriccancer":"위암 장막 침범(pT4a)","위암serosalinvasion":"위암 장막 침범(pT4a)","위암검사림프절수":"위암 검사·전이 림프절 수","위암전이림프절수":"위암 검사·전이 림프절 수","위암림프절양성개수":"위암 검사·전이 림프절 수","examinedandpositiveregionallymphnodecountsingastriccancer":"위암 검사·전이 림프절 수","위암pn림프절개수":"위암 검사·전이 림프절 수","위암d2절제":"위암 D2 림프절 절제","위암d2림프절절제":"위암 D2 림프절 절제","위암디투림프절":"위암 D2 림프절 절제","d2lymphnodedissectioningastriccancer":"위암 D2 림프절 절제","위암d2곽청술":"위암 D2 림프절 절제","위암근위절제연":"위암 근위 절제연","위암근위절제면":"위암 근위 절제연","위암식도쪽절단면":"위암 근위 절제연","proximalresectionmarginingastriccancer":"위암 근위 절제연","위암proximalmargin":"위암 근위 절제연","위암원위절제연":"위암 원위 절제연","위암원위절제면":"위암 원위 절제연","위암십이지장쪽절단면":"위암 원위 절제연","distalresectionmarginingastriccancer":"위암 원위 절제연","위암distalmargin":"위암 원위 절제연","직장암crm":"직장암 원주 절제연(CRM)","직장암원주절제연":"직장암 원주 절제연(CRM)","직장암둘레절제연":"직장암 원주 절제연(CRM)","circumferentialresectionmargininrectalcancer":"직장암 원주 절제연(CRM)","직장암방사상절제연":"직장암 원주 절제연(CRM)","대장암근위원위절제연":"대장암 근위·원위 절제연","직장암원위절제연":"대장암 근위·원위 절제연","대장암양끝절제연":"대장암 근위·원위 절제연","proximalanddistalresectionmarginsincolorectalcancer":"대장암 근위·원위 절제연","결장암근위절제연":"대장암 근위·원위 절제연","대장암종양침착물":"대장암 종양 침착물","대장암종양침전":"대장암 종양 침착물","대장암tumordeposit":"대장암 종양 침착물","tumordepositincolorectalcancer":"대장암 종양 침착물","직장암종양침착":"대장암 종양 침착물","대장암pn1c":"대장암 병리 림프절 범주 pN1c","대장암n1c":"대장암 병리 림프절 범주 pN1c","직장암n1c":"대장암 병리 림프절 범주 pN1c","pathologicn1cincolorectalcancer":"대장암 병리 림프절 범주 pN1c","대장암n1c병리":"대장암 병리 림프절 범주 pN1c","대장암검사림프절수":"대장암 검사 림프절 수와 전이 림프절 수","대장암전이림프절개수":"대장암 검사 림프절 수와 전이 림프절 수","대장암림프절분수표기":"대장암 검사 림프절 수와 전이 림프절 수","examinedandpositivelymphnodecountsincolorectalcancer":"대장암 검사 림프절 수와 전이 림프절 수","대장암림프절0/15":"대장암 검사 림프절 수와 전이 림프절 수","대장암종양출아":"대장암 종양 출아","대장암종양싹":"대장암 종양 출아","대장암tumorbudding":"대장암 종양 출아","tumorbuddingincolorectalcancer":"대장암 종양 출아","직장암버딩":"대장암 종양 출아","대장암emvi":"대장암 장벽 밖 정맥 침범(EMVI)","직장암emvi":"대장암 장벽 밖 정맥 침범(EMVI)","직장암장벽밖정맥침범":"대장암 장벽 밖 정맥 침범(EMVI)","extramuralvenousinvasionincolorectalcancer":"대장암 장벽 밖 정맥 침범(EMVI)","대장암벽외정맥침윤":"대장암 장벽 밖 정맥 침범(EMVI)","직장암tme":"직장암 전직장간막절제술(TME)","전직장간막절제술":"직장암 전직장간막절제술(TME)","직장암전직장간막절제":"직장암 전직장간막절제술(TME)","totalmesorectalexcisioninrectalcancer":"직장암 전직장간막절제술(TME)","직장암직장간막전절제":"직장암 전직장간막절제술(TME)","직장암trg":"직장암 치료 반응 등급(TRG)","직장암종양퇴행등급":"직장암 치료 반응 등급(TRG)","직장암치료반응등급":"직장암 치료 반응 등급(TRG)","tumorregressiongradeinrectalcancer":"직장암 치료 반응 등급(TRG)","직장암선행치료반응점수":"직장암 치료 반응 등급(TRG)","직장암yptnm":"직장암 선행치료 후 병리 평가(ypTNM)","직장암yptypn":"직장암 선행치료 후 병리 평가(ypTNM)","직장암선행치료후병리병기":"직장암 선행치료 후 병리 평가(ypTNM)","postneoadjuvantpathologictnmassessmentinrectalcancer":"직장암 선행치료 후 병리 평가(ypTNM)","직장암치료후병리tnm":"직장암 선행치료 후 병리 평가(ypTNM)","유방암pcr":"유방암 수술 후 병리학적 완전반응(pCR)","유방암병리학적완전반응":"유방암 수술 후 병리학적 완전반응(pCR)","유방암수술후pcr":"유방암 수술 후 병리학적 완전반응(pCR)","pathologicalcompleteresponseafterneoadjuvanttherapyinbreastcancer":"유방암 수술 후 병리학적 완전반응(pCR)","유방암선행후완전반응":"유방암 수술 후 병리학적 완전반응(pCR)","유방암rcb":"유방암 잔존암 부담(RCB)","유방암잔존암부담":"유방암 잔존암 부담(RCB)","유방암잔존암부담지수":"유방암 잔존암 부담(RCB)","residualcancerburdeninbreastcancer":"유방암 잔존암 부담(RCB)","유방암rcb점수":"유방암 잔존암 부담(RCB)","유방암rcb등급":"유방암 잔존암 부담 등급(RCB 등급)","유방암rcbclass":"유방암 잔존암 부담 등급(RCB 등급)","유방암rcb분류":"유방암 잔존암 부담 등급(RCB 등급)","residualcancerburdenclassinbreastcancer":"유방암 잔존암 부담 등급(RCB 등급)","유방암rcbiii뜻":"유방암 잔존암 부담 등급(RCB 등급)","유방암종양자리":"유방암 치료 후 종양자리(Tumor bed)","유방암tumorbed":"유방암 치료 후 종양자리(Tumor bed)","유방암종양침상":"유방암 치료 후 종양자리(Tumor bed)","tumorbedafterneoadjuvanttherapyinbreastcancer":"유방암 치료 후 종양자리(Tumor bed)","유방암종양자리크기":"유방암 치료 후 종양자리(Tumor bed)","유방암yptnm":"유방암 선행치료 후 병리 평가(ypTNM)","유방암선행치료후병리병기":"유방암 선행치료 후 병리 평가(ypTNM)","유방암수술후yptypn":"유방암 선행치료 후 병리 평가(ypTNM)","postneoadjuvantpathologictnmassessmentinbreastcancer":"유방암 선행치료 후 병리 평가(ypTNM)","유방암치료후병리tnm":"유방암 선행치료 후 병리 평가(ypTNM)","ypt0/isypn0":"유방암 병리 표기 ypT0/is ypN0","유방암ypt0/isypn0":"유방암 병리 표기 ypT0/is ypN0","유방암yptisypn0":"유방암 병리 표기 ypT0/is ypN0","absenceofresidualinvasivediseasewithinsitudiseaseallowed(ypt0/isypn0)":"유방암 병리 표기 ypT0/is ypN0","유방암pcr에제자리암남음":"유방암 병리 표기 ypT0/is ypN0","유방암림프절itc":"유방암 림프절 고립 종양세포(ITC)","유방암고립종양세포":"유방암 림프절 고립 종양세포(ITC)","유방암pn0(i+)":"유방암 림프절 고립 종양세포(ITC)","isolatedtumorcellsinbreastcancerlymphnodes":"유방암 림프절 고립 종양세포(ITC)","유방암림프절고립암세포":"유방암 림프절 고립 종양세포(ITC)","유방암림프절미세전이":"유방암 림프절 미세전이","유방암pn1mi":"유방암 림프절 미세전이","유방암감시림프절미세전이":"유방암 림프절 미세전이","lymphnodemicrometastasisinbreastcancer":"유방암 림프절 미세전이","유방암겨드랑이미세전이":"유방암 림프절 미세전이","유방암잔존침윤암":"유방암 선행치료 후 잔존 침윤암","유방암선행항암후잔존암":"유방암 선행치료 후 잔존 침윤암","유방암residualinvasivedisease":"유방암 선행치료 후 잔존 침윤암","residualinvasivebreastcancerafterneoadjuvanttreatment":"유방암 선행치료 후 잔존 침윤암","유방암수술전치료후남은침윤암":"유방암 선행치료 후 잔존 침윤암","폐암pdl1tps":"폐암 PD-L1 종양세포 양성 비율(TPS)","폐암tps":"폐암 PD-L1 종양세포 양성 비율(TPS)","폐암종양세포양성비율":"폐암 PD-L1 종양세포 양성 비율(TPS)","tumorproportionscoreforpdl1inlungcancer":"폐암 PD-L1 종양세포 양성 비율(TPS)","폐암pdl150%":"폐암 PD-L1 종양세포 양성 비율(TPS)","폐암pdl122c3":"폐암 PD-L1 22C3 검사","폐암22c3":"폐암 PD-L1 22C3 검사","폐암피디엘원22c3":"폐암 PD-L1 22C3 검사","pdl1immunohistochemistrywiththe22c3antibodyinlungcancer":"폐암 PD-L1 22C3 검사","폐암pdl1항체22c3":"폐암 PD-L1 22C3 검사","폐암pdl1판독불가":"폐암 PD-L1 검사 판독 불가","폐암pdl1평가불가":"폐암 PD-L1 검사 판독 불가","폐암pdl1검체부족":"폐암 PD-L1 검사 판독 불가","unevaluablepdl1immunohistochemistryresultinlungcancer":"폐암 PD-L1 검사 판독 불가","폐암tps판정불가":"폐암 PD-L1 검사 판독 불가","폐암stas":"폐암 공기공간을 통한 종양 확산(STAS)","폐암공기공간을통한종양확산":"폐암 공기공간을 통한 종양 확산(STAS)","폐암공기공간확산":"폐암 공기공간을 통한 종양 확산(STAS)","spreadthroughairspacesinlungcancer":"폐암 공기공간을 통한 종양 확산(STAS)","폐암기강내전파":"폐암 공기공간을 통한 종양 확산(STAS)","폐암vpi":"폐암 장측 흉막 침범(VPI)","폐암장측흉막침범":"폐암 장측 흉막 침범(VPI)","폐암장측흉막침윤":"폐암 장측 흉막 침범(VPI)","visceralpleuralinvasioninlungcancer":"폐암 장측 흉막 침범(VPI)","폐암내장흉막침범":"폐암 장측 흉막 침범(VPI)","폐암pl1":"폐암 흉막 침범 PL1","폐암pl1흉막":"폐암 흉막 침범 PL1","폐암흉막침범pl1":"폐암 흉막 침범 PL1","pleuralinvasioncategorypl1inlungcancer":"폐암 흉막 침범 PL1","폐암흉막pl1":"폐암 흉막 침범 PL1","폐암pl2":"폐암 흉막 침범 PL2","폐암pl2흉막":"폐암 흉막 침범 PL2","폐암흉막침범pl2":"폐암 흉막 침범 PL2","pleuralinvasioncategorypl2inlungcancer":"폐암 흉막 침범 PL2","폐암흉막pl2":"폐암 흉막 침범 PL2","폐선암부착성성장":"폐선암의 부착성 성장 양상","폐선암lepidic":"폐선암의 부착성 성장 양상","폐선암레피딕":"폐선암의 부착성 성장 양상","lepidicgrowthpatterninlungadenocarcinoma":"폐선암의 부착성 성장 양상","폐선암폐포벽성장":"폐선암의 부착성 성장 양상","폐선암미세유두상":"폐선암의 미세유두상 성장 양상","폐선암micropapillary":"폐선암의 미세유두상 성장 양상","폐선암미세유두형":"폐선암의 미세유두상 성장 양상","micropapillarygrowthpatterninlungadenocarcinoma":"폐선암의 미세유두상 성장 양상","폐선암미세유두상성분":"폐선암의 미세유두상 성장 양상","폐선암침윤부크기":"폐선암 침윤부 크기","폐선암침윤성분크기":"폐선암 침윤부 크기","폐선암침윤부분크기":"폐선암 침윤부 크기","invasivetumorsizeinlungadenocarcinoma":"폐선암 침윤부 크기","폐선암invasivesize":"폐선암 침윤부 크기","성문암":"후두 성문","후두성문":"후두 성문","성문위치":"후두 성문","glottis":"후두 성문","성대부위암":"후두 성문","성문상부암":"후두 성문상부","후두성문상부":"후두 성문상부","성문위쪽":"후두 성문상부","supraglottis":"후두 성문상부","성문상부위치":"후두 성문상부","성문하부암":"후두 성문하부","후두성문하부":"후두 성문하부","성문아래쪽":"후두 성문하부","subglottis":"후두 성문하부","성문하부위치":"후두 성문하부","후두내시경":"후두내시경 검사","후두경검사":"후두내시경 검사","성대내시경":"후두내시경 검사","laryngoscopy":"후두내시경 검사","후두내시경검사뜻":"후두내시경 검사","후두암성대움직임저하":"후두암 성대 움직임 저하","후두암성대운동제한":"후두암 성대 움직임 저하","후두암성대가동성감소":"후두암 성대 움직임 저하","impairedvocalcordmobilityinlaryngealcancer":"후두암 성대 움직임 저하","후두암성대운동저하":"후두암 성대 움직임 저하","성대고정":"후두암 성대 고정","후두암성대고정":"후두암 성대 고정","후두암성대무운동":"후두암 성대 고정","vocalcordfixationinlaryngealcancer":"후두암 성대 고정","후두암vocalcordfixation":"후두암 성대 고정","후두암갑상연골침범":"후두암 갑상연골 침범","후두암연골침윤":"후두암 갑상연골 침범","후두암갑상연골침윤":"후두암 갑상연골 침범","thyroidcartilageinvasioninlaryngealcancer":"후두암 갑상연골 침범","후두암thyroidcartilageinvasion":"후두암 갑상연골 침범","성문주위공간침범":"후두암 성문주위 공간 침범","후두암성문옆공간침범":"후두암 성문주위 공간 침범","후두암paraglotticspace":"후두암 성문주위 공간 침범","paraglotticspaceinvasioninlaryngealcancer":"후두암 성문주위 공간 침범","후두암성문주위공간침윤":"후두암 성문주위 공간 침범","후두보존치료":"후두 보존 치료","후두암후두보존":"후두 보존 치료","성대보존치료":"후두 보존 치료","larynxpreservationtreatment":"후두 보존 치료","후두암장기보존치료":"후두 보존 치료","자궁내막암mmrihc":"자궁내막암 MMR 면역조직화학검사","자궁내막암mmr면역염색":"자궁내막암 MMR 면역조직화학검사","자궁내막암mmr단백질검사":"자궁내막암 MMR 면역조직화학검사","mmrimmunohistochemistryinendometrialcancer":"자궁내막암 MMR 면역조직화학검사","자궁내막암mmr면역조직화학검사":"자궁내막암 MMR 면역조직화학검사","자궁내막암mlh1pms2소실":"자궁내막암 MLH1·PMS2 발현 소실","자궁내막암mlh1pms2loss":"자궁내막암 MLH1·PMS2 발현 소실","자궁내막암mlh1pms2이중소실":"자궁내막암 MLH1·PMS2 발현 소실","mlh1andpms2lossinendometrialcancer":"자궁내막암 MLH1·PMS2 발현 소실","자궁내막암mlh1·pms2발현소실":"자궁내막암 MLH1·PMS2 발현 소실","자궁내막암msh2msh6소실":"자궁내막암 MSH2·MSH6 발현 소실","자궁내막암msh2msh6loss":"자궁내막암 MSH2·MSH6 발현 소실","자궁내막암msh2msh6이중소실":"자궁내막암 MSH2·MSH6 발현 소실","msh2andmsh6lossinendometrialcancer":"자궁내막암 MSH2·MSH6 발현 소실","자궁내막암msh2·msh6발현소실":"자궁내막암 MSH2·MSH6 발현 소실","자궁내막암pms2단독소실":"자궁내막암 PMS2 단독 소실","자궁내막암pms2onlyloss":"자궁내막암 PMS2 단독 소실","자궁내막암고립성pms2소실":"자궁내막암 PMS2 단독 소실","isolatedpms2lossinendometrialcancer":"자궁내막암 PMS2 단독 소실","자궁내막암pms2단독결손":"자궁내막암 PMS2 단독 소실","자궁내막암msh6단독소실":"자궁내막암 MSH6 단독 소실","자궁내막암msh6onlyloss":"자궁내막암 MSH6 단독 소실","자궁내막암고립성msh6소실":"자궁내막암 MSH6 단독 소실","isolatedmsh6lossinendometrialcancer":"자궁내막암 MSH6 단독 소실","자궁내막암msh6단독결손":"자궁내막암 MSH6 단독 소실","자궁내막암mlh1메틸화":"자궁내막암 MLH1 프로모터 메틸화","자궁내막암mlh1프로모터메틸화":"자궁내막암 MLH1 프로모터 메틸화","자궁내막암mlh1methylation":"자궁내막암 MLH1 프로모터 메틸화","mlh1promotermethylationinendometrialcancer":"자궁내막암 MLH1 프로모터 메틸화","자궁내막암mlh1과메틸화":"자궁내막암 MLH1 프로모터 메틸화","자궁내막암msih":"자궁내막암 고빈도 미세부수체 불안정성(MSI-H)","자궁내막암msihigh":"자궁내막암 고빈도 미세부수체 불안정성(MSI-H)","자궁내막암고빈도미세부수체불안정성":"자궁내막암 고빈도 미세부수체 불안정성(MSI-H)","microsatelliteinstabilityhighinendometrialcancer":"자궁내막암 고빈도 미세부수체 불안정성(MSI-H)","자궁내막암msih양성":"자궁내막암 고빈도 미세부수체 불안정성(MSI-H)","자궁내막암린치유전검사":"자궁내막암 이후의 린치증후군 유전검사","자궁내막암린치생식세포검사":"자궁내막암 이후의 린치증후군 유전검사","자궁내막암린치증후군유전자검사":"자궁내막암 이후의 린치증후군 유전검사","germlinetestingforlynchsyndromeafterendometrialcancer":"자궁내막암 이후의 린치증후군 유전검사","자궁내막암린치혈액검사":"자궁내막암 이후의 린치증후군 유전검사","난소암생식세포brca":"난소암 생식세포 BRCA 검사","난소암혈액brca검사":"난소암 생식세포 BRCA 검사","난소암유전성brca검사":"난소암 생식세포 BRCA 검사","germlinebrcatestinginovariancancer":"난소암 생식세포 BRCA 검사","난소암저멀라인brca":"난소암 생식세포 BRCA 검사","난소암종양brca검사":"난소암 종양 BRCA 검사","난소암조직brca":"난소암 종양 BRCA 검사","난소암종양brca양성":"난소암 종양 BRCA 검사","tumorbrcatestinginovariancancer":"난소암 종양 BRCA 검사","난소암종양브라카":"난소암 종양 BRCA 검사","난소암brcavus":"난소암 BRCA 검사에서 의미가 불확실한 변이(VUS)","난소암의미불확실변이":"난소암 BRCA 검사에서 의미가 불확실한 변이(VUS)","난소암vus":"난소암 BRCA 검사에서 의미가 불확실한 변이(VUS)","brcavariantofuncertainsignificanceinovariancancer":"난소암 BRCA 검사에서 의미가 불확실한 변이(VUS)","난소암브라카불확실변이":"난소암 BRCA 검사에서 의미가 불확실한 변이(VUS)","난소암혈액brca음성":"난소암 유전성 BRCA 검사 음성","난소암유전성brca음성":"난소암 유전성 BRCA 검사 음성","난소암생식세포brca음성":"난소암 유전성 BRCA 검사 음성","negativegermlinebrcatestinovariancancer":"난소암 유전성 BRCA 검사 음성","난소암유전brca음성":"난소암 유전성 BRCA 검사 음성","난소암hrd음성":"난소암 상동재조합 결핍 검사 음성","난소암hrdnegative":"난소암 상동재조합 결핍 검사 음성","난소암상동재조합결핍음성":"난소암 상동재조합 결핍 검사 음성","negativehomologousrecombinationdeficiencytestinovariancancer":"난소암 상동재조합 결핍 검사 음성","난소암hrd마이너스":"난소암 상동재조합 결핍 검사 음성","난소암hrd판정불가":"난소암 HRD 검사 판정 불가","난소암hrd결과없음":"난소암 HRD 검사 판정 불가","난소암hrd검사실패":"난소암 HRD 검사 판정 불가","inconclusivehomologousrecombinationdeficiencytestinovariancancer":"난소암 HRD 검사 판정 불가","난소암hrd평가불가":"난소암 HRD 검사 판정 불가","난소암ca125상승":"난소암 추적검사의 CA-125 상승","치료후ca125상승":"난소암 추적검사의 CA-125 상승","난소암ca125추세":"난소암 추적검사의 CA-125 상승","risingca125duringovariancancerfollowup":"난소암 추적검사의 CA-125 상승","난소암추적ca125증가":"난소암 추적검사의 CA-125 상승","난소암치료전ca125정상":"난소암 치료 전 CA-125가 정상인 경우","난소암ca125원래정상":"난소암 치료 전 CA-125가 정상인 경우","난소암ca125정상추적":"난소암 치료 전 CA-125가 정상인 경우","normalpretreatmentca125inovariancancer":"난소암 치료 전 CA-125가 정상인 경우","난소암기저ca125정상":"난소암 치료 전 CA-125가 정상인 경우","breslow두께":"흑색종 브레슬로 두께","브레슬로두께":"흑색종 브레슬로 두께","흑색종브레슬로두께":"흑색종 브레슬로 두께","breslowthickness":"흑색종 브레슬로 두께","브레슬로깊이":"흑색종 브레슬로 두께","흑색종궤양":"흑색종 병리의 궤양","흑색종ulceration":"흑색종 병리의 궤양","흑색종궤양있음":"흑색종 병리의 궤양","ulcerationincutaneousmelanoma":"흑색종 병리의 궤양","흑색종표피궤양":"흑색종 병리의 궤양","흑색종유사분열수":"흑색종 유사분열 수","흑색종분열률":"흑색종 유사분열 수","흑색종mitoticrate":"흑색종 유사분열 수","mitoticrateincutaneousmelanoma":"흑색종 유사분열 수","흑색종병리핵분열수":"흑색종 유사분열 수","흑색종최소두께":"흑색종 생검에서 확인된 최소 두께","흑색종atleastbreslow":"흑색종 생검에서 확인된 최소 두께","브레슬로적어도":"흑색종 생검에서 확인된 최소 두께","minimumbreslowthicknessinatransectedbiopsy":"흑색종 생검에서 확인된 최소 두께","흑색종두께최소치":"흑색종 생검에서 확인된 최소 두께","흑색종미세위성병변":"흑색종 미세위성 병변","흑색종미세위성전이":"흑색종 미세위성 병변","흑색종microsatellite":"흑색종 미세위성 병변","microsatellitemetastasisincutaneousmelanoma":"흑색종 미세위성 병변","흑색종현미경적위성병변":"흑색종 미세위성 병변","흑색종광범위국소절제술":"흑색종 광범위 국소절제술","흑색종광범위절제":"흑색종 광범위 국소절제술","흑색종wle":"흑색종 광범위 국소절제술","widelocalexcisioninmelanoma":"흑색종 광범위 국소절제술","흑색종넓은절제":"흑색종 광범위 국소절제술","흑색종slnb":"흑색종 감시림프절 생검(SLNB)","흑색종감시림프절생검":"흑색종 감시림프절 생검(SLNB)","흑색종감시림프절검사":"흑색종 감시림프절 생검(SLNB)","sentinellymphnodebiopsyinmelanoma":"흑색종 감시림프절 생검(SLNB)","흑색종센티넬생검":"흑색종 감시림프절 생검(SLNB)","흑색종감시림프절음성":"흑색종 감시림프절 생검 음성","흑색종slnb음성":"흑색종 감시림프절 생검 음성","흑색종감시림프절생검음성":"흑색종 감시림프절 생검 음성","negativesentinellymphnodebiopsyinmelanoma":"흑색종 감시림프절 생검 음성","흑색종센티넬음성":"흑색종 감시림프절 생검 음성","흑색종감시림프절양성":"흑색종 감시림프절 생검 양성","흑색종slnb양성":"흑색종 감시림프절 생검 양성","흑색종감시림프절생검양성":"흑색종 감시림프절 생검 양성","positivesentinellymphnodebiopsyinmelanoma":"흑색종 감시림프절 생검 양성","흑색종센티넬양성":"흑색종 감시림프절 생검 양성","흑색종추가림프절절제술":"흑색종 추가 림프절 절제술","흑색종clnd":"흑색종 추가 림프절 절제술","흑색종완결림프절절제":"흑색종 추가 림프절 절제술","completionlymphnodedissectioninmelanoma":"흑색종 추가 림프절 절제술","흑색종남은림프절절제":"흑색종 추가 림프절 절제술","구강암doi":"구강암 침윤 깊이(DOI)","구강암침윤깊이":"구강암 침윤 깊이(DOI)","설암침윤깊이":"구강암 침윤 깊이(DOI)","depthofinvasioninoralcavitycancer":"구강암 침윤 깊이(DOI)","구강암침습깊이":"구강암 침윤 깊이(DOI)","구강암종양두께":"구강암 종양 두께","설암종양두께":"구강암 종양 두께","구강암tumorthickness":"구강암 종양 두께","tumorthicknessinoralcavitycancer":"구강암 종양 두께","구강암병리두께":"구강암 종양 두께","구강암절제연음성":"구강암 절제연 음성","설암절제면음성":"구강암 절제연 음성","구강암절제면음성":"구강암 절제연 음성","negativesurgicalmargininoralcavitycancer":"구강암 절제연 음성","구강암절단면음성":"구강암 절제연 음성","구강암절제연양성":"구강암 절제연 양성","설암절제연양성":"구강암 절제연 양성","구강암절제면양성":"구강암 절제연 양성","positivesurgicalmargininoralcavitycancer":"구강암 절제연 양성","구강암절단면양성":"구강암 절제연 양성","구강암가까운절제연":"구강암 가까운 절제연","구강암closemargin":"구강암 가까운 절제연","설암근접절제연":"구강암 가까운 절제연","closesurgicalmargininoralcavitycancer":"구강암 가까운 절제연","구강암절제연거리":"구강암 가까운 절제연","구강암ene":"구강암 림프절 밖 침범(ENE)","설암ene":"구강암 림프절 밖 침범(ENE)","구강암피막외침범":"구강암 림프절 밖 침범(ENE)","extranodalextensioninoralcavitycancer":"구강암 림프절 밖 침범(ENE)","구강암림프절밖침범":"구강암 림프절 밖 침범(ENE)","구강암pni":"구강암 신경주위 침범(PNI)","구강암신경주위침범":"구강암 신경주위 침범(PNI)","설암신경주위침윤":"구강암 신경주위 침범(PNI)","perineuralinvasioninoralcavitycancer":"구강암 신경주위 침범(PNI)","구강암신경주변침범":"구강암 신경주위 침범(PNI)","구강암lvi":"구강암 림프혈관 침범(LVI)","구강암림프혈관침범":"구강암 림프혈관 침범(LVI)","설암림프혈관침윤":"구강암 림프혈관 침범(LVI)","lymphovascularinvasioninoralcavitycancer":"구강암 림프혈관 침범(LVI)","구강암림프관혈관침범":"구강암 림프혈관 침범(LVI)","구강암pn":"구강암 병리 림프절 범주(pN)","설암pn":"구강암 병리 림프절 범주(pN)","구강암병리림프절병기":"구강암 병리 림프절 범주(pN)","pathologicregionallymphnodecategoryinoralcavitycancer":"구강암 병리 림프절 범주(pN)","구강암림프절n병기":"구강암 병리 림프절 범주(pN)","구강암잠복림프절전이":"구강암 잠복 림프절 전이","구강암잠재림프절전이":"구강암 잠복 림프절 전이","설암잠복림프절전이":"구강암 잠복 림프절 전이","occultcervicallymphnodemetastasisinoralcavitycancer":"구강암 잠복 림프절 전이","구강암영상에서안보인림프절전이":"구강암 잠복 림프절 전이","ascus":"의미가 불확실한 비정형 편평세포(ASC-US)","의미미확정비정형편평세포":"의미가 불확실한 비정형 편평세포(ASC-US)","자궁경부ascus":"의미가 불확실한 비정형 편평세포(ASC-US)","atypicalsquamouscellsofundeterminedsignificance":"의미가 불확실한 비정형 편평세포(ASC-US)","자궁경부아스쿠스":"의미가 불확실한 비정형 편평세포(ASC-US)","asch":"고등급 병변을 배제할 수 없는 비정형 편평세포(ASC-H)","자궁경부asch":"고등급 병변을 배제할 수 없는 비정형 편평세포(ASC-H)","고등급가능비정형편평세포":"고등급 병변을 배제할 수 없는 비정형 편평세포(ASC-H)","asch세포검사":"고등급 병변을 배제할 수 없는 비정형 편평세포(ASC-H)","atypicalsquamouscells,cannotexcludehighgradesquamousintraepitheliallesion":"고등급 병변을 배제할 수 없는 비정형 편평세포(ASC-H)","lsil":"저등급 편평상피내 병변(LSIL)","자궁경부lsil":"저등급 편평상피내 병변(LSIL)","저등급편평상피내병변":"저등급 편평상피내 병변(LSIL)","자궁경부저등급세포변화":"저등급 편평상피내 병변(LSIL)","lowgradesquamousintraepitheliallesion":"저등급 편평상피내 병변(LSIL)","hsil":"고등급 편평상피내 병변(HSIL)","자궁경부hsil":"고등급 편평상피내 병변(HSIL)","고등급편평상피내병변":"고등급 편평상피내 병변(HSIL)","자궁경부고등급세포변화":"고등급 편평상피내 병변(HSIL)","highgradesquamousintraepitheliallesion":"고등급 편평상피내 병변(HSIL)","agc세포검사":"비정형 샘세포(AGC)","자궁경부agc":"비정형 샘세포(AGC)","비정형샘세포":"비정형 샘세포(AGC)","비정형선세포":"비정형 샘세포(AGC)","atypicalglandularcells":"비정형 샘세포(AGC)","hpv16형":"고위험 HPV 16·18형","hpv18형":"고위험 HPV 16·18형","hpv1618형":"고위험 HPV 16·18형","고위험hpv16·18형":"고위험 HPV 16·18형","highriskhumanpapillomavirustypes16and18":"고위험 HPV 16·18형","cin1":"자궁경부 상피내종양 1등급(CIN 1)","자궁경부상피내종양1등급":"자궁경부 상피내종양 1등급(CIN 1)","자궁경부경도이형성":"자궁경부 상피내종양 1등급(CIN 1)","자궁경부cin1":"자궁경부 상피내종양 1등급(CIN 1)","cervicalintraepithelialneoplasiagrade1":"자궁경부 상피내종양 1등급(CIN 1)","cin2":"자궁경부 상피내종양 2등급(CIN 2)","자궁경부상피내종양2등급":"자궁경부 상피내종양 2등급(CIN 2)","자궁경부중등도이형성":"자궁경부 상피내종양 2등급(CIN 2)","자궁경부cin2":"자궁경부 상피내종양 2등급(CIN 2)","cervicalintraepithelialneoplasiagrade2":"자궁경부 상피내종양 2등급(CIN 2)","cin3":"자궁경부 상피내종양 3등급(CIN 3)","자궁경부상피내종양3등급":"자궁경부 상피내종양 3등급(CIN 3)","자궁경부중증이형성":"자궁경부 상피내종양 3등급(CIN 3)","자궁경부cin3":"자궁경부 상피내종양 3등급(CIN 3)","cervicalintraepithelialneoplasiagrade3":"자궁경부 상피내종양 3등급(CIN 3)","자궁경부ais":"자궁경부 상피내선암(AIS)","자궁경부상피내선암":"자궁경부 상피내선암(AIS)","자궁경부제자리선암":"자궁경부 상피내선암(AIS)","자궁경부샘세포제자리암":"자궁경부 상피내선암(AIS)","adenocarcinomainsituofthecervix":"자궁경부 상피내선암(AIS)","질확대경검사":"질확대경 검사","자궁경부확대경":"질확대경 검사","자궁경부질확대경":"질확대경 검사","콜포스코피":"질확대경 검사","colposcopy":"질확대경 검사","leep":"고리 전기절제술(LEEP)","자궁경부leep":"고리 전기절제술(LEEP)","고리전기절제술":"고리 전기절제술(LEEP)","leep원추절제":"고리 전기절제술(LEEP)","loopelectrosurgicalexcisionprocedure":"고리 전기절제술(LEEP)","신경교종통합진단":"신경교종 통합진단","뇌종양통합진단":"신경교종 통합진단","교종통합진단":"신경교종 통합진단","integrateddiagnosisofglioma":"신경교종 통합진단","뇌종양통합병리진단":"신경교종 통합진단","cnswhograde":"중추신경계 WHO 등급","뇌종양who등급":"중추신경계 WHO 등급","신경교종who등급":"중추신경계 WHO 등급","뇌종양who4등급":"중추신경계 WHO 등급","교종4등급":"중추신경계 WHO 등급","신경교종idh변이":"신경교종 IDH 변이","뇌종양idh변이":"신경교종 IDH 변이","idhmutantglioma":"신경교종 IDH 변이","교종idh양성":"신경교종 IDH 변이","교종idhmutant":"신경교종 IDH 변이","idh야생형":"신경교종 IDH 야생형","신경교종idh야생형":"신경교종 IDH 야생형","뇌종양idh야생형":"신경교종 IDH 야생형","idhwildtypeglioma":"신경교종 IDH 야생형","교종idhwildtype":"신경교종 IDH 야생형","교종idh1r132h":"신경교종 IDH1 R132H 검사","idh1r132h":"신경교종 IDH1 R132H 검사","신경교종idh1r132h":"신경교종 IDH1 R132H 검사","idh1p.arg132hisvarianttestinginglioma":"신경교종 IDH1 R132H 검사","idh1r132h면역염색":"신경교종 IDH1 R132H 검사","1p/19q":"1p/19q 동시결실","1p19q동시결실":"1p/19q 동시결실","1p/19qwholearmcodeletion":"1p/19q 동시결실","1p19qcodeletion":"1p/19q 동시결실","1p19q동시소실":"1p/19q 동시결실","희소돌기아교종":"희소돌기아교종","희소돌기교종":"희소돌기아교종","핍지교종":"희소돌기아교종","oligodendroglioma":"희소돌기아교종","올리고덴드로글리오마":"희소돌기아교종","atrx소실":"신경교종 ATRX 소실","교종atrxloss":"신경교종 ATRX 소실","뇌종양atrx소실":"신경교종 ATRX 소실","atrxlossinglioma":"신경교종 ATRX 소실","신경교종atrx면역염색":"신경교종 ATRX 소실","교종cdkn2a/b동형접합결실":"신경교종 CDKN2A/B 동형접합 결실","신경교종cdkn2ab결실":"신경교종 CDKN2A/B 동형접합 결실","교종cdkn2a동형접합결실":"신경교종 CDKN2A/B 동형접합 결실","cdkn2a/bhomozygousdeletioninglioma":"신경교종 CDKN2A/B 동형접합 결실","뇌종양cdkn2ab결실":"신경교종 CDKN2A/B 동형접합 결실","mgmt메틸화":"교모세포종 MGMT 프로모터 메틸화","mgmt프로모터메틸화":"교모세포종 MGMT 프로모터 메틸화","mgmtpromotermethylation":"교모세포종 MGMT 프로모터 메틸화","교모세포종mgmt":"교모세포종 MGMT 프로모터 메틸화","엠지엠티메틸화":"교모세포종 MGMT 프로모터 메틸화","idh변이성상세포종":"성상세포종, IDH 변이형","성상세포종idh변이형":"성상세포종, IDH 변이형","astrocytoma,idhmutant":"성상세포종, IDH 변이형","idhmutantastrocytoma":"성상세포종, IDH 변이형","idh변이형성상교종":"성상세포종, IDH 변이형","가성진행":"신경교종 가성진행","교종가성진행":"신경교종 가성진행","뇌종양가성진행":"신경교종 가성진행","pseudoprogressioninglioma":"신경교종 가성진행","교모세포종가성진행":"신경교종 가성진행","림프종루가노분류":"림프종 루가노 분류","루가노병기":"림프종 루가노 분류","림프종lugano":"림프종 루가노 분류","루가노분류":"림프종 루가노 분류","luganoclassificationforlymphoma":"림프종 루가노 분류","림프종ipet":"림프종 치료 중간 PET(iPET)","림프종중간pet":"림프종 치료 중간 PET(iPET)","림프종중간petct":"림프종 치료 중간 PET(iPET)","interimpetinlymphoma":"림프종 치료 중간 PET(iPET)","림프종치료중간pet":"림프종 치료 중간 PET(iPET)","림프종종료pet":"림프종 치료 종료 PET(EOT PET)","림프종eotpet":"림프종 치료 종료 PET(EOT PET)","림프종치료종료pet":"림프종 치료 종료 PET(EOT PET)","endoftreatmentpetinlymphoma":"림프종 치료 종료 PET(EOT PET)","림프종치료후pet":"림프종 치료 종료 PET(EOT PET)","림프종cmr":"림프종 완전 대사반응(CMR)","림프종완전대사반응":"림프종 완전 대사반응(CMR)","completemetabolicresponseinlymphoma":"림프종 완전 대사반응(CMR)","림프종pet완전반응":"림프종 완전 대사반응(CMR)","림프종대사완전반응":"림프종 완전 대사반응(CMR)","더블익스프레서":"림프종 이중 발현(Double expressor)","이중발현림프종":"림프종 이중 발현(Double expressor)","림프종mycbcl2이중발현":"림프종 이중 발현(Double expressor)","doubleexpressorlymphoma":"림프종 이중 발현(Double expressor)","dlbcl이중발현":"림프종 이중 발현(Double expressor)","mycbcl2이중재배열":"림프종 MYC·BCL2 이중 재배열","mycbcl2더블히트":"림프종 MYC·BCL2 이중 재배열","림프종mycbcl2재배열":"림프종 MYC·BCL2 이중 재배열","mycandbcl2rearrangementsinlargebcelllymphoma":"림프종 MYC·BCL2 이중 재배열","림프종더블히트mycbcl2":"림프종 MYC·BCL2 이중 재배열","림프종fish":"림프종 FISH 검사","dlbclfish":"림프종 FISH 검사","림프종형광제자리부합검사":"림프종 FISH 검사","fluorescenceinsituhybridizationinlymphoma":"림프종 FISH 검사","림프종피시검사":"림프종 FISH 검사","림프종ldh":"림프종에서 보는 젖산탈수소효소(LDH)","림프종젖산탈수소효소":"림프종에서 보는 젖산탈수소효소(LDH)","dlbclldh":"림프종에서 보는 젖산탈수소효소(LDH)","lactatedehydrogenaseinlymphoma":"림프종에서 보는 젖산탈수소효소(LDH)","림프종엘디에이치":"림프종에서 보는 젖산탈수소효소(LDH)","림프종ipi":"림프종 국제예후지수(IPI)","dlbclipi":"림프종 국제예후지수(IPI)","림프종국제예후지수":"림프종 국제예후지수(IPI)","internationalprognosticindexforlymphoma":"림프종 국제예후지수(IPI)","dlbcl국제예후점수":"림프종 국제예후지수(IPI)","림프종cd20":"림프종 세포 표지 CD20","dlbclcd20":"림프종 세포 표지 CD20","림프종cd20양성":"림프종 세포 표지 CD20","clusterofdifferentiation20inlymphoma":"림프종 세포 표지 CD20","림프종씨디이십":"림프종 세포 표지 CD20","escc":"식도 편평세포암(ESCC)","식도편평세포암":"식도 편평세포암(ESCC)","식도편평상피암":"식도 편평세포암(ESCC)","식도편평세포암종":"식도 편평세포암(ESCC)","esophagealsquamouscellcarcinoma":"식도 편평세포암(ESCC)","eac":"식도선암(EAC)","식도선암":"식도선암(EAC)","식도샘암":"식도선암(EAC)","식도선암종":"식도선암(EAC)","esophagealadenocarcinoma":"식도선암(EAC)","식도암eus":"식도암 내시경초음파 병기 평가","식도내시경초음파":"식도암 내시경초음파 병기 평가","식도초음파내시경":"식도암 내시경초음파 병기 평가","식도암초음파병기검사":"식도암 내시경초음파 병기 평가","endoscopicultrasoundstagingofesophagealcancer":"식도암 내시경초음파 병기 평가","바렛식도":"바렛식도","바레트식도":"바렛식도","배럿식도":"바렛식도","barrett’sesophagus":"바렛식도","barrettesophagus":"바렛식도","barrett'soesophagus":"바렛식도","바렛식도lgd":"바렛식도 저등급 이형성","바렛식도저등급이형성":"바렛식도 저등급 이형성","바렛lgd":"바렛식도 저등급 이형성","바렛저도이형성":"바렛식도 저등급 이형성","lowgradedysplasiainbarrett’sesophagus":"바렛식도 저등급 이형성","바렛식도hgd":"바렛식도 고등급 이형성","바렛식도고등급이형성":"바렛식도 고등급 이형성","바렛hgd":"바렛식도 고등급 이형성","바렛고도이형성":"바렛식도 고등급 이형성","highgradedysplasiainbarrett’sesophagus":"바렛식도 고등급 이형성","식도암t1a":"식도암 T1a: 점막층 침범","식도t1a":"식도암 T1a: 점막층 침범","식도암점막침범":"식도암 T1a: 점막층 침범","식도점막내암t1a":"식도암 T1a: 점막층 침범","mucosalinvasioninesophagealcancer(t1a)":"식도암 T1a: 점막층 침범","식도암t1b":"식도암 T1b: 점막하층 침범","식도t1b":"식도암 T1b: 점막하층 침범","식도암점막하침범":"식도암 T1b: 점막하층 침범","식도암점막하층침윤":"식도암 T1b: 점막하층 침범","submucosalinvasioninesophagealcancer(t1b)":"식도암 T1b: 점막하층 침범","식도emr":"식도 내시경 점막절제술(EMR)","식도내시경점막절제술":"식도 내시경 점막절제술(EMR)","내시경적점막절제술":"식도 내시경 점막절제술(EMR)","endoscopicmucosalresection":"식도 내시경 점막절제술(EMR)","식도암점막절제술":"식도 내시경 점막절제술(EMR)","식도esd":"식도 내시경 점막하박리술(ESD)","식도내시경점막하박리술":"식도 내시경 점막하박리술(ESD)","내시경적점막하박리술":"식도 내시경 점막하박리술(ESD)","endoscopicsubmucosaldissection":"식도 내시경 점막하박리술(ESD)","식도암점막하박리":"식도 내시경 점막하박리술(ESD)","식도수직절제연":"식도 내시경 절제의 수직 절제연","식도암수직절제연":"식도 내시경 절제의 수직 절제연","식도esd수직절제연":"식도 내시경 절제의 수직 절제연","식도암깊은절제연":"식도 내시경 절제의 수직 절제연","verticalresectionmargininesophagealendoscopicresection":"식도 내시경 절제의 수직 절제연","식도암lvi":"식도암 림프혈관 침범(LVI)","식도암림프혈관침범":"식도암 림프혈관 침범(LVI)","식도암림프관혈관침윤":"식도암 림프혈관 침범(LVI)","식도암림프혈관침윤":"식도암 림프혈관 침범(LVI)","lymphovascularinvasioninesophagealcancer":"식도암 림프혈관 침범(LVI)","lirads":"간 CT·MRI 판독 분류(LI-RADS)","리라즈":"간 CT·MRI 판독 분류(LI-RADS)","리라드":"간 CT·MRI 판독 분류(LI-RADS)","간lirads":"간 CT·MRI 판독 분류(LI-RADS)","간영상판독분류":"간 CT·MRI 판독 분류(LI-RADS)","liverimagingreportinganddatasystem":"간 CT·MRI 판독 분류(LI-RADS)","lr3":"LR-3: 중간 정도로 의심되는 간 영상 소견","lirads3":"LR-3: 중간 정도로 의심되는 간 영상 소견","리라즈3":"LR-3: 중간 정도로 의심되는 간 영상 소견","간lr3":"LR-3: 중간 정도로 의심되는 간 영상 소견","liradscategory3":"LR-3: 중간 정도로 의심되는 간 영상 소견","lr4":"LR-4: 간세포암 가능성이 높은 영상 소견","lirads4":"LR-4: 간세포암 가능성이 높은 영상 소견","리라즈4":"LR-4: 간세포암 가능성이 높은 영상 소견","간lr4":"LR-4: 간세포암 가능성이 높은 영상 소견","liradscategory4":"LR-4: 간세포암 가능성이 높은 영상 소견","lr5":"LR-5: 영상 기준에 맞는 간세포암 소견","lirads5":"LR-5: 영상 기준에 맞는 간세포암 소견","리라즈5":"LR-5: 영상 기준에 맞는 간세포암 소견","간lr5":"LR-5: 영상 기준에 맞는 간세포암 소견","liradscategory5":"LR-5: 영상 기준에 맞는 간세포암 소견","lrm":"LR-M: 악성이 의심되지만 간세포암에 특이적이지 않은 소견","liradsm":"LR-M: 악성이 의심되지만 간세포암에 특이적이지 않은 소견","간lrm":"LR-M: 악성이 의심되지만 간세포암에 특이적이지 않은 소견","liradscategorym":"LR-M: 악성이 의심되지만 간세포암에 특이적이지 않은 소견","간엘알엠":"LR-M: 악성이 의심되지만 간세포암에 특이적이지 않은 소견","lrtiv":"LR-TIV: 정맥 안 종양이 보이는 소견","liradstiv":"LR-TIV: 정맥 안 종양이 보이는 소견","간lrtiv":"LR-TIV: 정맥 안 종양이 보이는 소견","liradstumorinvein":"LR-TIV: 정맥 안 종양이 보이는 소견","간정맥내종양소견":"LR-TIV: 정맥 안 종양이 보이는 소견","aphe":"간 영상의 동맥기 과조영(APHE)","동맥기과조영":"간 영상의 동맥기 과조영(APHE)","동맥기과조영증강":"간 영상의 동맥기 과조영(APHE)","간동맥기조영증강":"간 영상의 동맥기 과조영(APHE)","arterialphasehyperenhancement":"간 영상의 동맥기 과조영(APHE)","간washout":"간 영상의 조영제 씻김 소견","간암워시아웃":"간 영상의 조영제 씻김 소견","간조영제씻김":"간 영상의 조영제 씻김 소견","간조영제배출소견":"간 영상의 조영제 씻김 소견","washoutappearanceinliverimaging":"간 영상의 조영제 씻김 소견","afp":"알파태아단백(AFP)","알파태아단백":"알파태아단백(AFP)","알파태아단백질":"알파태아단백(AFP)","간암afp":"알파태아단백(AFP)","alphafetoprotein":"알파태아단백(AFP)","에이에프피":"알파태아단백(AFP)","pivkaii":"간암 표지자 PIVKA-II(DCP)","pivka2":"간암 표지자 PIVKA-II(DCP)","피브카2":"간암 표지자 PIVKA-II(DCP)","간암dcp":"간암 표지자 PIVKA-II(DCP)","desgammacarboxyprothrombin":"간암 표지자 PIVKA-II(DCP)","proteininducedbyvitaminkabsenceorantagonistii":"간암 표지자 PIVKA-II(DCP)","childpugh":"차일드–푸 간기능 분류(Child-Pugh)","차일드푸":"차일드–푸 간기능 분류(Child-Pugh)","차일드퓨":"차일드–푸 간기능 분류(Child-Pugh)","childpugh등급":"차일드–푸 간기능 분류(Child-Pugh)","childpughclassification":"차일드–푸 간기능 분류(Child-Pugh)","albi":"알부민–빌리루빈 등급(ALBI)","albi등급":"알부민–빌리루빈 등급(ALBI)","알비등급":"알부민–빌리루빈 등급(ALBI)","알부민빌리루빈등급":"알부민–빌리루빈 등급(ALBI)","albuminbilirubingrade":"알부민–빌리루빈 등급(ALBI)","rcc":"신세포암(RCC)","신세포암":"신세포암(RCC)","신장신세포암":"신세포암(RCC)","renalcellcarcinoma":"신세포암(RCC)","신세포암뜻":"신세포암(RCC)","ccrcc":"투명세포형 신세포암(ccRCC)","투명세포형신장암":"투명세포형 신세포암(ccRCC)","투명세포형신세포암":"투명세포형 신세포암(ccRCC)","투명세포신세포암":"투명세포형 신세포암(ccRCC)","clearcellrenalcellcarcinoma":"투명세포형 신세포암(ccRCC)","유두상신세포암":"유두상 신세포암(pRCC)","유두상신장암":"유두상 신세포암(pRCC)","유두형신세포암":"유두상 신세포암(pRCC)","prcc":"유두상 신세포암(pRCC)","papillaryrenalcellcarcinoma":"유두상 신세포암(pRCC)","chrcc":"혐색소성 신세포암(chRCC)","혐색소성신세포암":"혐색소성 신세포암(chRCC)","혐색소신세포암":"혐색소성 신세포암(chRCC)","크로모포브신장암":"혐색소성 신세포암(chRCC)","chromophoberenalcellcarcinoma":"혐색소성 신세포암(chRCC)","isupgrade":"신세포암 WHO/ISUP 등급","isup등급":"신세포암 WHO/ISUP 등급","신세포암who/isup등급":"신세포암 WHO/ISUP 등급","신장암핵등급":"신세포암 WHO/ISUP 등급","who/isupgradingsystemforrenalcellcarcinoma":"신세포암 WHO/ISUP 등급","신세포암육종양분화":"신세포암 육종양 분화","신장암육종양변화":"신세포암 육종양 분화","육종양신세포암":"신세포암 육종양 분화","sarcomatoiddifferentiationinrenalcellcarcinoma":"신세포암 육종양 분화","신장암sarcomatoid":"신세포암 육종양 분화","부분신절제술":"부분 신절제술","신장부분절제":"부분 신절제술","부분신장절제술":"부분 신절제술","콩팥부분절제":"부분 신절제술","partialnephrectomy":"부분 신절제술","근치적신절제술":"근치적 신절제술","근치적신장절제술":"근치적 신절제술","신장전절제수술":"근치적 신절제술","radicalnephrectomy":"근치적 신절제술","콩팥전체절제":"근치적 신절제술","신장암절제연양성":"신장암 수술 절제연 양성","신장암절제면양성":"신장암 수술 절제연 양성","부분신절제후절제연양성":"신장암 수술 절제연 양성","positivesurgicalmarginafterpartialnephrectomy":"신장암 수술 절제연 양성","신장암psm":"신장암 수술 절제연 양성","신장종괴조직검사":"신장 종괴 조직검사","신장종양생검":"신장 종괴 조직검사","신장암조직검사":"신장 종괴 조직검사","콩팥종양조직검사":"신장 종괴 조직검사","renalmassbiopsy":"신장 종괴 조직검사","ca125":"난소암 종양표지자 CA-125","ca125수치":"난소암 종양표지자 CA-125","난소암ca125":"난소암 종양표지자 CA-125","씨에이125":"난소암 종양표지자 CA-125","cancerantigen125":"난소암 종양표지자 CA-125","난소암hrd":"난소암 상동재조합 결핍(HRD)","상동재조합결핍":"난소암 상동재조합 결핍(HRD)","난소암hrd양성":"난소암 상동재조합 결핍(HRD)","homologousrecombinationdeficiency":"난소암 상동재조합 결핍(HRD)","난소암에이치알디":"난소암 상동재조합 결핍(HRD)","hgsc":"고등급 장액성 난소암(HGSC)","hgsoc":"고등급 장액성 난소암(HGSC)","고등급장액성난소암":"고등급 장액성 난소암(HGSC)","고등급장액성난소암종":"고등급 장액성 난소암(HGSC)","highgradeserousovariancarcinoma":"고등급 장액성 난소암(HGSC)","lgsc":"저등급 장액성 난소암(LGSC)","lgsoc":"저등급 장액성 난소암(LGSC)","저등급장액성난소암":"저등급 장액성 난소암(LGSC)","저등급장액성난소암종":"저등급 장액성 난소암(LGSC)","lowgradeserousovariancarcinoma":"저등급 장액성 난소암(LGSC)","경계성난소종양":"경계성 난소종양","난소경계성종양":"경계성 난소종양","난소경계성종양뜻":"경계성 난소종양","borderlineovariantumor":"경계성 난소종양","borderlineovariantumour":"경계성 난소종양","일차종양감축수술":"난소암 일차 종양감축수술","난소암일차감축수술":"난소암 일차 종양감축수술","난소암일차종양감축술":"난소암 일차 종양감축수술","primarycytoreductivesurgery":"난소암 일차 종양감축수술","primarydebulkingsurgery":"난소암 일차 종양감축수술","중간종양감축수술":"난소암 중간 종양감축수술","간격종양감축술":"난소암 중간 종양감축수술","난소암중간수술":"난소암 중간 종양감축수술","intervalcytoreductivesurgery":"난소암 중간 종양감축수술","intervaldebulkingsurgery":"난소암 중간 종양감축수술","난소암r0":"난소암 육안적 잔존종양 없음","난소암잔존종양0":"난소암 육안적 잔존종양 없음","난소암잔존종양없음":"난소암 육안적 잔존종양 없음","난소암육안적완전절제":"난소암 육안적 잔존종양 없음","nomacroscopicresidualdiseaseafterovariancytoreductivesurgery":"난소암 육안적 잔존종양 없음","대망절제술":"대망절제술","난소암대망절제술":"대망절제술","큰그물막절제술":"대망절제술","omentectomy":"대망절제술","원발성복막암":"원발성 복막암","복막원발암":"원발성 복막암","primaryperitonealcancer":"원발성 복막암","원발복막암":"원발성 복막암","원발성복막암종":"원발성 복막암","polemut":"자궁내막암 병적 POLE 변이(POLEmut)","자궁내막암pole":"자궁내막암 병적 POLE 변이(POLEmut)","병적pole변이":"자궁내막암 병적 POLE 변이(POLEmut)","pole초돌연변이":"자궁내막암 병적 POLE 변이(POLEmut)","pathogenicpoleexonucleasedomainmutation":"자궁내막암 병적 POLE 변이(POLEmut)","p53abn":"자궁내막암 p53 이상(p53abn)","자궁내막암p53이상":"자궁내막암 p53 이상(p53abn)","자궁내막암p53비정상":"자궁내막암 p53 이상(p53abn)","p53abnormalendometrialcancer":"자궁내막암 p53 이상(p53abn)","자궁내막암p53검사":"자궁내막암 p53 이상(p53abn)","nsmp":"특정 분자 프로필 없음(NSMP)","자궁내막암nsmp":"특정 분자 프로필 없음(NSMP)","특정분자프로필없음":"특정 분자 프로필 없음(NSMP)","nospecificmolecularprofile":"특정 분자 프로필 없음(NSMP)","특정분자특성없음":"특정 분자 프로필 없음(NSMP)","자궁내막암mmrd":"자궁내막암 불일치 복구 결핍(MMRd)","자궁내막암dmmr":"자궁내막암 불일치 복구 결핍(MMRd)","자궁내막암mmr이상":"자궁내막암 불일치 복구 결핍(MMRd)","mismatchrepairdeficiencyinendometrialcancer":"자궁내막암 불일치 복구 결핍(MMRd)","자궁내막암불일치복구결핍":"자궁내막암 불일치 복구 결핍(MMRd)","자궁내막암감시림프절":"자궁내막암 감시림프절 검사","자궁내막암sln":"자궁내막암 감시림프절 검사","자궁내막암감시림프절지도화":"자궁내막암 감시림프절 검사","sentinellymphnodemappinginendometrialcancer":"자궁내막암 감시림프절 검사","자궁내막암감시림프절검사":"자궁내막암 감시림프절 검사","자궁내막암lvsi":"자궁내막암 림프혈관 공간 침범(LVSI)","자궁내막암림프혈관침범":"자궁내막암 림프혈관 공간 침범(LVSI)","자궁내막암림프혈관공간침범":"자궁내막암 림프혈관 공간 침범(LVSI)","lymphovascularspaceinvasioninendometrialcancer":"자궁내막암 림프혈관 공간 침범(LVSI)","자궁내막암lvsi양성":"자궁내막암 림프혈관 공간 침범(LVSI)","자궁내막양암":"자궁내막양암","자궁내막양자궁내막암":"자궁내막양암","자궁내막형암종":"자궁내막양암","endometrioidendometrialcarcinoma":"자궁내막양암","자궁내막양선암":"자궁내막양암","자궁장액성암":"자궁 장액성암","자궁내막장액성암":"자궁 장액성암","자궁장액성암종":"자궁 장액성암","uterineserouscarcinoma":"자궁 장액성암","자궁내막장액성선암":"자궁 장액성암","신장암vhl":"신세포암의 VHL 유전자","vhl유전자":"신세포암의 VHL 유전자","신세포암vhl":"신세포암의 VHL 유전자","vhl변이신장암":"신세포암의 VHL 유전자","vonhippellindautumorsuppressorgene":"신세포암의 VHL 유전자","imdc":"전이성 신세포암 IMDC 위험군","imdc위험군":"전이성 신세포암 IMDC 위험군","imdcrisk":"전이성 신세포암 IMDC 위험군","신장암imdc점수":"전이성 신세포암 IMDC 위험군","internationalmetastaticrenalcellcarcinomadatabaseconsortiumriskgroup":"전이성 신세포암 IMDC 위험군","방광경":"방광경 검사","방광경검사":"방광경 검사","방광내시경":"방광경 검사","cystoscopy":"방광경 검사","방광경검사뜻":"방광경 검사","소변세포검사":"소변 세포검사","요세포검사":"소변 세포검사","요세포진":"소변 세포검사","소변세포진검사":"소변 세포검사","urinecytology":"소변 세포검사","urinarycytology":"소변 세포검사","nmibc":"비근육침윤성 방광암(NMIBC)","비근육침윤성방광암":"비근육침윤성 방광암(NMIBC)","비근침윤성방광암":"비근육침윤성 방광암(NMIBC)","비근침윤방광암":"비근육침윤성 방광암(NMIBC)","nonmuscleinvasivebladdercancer":"비근육침윤성 방광암(NMIBC)","mibc":"근육침윤성 방광암(MIBC)","근육침윤성방광암":"근육침윤성 방광암(MIBC)","근침윤성방광암":"근육침윤성 방광암(MIBC)","근침윤방광암":"근육침윤성 방광암(MIBC)","muscleinvasivebladdercancer":"근육침윤성 방광암(MIBC)","방광cis":"방광 상피내암(CIS)","방광암cis":"방광 상피내암(CIS)","방광상피내암":"방광 상피내암(CIS)","방광제자리암":"방광 상피내암(CIS)","bladdercarcinomainsitu":"방광 상피내암(CIS)","방광암tis":"방광 상피내암(CIS)","turbt":"경요도 방광종양 절제술(TURBT)","turb":"경요도 방광종양 절제술(TURBT)","경요도방광종양절제술":"경요도 방광종양 절제술(TURBT)","방광종양내시경절제":"경요도 방광종양 절제술(TURBT)","방광암내시경수술":"경요도 방광종양 절제술(TURBT)","transurethralresectionofbladdertumor":"경요도 방광종양 절제술(TURBT)","transurethralresectionofbladdertumour":"경요도 방광종양 절제술(TURBT)","재절제turbt":"경요도 방광종양 재절제술","재turbt":"경요도 방광종양 재절제술","repeatturbt":"경요도 방광종양 재절제술","secondturbt":"경요도 방광종양 재절제술","returbt":"경요도 방광종양 재절제술","방광암재절제":"경요도 방광종양 재절제술","경요도방광종양재절제술":"경요도 방광종양 재절제술","방광내bcg치료":"방광 내 BCG 치료","방광bcg":"방광 내 BCG 치료","방광암bcg":"방광 내 BCG 치료","bcg방광주입":"방광 내 BCG 치료","bcg관류":"방광 내 BCG 치료","비씨지방광치료":"방광 내 BCG 치료","intravesicalbcg":"방광 내 BCG 치료","bcg치료":"방광 내 BCG 치료","driveralteration":"암 성장에 관여하는 드라이버 변이","드라이버변이":"암 성장에 관여하는 드라이버 변이","드라이버돌연변이":"암 성장에 관여하는 드라이버 변이","암드라이버변이":"암 성장에 관여하는 드라이버 변이","암유발변이":"암 성장에 관여하는 드라이버 변이","drivermutation":"암 성장에 관여하는 드라이버 변이","epidermalgrowthfactorreceptorexon19deletion":"EGFR 엑손 19 결실","egfr엑손19결실":"EGFR 엑손 19 결실","egfr엑손19결손":"EGFR 엑손 19 결실","egfr엑손19삭제":"EGFR 엑손 19 결실","egfrexon19deletion":"EGFR 엑손 19 결실","egfrex19del":"EGFR 엑손 19 결실","exon19del":"EGFR 엑손 19 결실","ex19del":"EGFR 엑손 19 결실","epidermalgrowthfactorreceptorp.leu858argsubstitution":"EGFR L858R","egfrl858r":"EGFR L858R","l858r":"EGFR L858R","egfr엑손21l858r":"EGFR L858R","egfrexon21l858r":"EGFR L858R","p.leu858arg":"EGFR L858R","epidermalgrowthfactorreceptorexon20insertion":"EGFR 엑손 20 삽입","egfr엑손20삽입":"EGFR 엑손 20 삽입","egfr엑손20삽입변이":"EGFR 엑손 20 삽입","egfrexon20insertion":"EGFR 엑손 20 삽입","egfrex20ins":"EGFR 엑손 20 삽입","ex20ins":"EGFR 엑손 20 삽입","exon20ins":"EGFR 엑손 20 삽입","epidermalgrowthfactorreceptorp.thr790metsubstitution":"EGFR T790M","egfrt790m":"EGFR T790M","t790m":"EGFR T790M","egfr엑손20t790m":"EGFR T790M","p.thr790met":"EGFR T790M","rosprotooncogene1receptortyrosinekinasegenefusion":"ROS1 유전자 융합","ros1융합":"ROS1 유전자 융합","ros1유전자융합":"ROS1 유전자 융합","ros1재배열":"ROS1 유전자 융합","로스원융합":"ROS1 유전자 융합","ros1fusion":"ROS1 유전자 융합","ros1genefusion":"ROS1 유전자 융합","retprotooncogenegenefusion":"RET 유전자 융합","ret융합":"RET 유전자 융합","ret유전자융합":"RET 유전자 융합","ret재배열":"RET 유전자 융합","렛융합":"RET 유전자 융합","retfusion":"RET 유전자 융합","retgenefusion":"RET 유전자 융합","metprotooncogeneexon14skipping":"MET 엑손 14 건너뛰기","met엑손14건너뛰기":"MET 엑손 14 건너뛰기","met14번엑손스키핑":"MET 엑손 14 건너뛰기","met엑손14스키핑":"MET 엑손 14 건너뛰기","metexon14skipping":"MET 엑손 14 건너뛰기","metex14":"MET 엑손 14 건너뛰기","met14skipping":"MET 엑손 14 건너뛰기","krasprotooncogenep.gly12cyssubstitution":"KRAS G12C","krasg12c":"KRAS G12C","k라스g12c":"KRAS G12C","케이라스g12c":"KRAS G12C","g12c":"KRAS G12C","p.gly12cys":"KRAS G12C","brafprotooncogenep.val600glusubstitution":"BRAF V600E","brafv600e":"BRAF V600E","브라프v600e":"BRAF V600E","v600e":"BRAF V600E","p.val600glu":"BRAF V600E","neurotrophictyrosinereceptorkinasegenefusion":"NTRK 유전자 융합","ntrk융합":"NTRK 유전자 융합","ntrk유전자융합":"NTRK 유전자 융합","엔티알케이융합":"NTRK 유전자 융합","ntrkfusion":"NTRK 유전자 융합","ntrkgenefusion":"NTRK 유전자 융합","echinodermmicrotubuleassociatedproteinlike4anaplasticlymphomakinasefusion":"EML4–ALK 유전자 융합","eml4alk유전자융합":"EML4–ALK 유전자 융합","eml4alk":"EML4–ALK 유전자 융합","eml4::alk":"EML4–ALK 유전자 융합","eml4/alk":"EML4–ALK 유전자 융합","eml4alkfusion":"EML4–ALK 유전자 융합","proficientmismatchrepair":"불일치 복구 기능 보존(pMMR)","pmmr":"불일치 복구 기능 보존(pMMR)","mmrproficient":"불일치 복구 기능 보존(pMMR)","mmr기능보존":"불일치 복구 기능 보존(pMMR)","불일치복구기능보존":"불일치 복구 기능 보존(pMMR)","pmmr보존":"불일치 복구 기능 보존(pMMR)","microsatellitestable":"현미부수체 안정형(MSS)","mss":"현미부수체 안정형(MSS)","mss대장암":"현미부수체 안정형(MSS)","현미부수체안정형":"현미부수체 안정형(MSS)","미세부수체안정형":"현미부수체 안정형(MSS)","microsatellitestability":"현미부수체 안정형(MSS)","microsatelliteinstabilitylow":"저빈도 현미부수체 불안정성(MSI-L)","msil":"저빈도 현미부수체 불안정성(MSI-L)","msilow":"저빈도 현미부수체 불안정성(MSI-L)","미세부수체저불안정성":"저빈도 현미부수체 불안정성(MSI-L)","저빈도미세부수체불안정성":"저빈도 현미부수체 불안정성(MSI-L)","저빈도현미부수체불안정성":"저빈도 현미부수체 불안정성(MSI-L)","mismatchrepairimmunohistochemistry":"불일치 복구 단백질 면역조직화학검사(MMR IHC)","mmrihc":"불일치 복구 단백질 면역조직화학검사(MMR IHC)","mmrihc검사":"불일치 복구 단백질 면역조직화학검사(MMR IHC)","mmr면역조직화학":"불일치 복구 단백질 면역조직화학검사(MMR IHC)","mmr염색":"불일치 복구 단백질 면역조직화학검사(MMR IHC)","불일치복구단백질염색":"불일치 복구 단백질 면역조직화학검사(MMR IHC)","microsatelliteinstabilitypolymerasechainreactiontest":"현미부수체 불안정성 PCR 검사(MSI-PCR)","msipcr":"현미부수체 불안정성 PCR 검사(MSI-PCR)","msipcr검사":"현미부수체 불안정성 PCR 검사(MSI-PCR)","msipcr테스트":"현미부수체 불안정성 PCR 검사(MSI-PCR)","현미부수체불안정성pcr":"현미부수체 불안정성 PCR 검사(MSI-PCR)","미세부수체불안정성pcr":"현미부수체 불안정성 PCR 검사(MSI-PCR)","mlh1andpms2proteinloss":"MLH1·PMS2 단백질 소실","mlh1pms2소실":"MLH1·PMS2 단백질 소실","mlh1·pms2단백질소실":"MLH1·PMS2 단백질 소실","mlh1/pms2loss":"MLH1·PMS2 단백질 소실","mlh1pms2loss":"MLH1·PMS2 단백질 소실","mlh1pms2발현소실":"MLH1·PMS2 단백질 소실","msh2andmsh6proteinloss":"MSH2·MSH6 단백질 소실","msh2msh6소실":"MSH2·MSH6 단백질 소실","msh2·msh6단백질소실":"MSH2·MSH6 단백질 소실","msh2/msh6loss":"MSH2·MSH6 단백질 소실","msh2msh6loss":"MSH2·MSH6 단백질 소실","msh2msh6발현소실":"MSH2·MSH6 단백질 소실","isolatedpms2proteinloss":"PMS2 단독 소실","pms2단독소실":"PMS2 단독 소실","pms2단독발현소실":"PMS2 단독 소실","isolatedpms2loss":"PMS2 단독 소실","pms2onlyloss":"PMS2 단독 소실","isolatedmsh6proteinloss":"MSH6 단독 소실","msh6단독소실":"MSH6 단독 소실","msh6단독발현소실":"MSH6 단독 소실","isolatedmsh6loss":"MSH6 단독 소실","msh6onlyloss":"MSH6 단독 소실","mlh1promotermethylation":"MLH1 프로모터 메틸화","mlh1프로모터메틸화":"MLH1 프로모터 메틸화","mlh1메틸화":"MLH1 프로모터 메틸화","mlh1과메틸화":"MLH1 프로모터 메틸화","mlh1hypermethylation":"MLH1 프로모터 메틸화","mlh1promoterhypermethylation":"MLH1 프로모터 메틸화","lynchsyndrome":"린치 증후군(Lynch syndrome)","린치증후군":"린치 증후군(Lynch syndrome)","린치신드롬":"린치 증후군(Lynch syndrome)","린치증후군검사":"린치 증후군(Lynch syndrome)","유전성비용종증대장암":"린치 증후군(Lynch syndrome)","hnpcc":"린치 증후군(Lynch syndrome)","raswildtype":"RAS 야생형","ras야생형":"RAS 야생형","ras정상형":"RAS 야생형","krasnras야생형":"RAS 야생형","raswildtypecolorectalcancer":"RAS 야생형","라스야생형":"RAS 야생형","cellfreedeoxyribonucleicacid":"세포유리 DNA(cfDNA)","cfdna":"세포유리 DNA(cfDNA)","세포유리dna":"세포유리 DNA(cfDNA)","유리dna":"세포유리 DNA(cfDNA)","무세포dna":"세포유리 DNA(cfDNA)","세포유리디엔에이":"세포유리 DNA(cfDNA)","cellfreedna":"세포유리 DNA(cfDNA)","variantallelefrequency":"변이 대립유전자 비율(VAF)","vaf":"변이 대립유전자 비율(VAF)","variantallelefraction":"변이 대립유전자 비율(VAF)","변이대립유전자비율":"변이 대립유전자 비율(VAF)","변이대립유전자빈도":"변이 대립유전자 비율(VAF)","변이대립유전자분율":"변이 대립유전자 비율(VAF)","변이분율":"변이 대립유전자 비율(VAF)","plasmatumorfraction":"혈장 종양 DNA 분율","혈장종양dna분율":"혈장 종양 DNA 분율","혈장종양분율":"혈장 종양 DNA 분율","액체생검종양분율":"혈장 종양 DNA 분율","ctdna분율":"혈장 종양 DNA 분율","circulatingtumordnafraction":"혈장 종양 DNA 분율","tumorcellularity":"조직 내 종양세포 비율","조직내종양세포비율":"조직 내 종양세포 비율","검체종양세포비율":"조직 내 종양세포 비율","종양세포함량":"조직 내 종양세포 비율","조직종양세포함량":"조직 내 종양세포 비율","tumorcellpercentage":"조직 내 종양세포 비율","limitofdetection":"검출 한계(LoD)","lod":"검출 한계(LoD)","검출한계":"검출 한계(LoD)","검출한계치":"검출 한계(LoD)","분석검출한계":"검출 한계(LoD)","analyticallimitofdetection":"검출 한계(LoD)","readdepth":"염기서열 읽기 깊이","읽기깊이":"염기서열 읽기 깊이","염기서열깊이":"염기서열 읽기 깊이","시퀀싱깊이":"염기서열 읽기 깊이","ngs읽기깊이":"염기서열 읽기 깊이","sequencingdepth":"염기서열 읽기 깊이","coveragebreadth":"분석 범위 충족률","분석범위충족률":"분석 범위 충족률","ngs커버리지범위":"분석 범위 충족률","ngs커버리지":"분석 범위 충족률","시퀀싱커버리지범위":"분석 범위 충족률","breadthofcoverage":"분석 범위 충족률","quantitynotsufficient":"검체량 부족(QNS)","qns":"검체량 부족(QNS)","검체량부족":"검체량 부족(QNS)","ngs검체부족":"검체량 부족(QNS)","유전자검사검체부족":"검체량 부족(QNS)","검체량불충분":"검체량 부족(QNS)","indeterminategenomictestresult":"유전자검사 판정 불가","유전자검사판정불가":"유전자검사 판정 불가","ngs판독불가":"유전자검사 판정 불가","ngs판정불가":"유전자검사 판정 불가","유전자검사판단불가":"유전자검사 판정 불가","indeterminategenomicresult":"유전자검사 판정 불가","clonalhematopoiesisofindeterminatepotential":"의미 불확실 클론성 조혈(CHIP)","chip":"의미 불확실 클론성 조혈(CHIP)","칩클론성조혈":"의미 불확실 클론성 조혈(CHIP)","임상적의미가불확실한클론성조혈":"의미 불확실 클론성 조혈(CHIP)","chip클론성조혈":"의미 불확실 클론성 조혈(CHIP)","클론성조혈chip":"의미 불확실 클론성 조혈(CHIP)","pairedtumornormalsequencing":"종양·정상 검체 쌍 검사","종양정상검체쌍검사":"종양·정상 검체 쌍 검사","종양정상쌍시퀀싱":"종양·정상 검체 쌍 검사","종양정상비교검사":"종양·정상 검체 쌍 검사","tumornormalpairedsequencing":"종양·정상 검체 쌍 검사","rnabasednextgenerationsequencing":"RNA 기반 차세대염기서열분석","rna기반ngs":"RNA 기반 차세대염기서열분석","rnangs":"RNA 기반 차세대염기서열분석","rna기반차세대염기서열분석":"RNA 기반 차세대염기서열분석","rna융합검사":"RNA 기반 차세대염기서열분석","rnafusionsequencing":"RNA 기반 차세대염기서열분석","gastroesophagealjunction":"위식도접합부(GEJ)","gej":"위식도접합부(GEJ)","위식도접합부":"위식도접합부(GEJ)","식도위접합부":"위식도접합부(GEJ)","식도위경계":"위식도접합부(GEJ)","esophagogastricjunction":"위식도접합부(GEJ)","gastroesophagealjunctionadenocarcinoma":"위식도접합부 선암(GEJ 선암)","gej선암":"위식도접합부 선암(GEJ 선암)","gejadenocarcinoma":"위식도접합부 선암(GEJ 선암)","위식도접합부선암":"위식도접합부 선암(GEJ 선암)","식도위접합부선암":"위식도접합부 선암(GEJ 선암)","위식도접합부샘암":"위식도접합부 선암(GEJ 선암)","gastriccancerher2immunohistochemistry":"위암 HER2 단백질 염색","위암her2ihc":"위암 HER2 단백질 염색","위암her2단백질염색":"위암 HER2 단백질 염색","위암허투면역조직화학":"위암 HER2 단백질 염색","위암허투염색":"위암 HER2 단백질 염색","gastricher2ihc":"위암 HER2 단백질 염색","gastriccancerher2immunohistochemistryscore2+":"위암 HER2 IHC 2+","위암her22+":"위암 HER2 IHC 2+","위암her2ihc2+":"위암 HER2 IHC 2+","위암허투2플러스":"위암 HER2 IHC 2+","위암허투2+":"위암 HER2 IHC 2+","gastricher22+":"위암 HER2 IHC 2+","gastriccancerher2insituhybridization":"위암 HER2 유전자 증폭 검사","위암her2ish":"위암 HER2 유전자 증폭 검사","위암her2fish":"위암 HER2 유전자 증폭 검사","위암허투유전자증폭검사":"위암 HER2 유전자 증폭 검사","위암her2유전자증폭검사":"위암 HER2 유전자 증폭 검사","gastricher2ish":"위암 HER2 유전자 증폭 검사","gastriccancerher2expressionheterogeneity":"위암 HER2 발현의 부위별 차이","위암her2이질성":"위암 HER2 발현의 부위별 차이","위암her2발현차이":"위암 HER2 발현의 부위별 차이","위암허투조직이질성":"위암 HER2 발현의 부위별 차이","위암her2발현의부위별차이":"위암 HER2 발현의 부위별 차이","gastricher2heterogeneity":"위암 HER2 발현의 부위별 차이","claudin18isoform2":"클라우딘 18.2(CLDN18.2)","cldn18.2":"클라우딘 18.2(CLDN18.2)","클라우딘18.2":"클라우딘 18.2(CLDN18.2)","클라우딘18점2":"클라우딘 18.2(CLDN18.2)","클라우딘182":"클라우딘 18.2(CLDN18.2)","claudin18.2":"클라우딘 18.2(CLDN18.2)","claudin18isoform2immunohistochemistry":"CLDN18.2 단백질 염색","cldn18.2ihc":"CLDN18.2 단백질 염색","cldn18ihc":"CLDN18.2 단백질 염색","cldn18.2검사":"CLDN18.2 단백질 염색","클라우딘18.2염색":"CLDN18.2 단백질 염색","클라우딘18.2면역조직화학":"CLDN18.2 단백질 염색","claudin18isoform2positive":"CLDN18.2 양성","cldn18.2양성":"CLDN18.2 양성","cldn18.2positive":"CLDN18.2 양성","클라우딘18.2양성":"CLDN18.2 양성","위암cldn18.2양성":"CLDN18.2 양성","gastriccancerprogrammeddeathligand1combinedpositivescore":"위암 PD-L1 종합 양성 점수(PD-L1 CPS)","위암pdl1cps":"위암 PD-L1 종합 양성 점수(PD-L1 CPS)","위암cps":"위암 PD-L1 종합 양성 점수(PD-L1 CPS)","위암피디엘원cps":"위암 PD-L1 종합 양성 점수(PD-L1 CPS)","위암종합양성점수":"위암 PD-L1 종합 양성 점수(PD-L1 CPS)","gastricpdl1cps":"위암 PD-L1 종합 양성 점수(PD-L1 CPS)","epsteinbarrvirusassociatedgastriccarcinoma":"엡스타인–바 바이러스 관련 위암(EBV 관련 위암)","ebv관련위암":"엡스타인–바 바이러스 관련 위암(EBV 관련 위암)","ebv양성위암":"엡스타인–바 바이러스 관련 위암(EBV 관련 위암)","엡스타인바바이러스관련위암":"엡스타인–바 바이러스 관련 위암(EBV 관련 위암)","ebvpositivegastriccancer":"엡스타인–바 바이러스 관련 위암(EBV 관련 위암)","ebvassociatedgastriccancer":"엡스타인–바 바이러스 관련 위암(EBV 관련 위암)","epsteinbarrvirusencodedsmallrnainsituhybridization":"EBER 제자리부합검사(EBER ISH)","eberish":"EBER 제자리부합검사(EBER ISH)","eber검사":"EBER 제자리부합검사(EBER ISH)","eber염색":"EBER 제자리부합검사(EBER ISH)","이비이알검사":"EBER 제자리부합검사(EBER ISH)","위암eber":"EBER 제자리부합검사(EBER ISH)","eberinsituhybridization":"EBER 제자리부합검사(EBER ISH)","pancreaticductaladenocarcinoma":"췌관선암(PDAC)","pdac":"췌관선암(PDAC)","췌관선암":"췌관선암(PDAC)","췌관샘암":"췌관선암(PDAC)","췌장관선암":"췌관선암(PDAC)","피디에이씨":"췌관선암(PDAC)","resectablepancreaticcancer":"절제 가능 췌장암","절제가능췌장암":"절제 가능 췌장암","절제가능한췌장암":"절제 가능 췌장암","췌장암절제가능":"절제 가능 췌장암","췌장암수술가능":"절제 가능 췌장암","resectablepdac":"절제 가능 췌장암","borderlineresectablepancreaticcancer":"경계성 절제 가능 췌장암","경계성절제가능췌장암":"경계성 절제 가능 췌장암","경계성절제가능":"경계성 절제 가능 췌장암","경계선절제가능":"경계성 절제 가능 췌장암","췌장암경계성절제":"경계성 절제 가능 췌장암","borderlineresectablepdac":"경계성 절제 가능 췌장암","췌장암borderline":"경계성 절제 가능 췌장암","locallyadvancedpancreaticcancer":"국소 진행 췌장암","국소진행췌장암":"국소 진행 췌장암","국소진행성췌장암":"국소 진행 췌장암","췌장암국소진행":"국소 진행 췌장암","lapc":"국소 진행 췌장암","locallyadvancedpdac":"국소 진행 췌장암","pancreaticprotocolcomputedtomography":"췌장 전용 CT","췌장전용ct":"췌장 전용 CT","췌장프로토콜ct":"췌장 전용 CT","췌장암전용ct":"췌장 전용 CT","pancreasprotocolct":"췌장 전용 CT","pancreaticprotocolct":"췌장 전용 CT","endoscopicultrasound":"내시경초음파(EUS)","eus":"내시경초음파(EUS)","내시경초음파":"내시경초음파(EUS)","초음파내시경":"내시경초음파(EUS)","췌장초음파내시경":"내시경초음파(EUS)","내시경초음파검사":"내시경초음파(EUS)","endoscopicultrasoundguidedfineneedlebiopsy":"내시경초음파 유도 조직생검(EUS-FNB)","eusfnb":"내시경초음파 유도 조직생검(EUS-FNB)","내시경초음파조직생검":"내시경초음파 유도 조직생검(EUS-FNB)","췌장eusfnb":"내시경초음파 유도 조직생검(EUS-FNB)","내시경초음파유도조직생검":"내시경초음파 유도 조직생검(EUS-FNB)","초음파내시경바늘조직검사":"내시경초음파 유도 조직생검(EUS-FNB)","endoscopicretrogradecholangiopancreatography":"내시경 역행 담췌관 조영술(ERCP)","ercp":"내시경 역행 담췌관 조영술(ERCP)","내시경역행담췌관조영술":"내시경 역행 담췌관 조영술(ERCP)","내시경역행성담췌관조영술":"내시경 역행 담췌관 조영술(ERCP)","담췌관조영술":"내시경 역행 담췌관 조영술(ERCP)","이알씨피":"내시경 역행 담췌관 조영술(ERCP)","biliarystent":"담도 스텐트","담도스텐트":"담도 스텐트","담관스텐트":"담도 스텐트","담즙배액스텐트":"담도 스텐트","췌장암담도스텐트":"담도 스텐트","bileductstent":"담도 스텐트","carbohydrateantigen199":"당항원 19-9(CA19-9)","ca199":"당항원 19-9(CA19-9)","당항원199":"당항원 19-9(CA19-9)","당류항원199":"당항원 19-9(CA19-9)","췌장암ca199":"당항원 19-9(CA19-9)","씨에이199":"당항원 19-9(CA19-9)","cancerantigen199":"당항원 19-9(CA19-9)","pancreaticoduodenectomy":"췌십이지장절제술(휘플 수술)","휘플수술":"췌십이지장절제술(휘플 수술)","휩플수술":"췌십이지장절제술(휘플 수술)","췌십이지장절제술":"췌십이지장절제술(휘플 수술)","췌장십이지장절제술":"췌십이지장절제술(휘플 수술)","whippleprocedure":"췌십이지장절제술(휘플 수술)","whipplesurgery":"췌십이지장절제술(휘플 수술)","distalpancreatectomy":"원위부 췌장절제술","원위부췌장절제술":"원위부 췌장절제술","원위부췌장절제":"원위부 췌장절제술","췌장원위부절제":"원위부 췌장절제술","췌장꼬리절제술":"원위부 췌장절제술","췌장미부절제술":"원위부 췌장절제술","biliarytractcancer":"담도계 암(BTC)","btc":"담도계 암(BTC)","담도계암":"담도계 암(BTC)","담도계종양":"담도계 암(BTC)","담도암":"담도계 암(BTC)","biliarytractcarcinoma":"담도계 암(BTC)","cholangiocarcinoma":"담관암(CCA)","cca":"담관암(CCA)","담관암":"담관암(CCA)","담관선암":"담관암(CCA)","bileductcancer":"담관암(CCA)","쓸개관암":"담관암(CCA)","intrahepaticcholangiocarcinoma":"간내 담관암(iCCA)","icca":"간내 담관암(iCCA)","icc담관암":"간내 담관암(iCCA)","간내담관암":"간내 담관암(iCCA)","간내담도암":"간내 담관암(iCCA)","간속담관암":"간내 담관암(iCCA)","intrahepaticbileductcancer":"간내 담관암(iCCA)","perihilarcholangiocarcinoma":"간문부 담관암(pCCA)","pcca":"간문부 담관암(pCCA)","간문부담관암":"간문부 담관암(pCCA)","간문부담도암":"간문부 담관암(pCCA)","간문담관암":"간문부 담관암(pCCA)","klatskintumor":"간문부 담관암(pCCA)","클라츠킨종양":"간문부 담관암(pCCA)","클라스킨종양":"간문부 담관암(pCCA)","distalcholangiocarcinoma":"원위부 담관암(dCCA)","dcca":"원위부 담관암(dCCA)","원위부담관암":"원위부 담관암(dCCA)","원위부담도암":"원위부 담관암(dCCA)","하부담관암":"원위부 담관암(dCCA)","distalbileductcancer":"원위부 담관암(dCCA)","gallbladdercancer":"담낭암","담낭암":"담낭암","쓸개암":"담낭암","gallbladdercarcinoma":"담낭암","담낭선암":"담낭암","fibroblastgrowthfactorreceptor2fusionorrearrangement":"FGFR2 융합·재배열","fgfr2융합":"FGFR2 융합·재배열","fgfr2재배열":"FGFR2 융합·재배열","fgfr2유전자융합":"FGFR2 융합·재배열","fgfr2fusion":"FGFR2 융합·재배열","fgfr2rearrangement":"FGFR2 융합·재배열","담관암fgfr2":"FGFR2 융합·재배열","isocitratedehydrogenase1codon132variant":"담관암 IDH1 R132 변이","idh1r132":"담관암 IDH1 R132 변이","idh1r132변이":"담관암 IDH1 R132 변이","담관암idh1":"담관암 IDH1 R132 변이","idh1코돈132":"담관암 IDH1 R132 변이","아이디에이치원r132":"담관암 IDH1 R132 변이","biliarytractcancerher2immunohistochemistry":"담도암 HER2 단백질 염색","담도암her2ihc":"담도암 HER2 단백질 염색","담도암her2단백질염색":"담도암 HER2 단백질 염색","담관암her2ihc":"담도암 HER2 단백질 염색","담낭암허투염색":"담도암 HER2 단백질 염색","biliaryher2ihc":"담도암 HER2 단백질 염색","magneticresonancecholangiopancreatography":"자기공명 담췌관조영술(MRCP)","mrcp":"자기공명 담췌관조영술(MRCP)","자기공명담췌관조영술":"자기공명 담췌관조영술(MRCP)","자기공명담관췌관검사":"자기공명 담췌관조영술(MRCP)","엠알씨피":"자기공명 담췌관조영술(MRCP)","percutaneoustranshepaticbiliarydrainage":"경피경간 담도 배액술(PTBD)","ptbd":"경피경간 담도 배액술(PTBD)","경피경간담도배액술":"경피경간 담도 배액술(PTBD)","경피적간경유담도배액술":"경피경간 담도 배액술(PTBD)","피부경유담도배액":"경피경간 담도 배액술(PTBD)","경피경간담즙배액술":"경피경간 담도 배액술(PTBD)","bileductobstruction":"담관 막힘","담관막힘":"담관 막힘","담관폐쇄":"담관 막힘","담도폐쇄":"담관 막힘","담도막힘":"담관 막힘","biliaryobstruction":"담관 막힘","bileductblockage":"담관 막힘","prostatespecificantigendensity":"PSA 밀도(PSAD)","psad":"PSA 밀도(PSAD)","psa밀도":"PSA 밀도(PSAD)","psadensity":"PSA 밀도(PSAD)","전립선특이항원밀도":"PSA 밀도(PSAD)","피에스에이밀도":"PSA 밀도(PSAD)","prostatespecificantigenvelocity":"PSA 변화 속도(PSAV)","psav":"PSA 변화 속도(PSAV)","psa상승속도":"PSA 변화 속도(PSAV)","psa변화속도":"PSA 변화 속도(PSAV)","psavelocity":"PSA 변화 속도(PSAV)","전립선특이항원변화속도":"PSA 변화 속도(PSAV)","percentfreeprostatespecificantigen":"유리 PSA 비율(percent free PSA)","유리psa비율":"유리 PSA 비율(percent free PSA)","유리psa백분율":"유리 PSA 비율(percent free PSA)","%freepsa":"유리 PSA 비율(percent free PSA)","percentfreepsa":"유리 PSA 비율(percent free PSA)","freepsaratio":"유리 PSA 비율(percent free PSA)","freetototalpsaratio":"유리 PSA 비율(percent free PSA)","prostateimagingreportinganddatasystem":"전립선 MRI 판독 분류(PI-RADS)","pirads":"전립선 MRI 판독 분류(PI-RADS)","피아이래즈":"전립선 MRI 판독 분류(PI-RADS)","피라즈":"전립선 MRI 판독 분류(PI-RADS)","전립선mri판독분류":"전립선 MRI 판독 분류(PI-RADS)","전립선pirads":"전립선 MRI 판독 분류(PI-RADS)","전립선mripirads":"전립선 MRI 판독 분류(PI-RADS)","multiparametricmagneticresonanceimagingoftheprostate":"다중매개변수 전립선 MRI(mpMRI)","mpmri":"다중매개변수 전립선 MRI(mpMRI)","전립선mpmri":"다중매개변수 전립선 MRI(mpMRI)","다중매개변수mri":"다중매개변수 전립선 MRI(mpMRI)","다중매개변수전립선mri":"다중매개변수 전립선 MRI(mpMRI)","multiparametricprostatemri":"다중매개변수 전립선 MRI(mpMRI)","gleasonscore":"글리슨 점수(Gleason score)","글리슨점수":"글리슨 점수(Gleason score)","글리슨스코어":"글리슨 점수(Gleason score)","글리슨등급점수":"글리슨 점수(Gleason score)","전립선gleason":"글리슨 점수(Gleason score)","글리슨":"글리슨 점수(Gleason score)","prostatecancergradegroup":"전립선암 병리 등급군(Grade Group)","gradegroup":"전립선암 병리 등급군(Grade Group)","isup등급군":"전립선암 병리 등급군(Grade Group)","전립선암등급군":"전립선암 병리 등급군(Grade Group)","전립선암병리등급군":"전립선암 병리 등급군(Grade Group)","isupgradegroup":"전립선암 병리 등급군(Grade Group)","gleasonscore3plus4withpredominantpattern3":"글리슨 3+4=7","gleason3+4":"글리슨 3+4=7","글리슨3+4":"글리슨 3+4=7","글리슨3+4=7":"글리슨 3+4=7","gleason3+4=7":"글리슨 3+4=7","전립선암3+4":"글리슨 3+4=7","gleasonscore4plus3withpredominantpattern4":"글리슨 4+3=7","gleason4+3":"글리슨 4+3=7","글리슨4+3":"글리슨 4+3=7","글리슨4+3=7":"글리슨 4+3=7","gleason4+3=7":"글리슨 4+3=7","전립선암4+3":"글리슨 4+3=7","mritargetedprostatebiopsy":"전립선 MRI 표적 조직검사","전립선mri표적조직검사":"전립선 MRI 표적 조직검사","전립선표적생검":"전립선 MRI 표적 조직검사","mri표적전립선생검":"전립선 MRI 표적 조직검사","전립선표적조직검사":"전립선 MRI 표적 조직검사","targetedprostatebiopsy":"전립선 MRI 표적 조직검사","systematicprostatebiopsy":"전립선 체계적 조직검사","전립선체계적조직검사":"전립선 체계적 조직검사","체계적전립선생검":"전립선 체계적 조직검사","전립선체계적생검":"전립선 체계적 조직검사","전립선여러구역조직검사":"전립선 체계적 조직검사","prostatespecificmembraneantigenpositronemissiontomography":"PSMA PET 영상검사","psmapet":"PSMA PET 영상검사","psmapetct":"PSMA PET 영상검사","psmapet/ct":"PSMA PET 영상검사","피에스엠에이펫":"PSMA PET 영상검사","전립선psmapet":"PSMA PET 영상검사","psma양전자방출단층촬영":"PSMA PET 영상검사","ktirads":"한국 갑상선 초음파 분류(K-TIRADS)","케이티라즈":"한국 갑상선 초음파 분류(K-TIRADS)","한국갑상선초음파분류":"한국 갑상선 초음파 분류(K-TIRADS)","갑상선결절초음파분류":"한국 갑상선 초음파 분류(K-TIRADS)","koreanthyroidimagingreportinganddatasystem":"한국 갑상선 초음파 분류(K-TIRADS)","ktirads3":"K-TIRADS 3: 낮은 의심 소견","ktirads3등급":"K-TIRADS 3: 낮은 의심 소견","케이티라즈3":"K-TIRADS 3: 낮은 의심 소견","갑상선초음파낮은의심":"K-TIRADS 3: 낮은 의심 소견","ktiradscategory3":"K-TIRADS 3: 낮은 의심 소견","lowsuspicionktiradscategory3":"K-TIRADS 3: 낮은 의심 소견","ktirads4":"K-TIRADS 4: 중간 의심 소견","ktirads4등급":"K-TIRADS 4: 중간 의심 소견","케이티라즈4":"K-TIRADS 4: 중간 의심 소견","갑상선초음파중간의심":"K-TIRADS 4: 중간 의심 소견","ktiradscategory4":"K-TIRADS 4: 중간 의심 소견","intermediatesuspicionktiradscategory4":"K-TIRADS 4: 중간 의심 소견","ktirads5":"K-TIRADS 5: 높은 의심 소견","ktirads5등급":"K-TIRADS 5: 높은 의심 소견","케이티라즈5":"K-TIRADS 5: 높은 의심 소견","갑상선초음파높은의심":"K-TIRADS 5: 높은 의심 소견","ktiradscategory5":"K-TIRADS 5: 높은 의심 소견","highsuspicionktiradscategory5":"K-TIRADS 5: 높은 의심 소견","갑상선베데스다":"갑상선 베데스다 세포검사 분류","베데스다분류":"갑상선 베데스다 세포검사 분류","베데스다분류갑상선":"갑상선 베데스다 세포검사 분류","bethesdathyroid":"갑상선 베데스다 세포검사 분류","tbsrtc":"갑상선 베데스다 세포검사 분류","갑상선세포병리베데스다":"갑상선 베데스다 세포검사 분류","thebethesdasystemforreportingthyroidcytopathology":"갑상선 베데스다 세포검사 분류","베데스다i":"베데스다 I: 비진단","베데스다1":"베데스다 I: 비진단","bethesda1":"베데스다 I: 비진단","bethesdai":"베데스다 I: 비진단","갑상선세포검사비진단":"베데스다 I: 비진단","갑상선세포검사검체불충분":"베데스다 I: 비진단","bethesdacategoryinondiagnostic":"베데스다 I: 비진단","베데스다ii":"베데스다 II: 양성","베데스다2":"베데스다 II: 양성","bethesda2":"베데스다 II: 양성","bethesdaii":"베데스다 II: 양성","갑상선베데스다양성":"베데스다 II: 양성","bethesdacategoryiibenign":"베데스다 II: 양성","베데스다iii":"베데스다 III: 의미 불확실 비정형","베데스다3":"베데스다 III: 의미 불확실 비정형","bethesda3":"베데스다 III: 의미 불확실 비정형","bethesdaiii":"베데스다 III: 의미 불확실 비정형","aus갑상선":"베데스다 III: 의미 불확실 비정형","갑상선aus":"베데스다 III: 의미 불확실 비정형","의미불확실비정형":"베데스다 III: 의미 불확실 비정형","bethesdacategoryiiiatypiaofundeterminedsignificance":"베데스다 III: 의미 불확실 비정형","베데스다iv":"베데스다 IV: 여포성 종양","베데스다4":"베데스다 IV: 여포성 종양","bethesda4":"베데스다 IV: 여포성 종양","bethesdaiv":"베데스다 IV: 여포성 종양","갑상선여포성종양":"베데스다 IV: 여포성 종양","갑상선여포성신생물":"베데스다 IV: 여포성 종양","bethesdacategoryivfollicularneoplasm":"베데스다 IV: 여포성 종양","베데스다v":"베데스다 V: 악성 의심","베데스다5":"베데스다 V: 악성 의심","bethesda5":"베데스다 V: 악성 의심","bethesdav":"베데스다 V: 악성 의심","갑상선베데스다악성의심":"베데스다 V: 악성 의심","bethesdacategoryvsuspiciousformalignancy":"베데스다 V: 악성 의심","베데스다vi":"베데스다 VI: 악성","베데스다6":"베데스다 VI: 악성","bethesda6":"베데스다 VI: 악성","bethesdavi":"베데스다 VI: 악성","갑상선베데스다악성":"베데스다 VI: 악성","bethesdacategoryvimalignant":"베데스다 VI: 악성","tgab":"항갑상선글로불린 항체(TgAb)","항갑상선글로불린항체":"항갑상선글로불린 항체(TgAb)","갑상선글로불린항체":"항갑상선글로불린 항체(TgAb)","antitg":"항갑상선글로불린 항체(TgAb)","thyroglobulinantibody":"항갑상선글로불린 항체(TgAb)","티지에이비":"항갑상선글로불린 항체(TgAb)","antithyroglobulinantibody":"항갑상선글로불린 항체(TgAb)"};
function reportTermLabel(t){
 var clean=norm(t.normalize('NFKC')).replace(/^용어[:：]?/,'').replace(/[?？!.。]+$/g,'');
 var contextFree=clean.replace(/^(?:(?:검사)?결과지에(?:적힌|나온)|진료실에서들은)/,'');
 var keys=[clean,glossaryQuestionKey(contextFree)];
 for(var i=0;i<keys.length;i++){
   var k=keys[i].replace(/[-‐‑–−]/g,'');
   if(Object.prototype.hasOwnProperty.call(reportTermLabels,k))return reportTermLabels[k];
 }
 return '';
}
function glossaryOnlyReply(t){
 var key=glossaryQuestionKey(t);
 var term={adc:'ADC',pcr:'pCR/PCR','egfr수치':'eGFR 수치',cinv:'CINV',ctcae:'CTCAE','g-csf':'G-CSF',gcsf:'G-CSF'};
 var label=reportTermLabel(t)||(Object.prototype.hasOwnProperty.call(term,key)?term[key]:'');
 if(!label)return null;
 return [{h:'<b>'+esc(label)+'</b><p>용어의 뜻과 관련 자료만 안내해요. 개인 검사 결과를 판단하지 않아요.</p><div class="links">'+glossaryTermLink(label)+'</div>'}];
}
/* Curated diagnosis-name lookups are exact and use only fixed term links. */
var diagnosisGlossaryLabels={"aml":"급성골수성백혈병(AML)","all":"급성림프모구백혈병(ALL)","cml":"만성골수성백혈병(CML)","cll":"만성림프구성백혈병(CLL)","nsclc":"비소세포폐암(NSCLC)","sclc":"소세포폐암(SCLC)","tnbc":"삼중음성유방암(TNBC)","gbm":"교모세포종(GBM)","dlbcl":"미만성 거대 B세포 림프종(DLBCL)","pcnsl":"원발성 중추신경계 림프종(PCNSL)","lung":"폐암","breast":"유방암","lc":"LC","bc":"BC","lcbc":"LC·BC"};
var diagnosisGlossaryAliases={"급성골수성백혈병":"aml","급성골수백혈병":"aml","급성골수성백혈병(aml)":"aml","aml":"aml","에이엠엘":"aml","acutemyeloidleukemia":"aml","acutemyelogenousleukemia":"aml","급성림프모구백혈병":"all","급성림프구성백혈병":"all","급성림프모구백혈병(all)":"all","all":"all","에이엘엘":"all","acutelymphoblasticleukemia":"all","acutelymphocyticleukemia":"all","만성골수성백혈병":"cml","만성골수백혈병":"cml","만성골수성백혈병(cml)":"cml","cml":"cml","씨엠엘":"cml","시엠엘":"cml","chronicmyeloidleukemia":"cml","chronicmyelogenousleukemia":"cml","만성림프구성백혈병":"cll","만성림프구백혈병":"cll","만성림프구성백혈병(cll)":"cll","cll":"cll","씨엘엘":"cll","chroniclymphocyticleukemia":"cll","비소세포폐암":"nsclc","비소세포폐암(nsclc)":"nsclc","nsclc":"nsclc","엔에스씨엘씨":"nsclc","nonsmallcelllungcancer":"nsclc","nonsmallcelllungcarcinoma":"nsclc","소세포폐암":"sclc","소세포폐암(sclc)":"sclc","sclc":"sclc","에스씨엘씨":"sclc","smallcelllungcancer":"sclc","smallcelllungcarcinoma":"sclc","삼중음성유방암":"tnbc","삼중음성":"tnbc","삼중음성유방암(tnbc)":"tnbc","tnbc":"tnbc","티엔비씨":"tnbc","triplenegativebreastcancer":"tnbc","교모세포종":"gbm","교모세포종(gbm)":"gbm","gbm":"gbm","지비엠":"gbm","glioblastoma":"gbm","glioblastomamultiforme":"gbm","미만성거대b세포림프종":"dlbcl","미만성큰b세포림프종":"dlbcl","미만성거대b세포림프종(dlbcl)":"dlbcl","dlbcl":"dlbcl","디엘비씨엘":"dlbcl","diffuselargebcelllymphoma":"dlbcl","원발성중추신경계림프종":"pcnsl","원발중추신경계림프종":"pcnsl","원발성뇌림프종":"pcnsl","원발성중추신경계림프종(pcnsl)":"pcnsl","pcnsl":"pcnsl","피씨엔에스엘":"pcnsl","primarycentralnervoussystemlymphoma":"pcnsl","primarycnslymphoma":"pcnsl","폐암":"lung","폐에서시작한암":"lung","원발성폐암":"lung","lungcancer":"lung","유방암":"breast","유방에서시작한암":"breast","원발성유방암":"breast","breastcancer":"breast","lc":"lc","bc":"bc","lcbc":"lcbc"};
function diagnosisGlossaryCode(t){
 var clean=norm(t.normalize('NFKC')).replace(/^용어[:：]?/,'').replace(/[?？!.。]+$/g,'');
 var contextFree=clean.replace(/^(?:(?:검사)?결과지에(?:적힌|나온)|진단서에(?:적힌|나온)|진료실에서들은)/,'');
 var candidates=[clean,infoKey(clean),glossaryQuestionKey(clean),glossaryQuestionKey(contextFree)];
 for(var i=0;i<candidates.length;i++){
   var k=candidates[i].replace(/[-‐‑–−]/g,'');
   if(/^(?:lc(?:[/,·+&]|와|과)?bc|bc(?:[/,·+&]|와|과)?lc)$/.test(k))k='lcbc';
   if(Object.prototype.hasOwnProperty.call(diagnosisGlossaryAliases,k)){
     var code=diagnosisGlossaryAliases[k];
     // Bare disease names keep the existing first-30-days navigation.
     if((code==='lung'||code==='breast')&&k===clean&&clean===norm(t.normalize('NFKC')).replace(/[?？!.。]+$/g,''))return null;
     return code;
   }
 }
 return null;
}
function diagnosisGlossaryLink(code){
 return code&&Object.prototype.hasOwnProperty.call(diagnosisGlossaryLabels,code)?glossaryTermLink(diagnosisGlossaryLabels[code]):'';
}
function markerContextReply(t){
 var raw=t.normalize('NFKC').replace(/^용어(?:\s+|\s*[:：]\s*)/,'').trim();
 var clean=raw.replace(/^(?:(?:검사\s*)?결과지에\s*(?:적힌|나온)|진료실에서\s*들은)\s*/,'');
 var literal=norm(clean).replace(/[?？!.。]+$/g,'').replace(/[-‐‑–−]/g,'');
 var k=glossaryQuestionKey(clean).replace(/[-‐‑–−]/g,'');
 var names={"βhcg":"hcg","betahcg":"hcg","hcg":"hcg","베타hcg":"hcg","베타에이치씨지":"hcg","humanchorionicgonadotropin":"hcg","사람융모성선자극호르몬":"hcg","인간융모성성선자극호르몬":"hcg","혈액hcg":"hcg","afp":"afp","알파태아단백":"afp","에이에프피":"afp","ldh":"ldh","젖산탈수소효소":"ldh","엘디에이치":"ldh"};
 var marker=Object.prototype.hasOwnProperty.call(names,literal)?names[literal]:Object.prototype.hasOwnProperty.call(names,k)?names[k]:null;
 if(!marker)return null;
 var rows={
   hcg:['사람융모성선자극호르몬 (Human chorionic gonadotropin, hCG·β-hCG)','임신 확인에도 쓰이고, 일부 생식세포종양에서는 혈액 종양표지자로 확인해요. 검사 목적에 맞는 자료를 골라 보세요.',[['/library/terms/#marker-hcg','쉬운 뜻과 출처'],['/library/terms/#testis-hcg','고환암 검사에서 보는 β-hCG'],['https://medlineplus.gov/lab-tests/pregnancy-test/','임신검사에서 보는 hCG (영문)']]],
   afp:['알파태아단백 (Alpha-fetoprotein, AFP)','간암과 일부 고환 생식세포종양 등에서 혈액 표지자로 참고해요. 한 번의 수치만으로 암을 판단하지 않아요.',[['/library/terms/#liver-afp','간암 검사에서 보는 AFP'],['/library/terms/#testis-afp','고환암 검사에서 보는 AFP']]],
   ldh:['젖산탈수소효소 (Lactate dehydrogenase, LDH)','혈액에서 재는 효소예요. 암 외에도 여러 이유로 오를 수 있어요. 진료 상황에 맞는 자료를 골라 보세요.',[['/library/terms/#marker-ldh','쉬운 뜻과 출처'],['/library/terms/#testis-ldh','고환암 검사에서 보는 LDH'],['/library/terms/#lym-ldh','림프종 검사에서 보는 LDH']]]
 };
 var row=rows[marker];
 return [{h:'<b>'+esc(row[0])+'</b><p>'+esc(row[1])+'</p><div class="links">'+row[2].map(function(r,i){return link(r[0],r[1],i===0)}).join('')+'</div>'}];
}

function responseContextReply(t){
 var raw=t.normalize('NFKC').trim().replace(/^용어(?:\s+|\s*[:：]\s*)/,'');
 var clean=raw.replace(/^(?:(?:검사\s*)?결과지에\s*(?:적힌|나온)|진료실에서\s*들은)\s*/,'');
 var key=glossaryQuestionKey(clean).replace(/[-‐‑–−]/g,'');
 var aliases={"cmlpcr":"cml","cmlpcr검사":"cml","cml정량pcr검사":"cml","cml정량pcr":"cml","bcr::abl1정량pcr":"cml","유방암pcr":"breast","유방암pcr검사":"breast","유방암수술후pcr":"breast","pcr":"compare","피씨알":"compare","피시알":"compare","pcr/pcr":"compare","pcr과pcr":"compare","pr":"pr","피알":"pr","피아르":"pr","cr":"complete","완전반응":"complete","sd":"stable","pd":"progress","recist":"criteria","recist1.1":"criteria","mrd":"mrd","수술병리pcr":"path","수술후pcr":"path","병리pcr":"path","pcr검사법":"method","유전자pcr검사":"method","피씨알검사법":"method","영상cr":"complete","영상완전반응":"complete","영상pr":"partial","영상부분반응":"partial","영상sd":"stable","영상안정병변":"stable","영상pd":"progress","영상질병진행":"progress","영상반응기준":"criteria","recist영상평가":"criteria","mrd검사":"mrd","엠알디검사":"mrd","병리학적완전반응":"path","pathologiccompleteresponse":"path","pathologicalcompleteresponse":"path","중합효소연쇄반응":"method","pcr검사":"method","polymerasechainreaction":"method","미세잔존질환":"mrd","측정가능잔존질환":"mrd"};
 var tag=Object.prototype.hasOwnProperty.call(aliases,key)?aliases[key]:null;
 // PR is ambiguous unless the report describes pathology or response imaging.
 if(!tag){
   if(/^(?:유방암)?(?:조직검사|병리(?:검사|보고서)?)(?:에서|에서나온)?pr(?:양성|음성|결과)?$/.test(key))tag='receptor';
   else if(/^(?:유방암|폐암|대장암|위암)?(?:영상(?:검사|반응|평가)?|ct|mri|recist)(?:에서|에서나온)?pr(?:결과)?$/.test(key))tag='partial';
   else if(/^(?:유방암|폐암|대장암|위암)pr(?:결과)?$/.test(key))tag='pr';
 }
 // Use the typed pCR spelling before case normalization can hide a conflict.
 var typedPathologic=/\bpCR\b/.test(clean);
 var abbreviatedPath=tag==='path'&&/pcr$/.test(key);
 if((tag==='breast'||abbreviatedPath)&&!typedPathologic)tag='compare';
 if((tag==='cml'||tag==='method')&&typedPathologic)tag='compare';
 if(!tag)return null;
 var rows={
  compare:['pCR과 PCR, 어떤 문서에 적혀 있나요?','pCR은 치료 후 병리 결과이고, PCR은 유전물질을 확인하는 검사법이에요. 약자만으로는 뜻을 정하지 않아요.',[['pathologic-response','pCR · 치료 후 병리 결과'],['pcr-method','PCR · 검사 방법']]],
  path:['병리학적 완전반응 (Pathologic complete response, pCR)','치료 뒤 채취한 조직에서 정해진 기준에 따라 암의 징후가 확인되지 않은 결과예요. 완치를 뜻하지는 않아요.',[['pathologic-response','뜻과 출처'],['breast-pcr-surgery','유방암 수술 병리에서 보는 pCR']]],
  method:['중합효소연쇄반응 (Polymerase chain reaction, PCR)','검체에서 특정 유전물질을 검출하거나 측정하는 데 쓰는 방법이에요. 무엇을 검사했는지는 검사명이나 표적을 함께 봐야 해요.',[['pcr-method','뜻과 출처'],['cml-quant-pcr','CML 정량 PCR 예시']]],
  cml:['BCR::ABL1 정량 PCR 검사','CML에서 진단과 치료 경과를 평가하는 데 쓰는 검사 중 하나예요. 검사 한 번만으로 약을 변경할지 판단하지 않아요.',[['cml-quant-pcr','CML에서 쓰는 정량 PCR 뜻과 출처']]],
  breast:['유방암 수술 후 병리학적 완전반응 (pCR)','수술 전에 치료를 받은 뒤 떼어낸 조직을 정해진 기준에 따라 평가한 결과예요. 영상에서 보이지 않는다는 말이나 완치와는 달라요.',[['breast-pcr-surgery','유방암 수술 후 pCR 뜻과 FAQ']]],
  pr:['PR, 어떤 검사 결과인가요?','유방암 조직검사에서는 프로게스테론 수용체, 치료 반응 평가에서는 부분반응을 뜻할 수 있어요.',[['breast-pr-receptor','조직검사 · 프로게스테론 수용체'],['imaging-partial','치료 반응 · 부분반응']]],
  receptor:['프로게스테론 수용체 (Progesterone receptor, PR)','유방암 조직검사에서 확인하는 호르몬 수용체 중 하나예요. 영상의 부분반응(PR)과는 달라요.',[['breast-pr-receptor','조직검사 PR 뜻과 출처']]],
  criteria:['고형암 반응평가기준 (RECIST)','영상에서 종양 크기 변화 등을 바탕으로 치료 반응을 분류하는 기준 중 하나예요. 모든 암에 동일하게 쓰이지는 않아요.',[['imaging-response','RECIST 뜻과 CR·PR·SD·PD 비교']]],
  partial:['부분반응 (Partial response, PR)','정해진 평가 기준에서 암의 크기나 범위가 줄었지만 암의 징후가 모두 사라지지는 않은 상태예요.',[['imaging-partial','부분반응 뜻과 출처'],['imaging-response','영상 반응 기준']]],
  stable:['안정병변 (Stable disease, SD)','해당 평가 기준에서 부분반응도 질병 진행도 아닌 상태예요. 검사 한 장만으로 치료를 바꿀지 결정하지 않아요.',[['imaging-stable','안정병변 뜻과 출처'],['imaging-response','영상 반응 기준']]],
  progress:['질병 진행 (Progressive disease, PD)','정해진 평가 기준에서 병이 진행한 것으로 분류한 상태예요. 결과가 치료 계획에 무엇을 뜻하는지는 담당팀이 다른 소견과 함께 판단해요.',[['imaging-progression','질병 진행 뜻과 출처'],['imaging-response','영상 반응 기준']]],
  complete:['완전반응 (Complete response, CR)','치료 후 해당 평가 방법에서 암의 징후가 더 이상 확인되지 않는다는 뜻이에요. 조직으로 판단하는 pCR이나 완치와 같은 말은 아니에요.',[['complete-response','CR 뜻과 출처'],['pathologic-response','조직검사에서 보는 pCR']]],
  mrd:['측정가능 잔존질환 (Measurable residual disease, MRD)','치료 뒤 남은 아주 적은 암세포를 민감한 검사로 살펴보는 개념이에요. 음성은 검사 검출 한도에서 보이지 않았다는 뜻이며, 완치를 뜻하지 않아요.',[['residual-disease','MRD 뜻과 출처']]]
 };
 var row=rows[tag];
 return [{h:'<b>'+esc(row[0])+'</b><p>'+esc(row[1])+'</p><div class="links">'+row[2].map(function(r,i){return link('/library/terms/#'+r[0],r[1],i===0&&tag!=='compare'&&tag!=='pr')}).join('')+'</div>'}];
}

function her2ContextReply(t){
 var raw=t.normalize('NFKC').trim().replace(/^용어(?:\s+|\s*[:：]\s*)/,'');
 var clean=raw.replace(/^(?:(?:검사\s*)?결과지에\s*(?:적힌|나온)|진료실에서\s*들은)\s*/,'');
 var literal=norm(clean).replace(/[?？!.。]+$/g,'').replace(/[-‐‑–−]/g,'');
 var key=glossaryQuestionKey(clean).replace(/[-‐‑–−]/g,'');
 var keys={"her2":"overview","허투":"overview","허2":"overview","erbb2":"overview","에이치이알투":"overview","her22+":"compare2","her2ihc2+":"compare2","허투2플러스":"compare2","her22플러스":"compare2","허투2+":"compare2","유방암her22+":"breast2","유방암her2ihc2+":"breast2","유방암허투2플러스":"breast2","유방암her2ihc":"breast","유방암her2단백질염색":"breast","유방암her2":"breast","유방암her2ish":"breastish","유방암her2fish":"breastish","유방암her2증폭검사":"breastish","위암her22+":"gastric2","위암her2ihc2+":"gastric2","위암허투2플러스":"gastric2","위암her2":"gastric","위암her2ihc":"gastric","위식도접합부암her2":"gastric","위식도접합부암her2ish":"gastricish","위암her2증폭":"gastricish","위암her2ish":"gastricish","위암her2fish":"gastricish","담낭암her2ihc":"biliary","담관암허투염색":"biliary","담도암her2":"biliary","담도암her2ihc":"biliary","담관암her2ihc":"biliary","her2변이":"mutation","erbb2변이":"mutation","her2mutation":"mutation","폐암her2변이":"mutation","비소세포폐암erbb2변이":"mutation","her2유전자돌연변이":"mutation","허투변이":"mutation","erbb2mutation":"mutation","her2(erbb2)genemutation":"mutation","폐암erbb2변이":"mutation","her2증폭":"amp","erbb2증폭":"amp","허투증폭":"amp","her2저발현":"low","her2low":"low","허투로우":"low","her2초저발현":"low","her2ultralow":"low"};
 var tag=Object.prototype.hasOwnProperty.call(keys,literal)?keys[literal]:Object.prototype.hasOwnProperty.call(keys,key)?keys[key]:null;
 if(!tag)return null;
 var rows={
 overview:['HER2 (Human epidermal growth factor receptor 2)','조직의 HER2 단백질 양(IHC), 유전자 복제본 수(증폭), 유전자 글자의 변화(변이)는 서로 달라요. 결과지에 적힌 암종과 검사 종류를 확인해 보세요.',[['her2-overview','HER2 원래 뜻'],['breast-her2-ihc','유방암 · 단백질 검사'],['gastric-her2-ihc','위암 · 단백질 검사'],['biliary-her2-ihc','담도암 · 단백질 검사'],['her2-mutation','ERBB2 유전자 변이']]],
 compare2:['HER2 2+, 어느 암의 결과지인가요?','2+는 단백질 염색 점수로 쓰여요. 이것만으로 양성, 병기나 치료를 결정하지 않아요.',[['breast-her2-2plus','유방암 IHC 2+'],['gastric-her2-2plus','위암 IHC 2+']]],
 breast2:['유방암 HER2 IHC 2+','2+만으로 HER2 양성을 뜻하지 않아요. 유전자 증폭을 보는 ISH 결과를 함께 확인해요.',[['breast-her2-2plus','유방암 IHC 2+ 뜻과 FAQ'],['breast-her2-ish','유방암 ISH 검사 뜻']]],
 breast:['유방암 HER2 검사','IHC는 단백질 염색, ISH는 유전자 복제본 수를 보는 검사예요.',[['breast-her2-ihc','유방암 HER2 IHC'],['breast-her2-ish','유방암 HER2 ISH']]],
 breastish:['유방암 HER2 ISH','유전자 복제본이 늘어났는지 확인해요. FISH는 ISH의 한 방법이에요.',[['breast-her2-ish','유방암 ISH 뜻과 FAQ']]],
 gastric2:['위암 HER2 IHC 2+','2+는 단백질 염색에서 추가 확인이 필요한 점수예요. 위암 기준으로 ISH 결과와 함께 봐요.',[['gastric-her2-2plus','위암 IHC 2+ 뜻과 FAQ'],['gastric-her2-ish','위암 ISH 검사 뜻']]],
 gastric:['위암·위식도접합부암 HER2 검사','유방암 기준을 그대로 적용하지 않아요. 위암 보고서에 적힌 검사 종류에 맞춰 보세요.',[['gastric-her2-ihc','위암 단백질 염색(IHC)'],['gastric-her2-ish','위암 유전자 증폭 검사(ISH)']]],
 gastricish:['위암 HER2 ISH','위암 조직에서 HER2 유전자 복제본 수가 늘어났는지 보는 검사예요.',[['gastric-her2-ish','위암 ISH 뜻과 FAQ']]],
 biliary:['담도암 HER2 단백질 검사','담도계 암의 단백질 염색 안내예요. 유전자 증폭이나 변이와는 다른 검사 결과입니다.',[['biliary-her2-ihc','담도암 HER2 뜻과 FAQ']]],
 mutation:['HER2 유전자 변이 (HER2/ERBB2 gene mutation)','유전자의 DNA 글자가 바뀐 결과예요. 단백질 염색 점수나 유전자 복제본 증가와는 달라요.',[['her2-mutation','HER2 변이 뜻과 출처'],['her2-amplification','유전자 증폭과 비교']]],
 amp:['HER2 유전자 증폭 (Gene amplification)','HER2 유전자 복제본이 늘어난 것을 뜻해요. 유전자 글자가 바뀌는 변이와는 달라요.',[['her2-amplification','유전자 증폭 뜻과 출처'],['her2-mutation','HER2 변이와 비교']]],
 low:['유방암 HER2 발현 결과','저발현과 초저발현을 구분해 읽어 보세요. 해당 표기만으로 약을 고르지 않아요.',[['br-her2-low','HER2 저발현'],['br-her2-ultralow','HER2 초저발현']]]
 };
 var row=rows[tag];return [{h:'<b>'+esc(row[0])+'</b><p>'+esc(row[1])+'</p><div class="links">'+row[2].map(function(r,i){return link('/library/terms/#'+r[0],r[1],i===0&&tag!=='compare2')}).join('')+'</div>'}];
}

function pdl1ContextReply(t){
 var raw=t.normalize('NFKC').trim().replace(/^용어(?:\s+|\s*[:：]\s*)/,'');
 var clean=raw.replace(/^(?:(?:검사\s*)?결과지에\s*(?:적힌|나온)|진료실에서\s*들은)\s*/,'');
 var literal=norm(clean).replace(/[?？!.。]+$/g,'').replace(/[-‐‑–−]/g,'');
 var k=glossaryQuestionKey(clean).replace(/[-‐‑–−]/g,'');
 var keys={"위암피디엘원cps":"gastric","gastricpdl1cps":"gastric","pdl1염색":"overview","피디엘원검사":"overview","티피에스":"tps","pdl1종양세포양성비율":"tps","pdl1tps점수":"tps","씨피에스":"cps","pdl1종합양성점수":"cps","pdl1cps점수":"cps","비소세포폐암pdl1tps":"lung","폐암피디엘원tps":"lung","위암pdl1점수":"gastric","위식도접합부암pdl1cps":"gastric","pdl1":"overview","피디엘원":"overview","피디엘1":"overview","pdl1검사":"overview","pdl1ihc":"overview","tps":"tps","pdl1tps":"tps","tumorproportionscore":"tps","종양비율점수":"tps","cps":"cps","pdl1cps":"cps","combinedpositivescore":"cps","복합양성점수":"cps","폐암pdl1":"lung","폐암pdl1tps":"lung","폐암tps":"lung","비소세포폐암tps":"lung","위암pdl1":"gastric","위암pdl1cps":"gastric","위암cps":"gastric","식도암pdl1cps":"esophageal","식도암cps":"esophageal","식도암피디엘원cps":"esophageal","식도암pdl1점수":"esophageal","combinedpositivescoreforpdl1inesophagealcancer":"esophageal","식도암pdl1":"esophageal","식도암cpstps":"esophageal","구강암pdl1cps":"oral","구강암cps":"oral","구강암피디엘원cps":"oral","구강암pdl1점수":"oral","combinedpositivescoreforpdl1inoralcavitycancer":"oral","구강암pdl1":"oral","pdl1tpscps":"compare","tpscps":"compare","cpstps":"compare","tps/cps":"compare","cps/tps":"compare","tps와cps차이":"compare","cps와tps차이":"compare","tps와cps":"compare"};
 var tag=Object.prototype.hasOwnProperty.call(keys,literal)?keys[literal]:Object.prototype.hasOwnProperty.call(keys,k)?keys[k]:null;
 if(!tag)return null;
 var diff='TPS는 PD-L1 양성 암세포의 비율이고, CPS에는 양성인 일부 면역세포도 포함돼요. 두 숫자는 서로 환산할 수 없고 치료가 들을 확률도 아니에요.';
 var rows={
  overview:['PD-L1 (Programmed death-ligand 1)',diff,[['pdl1-overview','PD-L1 뜻'],['pdl1-tps','TPS · 암세포만'],['pdl1-cps','CPS · 일부 면역세포 포함']]],
  compare:['PD-L1의 TPS와 CPS',diff,[['pdl1-tps','TPS 뜻과 출처'],['pdl1-cps','CPS 뜻과 출처']]],
  tps:['종양세포 양성 비율 (Tumor Proportion Score, TPS)','살아 있는 암세포 중 PD-L1에 양성인 암세포의 비율이에요. CPS와 계산 방식이 달라요.',[['pdl1-tps','TPS 뜻과 출처'],['lung-pdl1-tps','폐암 TPS 예시']]],
  cps:['종합 양성 점수 (Combined Positive Score, CPS)','양성인 암세포와 일부 면역세포를 합해 전체 살아 있는 암세포 수를 기준으로 계산해요.',[['pdl1-cps','CPS 뜻과 출처'],['gastric-pdl1-cps','위암 CPS'],['esophageal-pdl1-cps','식도암 CPS'],['oral-pdl1-cps','구강암 CPS']]],
  lung:['폐암 PD-L1 TPS','폐암에서 쓰이는 TPS는 암세포를 기준으로 계산한 비율이에요. 판독 불가는 TPS 0%와 달라요.',[['lung-pdl1-tps','폐암 TPS 뜻과 FAQ'],['lung-pdl1-unassessable','검체 판독 불가 설명']]],
  gastric:['위암 PD-L1 CPS','위암 결과지의 CPS는 폐암에서 흔히 보는 TPS와 달라요.',[['gastric-pdl1-cps','위암 CPS 뜻과 FAQ']]],
  esophageal:['식도암 PD-L1 CPS','CPS와 TPS는 같은 검체에서도 값이 다를 수 있어요. 결과지에 어느 지표가 적혀 있는지 확인하세요.',[['esophageal-pdl1-cps','식도암 CPS·TPS 비교 FAQ']]],
  oral:['구강암 PD-L1 CPS','암세포와 일부 면역세포를 포함해 계산하는 점수예요. 점수만으로 치료를 결정하지 않아요.',[['oral-pdl1-cps','구강암 CPS 뜻과 FAQ']]]
 };
 var row=rows[tag];return [{h:'<b>'+esc(row[0])+'</b><p>'+esc(row[1])+'</p><div class="links">'+row[2].map(function(r,i){return link('/library/terms/#'+r[0],r[1],i===0)}).join('')+'</div>'}];
}

function msiContextReply(t){
 var raw=t.normalize('NFKC').trim().replace(/^용어(?:\s+|\s*[:：]\s*)/,'');
 var clean=raw.replace(/^(?:(?:검사\s*)?결과지에\s*(?:적힌|나온)|진료실에서\s*들은)\s*/,'');
 var literal=norm(clean).replace(/[?？!.。]+$/g,'').replace(/[-‐‑–−]/g,'');
 var k=glossaryQuestionKey(clean).replace(/[-‐‑–−]/g,'');
 var keys={"msi":"compare","msi·dmmr":"compare","msidmmr":"compare","msihdmmr":"compare","msi와dmmr차이":"compare","msih와dmmr차이":"compare","대장암msi":"compare","대장암msimmr":"compare","위암msih":"gastric","위암dmmr":"gastric","위암msi":"gastric","msih":"msih","대장암msih":"msih","msih뜻풀이":"msih","엠에스아이하이":"msih","dmmr":"dmmr","mmrd":"dmmr","deficientmismatchrepair":"dmmr","대장암dmmr":"dmmr","디엠엠알":"dmmr","일치하지않는dna복구결핍":"dmmr","msimmr불일치":"discord","msi와mmr결과다름":"discord","msihpmmr":"discord","mssdmmr":"discord","discordantmsiandmmrtestingresults":"discord","msimmr검사불일치":"discord","msimmr서로다름":"discord","자궁내막암msih":"endoH","자궁내막암msihigh":"endoH","자궁내막암엠에스아이하이":"endoH","자궁내막암dmmr":"endoD","자궁내막암mmrd":"endoD","자궁내막암디엠엠알":"endoD","자궁내막암mmrihc":"endoD","pmmr":"pmmr","mmr보존":"pmmr","pmmr보존":"pmmr","mss":"mss","현미부수체안정형":"mss","mmr":"mmr","엠엠알":"mmr","mmr검사":"mmr","mmr결과":"mmr","대장암mmr":"colonMmr","대장암mmr검사":"colonMmr","대장암결과지에나온mmr":"colonMmr","대장암결과지에적힌mmr":"colonMmr","mmr백신":"vaccine","mmr예방접종":"vaccine","mmr접종":"vaccine","mmrihc":"ihc","mmrihc검사":"ihc","mmr면역조직화학":"ihc","대장암mmrihc":"ihc","대장암mmr단백질염색":"ihc","msipcr":"pcr","msipcr검사":"pcr","대장암msipcr":"pcr","대장암msipcr검사":"pcr","mlh1pms2소실":"mlh","mlh1/pms2loss":"mlh","mlh1pms2loss":"mlh","mlh1메틸화":"meth","mlh1promotermethylation":"meth","대장암mlh1메틸화":"meth","린치증후군":"lynch","유전성린치증후군":"lynch","cmlmmr":"cml","cmlmmr뜻풀이":"cml","cml추적검사mmr":"cml","cml분자검사mmr":"cml","주요분자반응":"cml","불일치복구결핍":"dmmr","고빈도현미부수체불안정성":"msih","microsatelliteinstabilityhigh":"msih"};
 var tag=Object.prototype.hasOwnProperty.call(keys,literal)?keys[literal]:Object.prototype.hasOwnProperty.call(keys,k)?keys[k]:null;
 if(!tag)return null;
 var rows={
  compare:['MSI-H와 dMMR, 무엇이 다른가요?','MSI-H는 종양 DNA의 반복 구간이 많이 달라진 결과이고, dMMR은 복구 기능이 떨어졌다는 뜻이에요. 서로 관련되지만 같은 검사는 아니에요.',[['msih-general','MSI-H · DNA 반복 구간'],['dmmr-general','dMMR · DNA 복구 기능'],['msi-mmr-discordant','두 결과가 다를 때']]],
  msih:['고빈도 현미부수체 불안정성 (Microsatellite instability-high, MSI-H)','종양 DNA의 짧은 반복 구간에서 변화가 많이 보였다는 뜻이에요. 유전성 여부를 이 결과 하나로 정하지 않아요.',[['msih-general','MSI-H 뜻과 FAQ'],['dmmr-general','dMMR과 비교']]],
  dmmr:['불일치 복구 결핍 (Deficient mismatch repair, dMMR)','종양이 DNA 복제 오류를 고치는 기능이 떨어진 상태예요. 린치증후군이 확정됐다는 뜻은 아니에요.',[['dmmr-general','dMMR 뜻과 FAQ'],['mmr-ihc','MMR 단백질 염색검사']]],
  discord:['MSI·MMR 검사 결과 불일치','DNA 반복 구간과 복구 단백질을 보는 두 검사가 엇갈릴 수 있어요. 검사법과 검체를 담당팀에 확인하세요.',[['msi-mmr-discordant','불일치 뜻과 FAQ']]],
  gastric:['위암·위식도접합부 선암의 MSI-H·dMMR','종양 DNA의 반복 구간과 오류를 고치는 단백질 등 서로 다른 검사 결과를 말해요. 위암 검사 결과지 안내에서 다른 표지자와 함께 확인할 수 있어요.',[['/library/faq/stomach/stage-pathology/#q70','위암 검사 결과지 FAQ'],['msi-overview','MSI-H·dMMR 뜻 비교']]],
  cml:['만성골수성백혈병 주요 분자반응 (Major molecular response, MMR)','치료 경과를 보는 BCR::ABL1 분자검사 관련 용어예요. 조직에서 보는 DNA 불일치 복구와 다른 말이에요.',[['cml-major-molecular','CML 주요 분자반응 뜻과 FAQ']]],
  endoH:['자궁내막암 MSI-H','종양 DNA의 짧은 반복 구간에서 변화가 많이 보인 검사 결과예요.',[['endo-msih-result','자궁내막암 MSI-H 뜻과 FAQ']]],
  endoD:['자궁내막암 dMMR·MMRd','복구 기능이 떨어진 상태를 말해요. 종양 검사와 유전성 여부를 확인하는 검사는 달라요.',[['endo-dmmr','자궁내막암 dMMR 설명'],['endo-mmr-ihc','자궁내막암 MMR 단백질 검사']]],
  pmmr:['불일치 복구 기능 보존 (Proficient mismatch repair, pMMR)','MMR 단백질 염색에서 복구 단백질의 발현이 보존된 것으로 보고할 때 쓰는 말이에요. MSS와 검사 대상은 달라요.',[['pmmr','pMMR 뜻과 FAQ'],['mss','MSS와 비교']]],
  mss:['현미부수체 안정형 (Microsatellite stable, MSS)','검사한 DNA 반복 구간에서 MSI로 분류할 변화가 보이지 않은 결과예요. 단백질을 보는 pMMR과는 검사 대상이 달라요.',[['mss','MSS 뜻과 FAQ'],['pmmr','pMMR과 비교']]],
  mmr:['MMR, 어떤 맥락인가요?','조직 검사, 만성골수성백혈병 추적검사, 예방접종에서 서로 다른 뜻으로 쓰여요.',[['mismatch-repair-general','조직 검사 · DNA 불일치 복구'],['cml-major-molecular','만성골수성백혈병 · 주요 분자반응'],['/care/vaccine/','예방접종 · MMR 백신']]],
  colonMmr:['대장암 결과지의 MMR','DNA 불일치 복구와 관련된 용어예요. 보고서에 적힌 실제 검사 종류와 결과를 함께 확인하세요.',[['mismatch-repair-general','조직 검사 · DNA 불일치 복구'],['/library/faq/colorectal/stage-pathology/#q70','대장암 검사 결과지 FAQ']]],
  vaccine:['예방접종 안내의 MMR','백신에 관한 일반 자료예요. 암 치료 중에는 접종 여부와 시기를 담당 의료진과 먼저 상의하세요.',[['/care/vaccine/','MMR 예방접종 안내']]],
  ihc:['불일치 복구 단백질 조직염색 (MMR IHC)','조직에서 MLH1·PMS2·MSH2·MSH6 단백질 발현을 봐요. DNA 글자를 직접 읽는 검사는 아니에요.',[['mmr-ihc','MMR IHC 뜻과 FAQ']]],
  pcr:['현미부수체 불안정성 검사 (MSI-PCR)','DNA의 짧은 반복 구간 길이 변화를 확인하는 검사예요. 복구 단백질을 보는 조직염색과 달라요.',[['msi-pcr','MSI-PCR 뜻과 FAQ']]],
  mlh:['MLH1·PMS2 단백질 소실','조직 염색 소견이에요. 이 결과만으로 유전성인지를 정하지 않아요.',[['mlh1-pms2-loss','단백질 소실 뜻'],['mlh1-methylation','MLH1 메틸화 검사 뜻']]],
  meth:['MLH1 프로모터 메틸화 (MLH1 promoter methylation)','종양의 MLH1 단백질 소실 원인을 구분하는 데 참고하는 검사예요.',[['mlh1-methylation','메틸화 검사 뜻과 FAQ']]],
  lynch:['린치 증후군 (Lynch syndrome)','유전성 질환이에요. 종양의 MSI-H나 MMR 소실만으로 린치 증후군을 확정하지 않아요.',[['lynch-syndrome','린치 증후군 뜻과 FAQ']]]
 };
 var row=rows[tag];return [{h:'<b>'+esc(row[0])+'</b><p>'+esc(row[1])+'</p><div class="links">'+row[2].map(function(r,i){return link(r[0][0]==='/'?r[0]:'/library/terms/#'+r[0],r[1],i===0&&tag!=='mmr'&&tag!=='compare')}).join('')+'</div>'}];
}

function egfrContextReply(t){
 var raw=t.normalize('NFKC').trim().replace(/^용어(?:\s+|\s*[:：]\s*)/,'');
 var clean=raw.replace(/^(?:(?:검사\s*)?결과지에\s*(?:적힌|나온)|진료실에서\s*들은)\s*/,'');
 // Preserve the explicitly typed eGFR spelling before lowering case.
 clean=clean.replace(/^((?:비소세포)?폐암)\s*(?:검사\s*)?결과지에\s*(?:적힌|나온)\s*/,'$1 ');
 var lungContext=/^(?:비소세포)?폐암\s*EGFR\b/i.test(clean);
 var eGFRInLung=/^(?:비소세포)?폐암\s*eGFR\b/.test(clean);
 var literal=norm(clean).replace(/[?？!.。]+$/g,'').replace(/[-‐‑–−]/g,'');
 var k=glossaryQuestionKey(clean).replace(/[-‐‑–−]/g,'');
 var keys={"폐암egfr":"gene","폐암egfr검사":"gene","비소세포폐암egfr":"gene","폐암egfr엑손20":"ex20Check","폐암egfrexon20":"ex20Check","폐암egfr변이":"gene","비소세포폐암egfr검사":"gene","암유전자egfr":"gene","egfr유전자검사":"gene","혈액검사egfr":"kidney","콩팥egfr":"kidney","신장기능egfr":"kidney","egfr여과율":"kidney","추정사구체여과율검사":"kidney","폐암egfr엑손19결실":"ex19","egfr19번엑손결실":"ex19","폐암egfr엑손20삽입":"ex20","egfr20번엑손삽입":"ex20","폐암egfrl858r":"l858","폐암egfrt790m":"t790","egfr":"compare","egfr검사":"compare","이지에프알":"compare","이쥐에프알":"compare","egfr와egfr차이":"compare","egfr과egfr차이":"compare","egfr/egfr":"compare","egfr변이":"gene","표피성장인자수용체":"gene","epidermalgrowthfactorreceptor":"gene","egfr수치":"kidney","egfr혈액검사":"kidney","사구체여과율":"kidney","추정사구체여과율":"kidney","egfr검사수치":"kidney","estimatedglomerularfiltrationrate":"kidney","콩팥여과율":"kidney","egfrexon19deletion":"ex19","egfr엑손19결실":"ex19","egfrex19del":"ex19","egfrexon20insertion":"ex20","egfr엑손20삽입":"ex20","egfrex20ins":"ex20","egfr엑손20삽입변이":"ex20","egfr엑손20":"ex20Check","egfrexon20":"ex20Check","egfr20번엑손":"ex20Check","egfrl858r":"l858","l858r":"l858","egfrt790m":"t790","t790m":"t790","egfr엑손20t790m":"t790"};
 var tag=/^eGFR(?:\s*(?:검사|뜻|가\s*뭐예요|는\s*무슨\s*뜻인가요|가\s*무슨\s*뜻인가요))?[?？!.。]*$/.test(clean)?'kidney':Object.prototype.hasOwnProperty.call(keys,literal)?keys[literal]:Object.prototype.hasOwnProperty.call(keys,k)?keys[k]:null;
 if(eGFRInLung&&tag&&tag!=='kidney')tag='compare';
 if(!tag)return null;
 var rows={
  compare:['EGFR과 eGFR, 어느 검사인가요?','암 조직·유전자 보고서의 EGFR과 콩팥 기능을 보는 혈액검사 eGFR은 달라요. 검사 종류를 골라 주세요.',[['egfr-gene','EGFR · 암 유전자·단백질'],['egfr-kidney','eGFR · 콩팥 여과 기능']]],
  gene:['표피성장인자수용체 (Epidermal growth factor receptor, EGFR)','세포 성장 신호와 관련된 단백질과 그 유전자의 이름이에요. 암 보고서라면 변이의 전체 이름을 확인하세요.',[['egfr-gene','EGFR 뜻과 출처'],['/library/faq/lung/stage-pathology/#q70','폐암 검사 결과지 FAQ']]],
  kidney:['추정 사구체여과율 (Estimated glomerular filtration rate, eGFR)','혈액 검사값 등을 바탕으로 콩팥의 여과 기능을 추정한 값이에요. 암 유전자 EGFR과는 다른 말이에요.',[['egfr-kidney','eGFR 뜻과 공식 출처']]],
  ex19:['EGFR 엑손 19 결실 (Exon 19 deletion)','EGFR 유전자의 엑손 19 일부가 빠진 변이예요. 엑손 20 삽입과는 다른 변화예요.',[['egfr-exon19-deletion','엑손 19 결실 설명']]],
  ex20:['EGFR 엑손 20 삽입 (Exon 20 insertion)','EGFR의 엑손 20 구간에 유전정보가 더해진 변화예요. 엑손 20이라는 위치만으로 삽입을 뜻하지는 않아요.',[['egfr-exon20-insertion','엑손 20 삽입 설명'],['egfr-t790m','T790M과 비교']]],
  ex20Check:['EGFR 엑손 20, 어떤 변이인가요?','엑손 20은 위치 이름이에요. 삽입과 T790M 등 서로 다른 변이가 있을 수 있으니 결과지의 전체 이름을 확인하세요.',[['egfr-exon20-insertion','엑손 20 삽입'],['egfr-t790m','T790M']]],
  l858:['EGFR L858R','EGFR 단백질의 858번째 아미노산이 바뀌는 변이예요.',[['egfr-l858r','L858R 설명']]],
  t790:['EGFR T790M','EGFR 단백질의 790번째 아미노산이 바뀌는 변이예요. 엑손 20 삽입과는 달라요.',[['egfr-t790m','T790M 설명']]]
 };
 var row=rows[tag];
 if(lungContext&&/^(?:ex19|ex20|ex20Check|l858|t790)$/.test(tag)){
   row=[row[0],row[1],row[2].concat([['/library/faq/lung/stage-pathology/#q70','폐암 검사 결과지 FAQ']])];
 }
 return [{h:'<b>'+esc(row[0])+'</b><p>'+esc(row[1])+'</p><div class="links">'+row[2].map(function(r,i){return link(r[0][0]==='/'?r[0]:'/library/terms/#'+r[0],r[1],i===0&&tag!=='compare'&&tag!=='ex20Check')}).join('')+'</div>'}];
}

function brcaContextReply(t){
 var raw=t.normalize('NFKC').trim().replace(/^용어(?:\s+|\s*[:：]\s*)/,'');
 var clean=raw.replace(/^(?:(?:검사\s*)?결과지에\s*(?:적힌|나온)|진료실에서\s*들은)\s*/,'');
 var literal=norm(clean).replace(/[?？!.。]+$/g,'').replace(/[-‐‑–−]/g,'');
 var k=glossaryQuestionKey(clean).replace(/[-‐‑–−]/g,'');
 var keys={"brca":"generic","brca1":"generic","brca2":"generic","brca1·brca2":"generic","brca1/2":"generic","브라카":"generic","브라카1":"generic","브라카2":"generic","brca검사":"generic","brca검사차이":"generic","brca혈액검사":"blood","혈액brca":"blood","brca혈액":"blood","혈액brca검사":"blood","brca종양검사":"tumor","종양brca검사":"tumor","조직brca검사":"tumor","brca체세포검사":"tumor","tumorbrcatesting":"tumor","브라카조직검사":"tumor","brca조직검사":"tumor","brca종양ngs":"tumor","유방암brca종양검사":"tumor","brca생식세포검사":"germline","생식세포brca검사":"germline","brca유전성검사":"germline","brca침유전검사":"germline","혈액brca유전검사":"germline","germlinebrcatesting":"germline","브라카유전검사":"germline","brca유전검사":"germline","유방암brca유전검사":"germline","brca유전자유전검사":"germline","brcavus":"vus","브라카vus":"vus","brca의미불확실변이":"vus","vus":"vus","임상적의미가불확실한변이":"vus","난소암생식세포brca":"ovG","난소암혈액brca검사":"ovG","난소암유전성brca검사":"ovG","난소암brca침유전검사":"ovG","난소암종양brca검사":"ovT","난소암조직brca":"ovT","난소암brca조직검사":"ovT","난소암brcavus":"ovV","난소암vus":"ovV"};
 var tag=Object.prototype.hasOwnProperty.call(keys,literal)?keys[literal]:Object.prototype.hasOwnProperty.call(keys,k)?keys[k]:null;
 if(!tag)return null;
 var rows={
  generic:['BRCA1·BRCA2, 어떤 검사인가요?','종양의 유전자 변이를 보는 검사와 태어날 때부터 가진 변이를 확인하는 유전검사는 달라요. 결과지의 검사 목적을 확인해 보세요.',[['brca-tumor','종양 BRCA 검사'],['brca-germline','BRCA 유전검사'],['brca-vus','VUS · 의미가 불확실한 변이']]],
  blood:['BRCA 혈액검사, 어떤 목적으로 했나요?','같은 혈액 검체라도 유전성 변이를 확인하는 검사와 피 속의 종양 DNA를 찾는 액체생검은 달라요. 채혈했다는 정보만으로 검사 종류를 정하지 않아요.',[['brca-germline','유전검사 뜻과 출처'],['brca-tumor','종양 검사와 비교']]],
  tumor:['BRCA 종양 검사 (Tumor BRCA testing)','종양에서 변이가 나왔다는 사실만으로 유전성 여부를 확정하지 않아요.',[['brca-tumor','종양 BRCA 뜻과 FAQ'],['brca-germline','BRCA 유전검사와 비교']]],
  germline:['BRCA 생식세포 유전검사 (Germline BRCA testing)','보통 혈액이나 침을 이용해 태어날 때부터 가진 변이를 확인해요. 같은 혈액이라도 액체생검과는 다른 검사예요.',[['brca-germline','BRCA 유전검사 뜻과 FAQ']]],
  vus:['의미가 불확실한 변이 (Variant of uncertain significance, VUS)','현재 근거로 병에 영향을 주는지 알기 어려운 변이예요. 병적 변이로 확정된 것이 아니고, VUS만으로 치료나 가족 검사를 정하지 않아요.',[['brca-vus','VUS 뜻과 출처'],['/library/faq/ovarian/genetics-hrd/#q34','난소암 FAQ · VUS']]],
  ovG:['난소암 BRCA 유전검사','종양에서만 나타나는 변이와 구분하기 위해, 태어날 때부터 가진 변이를 확인하는 검사예요.',[['ovarian-germline-brca','난소암 생식세포 BRCA 뜻과 FAQ']]],
  ovT:['난소암 종양 BRCA 검사','난소암 조직에서 본 변이를 말해요. 이 결과만으로 유전성을 확정하지 않아요.',[['ovarian-tumor-brca','난소암 종양 BRCA 뜻과 FAQ']]],
  ovV:['난소암 BRCA VUS','변이의 의미가 아직 확정되지 않았어요. 그 자체로 유전성이나 약물 효과를 의미하지 않아요.',[['ovarian-brca-vus','난소암 BRCA VUS 뜻과 FAQ']]]
 };
 var row=rows[tag];return [{h:'<b>'+esc(row[0])+'</b><p>'+esc(row[1])+'</p><div class="links">'+row[2].map(function(r,i){return link(r[0][0]==='/'?r[0]:'/library/terms/#'+r[0],r[1],i===0&&tag!=='generic'&&tag!=='blood')}).join('')+'</div>'}];
}

function ctdnaContextReply(t){
 var raw=t.normalize('NFKC').trim().replace(/^용어(?:\s+|\s*[:：]\s*)/,'');
 var clean=raw.replace(/^(?:(?:검사\s*)?결과지에\s*(?:적힌|나온)|진료실에서\s*들은)\s*/,'');
 var literal=norm(clean).replace(/[?？!.。]+$/g,'').replace(/[-‐‑–−]/g,'');
 var k=glossaryQuestionKey(clean).replace(/[-‐‑–−]/g,'');
 var keys={"ctdna미검출":"neg","ctdna검출안됨":"neg","ctdna음성":"neg","액체생검미검출":"neg","액체생검음성":"neg","혈액ctdna변이미검출":"neg","폐암액체생검음성":"neg","폐암ctdna미검출":"neg","novariantdetectedincirculatingtumordnatesting":"neg","ngs액체생검미검출":"neg","ctdna변이미검출":"neg","ctdna변이없음":"neg","씨티디엔에이미검출":"neg","혈액유전자검사미검출":"neg","혈장액체생검":"liquid","액체생검과조직검사차이":"liquid","혈액종양dna검사":"liquid","액체생검":"liquid","liquidbiopsy":"liquid","혈액액체생검":"liquid","폐암액체생검":"liquid","액체생검조직검사차이":"liquid","ctdna검사":"ctdna","혈액ctdna검사":"ctdna","순환종양dna검사":"ctdna","ctdna":"ctdna","순환종양dna":"ctdna","씨티디엔에이":"ctdna","circulatingtumordna":"ctdna","ctdna판독불가":"unreadable","액체생검검사실패":"unreadable","액체생검판독불가":"unreadable","ctdna검체부족":"unreadable","액체생검검체부족":"unreadable","혈액종양dna분율":"fraction","액체생검종양dna비율":"fraction","ctdna분율":"fraction","혈장종양dna분율":"fraction","plasmatumorfraction":"fraction","원발불명암ctdna":"cup","원발불명암액체생검":"cup","원발불명암ctdna미검출":"cup","cup액체생검":"cup"};
 var tag=Object.prototype.hasOwnProperty.call(keys,literal)?keys[literal]:Object.prototype.hasOwnProperty.call(keys,k)?keys[k]:null;
 if(!tag)return null;
 var rows={
  neg:['ctDNA 변이 미검출','이 혈액 검체에서 검사 대상 변이가 확인되지 않았다는 뜻이에요. 암이 없거나 조직에도 변이가 없다는 말은 아니에요. 검사의 범위와 검출 한계가 있어, 추가 검사가 필요한지는 의료진과 확인하세요.',[['ctdna-not-detected','미검출 뜻과 출처'],['/library/faq/cup/biomarkers/#q53','조직검사와의 차이']]],
  liquid:['액체생검 (Liquid biopsy)','혈액 등에서 나온 종양 유전물질을 확인하는 검사예요. 조직검사는 조직의 모양이나 단백질도 볼 수 있어, 두 검사는 목적에 따라 다르게 쓰여요.',[['liquid-biopsy','액체생검 뜻'],['/library/faq/cup/biomarkers/#q53','조직검사와 비교']]],
  ctdna:['순환종양 DNA (Circulating tumor DNA, ctDNA)','종양에서 나와 혈액 속을 돌고 있는 DNA 조각이에요. 유전성 변이를 확인하는 혈액 검사와는 목적이 달라요.',[['ctdna','ctDNA 뜻과 출처'],['ctdna-not-detected','미검출 설명']]],
  unreadable:['판독 불가와 미검출은 달라요','판독 불가는 검체량이나 검사 품질 등으로 결과를 판단하지 못했다는 표기일 수 있어요. 검사실이 적은 사유를 확인하세요. 미검출은 판독한 범위에서 대상 변이가 보이지 않은 경우예요.',[['ctdna-not-detected','미검출과 비교'],['/library/faq/lung/stage-pathology/#q70','폐암 검사 결과지 FAQ']]],
  fraction:['혈장 종양 DNA 분율 (Plasma tumor fraction)','혈장 속 세포유리 DNA 중 종양에서 나온 몫을 추정한 값이에요. 변이 한 개의 비율이나 몸 전체 암의 양과 같은 뜻은 아니에요.',[['plasma-tumor-fraction','종양 DNA 분율 뜻']]],
  cup:['원발불명암의 ctDNA 검사','혈액에서 유전자 변화의 단서를 얻는 검사예요. 혈액 결과만으로 조직 진단을 대신하지 않아요.',[['cup-ctdna','원발불명암 ctDNA 뜻과 FAQ'],['ctdna-not-detected','ctDNA 변이 미검출 뜻']]]
 };
 var row=rows[tag];return [{h:'<b>'+esc(row[0])+'</b><p>'+esc(row[1])+'</p><div class="links">'+row[2].map(function(r,i){return link(r[0][0]==='/'?r[0]:'/library/terms/#'+r[0],r[1],i===0)}).join('')+'</div>'}];
}

function fractionContextReply(t){
 var clean=t.normalize('NFKC').trim().replace(/^용어(?:\s+|\s*[:：]\s*)/,'').replace(/^(?:(?:검사\s*)?결과지에\s*(?:적힌|나온)|진료실에서\s*들은)\s*/,'');
 var literal=norm(clean).replace(/[?？!.。]+$/g,'').replace(/[-‐‑–−]/g,'');
 var k=glossaryQuestionKey(clean).replace(/[-‐‑–−]/g,'');
 var keys={"vaf수치":"vaf","브이에이에프":"vaf","변이대립유전자비율vaf":"vaf","한변이의비율":"vaf","혈장tf":"plasma","혈장tumorfraction":"plasma","혈액종양분율":"plasma","ctdna종양분율":"plasma","액체생검tf":"plasma","씨에프디엔에이":"cfdna","혈장cfdna":"cfdna","혈액세포유리dna":"cfdna","cfdna검사":"cfdna","조직종양세포비율":"tissue","조직종양함량":"tissue","조직검체종양세포비율":"tissue","vaf":"vaf","variantallelefrequency":"vaf","variantallelefraction":"vaf","변이대립유전자비율":"vaf","변이분율":"vaf","plasmatumorfraction":"plasma","혈장종양dna분율":"plasma","혈장종양분율":"plasma","ctdna분율":"plasma","조직내종양세포비율":"tissue","조직내종양함량":"tissue","tumorcellpercentage":"tissue","cfdna":"cfdna","세포유리dna":"cfdna","cellfreedna":"cfdna","유리dna":"cfdna","vaf와종양분율차이":"compare","vaf와종양dna분율차이":"compare","vafvstf":"compare","vaf/tf":"compare","vaf·tf":"compare","tf":"compare","tumorfraction":"compare","cfdna와ctdna차이":"comparecf","cfdnavsctdna":"comparecf","cfdna/ctdna":"comparecf","cfdna·ctdna":"comparecf"};
 var tag=Object.prototype.hasOwnProperty.call(keys,literal)?keys[literal]:Object.prototype.hasOwnProperty.call(keys,k)?keys[k]:null;
 if(!tag)return null;
 var rows={
 vaf:['변이 대립유전자 비율 (Variant allele frequency, VAF)','한 DNA 위치를 읽은 전체 기록 중 변이가 있는 기록의 비율이에요. 혈장 종양 DNA 분율이나 몸속 암의 양과는 다른 값이에요.',[['vaf','VAF 뜻과 출처'],['vaf-compare','혈장 분율·조직세포 비율과 비교']]],
 plasma:['혈장 종양 DNA 분율 (Plasma tumor fraction)','혈장 속 전체 세포유리 DNA 중 종양에서 나온 몫을 추정해요. 한 변이만 보는 VAF와는 다르고, 숫자 하나만으로 검사 결과를 판단하지 않아요.',[['plasma-tumor-fraction','혈장 종양 DNA 분율 뜻'],['vaf-compare','VAF·조직세포 비율과 비교']]],
 tissue:['조직 내 종양세포 비율 (Tumor cell percentage)','검사한 조직에서 전체 세포 중 종양세포가 차지하는 비율이에요. 혈액에서 측정하는 종양 DNA 분율과는 달라요.',[['tissue-tumor-content','조직 내 종양세포 비율 뜻'],['vaf-compare','VAF·혈장 분율과 비교']]],
 cfdna:['세포유리 DNA (Cell-free DNA, cfDNA)','혈액 등에 있는, 세포 밖으로 나온 DNA 조각이에요. 정상 세포에서도 나올 수 있고, 종양에서 나온 부분을 ctDNA라고 해요.',[['cfdna','cfDNA 뜻과 출처'],['ctdna','ctDNA와 비교']]],
 compare:['VAF·혈장 종양 DNA 분율·조직 내 종양세포 비율','한 DNA 위치를 보는지, 혈장 속 DNA를 보는지, 조직 속 세포를 세는지에 따라 기준이 달라요. 검사명과 검체를 확인하고 골라 보세요.',[['vaf','VAF · 변이 DNA 기록'],['plasma-tumor-fraction','혈장 · 종양 DNA 분율'],['tissue-tumor-content','조직 · 종양세포 비율']]],
 comparecf:['cfDNA와 ctDNA의 차이','cfDNA는 세포 밖에 나온 DNA 조각 전체, ctDNA는 그중 종양에서 나온 부분이에요.',[['cfdna','cfDNA · 세포유리 DNA'],['ctdna','ctDNA · 순환종양 DNA']]]
 };
 var row=rows[tag];return [{h:'<b>'+esc(row[0])+'</b><p>'+esc(row[1])+'</p><div class="links">'+row[2].map(function(r,i){return link('/library/terms/#'+r[0],r[1],i===0&&tag!=='compare'&&tag!=='comparecf')}).join('')+'</div>'}];
}

function ngsQualityContextReply(t){
 var clean=t.normalize('NFKC').trim().replace(/^용어(?:\s+|\s*[:：]\s*)/,'').replace(/^(?:(?:검사\s*)?결과지에\s*(?:적힌|나온)|진료실에서\s*들은)\s*/,'');
 var literal=norm(clean).replace(/[?？!.。]+$/g,'').replace(/[-‐‑–−]/g,'');
 var k=glossaryQuestionKey(clean).replace(/[-‐‑–−]/g,'');
 var keys={"ngs검출한계":"lod","엘오디":"lod","변이검출한계":"lod","lod":"lod","limitofdetection":"lod","검출한계":"lod","검출한계치":"lod","ngs판독깊이":"depth","리드뎁스":"depth","평균읽기깊이":"depth","readdepth":"depth","ngs읽기깊이":"depth","읽기깊이":"depth","sequencingdepth":"depth","ngs분석범위충족률":"breadth","커버리지충족률":"breadth","표적구간충족률":"breadth","분석범위충족률":"breadth","coveragebreadth":"breadth","breadthofcoverage":"breadth","ngs커버리지범위":"breadth","ngsqns":"qns","큐엔에스":"qns","조직검체량부족":"qns","qns":"qns","검체량부족":"qns","quantitynotsufficient":"qns","ngs검체부족":"qns","ngs보고불가":"ind","유전자검사판독불가":"ind","ngs결과판정불가":"ind","ngs판독불가":"ind","ngs판정불가":"ind","유전자검사판정불가":"ind","ngs검체품질미달":"qc","검체품질기준미충족":"qc","ngs검체qc실패":"qc","specimenqualitycriterianotmet":"qc","검체품질부적합":"qc","ngs검체품질불량":"qc","ngs검사한계비교":"compare","lod와읽기깊이차이":"compare","ngs품질비교":"compare","ngs검체품질":"compare","ngs커버리지":"coverage","coverage":"coverage","커버리지":"coverage"};
 var tag=Object.prototype.hasOwnProperty.call(keys,literal)?keys[literal]:Object.prototype.hasOwnProperty.call(keys,k)?keys[k]:null;
 if(!tag)return null;
 var rows={
 lod:['검출 한계 (Limit of detection, LoD)','정해진 검사 조건에서 변이를 검출할 수 있다고 확인한 최저 수준이에요. 검사법과 변이 종류에 따라 달라요.',[['lod','검출 한계 뜻과 출처'],['ngs-quality-compare','읽기 깊이·검체 상태와 비교']]],
 depth:['염기서열 읽기 깊이 (Read depth)','해당 DNA 위치를 읽은 횟수예요. 횟수 하나만으로 검사 전체의 정확도나 변이 미검출의 의미를 판단하지 않아요.',[['read-depth','읽기 깊이 뜻'],['ngs-quality-compare','검출 한계·검체 상태와 비교']]],
 breadth:['분석 범위 충족률 (Coverage breadth)','검사 대상 구간 중 읽기 기준을 충족한 범위의 비율이에요. 한 위치를 몇 번 읽었는지와는 달라요.',[['coverage-breadth','분석 범위 충족률 뜻']]],
 coverage:['커버리지, 어느 표기인가요?','한 위치를 몇 번 읽었는지 또는 기준을 충족한 구간의 비율인지를 보고 구분해요.',[['read-depth','횟수 · 읽기 깊이'],['coverage-breadth','범위 · 분석 범위 충족률']]],
 qns:['검체량 부족 (Quantity not sufficient, QNS)','검사에 필요한 조직·혈액 또는 DNA 양이 부족하다는 뜻이에요. 변이가 없다는 결과는 아니에요.',[['ngs-qns','검체량 부족 뜻'],['ngs-specimen-quality','검체 품질 기준 미충족과 비교']]],
 qc:['검체 품질 기준 미충족','검체나 DNA 상태가 검사의 품질 기준에 맞지 않았다는 뜻이에요. 양 자체가 부족한 경우와 다를 수 있으니 보고서의 사유를 확인하세요.',[['ngs-specimen-quality','검체 품질 기준 뜻과 출처'],['ngs-qns','검체량 부족과 비교']]],
 ind:['유전자검사 판정 불가','해당 항목에 대해 검출 또는 미검출 결론을 내리지 못한 상태예요. 어떤 항목이 왜 판정되지 않았는지 보고서에서 확인하세요.',[['ngs-indeterminate','판정 불가 뜻'],['variant-not-detected','변이 미검출과 비교']]],
 compare:['NGS 결과지의 검출 한계·읽기 깊이·검체 상태','LoD는 검출할 수 있는 최저 수준, 읽기 깊이는 한 위치를 읽은 횟수, 검체 상태는 검사에 필요한 양과 품질을 말해요.',[['ngs-quality-compare','검사 용어 한 화면 비교'],['lod','검출 한계'],['read-depth','읽기 깊이'],['ngs-specimen-quality','검체 품질']]]
 };
 var row=rows[tag];return [{h:'<b>'+esc(row[0])+'</b><p>'+esc(row[1])+'</p><div class="links">'+row[2].map(function(r,i){return link('/library/terms/#'+r[0],r[1],i===0&&tag!=='coverage')}).join('')+'</div>'}];
}

function chipContextReply(t){
 var clean=t.normalize('NFKC').trim().replace(/^용어(?:\s+|\s*[:：]\s*)/,'').replace(/^(?:(?:검사\s*)?결과지에\s*(?:적힌|나온)|진료실에서\s*들은)\s*/,'');
 var literal=norm(clean).replace(/[?？!.。]+$/g,'').replace(/[-‐‑–−]/g,'');
 var k=glossaryQuestionKey(clean).replace(/[-‐‑–−]/g,'');
 var keys={"액체생검chip":"chip","혈액검사chip":"chip","클론성조혈의미불확실":"chip","칩조혈":"chip","chip":"chip","칩클론성조혈":"chip","클론성조혈chip":"chip","clonalhematopoiesisofindeterminatepotential":"chip","클론성조혈":"ch","clonalhematopoiesis":"ch","조혈세포클론증식":"ch","조혈세포유래변이":"ch","혈액세포유래변이":"ch","혈장백혈구dna비교검사":"wbc","cfdna백혈구비교":"wbc","백혈구대조시퀀싱":"wbc","matchedplasmaandwhitebloodcelldnasequencing":"wbc","액체생검백혈구대조":"wbc","혈장백혈구쌍검사":"wbc","종양정상dna비교검사":"normal","종양비종양검체비교":"normal","종양정상검체동시분석":"normal","종양정상검체쌍검사":"normal","pairedtumornormalsequencing":"normal","chip과ctdna차이":"compare","chip종양변이차이":"compare","액체생검변이출처비교":"compare","혈액변이출처":"compare","혈장변이출처":"compare","혈액세포와종양유래변이차이":"compare"};
 var tag=Object.prototype.hasOwnProperty.call(keys,literal)?keys[literal]:Object.prototype.hasOwnProperty.call(keys,k)?keys[k]:null;
 if(!tag)return null;
 var rows={
 chip:['의미 불확실 클론성 조혈 (Clonal hematopoiesis of indeterminate potential, CHIP)','혈액세포를 만드는 세포에 생긴 변이와 관련된 소견이에요. CHIP 자체는 혈액암 진단이 아니에요. 액체생검에서 보이는 변이의 출처를 구분하는 데 참고해요.',[['chip','CHIP 뜻과 출처'],['chip-source-compare','종양 유래 변이와 구분']]],
 ch:['클론성 조혈 (Clonal hematopoiesis, CH)','변이를 가진 혈액 생성 세포 집단이 늘어나는 현상이에요. 클론성 조혈과 그중 일정 기준을 충족한 CHIP는 같은 범위를 가리키는 말이 아니에요.',[['clonal-hematopoiesis','클론성 조혈 뜻'],['chip','CHIP 뜻']]],
 wbc:['혈장·백혈구 DNA 비교 검사','혈장 DNA와 백혈구 DNA를 함께 비교하면 변이가 혈액세포에서 나왔는지 살피는 데 도움이 돼요. 결과 한 항목으로 출처를 확정하지 않아요.',[['plasma-wbc-paired','혈장·백혈구 비교 검사 뜻'],['tumor-normal-paired','종양·정상 검체 쌍 검사와 비교']]],
 normal:['종양·정상 검체 쌍 검사','같은 사람의 종양 검체와 비종양 검체를 비교하는 검사예요. 유전성 변이 확인은 검사 목적과 확인 절차를 함께 살펴야 해요.',[['tumor-normal-paired','종양·정상 검체 쌍 검사 뜻'],['plasma-wbc-paired','혈장·백혈구 검사와 비교']]],
 compare:['액체생검의 변이, 어디에서 왔나요?','혈장 안 DNA는 종양뿐 아니라 혈액세포에서도 올 수 있어요. 혈액에서 보인 변이만으로 종양 변이나 유전성 변이라고 정하지 않아요.',[['chip-source-compare','변이 출처 한 화면에서 비교'],['clonal-hematopoiesis','혈액세포 유래'],['ctdna','종양 유래 ctDNA'],['plasma-wbc-paired','변이 출처를 살피는 비교 검사']]]
 };
 var row=rows[tag];return [{h:'<b>'+esc(row[0])+'</b><p>'+esc(row[1])+'</p><div class="links">'+row[2].map(function(r,i){return link('/library/terms/#'+r[0],r[1],i===0)}).join('')+'</div>'}];
}

function ntrkContextReply(t){
 var clean=t.normalize('NFKC').trim().replace(/^용어(?:\s+|\s*[:：]\s*)/,'').replace(/^(?:(?:검사\s*)?결과지에\s*(?:적힌|나온)|진료실에서\s*들은)\s*/,'');
 var literal=norm(clean).replace(/[?？!.。]+$/g,'').replace(/[-‐‑–−]/g,'');
 var k=glossaryQuestionKey(clean).replace(/[-‐‑–−]/g,'');
 var keys={"ntrk":"compare","엔티알케이":"compare","ntrk검사":"compare","ntrk와pantrk차이":"compare","ntrk융합과pantrk차이":"compare","ntrk검사차이":"compare","pantrk":"ihc","pantrkihc":"ihc","pantrk조직염색":"ihc","pantrkimmunohistochemistry":"ihc","팬티알케이염색":"ihc","pantrk양성":"ihc","trk단백질염색":"ihc","pantrk면역조직화학검사":"ihc","팬트르크염색":"ihc","원발불명암ntrk융합":"fusion","폐암ntrk융합":"fusion","ntrk융합검사":"fusion","ntrk융합양성":"fusion","엔티알케이유전자융합":"fusion","ntrk융합":"fusion","ntrkfusion":"fusion","ntrkgenefusion":"fusion","ntrk유전자융합":"fusion","엔티알케이융합":"fusion","ntrkrna검사":"rna","ntrkrnangs":"rna","ntrkrna융합검사":"rna","ntrkrna시퀀싱":"rna"};
 var tag=Object.prototype.hasOwnProperty.call(keys,literal)?keys[literal]:Object.prototype.hasOwnProperty.call(keys,k)?keys[k]:null;
 if(!tag)return null;
 var rows={
 compare:['NTRK 융합과 pan-TRK 염색은 다른 결과예요','하나는 유전자 연결을, 다른 하나는 단백질 염색을 말해요. 결과지에 적힌 검사명에 맞춰 보세요.',[['ntrk-assay-compare','NTRK 검사 비교'],['ntrk-fusion','NTRK 융합 뜻'],['pan-trk-ihc','pan-TRK 조직염색 뜻']]],
 ihc:['pan-TRK 조직염색 (Pan-TRK immunohistochemistry)','조직의 TRK 단백질을 살펴요. 염색 양성만으로 NTRK 융합이 확정되지 않아요.',[['pan-trk-ihc','pan-TRK 뜻과 출처'],['ntrk-assay-compare','융합 검사와 비교']]],
 fusion:['NTRK 유전자 융합 (NTRK gene fusion)','NTRK 유전자 일부가 다른 유전자와 이어진 변화예요. 단백질 염색만으로 확인되는 결과는 아니에요.',[['ntrk-fusion','NTRK 융합 뜻과 출처'],['/library/faq/cup/biomarkers/#q57','원발불명암 NTRK FAQ']]],
 rna:['NTRK 융합을 확인하는 RNA 기반 검사','융합으로 생긴 RNA 연결을 살피는 검사 방법 중 하나예요. 어떤 방법으로 확인할지는 암종과 검체에 따라 달라질 수 있어요.',[['rna-based-ngs','RNA 기반 NGS 뜻'],['ntrk-assay-compare','단백질 염색과 비교']]]
 };
 var row=rows[tag];return [{h:'<b>'+esc(row[0])+'</b><p>'+esc(row[1])+'</p><div class="links">'+row[2].map(function(r,i){return link(r[0][0]==='/'?r[0]:'/library/terms/#'+r[0],r[1],i===0)}).join('')+'</div>'}];
}

function alkRos1ContextReply(t){
 var clean=t.normalize('NFKC').trim().replace(/^용어(?:\s+|\s*[:：]\s*)/,'').replace(/^(?:(?:검사\s*)?결과지에\s*(?:적힌|나온)|진료실에서\s*들은)\s*/,'');
 var literal=norm(clean).replace(/[?？!.。]+$/g,'').replace(/[-‐‑–−]/g,'');
 var k=glossaryQuestionKey(clean).replace(/[-‐‑–−]/g,'');
 var keys={"alkihc":"ali","alkd5f3":"ali","d5f3alk":"ali","폐암alk조직염색":"ali","alkihc양성":"ali","alk단백질염색":"ali","alkimmunohistochemistryinlungcancer":"ali","alk면역조직화학":"ali","폐암alkihc":"ali","alkd5f3양성":"ali","ros1ihc":"rosi","폐암ros1조직염색":"rosi","ros1ihc양성":"rosi","ros1단백질염색":"rosi","로스원면역염색":"rosi","ros1조직염색양성":"rosi","ros1immunohistochemistryinlungcancer":"rosi","ros1면역조직화학":"rosi","폐암ros1ihc":"rosi","ros1염색양성":"rosi","폐암alk":"alk","폐암alk융합":"alk","alk유전자재배열":"alk","alk":"alk","alk융합":"alk","alk재배열":"alk","에이엘케이":"alk","알크":"alk","폐암ros1융합":"ros","폐암ros1재배열":"ros","로스원유전자융합":"ros","ros1":"ros","로스원":"ros","ros1융합":"ros","ros1재배열":"ros","eml4alk":"eml","eml4::alk":"eml","eml4/alk":"eml","eml4alkfusion":"eml","alk와ros1차이":"compare","alk와ros1검사차이":"compare","alk·ros1검사차이":"compare","alk/ros1검사차이":"compare","alkros1비교":"compare"};
 var tag=Object.prototype.hasOwnProperty.call(keys,literal)?keys[literal]:Object.prototype.hasOwnProperty.call(keys,k)?keys[k]:null;
 if(!tag)return null;
 var rows={
 ali:['폐암 ALK 면역조직화학검사 (ALK IHC)','ALK 단백질을 보는 염색검사예요. 검증된 ALK 염색은 폐암의 ALK 검사에 쓰이지만, EML4 같은 융합 상대 유전자를 직접 읽는 검사는 아니에요.',[['alk-ihc','ALK 염색 뜻과 출처'],['alk-ros1-assay','ROS1 검사와 비교']]],
 rosi:['폐암 ROS1 면역조직화학검사 (ROS1 IHC)','ROS1 단백질을 보는 검사예요. 염색 양성만으로 융합·재배열이 확정되지 않으며, 분자 검사나 FISH 등으로 확인할 수 있어요.',[['ros1-ihc','ROS1 염색 뜻과 출처'],['ros1-fusion','ROS1 융합 뜻']]],
 alk:['ALK, 검사 방법을 함께 확인하세요','ALK 재배열·융합과 ALK 단백질 염색은 보고서에서 서로 다른 방식으로 적힐 수 있어요.',[['alk-overview','ALK 뜻'],['alk-ihc','ALK 단백질 염색'],['eml4-alk','EML4::ALK 융합 예시']]],
 ros:['ROS1, 검사 방법을 함께 확인하세요','ROS1 융합이 확인됐다는 말과 단백질 염색이 양성이라는 말은 달라요.',[['ros1-fusion','ROS1 융합 뜻'],['ros1-ihc','ROS1 단백질 염색']]],
 eml:['EML4::ALK 유전자 융합','EML4와 ALK가 이어진 것을 적는 방식이에요. ALK 단백질 염색과는 다른 결과 표기예요.',[['eml4-alk','EML4::ALK 뜻'],['alk-ihc','ALK 염색과 비교']]],
 compare:['폐암 ALK·ROS1 검사 비교','검증된 ALK 염색과 ROS1 선별 염색은 같은 기준으로 읽지 않아요. 결과지의 검사명과 확인 검사 여부를 보세요.',[['alk-ros1-assay','검사 방법 한 화면에서 비교'],['alk-ihc','ALK IHC'],['ros1-ihc','ROS1 IHC']]]
 };
 var row=rows[tag];return [{h:'<b>'+esc(row[0])+'</b><p>'+esc(row[1])+'</p><div class="links">'+row[2].map(function(r,i){return link('/library/terms/#'+r[0],r[1],i===0)}).join('')+'</div>'}];
}

function metContextReply(t){
 var clean=t.normalize('NFKC').trim().replace(/^용어(?:\s+|\s*[:：]\s*)/,'').replace(/^(?:(?:검사\s*)?결과지에\s*(?:적힌|나온)|진료실에서\s*들은)\s*/,'');
 var literal=norm(clean).replace(/[?？!.。]+$/g,'').replace(/[-‐‑–−]/g,'');
 var k=glossaryQuestionKey(clean).replace(/[-‐‑–−]/g,'');
 var keys={"met":"compare","cmet":"compare","메트":"compare","met검사":"compare","met검사결과비교":"compare","met증폭과과발현차이":"compare","폐암met":"compare","met엑손14":"compare","metexon14":"compare","met엑손14건너뜀":"skip","폐암met엑손14건너뜀":"skip","metex14skipping":"skip","메트14번엑손스키핑":"skip","metex14":"skip","met엑손14건너뛰기":"skip","metexon14skipping":"skip","met엑손14스키핑":"skip","met14skipping":"skip","met증폭":"amp","met유전자증폭":"amp","폐암met증폭":"amp","met복제수증가":"amp","metamplification":"amp","metgeneamplification":"amp","메트유전자증폭":"amp","met증폭검사":"amp","metcopynumbergain":"copy","metihc":"ihc","cmetihc":"ihc","met단백질염색":"ihc","met단백질과발현":"ihc","cmetproteinoverexpression":"ihc","metsp44":"ihc","폐암cmet과발현":"ihc","sp44":"ihc","메트조직염색":"ihc","met과발현":"ihc","metihc양성":"ihc"};
 var tag=Object.prototype.hasOwnProperty.call(keys,literal)?keys[literal]:Object.prototype.hasOwnProperty.call(keys,k)?keys[k]:null;
 if(!tag)return null;
 var rows={
 compare:['MET 엑손 14 건너뜀·증폭·단백질 염색','RNA의 구간, 유전자 복제본 수, 단백질 발현은 서로 다른 결과예요. 결과지에 어느 말이 적혔는지 확인해 보세요.',[['met-test-compare','MET 검사 한 화면에서 비교'],['met-exon14-skipping','엑손 14 건너뜀'],['met-amplification','MET 증폭'],['met-protein-ihc','c-Met 단백질 염색']]],
 skip:['MET 엑손 14 건너뜀 (MET exon 14 skipping)','RNA가 만들어질 때 엑손 14 구간이 빠지는 결과예요. MET 유전자 수가 늘어난 증폭과 달라요.',[['met-exon14-skipping','엑손 14 건너뜀 뜻'],['met-test-compare','MET 검사 종류와 비교']]],
 amp:['MET 유전자 증폭 (MET gene amplification)','검사한 종양에서 MET 유전자 복제본 수가 늘어난 변화예요. 엑손 14 건너뜀이나 단백질 과발현과는 달라요. 복제수 증가라는 문구가 항상 증폭 판정을 뜻하지는 않아요.',[['met-amplification','MET 증폭 뜻과 출처'],['met-test-compare','MET 검사 종류와 비교']]],
 copy:['MET 복제수 증가 (Copy number gain)','복제본 수가 늘어난 표기지만 그 말만으로 검사실 기준에서 증폭으로 판정됐다고 단정하지 않아요. 보고서의 최종 판정을 확인하세요.',[['met-amplification','MET 증폭 뜻과 비교'],['met-test-compare','MET 검사 종류 비교']]],
 ihc:['c-Met 단백질 염색과 과발현','조직의 단백질 발현을 보는 검사예요. SP44는 항체 이름 중 하나이며, 단백질 염색만으로 유전자 증폭이나 엑손 14 건너뜀을 판단하지 않아요.',[['met-protein-ihc','c-Met 염색 뜻과 출처'],['met-test-compare','MET 검사 종류와 비교']]]
 };
 var row=rows[tag];return [{h:'<b>'+esc(row[0])+'</b><p>'+esc(row[1])+'</p><div class="links">'+row[2].map(function(r,i){return link('/library/terms/#'+r[0],r[1],i===0)}).join('')+'</div>'}];
}

function nrg1ContextReply(t){
 var clean=t.normalize('NFKC').trim().replace(/^용어(?:\s+|\s*[:：]\s*)/,'').replace(/^(?:(?:검사\s*)?결과지에\s*(?:적힌|나온)|진료실에서\s*들은)\s*/,'');
 var literal=norm(clean).replace(/[?？!.。]+$/g,'').replace(/[-‐‑–−]/g,'');
 var k=glossaryQuestionKey(clean).replace(/[-‐‑–−]/g,'');
 var keys={"nrg1":"compare","엔알지원":"compare","nrg1검사":"compare","nrg1과her3검사차이":"compare","nrg1과her3차이":"compare","nrg1/her3차이":"compare","nrg1her3비교":"compare","nrg1융합":"fusion","nrg1유전자융합":"fusion","폐암nrg1융합":"fusion","췌장암nrg1융합":"fusion","nrg1fusion":"fusion","neuregulin1genefusion":"fusion","엔알지원융합":"fusion","nrg1genefusion":"fusion","nrg1융합양성":"fusion","뉴레귤린1융합":"fusion","her3단백질발현":"her","her3ihc":"her","her3조직염색":"her","her3proteinexpression":"her","erbb3단백질발현":"her","허쓰리염색":"her","her3ihc양성":"her","her3":"her","erbb3":"her","허쓰리":"her","her3염색":"her","nrg1rna검사":"rna","nrg1rnangs":"rna","nrg1rna융합검사":"rna","nrg1rna시퀀싱":"rna"};
 var tag=Object.prototype.hasOwnProperty.call(keys,literal)?keys[literal]:Object.prototype.hasOwnProperty.call(keys,k)?keys[k]:null;
 if(!tag)return null;
 var rows={
 compare:['NRG1 융합과 HER3 단백질 결과','유전자가 연결된 변화와 단백질이 보인 결과는 달라요. 결과지에 융합, RNA 검사, 조직염색 중 무엇이 적혀 있는지 확인해 보세요.',[['nrg1-her3-compare','NRG1·HER3 검사 비교'],['nrg1-fusion','NRG1 유전자 융합'],['her3-expression','HER3 단백질 발현']]],
 fusion:['NRG1 유전자 융합 (Neuregulin 1 gene fusion)','NRG1 유전자 일부가 다른 유전자와 이어진 변화예요. HER3 염색만으로 그 융합이 확인된 것은 아니에요.',[['nrg1-fusion','NRG1 유전자 융합 뜻과 출처'],['nrg1-her3-compare','HER3 결과와 구분']]],
 her:['HER3 단백질과 ERBB3 유전자','HER3는 ERBB3 유전자가 만드는 단백질이에요. HER3가 염색됐다는 말은 NRG1 융합이나 ERBB3 변이가 검출됐다는 말과 달라요.',[['her3-expression','HER3 발현 뜻과 출처'],['nrg1-her3-compare','NRG1 융합과 구분']]],
 rna:['NRG1 융합을 살피는 RNA 검사','두 유전자가 이어진 형태가 RNA에 나타나는지 볼 수 있는 검사예요. 어떤 검사를 쓸지는 검체와 검사 목적에 따라 달라요.',[['rna-based-ngs','RNA 기반 NGS 뜻'],['nrg1-fusion','NRG1 융합 뜻']]]
 };
 var row=rows[tag];return [{h:'<b>'+esc(row[0])+'</b><p>'+esc(row[1])+'</p><div class="links">'+row[2].map(function(r,i){return link('/library/terms/#'+r[0],r[1],i===0)}).join('')+'</div>'}];
}

function krasContextReply(t){
 var clean=t.normalize('NFKC').trim().replace(/^용어(?:\s+|\s*[:：]\s*)/,'').replace(/^(?:(?:검사\s*)?결과지에\s*(?:적힌|나온)|진료실에서\s*들은)\s*/,'');
 var literal=norm(clean).replace(/[?？!.。]+$/g,'').replace(/[-‐‑–−]/g,'');
 var k=glossaryQuestionKey(clean).replace(/[-‐‑–−]/g,'');
 var keys={"kras":"base","케이라스":"base","k라스":"base","크라스":"base","kras변이":"base","kras검사":"base","krasg12c":"c","k라스g12c":"c","케이라스g12c":"c","g12c":"c","p.gly12cys":"c","krasg12c변이":"c","케이라스지십이씨":"c","krasg12d":"d","k라스g12d":"d","케이라스g12d":"d","g12d":"d","p.gly12asp":"d","krasg12d변이":"d","krasprotooncogenep.gly12aspsubstitution":"d","폐암krasg12c":"lung","대장암krasg12c":"colon","췌장암krasg12d":"pancreas","ras야생형":"wild","대장암ras야생형":"wild","대장암krasnras야생형":"wild","raswildtype":"wild","krasg12c와g12d차이":"compare","krasg12c/g12d":"compare","g12cvsg12d":"compare","g12c와g12d차이":"compare"};
 var tag=Object.prototype.hasOwnProperty.call(keys,literal)?keys[literal]:Object.prototype.hasOwnProperty.call(keys,k)?keys[k]:null;
 if(!tag){
   var contextual=literal.match(/^(폐암|대장암|췌장암)(?:에서)?kras(g12c|g12d)(?:변이|결과|검사)?$/);
   if(contextual){
     var pair=contextual[1]+contextual[2];
     tag=({'폐암g12c':'lung','대장암g12c':'colon','췌장암g12d':'pancreas'})[pair]||null;
   }
 }
 if(!tag)return null;
 var rows={
 base:['KRAS, 변이의 전체 이름을 확인하세요','같은 유전자에도 G12C와 G12D처럼 서로 다른 변화가 있어요. 결과지의 구체적인 표기와 암종을 함께 봐요.',[['kras','KRAS 뜻'],['kras-g12-compare','G12C·G12D 비교']]],
 c:['KRAS G12C (p.Gly12Cys)','KRAS 단백질의 12번째 자리가 글리신에서 시스테인으로 바뀐 변이예요. 암종을 모르면 폐암이나 대장암으로 단정하지 않아요.',[['kras-g12c','G12C 뜻과 출처'],['kras-g12d','G12D와 비교']]],
 d:['KRAS G12D (p.Gly12Asp)','12번째 자리가 글리신에서 아스파르트산으로 바뀐 변이예요. G12C와 다른 변화이며 검사명만으로 치료를 정하지 않아요.',[['kras-g12d','G12D 뜻과 출처'],['kras-g12c','G12C와 비교']]],
 lung:['폐암 KRAS G12C 결과','G12C는 구체적인 변이 이름이에요. 같은 KRAS라도 G12D와 다르며, 폐암 결과지에서 검사한 검체와 전체 표기를 함께 확인하세요.',[['kras-g12c','G12C 뜻'],['/library/faq/lung/stage-pathology/#q70','폐암 결과지 FAQ']]],
 colon:['대장암 KRAS G12C 결과','대장암의 KRAS 변이와 RAS 야생형은 구분해서 봐요. 폐암에서의 치료 정보를 그대로 적용하지 않아요.',[['kras-g12c','G12C 뜻'],['/library/faq/colorectal/stage-pathology/#q70','대장암 RAS 결과지 FAQ']]],
 pancreas:['췌장암 KRAS G12D 결과','G12D는 G12C와 다른 변이예요. G12C 관련 치료 정보가 G12D에도 적용된다고 보지 않아요.',[['kras-g12d','G12D 뜻과 출처'],['/library/faq/pancreas/','췌장암 FAQ 전체 보기']]],
 wild:['대장암의 RAS 야생형 (RAS wild type)','검사 범위 안에서 해당 KRAS·NRAS 변이가 확인되지 않았다는 표기예요. 모든 유전자가 정상이라는 뜻은 아니에요.',[['ras-wild-type','RAS 야생형 뜻'],['/library/faq/colorectal/stage-pathology/#q70','대장암 결과지 FAQ']]],
 compare:['KRAS G12C와 G12D는 다른 변이예요','둘 다 12번째 자리가 바뀌지만 G12C는 시스테인, G12D는 아스파르트산으로 바뀌어요.',[['kras-g12-compare','G12C·G12D 한 화면에서 비교'],['kras-g12c','G12C 뜻'],['kras-g12d','G12D 뜻']]]
 };
 var row=rows[tag];return [{h:'<b>'+esc(row[0])+'</b><p>'+esc(row[1])+'</p><div class="links">'+row[2].map(function(r,i){return link(r[0][0]==='/'?r[0]:'/library/terms/#'+r[0],r[1],i===0)}).join('')+'</div>'}];
}

function brafContextReply(t){
 var clean=t.normalize('NFKC').trim().replace(/^용어(?:\s+|\s*[:：]\s*)/,'').replace(/^(?:(?:검사\s*)?결과지에\s*(?:적힌|나온)|진료실에서\s*들은)\s*/,'');
 var literal=norm(clean).replace(/[?？!.。]+$/g,'').replace(/[-‐‑–−]/g,'');
 var k=glossaryQuestionKey(clean).replace(/[-‐‑–−]/g,'');
 var keys={"대장암브라프비v600":"nv","흑색종브라프v600k":"mk","갑상선암브라프v600e":"thy","braf":"base","braf검사":"base","braf변이":"base","브라프":"base","brafv600":"compare","v600":"compare","brafv600e와v600k차이":"compare","v600e/v600k":"compare","braf변이비교":"compare","brafv600e":"e","브라프v600e":"e","v600e":"e","p.val600glu":"e","브라프브이육백이":"e","brafv600k":"k","v600k":"k","p.val600lys":"k","브라프v600k":"k","brafprotooncogenep.val600lyssubstitution":"k","braf비v600":"nv","braf비v600변이":"nv","brafnonv600":"nv","nonv600brafvariants":"nv","대장암braf비v600":"nv","브라프비v600":"nv","흑색종brafv600e":"me","흑색종braf검사":"me","흑색종brafv600":"me","흑색종brafv600k":"mk","대장암brafv600e":"colon","대장암braf검사":"colon","대장암braf":"colon","갑상선암brafv600e":"thy","갑상선암braf검사":"thy","갑상선암braf":"thy","폐암brafv600e":"lung"};
 var tag=Object.prototype.hasOwnProperty.call(keys,literal)?keys[literal]:Object.prototype.hasOwnProperty.call(keys,k)?keys[k]:null;
 if(!tag)return null;
 var rows={
 base:['BRAF, 변이의 전체 이름을 확인하세요','BRAF 검사에는 여러 종류의 변이 표기가 있어요. V600E, V600K, 비-V600은 같은 결과가 아니에요.',[['braf-gene','BRAF 뜻'],['braf-variant-compare','변이 표기 비교']]],
 compare:['BRAF V600E·V600K·비-V600 구분','V600E와 V600K는 같은 600번째 위치에서 다른 아미노산으로 바뀐 결과이고, 비-V600은 다른 위치의 변이예요.',[['braf-variant-compare','한 화면에서 비교'],['braf-v600e','V600E'],['braf-v600k','V600K'],['braf-non-v600','비-V600']]],
 e:['BRAF V600E (p.Val600Glu)','600번째 자리가 발린에서 글루탐산으로 바뀌었어요. 암종에 따라 이 결과의 활용이 달라요.',[['braf-v600e','V600E 뜻과 출처'],['braf-variant-compare','다른 BRAF 표기와 비교']]],
 k:['BRAF V600K (p.Val600Lys)','600번째 자리가 발린에서 라이신으로 바뀌었어요. V600E와 다른 변이예요.',[['braf-v600k','V600K 뜻과 출처'],['braf-variant-compare','다른 BRAF 표기와 비교']]],
 nv:['BRAF 비-V600 변이 (Non-V600 BRAF variants)','600번째가 아닌 위치에 변이가 있다는 뜻이에요. BRAF 변이가 없다는 말이 아니에요.',[['braf-non-v600','비-V600 뜻과 출처'],['braf-variant-compare','V600과 비교']]],
 me:['흑색종 BRAF 검사 결과','V600E와 V600K는 둘 다 600번째 변화지만 끝 글자가 달라요. 결과지 표기를 확인하세요.',[['braf-v600e','V600E 설명'],['/library/faq/melanoma/stage-pathology/#q37','흑색종 BRAF 검사 FAQ']]],
 mk:['흑색종 BRAF V600K','600번째가 라이신으로 바뀐 변이예요. V600E와 구별해서 기록하세요.',[['braf-v600k','V600K 설명'],['/library/faq/melanoma/stage-pathology/#q37','흑색종 BRAF 검사 FAQ']]],
 colon:['대장암 BRAF 검사 결과','BRAF V600E를 같은 이름으로 보고하더라도 흑색종의 치료 기준을 그대로 적용하지 않아요.',[['braf-v600e','V600E 뜻'],['/library/faq/colorectal/stage-pathology/#q69','대장암 BRAF 결과지 FAQ']]],
 thy:['갑상선암 BRAF 검사 결과','변이 이름과 갑상선암의 조직형을 함께 확인하세요. 다른 암종의 결과 안내와는 구분해요.',[['braf-v600e','V600E 뜻'],['/library/faq/thyroid/','갑상선암 FAQ 전체 보기']]],
 lung:['폐암 BRAF V600E 결과','BRAF 변이의 전체 표기와 암종을 함께 확인하세요.',[['braf-v600e','V600E 뜻'],['/library/faq/lung/stage-pathology/#q70','폐암 검사 결과지 FAQ']]]
 };
 var row=rows[tag];return [{h:'<b>'+esc(row[0])+'</b><p>'+esc(row[1])+'</p><div class="links">'+row[2].map(function(r,i){return link(r[0][0]==='/'?r[0]:'/library/terms/#'+r[0],r[1],i===0)}).join('')+'</div>'}];
}

function retContextReply(t){
 var clean=t.normalize('NFKC').trim().replace(/^용어(?:\s+|\s*[:：]\s*)/,'').replace(/^(?:(?:검사\s*)?결과지에\s*(?:적힌|나온)|진료실에서\s*들은)\s*/,'');
 var literal=norm(clean).replace(/[?？!.。]+$/g,'').replace(/[-‐‑–−]/g,'');
 var k=glossaryQuestionKey(clean).replace(/[-‐‑–−]/g,'');
 var keys={"ret":"compare","렛":"compare","ret검사":"compare","ret변이":"compare","갑상선암ret검사":"compare","ret융합과유전검사차이":"compare","ret융합과변이차이":"compare","ret혈액검사":"compare","폐암ret융합":"lung","갑상선유두암ret융합":"thy","ret융합검사":"fusion","ret융합양성":"fusion","ret융합":"fusion","ret유전자융합":"fusion","ret재배열":"fusion","retgenefusion":"fusion","렛융합":"fusion","수질암종양ret변이":"mtc","갑상선수질암ret변이":"mtc","수질암조직ret":"mtc","수질암종양ret검사":"mtc","retvariantinmedullarythyroidcarcinoma":"mtc","수질암ret변이":"mtc","갑상선수질암종양ret검사":"mtc","ret생식세포유전검사":"germ","ret생식세포검사":"germ","ret유전검사":"germ","ret유전성검사":"germ","수질암ret유전검사":"germ","germlineretgenetictesting":"germ","혈액ret유전검사":"germ","retgermline":"germ","혈액ret생식세포검사":"germ","men2":"men","men2형":"men","다발성내분비종양증2형":"men","multipleendocrineneoplasiatype2":"men","men2유전성":"men","멘투":"men","men2유전자검사":"men","men2ret":"men"};
 var tag=Object.prototype.hasOwnProperty.call(keys,literal)?keys[literal]:Object.prototype.hasOwnProperty.call(keys,k)?keys[k]:null;
 if(!tag)return null;
 var rows={
 compare:['RET 융합·종양 변이·생식세포 유전검사는 달라요','검사 대상과 목적을 확인하세요. 혈액으로 검사했더라도 항상 유전검사인 것은 아니며, 종양 결과만으로 유전성을 단정하지 않아요.',[['ret-test-compare','RET 결과 한 화면 비교'],['ret-fusion','RET 융합'],['ret-tumor-variant','수질암 종양 RET 변이'],['ret-germline','RET 유전검사']]],
 fusion:['RET 유전자 융합 (RET gene fusion)','RET 유전자의 일부가 다른 유전자와 연결된 변화예요. 폐암이나 일부 갑상선암의 종양 검사 결과에 나올 수 있어요. 융합만으로 MEN2를 뜻하지는 않아요.',[['ret-fusion','RET 융합 뜻과 출처'],['ret-test-compare','다른 RET 검사와 비교']]],
 thy:['갑상선 유두암 RET 융합','유두암 종양 검사에서 발견할 수 있는 유전자 연결 변화예요. 수질암의 RET 유전성 검사와는 달라요.',[['ret-fusion','RET 융합 뜻'],['/library/faq/thyroid/','갑상선암 FAQ 전체 보기']]],
 lung:['폐암 RET 유전자 융합','폐암 종양 검사에서 발견할 수 있는 변화예요. 생식세포 유전검사와 결과 해석이 달라요.',[['ret-fusion','RET 융합 뜻'],['/library/faq/lung/stage-pathology/#q70','폐암 검사 결과지 FAQ']]],
 mtc:['갑상선 수질암 종양의 RET 변이','종양 검체에서 확인한 변화예요. 종양 검사 하나로 태어날 때부터 가진 변이인지 알 수는 없어요.',[['ret-tumor-variant','수질암 종양 RET 뜻'],['ret-germline','RET 유전검사와 비교']]],
 germ:['RET 생식세포 유전검사 (Germline RET genetic testing)','태어날 때부터 가진 변이가 있는지 살피는 검사예요. 혈액 액체생검과 목적이 다르며, 결과의 의미는 변이 분류와 유전상담에서 확인해요.',[['ret-germline','RET 생식세포 유전검사 뜻'],['men2','MEN2 뜻']]],
 men:['다발성 내분비 종양증 2형 (Multiple endocrine neoplasia type 2, MEN2)','병적 생식세포 RET 변이와 관련된 유전성 증후군이에요. 종양 검사에 RET가 적혔다는 것만으로 MEN2를 확정하지 않아요.',[['men2','MEN2 뜻과 출처'],['ret-germline','RET 유전검사 뜻']]]
 };
 var row=rows[tag];return [{h:'<b>'+esc(row[0])+'</b><p>'+esc(row[1])+'</p><div class="links">'+row[2].map(function(r,i){return link(r[0][0]==='/'?r[0]:'/library/terms/#'+r[0],r[1],i===0)}).join('')+'</div>'}];
}

function aktPtenContextReply(t){
 var clean=t.normalize('NFKC').trim().replace(/^용어(?:\s+|\s*[:：]\s*)/,'').replace(/^(?:(?:검사\s*)?결과지에\s*(?:적힌|나온)|진료실에서\s*들은)\s*/,'');
 var literal=norm(clean).replace(/[?？!.。]+$/g,'').replace(/[-‐‑–−]/g,'');
 var k=glossaryQuestionKey(clean).replace(/[-‐‑–−]/g,'');
 var keys={"ptenloss":"pten","ptenihcloss":"ihc","ptenproteinloss":"ihc","pik3ca":"pik","pik3ca변이":"pik","유방암pik3ca":"pik","피아이케이쓰리씨에이":"pik","pik3cagenealterationinbreastcancer":"pik","akt1":"akt","akt1변이":"akt","유방암akt1":"akt","에이케이티원":"akt","akt1genealterationinbreastcancer":"akt","pten유전자변이":"dna","pten유전자변화":"dna","유방암pten유전자검사":"dna","pten유전자결실":"dna","ptengenomicalterationinbreastcancer":"dna","pten단백질소실":"ihc","ptenihc":"ihc","유방암pten면역염색":"ihc","pten조직염색소실":"ihc","ptenproteinlossbyimmunohistochemistry":"ihc","유방암pik3ca변이":"pik","pik3ca검사":"pik","유방암akt1변이":"akt","akt1검사":"akt","pten결실":"dna","pten유전자검사":"dna","pten염색소실":"ihc","ptenihc소실":"ihc","유방암pten단백질소실":"ihc","pten":"pten","pten소실":"pten","피티이엔":"pten","pten검사":"pten","pten유전자와단백질차이":"pten","pik3ca/akt1/pten":"all","pik3ca·akt1·pten":"all","pik3caakt1pten검사비교":"all","유방암pik3caakt1pten":"all"};
 var tag=Object.prototype.hasOwnProperty.call(keys,literal)?keys[literal]:Object.prototype.hasOwnProperty.call(keys,k)?keys[k]:null;
 if(!tag)return null;
 var rows={
 all:['유방암 PIK3CA·AKT1·PTEN 검사','세 이름은 서로 다른 유전자예요. 보고서의 변이 이름과 분류, DNA 검사인지 단백질 염색인지를 확인해 보세요.',[['akt-pten-compare','검사 결과 한 화면 비교'],['breast-pik3ca','PIK3CA'],['breast-akt1','AKT1'],['pten-result-compare','PTEN 결과 구분']]],
 pik:['유방암 PIK3CA 유전자 변이','종양 DNA에서 PIK3CA의 변화가 확인됐다는 표기예요. AKT1·PTEN은 별개의 유전자예요.',[['breast-pik3ca','PIK3CA 뜻과 출처'],['akt-pten-compare','다른 결과와 비교']]],
 akt:['유방암 AKT1 유전자 변이','종양 DNA에서 AKT1의 변화가 확인됐다는 표기예요. PIK3CA 변이가 있다는 뜻은 아니에요.',[['breast-akt1','AKT1 뜻과 출처'],['akt-pten-compare','다른 결과와 비교']]],
 pten:['PTEN 소실, 무슨 검사인가요?','DNA 검사에서 확인한 변이·결실인지, 단백질 염색에서 확인한 소실인지 보고서의 검사 방법을 먼저 확인하세요.',[['pten-result-compare','PTEN 결과 비교'],['pten-genomic','PTEN 유전자'],['pten-ihc','PTEN 단백질']]],
 dna:['PTEN 유전자 변화','종양 DNA의 변이나 결실 결과예요. 단백질 발현을 확인하는 조직염색과는 검사 대상이 달라요.',[['pten-genomic','PTEN 유전자 변화 뜻'],['pten-ihc','단백질 소실과 구분']]],
 ihc:['PTEN 단백질 소실','조직염색에서 PTEN 단백질이 보이지 않는 소견을 말해요. 어떤 유전자 변화가 있는지까지 확정하는 검사는 아니에요.',[['pten-ihc','PTEN 단백질 소실 뜻'],['pten-genomic','유전자 변화와 구분']]]
 };
 var row=rows[tag];return [{h:'<b>'+esc(row[0])+'</b><p>'+esc(row[1])+'</p><div class="links">'+row[2].map(function(r,i){return link('/library/terms/#'+r[0],r[1],i===0)}).join('')+'</div>'}];
}

function esr1ContextReply(t){
 var clean=t.normalize('NFKC').trim().replace(/^용어(?:\s+|\s*[:：]\s*)/,'').replace(/^(?:(?:검사\s*)?결과지에\s*(?:적힌|나온)|진료실에서\s*들은)\s*/,'');
 var literal=norm(clean).replace(/[?？!.。]+$/g,'').replace(/[-‐‑–−]/g,'');
 var k=glossaryQuestionKey(clean).replace(/[-‐‑–−]/g,'');
 var keys={"esr1":"esr","esr1변이":"esr","esr1유전자검사":"esr","유방암esr1변이":"esr","이에스알원":"esr","esr1genemutationinbreastcancer":"esr","esr1y537s":"y","y537s":"y","p.tyr537ser":"y","유방암esr1y537s":"y","esr1p.tyr537sersubstitution":"y","esr1d538g":"d","d538g":"d","p.asp538gly":"d","유방암esr1d538g":"d","esr1p.asp538glysubstitution":"d","esr1유전자변이":"esr","유방암esr1":"esr","유방암er양성":"er","er단백질양성":"er","유방암erihc":"er","er양성":"er","유방암er":"er","에스트로겐수용체":"er","erihc":"er","유방암er저양성":"low","er저양성":"low","erlowpositive":"low","er과esr1검사차이":"compare","er와esr1차이":"compare","er과esr1차이":"compare","er양성과esr1변이차이":"compare","er/esr1차이":"compare"};
 var tag=Object.prototype.hasOwnProperty.call(keys,literal)?keys[literal]:Object.prototype.hasOwnProperty.call(keys,k)?keys[k]:null;
 if(!tag)return null;
 var rows={
 compare:['ER 양성과 ESR1 변이는 다른 검사 결과예요','ER 양성은 조직에서 단백질을 본 결과, ESR1 변이는 DNA의 변화를 본 결과예요. 함께 나타날 수 있지만, 한 결과로 다른 결과를 확인할 수는 없어요.',[['er-esr1-compare','두 검사 한 화면에서 비교'],['breast-er-positive','ER 단백질 양성'],['breast-esr1','ESR1 유전자 변이']]],
 esr:['유방암 ESR1 유전자 변이','에스트로겐 수용체를 만드는 유전자의 DNA 변화예요. ER 양성인지 음성인지를 보여 주는 조직염색 결과와는 달라요.',[['breast-esr1','ESR1 변이 뜻과 출처'],['er-esr1-compare','ER 양성과 구분']]],
 er:['ER 양성 (Estrogen receptor positive)','조직에서 에스트로겐 수용체 단백질이 검사의 판독 기준에 따라 확인된 결과예요. ESR1 변이 유무를 뜻하지 않아요.',[['breast-er-positive','ER 뜻과 출처'],['er-esr1-compare','ESR1 변이와 구분']]],
 low:['ER 저양성 (ER-low positive)','조직염색에서 ER 단백질이 낮은 수준으로 확인된 표기예요. ESR1 유전자 변이가 적게 나온다는 뜻은 아니에요.',[['breast-er-low','ER 저양성 뜻'],['er-esr1-compare','ESR1 결과와 비교']]],
 y:['ESR1 Y537S (p.Tyr537Ser)','537번째 아미노산이 티로신에서 세린으로 바뀐 이름이에요. D538G와는 다른 변이예요.',[['esr1-y537s','Y537S 뜻'],['esr1-d538g','D538G와 구분']]],
 d:['ESR1 D538G (p.Asp538Gly)','538번째 아미노산이 아스파르트산에서 글리신으로 바뀐 이름이에요. Y537S와는 다른 변이예요.',[['esr1-d538g','D538G 뜻'],['esr1-y537s','Y537S와 구분']]]
 };
 var row=rows[tag];return [{h:'<b>'+esc(row[0])+'</b><p>'+esc(row[1])+'</p><div class="links">'+row[2].map(function(r,i){return link('/library/terms/#'+r[0],r[1],i===0)}).join('')+'</div>'}];
}

function ki67ContextReply(t){
 var clean=t.normalize('NFKC').trim().replace(/^용어(?:\s+|\s*[:：]\s*)/,'').replace(/^(?:(?:검사\s*)?결과지에\s*(?:적힌|나온)|진료실에서\s*들은)\s*/,'');
 var literal=norm(clean).replace(/[?？!.。]+$/g,'').replace(/[-‐‑–−]/g,'');
 var k=glossaryQuestionKey(clean).replace(/[-‐‑–−]/g,'');
 var keys={"유방암ki67":"ki","유방암ki67증식지수":"ki","ki67수치":"ki","키육십칠":"ki","ki67조직염색":"ki","ki67세포증식":"ki","ki67":"ki","키67":"ki","증식지수":"ki","ki67증식지수":"ki","유방암조직등급":"grade","유방암nottinghamgrade":"grade","nottinghamgrade":"grade","노팅엄등급":"grade","유방암grade3":"grade","nottinghamhistologicgradeinbreastcancer":"grade","유방암조직학적등급":"grade","노팅엄점수":"grade","유방암조직등급3":"grade","유방암병기":"stage","유방암stage":"stage","유방암tnm병기":"stage","유방암해부학적병기":"stage","유방암예후병기":"stage","breastcancerstage":"stage","유방암병기검사":"stage","유방암stage표기":"stage","ki67등급병기비교":"compare","조직등급과병기차이":"compare","유방암등급병기차이":"compare","grade3과stage3차이":"compare","ki67과병기차이":"compare"};
 var tag=Object.prototype.hasOwnProperty.call(keys,literal)?keys[literal]:Object.prototype.hasOwnProperty.call(keys,k)?keys[k]:null;
 if(!tag)return null;
 var rows={
 ki:['Ki-67 증식지수','검사한 조직에서 증식 중인 암세포가 얼마나 보이는지 살피는 지표예요. 이 값 하나로 병기나 치료를 정하지 않아요.',[['ki67','Ki-67 뜻과 출처'],['ki67-grade-stage','조직 등급·병기와 비교']]],
 grade:['유방암 조직학적 등급 (Nottingham grade)','침윤성 유방암 조직의 구조, 세포 핵 모양과 분열 중인 세포를 종합해 매기는 등급이에요. Grade 3은 3기와 같은 말이 아니에요.',[['breast-nottingham-grade','노팅엄 등급 뜻과 출처'],['ki67-grade-stage','병기·Ki-67과 비교']]],
 stage:['유방암 병기 (Breast cancer stage)','종양의 범위와 림프절·원격 전이 등을 바탕으로 정리해요. 유방암 예후 병기에는 등급과 표지자도 반영될 수 있어요.',[['breast-stage','유방암 병기 뜻과 출처'],['ki67-grade-stage','조직 등급과 비교']]],
 compare:['Ki-67·조직 등급·병기는 다른 정보예요','Ki-67은 증식 지표, 등급은 현미경으로 본 조직과 세포의 특징, 병기는 암이 어디까지 진행했는지 등을 보여 줘요.',[['ki67-grade-stage','세 가지 한 화면 비교'],['ki67','Ki-67'],['breast-nottingham-grade','조직 등급'],['breast-stage','병기']]]
 };
 var row=rows[tag];return [{h:'<b>'+esc(row[0])+'</b><p>'+esc(row[1])+'</p><div class="links">'+row[2].map(function(r,i){return link('/library/terms/#'+r[0],r[1],i===0)}).join('')+'</div>'}];
}

function tnmTimingContextReply(t){
 var clean=t.normalize('NFKC').trim().replace(/^용어(?:\s+|\s*[:：]\s*)/,'').replace(/^(?:(?:검사\s*)?결과지에\s*(?:적힌|나온)|진료실에서\s*들은)\s*/,'');
 var literal=norm(clean).replace(/[?？!.。]+$/g,'').replace(/[-‐‑–−]/g,'');
 var k=glossaryQuestionKey(clean).replace(/[-‐‑–−]/g,'');
 var keys={"ctnm":"clinical","임상tnm":"clinical","치료전임상tnm":"clinical","유방암ctnm":"clinical","유방암치료전임상병기":"clinical","clinicaltnmclassification":"clinical","유방암임상병기":"clinical","ctnm병기":"clinical","ptnm":"path","병리tnm":"path","수술후병리tnm":"path","유방암ptnm":"path","유방암수술후병리병기":"path","pathologicaltnmclassification":"path","유방암병리병기":"path","ptnm병기":"path","유방암yp병기":"breast","유방암선행치료후yptnm":"breast","유방암yptnm병리평가":"breast","유방암yptnm":"breast","유방암선행치료후병리병기":"breast","유방암yptypn":"breast","직장암yp병기":"rectal","직장암선행치료후yptnm":"rectal","직장암yptnm병리평가":"rectal","직장암yptnm":"rectal","직장암yptypn":"rectal","yptnm":"choose","yptypn":"choose","yptnm평가":"choose","ctnmptnmyptnm차이":"compare","유방암tnm표기비교":"compare","ctnm과ptnm차이":"compare"};
 var tag=Object.prototype.hasOwnProperty.call(keys,literal)?keys[literal]:Object.prototype.hasOwnProperty.call(keys,k)?keys[k]:null;
 if(!tag)return null;
 var rows={
 clinical:['치료 전 임상 TNM (cTNM)','진찰·영상·조직검사 등으로 치료 전에 평가한 TNM이에요. 수술 조직으로 매긴 병리 평가와는 근거가 달라요.',[['clinical-tnm','cTNM 뜻과 출처'],['tnm-time-compare','pTNM·ypTNM과 비교']]],
 path:['병리 TNM (pTNM)','수술로 제거한 종양과 확인한 림프절 등의 병리 소견을 반영해요. 수술 전 치료를 받았으면 yp로 구분할 수 있어요.',[['pathological-tnm','pTNM 뜻과 출처'],['tnm-time-compare','cTNM·ypTNM과 비교']]],
 breast:['유방암 선행치료 후 병리 평가 (ypTNM)','수술 전 치료를 한 뒤 수술 조직에서 확인된 범위를 적은 결과예요. 처음 진단 때 기록한 임상 TNM과 시점이 달라요.',[['breast-yptnm','유방암 ypTNM 뜻과 FAQ'],['tnm-time-compare','처음 평가와 구분']]],
 rectal:['직장암 선행치료 후 병리 평가 (ypTNM)','수술 전 치료를 한 뒤 직장과 림프절 등 수술 조직에서 확인된 범위를 적은 결과예요. 다른 암의 기준과 혼용하지 않아요.',[['rectal-yptnm','직장암 ypTNM 뜻과 FAQ']]],
 choose:['ypTNM: 선행치료 후 수술 조직을 평가한 표기','유방암과 직장암 등에서 쓰이며 T·N이 뜻하는 구체 기준은 암종별로 달라요.',[['yptnm-choose','암종별 ypTNM 고르기'],['breast-yptnm','유방암 ypTNM'],['rectal-yptnm','직장암 ypTNM']]],
 compare:['cTNM·pTNM·ypTNM의 차이','c는 치료 전 임상 평가, p는 병리 평가, yp는 선행치료 후 수술 조직에서 본 병리 평가예요.',[['tnm-time-compare','TNM 표기 한 화면 비교'],['clinical-tnm','cTNM 뜻'],['pathological-tnm','pTNM 뜻'],['yptnm-choose','암종별 ypTNM']]]
 };
 var row=rows[tag];return [{h:'<b>'+esc(row[0])+'</b><p>'+esc(row[1])+'</p><div class="links">'+row[2].map(function(r,i){return link('/library/terms/#'+r[0],r[1],i===0)}).join('')+'</div>'}];
}

function breastNodeContextReply(t){
 var clean=t.normalize('NFKC').trim().replace(/^용어(?:\s+|\s*[:：]\s*)/,'').replace(/^(?:(?:검사\s*)?결과지에\s*(?:적힌|나온)|진료실에서\s*들은)\s*/,'');
 var literal=norm(clean).replace(/[?？!.。]+$/g,'').replace(/[-‐‑–−]/g,'');
 var k=glossaryQuestionKey(clean).replace(/[-‐‑–−]/g,'');
 var keys={"pn0(i+)":"itc","pn0i+":"itc","ypn0(i+)":"itc","유방암ypn0(i+)":"itc","유방암itc":"itc","유방암림프절고립종양세포":"itc","itc":"itc","유방암림프절itc":"itc","고립종양세포":"itc","유방암pn0(i+)":"itc","isolatedtumorcells":"itc","pn1mi":"micro","ypn1mi":"micro","유방암ypn1mi":"micro","유방암pn1mi미세전이":"micro","유방암림프절마이크로전이":"micro","유방암림프절미세전이":"micro","유방암pn1mi":"micro","감시림프절미세전이":"micro","유방암림프절거대전이":"macro","유방암감시림프절거대전이":"macro","유방암겨드랑이거대전이":"macro","유방암림프절매크로전이":"macro","breastlymphnodemacrometastasis":"macro","lymphnodemacrometastasisinbreastcancer":"macro","유방암거대전이":"macro","유방암macrometastasis":"macro","유방암림프절전이표기비교":"compare","itc와미세전이차이":"compare","유방암itc미세전이거대전이":"compare","pn0(i+)와pn1mi차이":"compare","유방암감시림프절결과비교":"compare"};
 var tag=Object.prototype.hasOwnProperty.call(keys,literal)?keys[literal]:Object.prototype.hasOwnProperty.call(keys,k)?keys[k]:null;
 if(!tag)return null;
 var rows={
 itc:['유방암 림프절 고립 종양세포 (Isolated tumor cells, ITC)','암세포가 낱개나 아주 작은 집단으로 보이는 소견이에요. 유방암 보고서에서 이런 세포만 확인되면 pN0(i+)로 적을 수 있어요. 암세포가 전혀 보이지 않았다는 뜻은 아니에요.',[['breast-node-itc','ITC와 pN0(i+) 뜻'],['breast-node-compare','미세전이·거대전이와 비교']]],
 micro:['유방암 림프절 미세전이 (Micrometastasis)','작은 크기의 암세포 침착을 뜻해요. 유방암에서 미세전이만 확인된 경우 pN1mi로 적을 수 있어요. 이 표기만으로 전체 병기나 추가 치료를 정하지 않아요.',[['breast-node-micro','미세전이와 pN1mi 뜻'],['breast-node-compare','ITC·거대전이와 비교']]],
 macro:['유방암 림프절 거대전이 (Macrometastasis)','주변 림프절의 가장 큰 암세포 침착이 2 mm를 초과한 경우를 말해요. 먼 장기로 퍼진 원격 전이와 같은 말은 아니에요.',[['breast-node-macro','거대전이 뜻과 출처'],['breast-node-compare','ITC·미세전이와 비교']]],
 compare:['유방암 림프절의 ITC·미세전이·거대전이','주변 림프절에 보인 암세포의 크기와 수 등 기준에 따라 구분해요. 소견 하나로 원격 전이·전체 병기·추가 수술을 정하지 않아요.',[['breast-node-compare','표기를 한 화면에서 비교'],['breast-node-itc','ITC'],['breast-node-micro','미세전이'],['breast-node-macro','거대전이']]]
 };
 var row=rows[tag];return [{h:'<b>'+esc(row[0])+'</b><p>'+esc(row[1])+'</p><div class="links">'+row[2].map(function(r,i){return link('/library/terms/#'+r[0],r[1],i===0)}).join('')+'</div>'}];
}
function breastInvasionContextReply(t){
 var clean=t.normalize('NFKC').trim().replace(/^용어(?:\s+|\s*[:：]\s*)/,'').replace(/^(?:(?:검사\s*)?결과지에\s*(?:적힌|나온)|진료실에서\s*들은)\s*/,'');
 var literal=norm(clean).replace(/[?？!.。]+$/g,'').replace(/[-‐‑–−]/g,'');
 var k=glossaryQuestionKey(clean).replace(/[-‐‑–−]/g,'');
 var keys={"ene":"breast-ene","extranodalextension":"breast-ene","림프절피막밖침범":"breast-ene","림프절피막외침범":"breast-ene","림프절밖침범":"breast-ene","림프절외침범":"breast-ene","유방암ene":"breast-ene","유방암림프절피막밖침범":"breast-ene","유방암피막외침범":"breast-ene","breastene":"breast-ene","유방암림프절밖침범":"breast-ene","extranodalextensioninbreastcancer":"breast-ene","유방암lvi":"breast-lvi","유방암림프혈관침범":"breast-lvi","유방암림프혈관침윤":"breast-lvi","유방암림프관혈관침범":"breast-lvi","유방암림프관및혈관침범":"breast-lvi","breastlvi":"breast-lvi","lymphovascularinvasioninbreastcancer":"breast-lvi","유방암lymphovascularinvasion":"breast-lvi","유방암lvi양성":"breast-lvi","enelvi":"breast-ene-lvi","ene와lvi차이":"breast-ene-lvi","enevslvi":"breast-ene-lvi","유방암ene와lvi차이":"breast-ene-lvi","유방암enelvi비교":"breast-ene-lvi","유방암림프절피막밖침범과림프혈관침범차이":"breast-ene-lvi"};
 var tag=Object.prototype.hasOwnProperty.call(keys,literal)?keys[literal]:Object.prototype.hasOwnProperty.call(keys,k)?keys[k]:null;
 if(!tag)return null;
 var rows={"breast-ene":["림프절 피막 밖 침범(ENE) · Extranodal extension","림프절에 전이한 암세포가 림프절을 감싸는 막을 넘어 바로 주변 조직까지 자란 소견이에요. 림프관이나 혈관 안에서 암세포가 보인 림프혈관 침범(LVI)과 다르며, 이 말만으로 먼 장기 전이를 뜻하지 않아요.",[["breast-ene","뜻풀이와 공식 출처"],["breast-ene-lvi","ENE·LVI 차이 한눈에 보기"]]],"breast-lvi":["유방암 림프혈관 침범(LVI) · Lymphovascular invasion in breast cancer","유방암 조직을 현미경으로 봤을 때 림프관이나 혈관 안에 암세포가 보인 소견이에요. 림프절 자체에서 암세포가 확인됐다는 말이 아니에요. 이 소견 하나로 림프절 전이나 원격 전이, 전체 병기를 확정하지 않아요.",[["breast-lvi","뜻풀이와 공식 출처"],["breast-ene-lvi","ENE·LVI 차이 한눈에 보기"]]],"breast-ene-lvi":["림프절 피막 밖 침범과 림프혈관 침범은 달라요","암세포가 보인 장소가 달라요. 두 소견 어느 하나만으로 원격 전이 여부나 전체 병기를 정하지 않아요.",[["breast-ene-lvi","차이 한눈에 보기"],["breast-ene","림프절 피막 밖 침범(ENE)"],["breast-lvi","유방암 림프혈관 침범(LVI)"]]]};
 var row=rows[tag];return [{h:'<b>'+esc(row[0])+'</b><p>'+esc(row[1])+'</p><div class="links">'+row[2].map(function(r,i){return link('/library/terms/#'+r[0],r[1],i===0)}).join('')+'</div>'}];
}
function breastMarginContextReply(t){
 var clean=t.normalize('NFKC').trim().replace(/^용어(?:\s+|\s*[:：]\s*)/,'').replace(/^(?:(?:검사\s*)?결과지에\s*(?:적힌|나온)|진료실에서\s*들은)\s*/,'');
 var literal=norm(clean).replace(/[?？!.。]+$/g,'').replace(/[-‐‑–−]/g,'');
 var k=glossaryQuestionKey(clean).replace(/[-‐‑–−]/g,'');
 var keys={"유방암침윤암절제연":"breast-invasive-margin","침윤암절제연":"breast-invasive-margin","침윤암절제면":"breast-invasive-margin","유방암침윤성암절제연":"breast-invasive-margin","finalmarginstatusforinvasivecarcinoma":"breast-invasive-margin","marginstatusforinvasivecarcinoma":"breast-invasive-margin","유방암침윤암절제연양성":"breast-invasive-margin","유방암침윤암절제연음성":"breast-invasive-margin","유방암침윤암절제연거리":"breast-invasive-margin","유방관상피내암절제연":"breast-dcis-margin","관상피내암절제연":"breast-dcis-margin","관상피내암절제면":"breast-dcis-margin","dcis절제연":"breast-dcis-margin","dcis절제면":"breast-dcis-margin","finalmarginstatusforductalcarcinomainsitu":"breast-dcis-margin","marginstatusfordcis":"breast-dcis-margin","dcis절제연양성":"breast-dcis-margin","dcis절제연거리":"breast-dcis-margin","유방암절제연":"breast-margin-compare","유방암절제면":"breast-margin-compare","유방암절제연양성과음성차이":"breast-margin-compare","유방암침윤암과dcis절제연차이":"breast-margin-compare","침윤암dcis절제연비교":"breast-margin-compare","유방암가까운절제연":"breast-margin-compare"};
 var tag=Object.prototype.hasOwnProperty.call(keys,literal)?keys[literal]:Object.prototype.hasOwnProperty.call(keys,k)?keys[k]:null;
 if(!tag)return null;
 var rows={"breast-invasive-margin":["유방암 침윤암 절제연 · Final margin status for invasive carcinoma","수술로 떼어낸 유방 조직의 최종 가장자리에 침윤암이 닿았는지 나타내는 항목이에요. 병리검사에서는 가장자리에 잉크를 칠해 구분해요. 침윤암이 잉크에 닿았으면 침윤암 절제연 양성, 닿지 않았으면 음성으로 적을 수 있어요. 관상피내암(DCIS) 절제연은 별도로 확인해요.",[["breast-invasive-margin","뜻풀이와 공식 출처"],["breast-margin-compare","절제연 표기 비교"]]],"breast-dcis-margin":["유방 관상피내암(DCIS) 절제연 · Final margin status for ductal carcinoma in situ","유방 조직의 최종 가장자리에 관상피내암(DCIS)이 닿았는지 나타내는 항목이에요. 가장자리의 잉크에 닿았으면 관상피내암 절제연 양성으로 적을 수 있어요. 잉크에 닿지 않고 가까이 있다고 적힌 경우는 양성과 같은 말이 아니에요. 침윤암이 함께 있어도 두 항목을 따로 확인해요.",[["breast-dcis-margin","뜻풀이와 공식 출처"],["breast-margin-compare","절제연 표기 비교"]]],"breast-margin-compare":["침윤암과 관상피내암 절제연은 따로 확인해요","절제연은 수술로 떼어낸 조직의 가장자리예요. 가장자리에 닿았다는 말과 가깝다는 말은 다르고, 거리만으로 재수술 여부를 정하지 않아요.",[["breast-margin-compare","절제연 차이 한눈에 보기"],["breast-invasive-margin","침윤암 절제연"],["breast-dcis-margin","관상피내암(DCIS) 절제연"]]]};
 var row=rows[tag];return [{h:'<b>'+esc(row[0])+'</b><p>'+esc(row[1])+'</p><div class="links">'+row[2].map(function(r,i){return link('/library/terms/#'+r[0],r[1],i===0)}).join('')+'</div>'}];
}
function adcContextReply(t){
 var clean=t.normalize('NFKC').trim().replace(/^용어(?:\s+|\s*[:：]\s*)/,'');
 var k=glossaryQuestionKey(clean).replace(/[-‐‑–−]/g,'');
 var scope='(?:유방암|폐암|전립선암|위암|림프종)?';
 var scan=new RegExp('^'+scope+'(?:(?:mri|확산강조영상)(?:검사)?(?:결과지에(?:나온|적힌))?adc(?:수치|값|맵)?|adc(?:수치|값)?(?:mri|영상))$');
 var drug=new RegExp('^'+scope+'(?:(?:항암제|치료제)adc|adc(?:항암제|치료제|치료)|항체약물접합체(?:adc)?)$');
 var ambiguous=new RegExp('^'+scope+'adc(?:검사|결과)?$');
 var scanLink=link('/library/terms/#adc-mri','MRI · 겉보기 확산계수',true);
 var drugLink=link('/library/terms/#adc-drug','치료제 · 항체약물접합체',true);
 if(scan.test(k)||/^(?:겉보기확산계수|apparentdiffusioncoefficient)$/.test(k)){
   return [{h:'<b>MRI 결과지의 ADC</b><p>영상 검사 용어의 뜻을 확인할 수 있어요. 수치만으로 진단하거나 치료를 결정하지 않아요.</p><div class="links">'+scanLink+'</div>'}];
 }
 if(drug.test(k)||k==='antibodydrugconjugate'){
   return [{h:'<b>치료제 설명의 ADC</b><p>항체약물접합체의 뜻과 관련 교육 자료를 확인해 보세요.</p><div class="links">'+drugLink+'</div>'}];
 }
 if(ambiguous.test(k))return [{h:'<b>ADC가 어디에 적혀 있나요?</b><p>치료제 설명과 MRI 결과지에서 서로 다른 뜻으로 쓰여요.</p><div class="links">'+drugLink+scanLink+'</div>'}];
 return null;
}
function csfContextReply(t){
 var clean=t.normalize('NFKC').trim().replace(/^용어(?:\s+|\s*[:：]\s*)/,'');
 var k=glossaryQuestionKey(clean).replace(/[-‐‑–−]/g,'');
 var fluid=link('/library/terms/#csf-fluid','검사 · 뇌척수액',true);
 var growth=link('/library/terms/#csf-growth','혈구 생성 · 집락자극인자',true);
 if(/^(?:(?:all|pcnsl)?(?:요추천자|뇌척수액)(?:검사)?csf|csf뇌척수액|cerebrospinalfluid)$/.test(k))
   return [{h:'<b>검사 기록의 CSF</b><p>뇌척수액의 뜻을 확인할 수 있어요. 검사 결과는 이 링크만으로 판단할 수 없어요.</p><div class="links">'+fluid+'</div>'}];
 if(/^(?:집락자극인자(?:csf)?|csf집락자극인자|colonystimulatingfactor)$/.test(k))
   return [{h:'<b>혈구 생성 안내의 CSF</b><p>집락자극인자의 뜻과 출처를 확인해 보세요.</p><div class="links">'+growth+'</div>'}];
 if(/^(?:(?:all|pcnsl|급성림프모구백혈병|중추신경계림프종))?csf(?:검사|결과|주사)?$/.test(k))
   return [{h:'<b>CSF가 어디에 적혀 있나요?</b><p>검사와 혈구 생성 안내에서 서로 다른 뜻으로 쓰일 수 있어요. 기록에 적힌 전체 이름과 함께 확인해 주세요.</p><div class="links">'+fluid+growth+'</div>'}];
 return null;
}
function infoRoute(t){
  if(!/^(home|about|mini|faq|biomarkers|map)$/.test(CTX))return null;
  var csf=csfContextReply(t);if(csf)return csf;
  var adc=adcContextReply(t);if(adc)return adc;
  var marker=markerContextReply(t);if(marker)return marker;
  var response=responseContextReply(t);if(response)return response;
  var her2=her2ContextReply(t);if(her2)return her2;
  var msi=msiContextReply(t);if(msi)return msi;
  var egfr=egfrContextReply(t);if(egfr)return egfr;
  var brca=brcaContextReply(t);if(brca)return brca;
  var fraction=fractionContextReply(t);if(fraction)return fraction;
  var quality=ngsQualityContextReply(t);if(quality)return quality;
  var chip=chipContextReply(t);if(chip)return chip;
  var ntrk=ntrkContextReply(t);if(ntrk)return ntrk;
  var alkRos=alkRos1ContextReply(t);if(alkRos)return alkRos;
  var met=metContextReply(t);if(met)return met;
  var nrg1=nrg1ContextReply(t);if(nrg1)return nrg1;
  var kras=krasContextReply(t);if(kras)return kras;
  var braf=brafContextReply(t);if(braf)return braf;
  var ret=retContextReply(t);if(ret)return ret;
  var akt=aktPtenContextReply(t);if(akt)return akt;
  var esr=esr1ContextReply(t);if(esr)return esr;
  var ki=ki67ContextReply(t);if(ki)return ki;
  var tnm=tnmTimingContextReply(t);if(tnm)return tnm;
  var brNode=breastNodeContextReply(t);if(brNode)return brNode;
  var brInvasion=breastInvasionContextReply(t);if(brInvasion)return brInvasion;
  var brMargin=breastMarginContextReply(t);if(brMargin)return brMargin;
  var ct=ctdnaContextReply(t);if(ct)return ct;
  var key=infoKey(t);
  var pc=glossaryQuestionKey(t).replace(/^용어[:：]?/,'');
  var selectedPc=pc.match(/^(?:pc\((췌장암|전립선암)\)|(췌장암|전립선암)\(pc\))(?:faq|안내|자료)?$/);
  if(selectedPc){
    var label=selectedPc[1]||selectedPc[2];
    var slug=label==='췌장암'?'pancreas':'prostate';
    return [{h:'<b>'+esc(label)+' 자료</b><div class="links">'+link('/library/faq/?cancer='+slug,label+' FAQ 열기',true)+'</div>'}];
  }
  if(/^(?:pc|피씨|피시)(?:faq|자주묻는질문|안내|자료|결과지|암종|치료자료)$/.test(pc))key='pc';
  var groups=['치료 과정 용어','수술 용어','부작용 용어'];
  if(key==='전체용어검색'||key==='1000개용어검색'||key==='1100개용어검색'||key==='환자표현검색')return [{h:'<b>암 진료 용어·환자 표현 검색</b><p>환자가 자주 쓰는 표현으로 관련 용어와 자료를 찾을 수 있어요. 증상이나 검사 결과를 판단하는 기능은 아니에요.</p><div class="links">'+link('/library/terms/','전체 용어 검색 열기',true)+'</div>'}];
  if(key==='암종약자')return [{h:'<b>암종 약자 찾기</b><p>진단서에 적힌 약자를 골라 뜻과 자료를 확인하세요.</p><div class="qr">'+['AML','ALL','CML','CLL','NSCLC','SCLC','TNBC','GBM','DLBCL','PCNSL','LC/BC'].map(function(k){return q(k)}).join('')+'</div>'}];
  if(key==='암용어찾기')return [{h:'<b>암 용어 찾기</b><p>결과지나 진료실에서 들은 말을 입력하거나 아래에서 골라 보세요.</p><div class="links">'+link('/library/terms/','전체 용어 검색 열기',true)+'</div><div class="qr">'+groups.concat(['암종 약자','Ki-67','EGFR','K라스','PC','AML','CML','LC/BC','선행요법','보조요법','ADC','CINV','CTCAE']).map(function(k){return q(k)}).join('')+'</div>'}];
  var group=groups.find(function(g){return key===norm(g)});
  if(group)return [{h:'<b>'+esc(group)+'</b><p>뜻과 관련 자료를 확인할 용어를 고르세요. 지금 겪는 증상에 대한 판단은 하지 않아요.</p><div class="qr">'+educationTerms.filter(function(e){return e[0]===group}).map(function(e){return q(e[1],'용어 '+e[1])}).join('')+'</div>'}];
  var prefixed=t.normalize('NFKC').match(/^용어(?:\s+|\s*[:：]\s*)(.+)$/);
  var isDefinition=!!prefixed||key!==norm(t.normalize('NFKC')).replace(/[?？!.。]+$/g,'')&&/(?:뜻을알려주세요|뜻을알려줘|뜻이뭐예요|뜻이뭐야|뜻|무슨뜻인가요|무슨뜻|이란|란|뭐예요|뭔가요)[?？!.。]*$/.test(norm(t));
  if(prefixed)key=infoKey(prefixed[1]);
  var item=educationTerms.find(function(e){return (!e[4]||isDefinition)&&e[2].some(function(k){return norm(k)===key})});
  if(item)return [{h:'<b>'+esc(item[1])+'</b><p class="sm">교육용 참고 자료예요. 내 증상이나 검사 결과의 판단을 대신하지 않아요.</p><div class="links">'+glossaryTermLink(item[1])+item[3].map(function(r){return link(r[0],r[1],false)}).join('')+'</div>'}];
  // Resolve only explicit resource commands for cancers with a dedicated guide.
  var dc=norm(t.normalize('NFKC')).replace(/[?？!.。]+$/g,'').match(/^(aml|all|cml)(faq|자주묻는질문|첫30일(?:책|안내)?)$/);
  if(dc){
    var fixed=infoRoutes.find(function(r){return r[0][0]===dc[1]});
    var slot=/^(faq|자주묻는질문)$/.test(dc[2])?1:0;
    var resource=fixed[2][slot];
    return [{h:'<b>'+esc(resource[1])+'</b><div class="links">'+link(resource[0],resource[1],true)+'</div>'}];
  }
  var code=diagnosisGlossaryCode(t);
  var row=infoRoutes.find(function(r){return r[0].some(function(a){return key===norm(a)})});
  if(!row&&code)row=infoRoutes.find(function(r){return r[0][0]===code});
  if(!row){
    if(!code)return glossaryOnlyReply(t);
    return [{h:'<b>'+esc(diagnosisGlossaryLabels[code])+'</b><p>약자의 뜻과 자료를 볼 수 있어요. 진료기록의 전체 이름도 함께 확인해 주세요.</p><div class="links">'+diagnosisGlossaryLink(code)+'</div>'}];
  }
  var glossaryLink=diagnosisGlossaryLink(code)||glossaryTermLink(row[0][0]==='pc'?'PC':row[1]);
  return [{h:'<b>'+esc(row[1])+'</b><div class="links">'+glossaryLink+row[2].map(function(a,i){
    return a[0]?link(a[0],a[1],i===0&&/^(aml|cml|all)$/.test(row[0][0])):link('https://www.cancer.gov/publications/dictionaries/cancer-terms/def/'+a[1],(a[2]?a[2]+' · ':'')+'미국 국립암연구소 (영문)',false);
  }).join('')+'</div>'}];
}

/* Local, exact resource aliases. No query is sent to translation services or copied into URLs. */
var internationalCancer=[
 ['lung','02','lung cancer','肺がん|肺癌','肺癌','肺癌'],
 ['breast','01','breast cancer','乳がん|乳癌','乳腺癌','乳癌|乳腺癌'],
 ['stomach','03','stomach cancer|gastric cancer','胃がん|胃癌','胃癌','胃癌'],
 ['colorectal','04','colorectal cancer','大腸がん|大腸癌','结直肠癌|大肠癌','大腸癌|結直腸癌'],
 ['prostate','07','prostate cancer','前立腺がん|前立腺癌','前列腺癌','攝護腺癌|前列腺癌'],
 ['pancreas','08','pancreatic cancer','膵臓がん|膵がん|膵癌','胰腺癌','胰臟癌|胰腺癌'],
 ['aml','25','acute myeloid leukemia|acute myeloid leukaemia','急性骨髄性白血病','急性髓系白血病','急性骨髓性白血病'],
 ['cml','27','chronic myeloid leukemia|chronic myeloid leukaemia','慢性骨髄性白血病','慢性髓系白血病','慢性骨髓性白血病'],
 ["thyroid","05","thyroid cancer","甲状腺がん|甲状腺癌","甲状腺癌","甲狀腺癌"],
 ["kidney","06","kidney cancer","腎がん|腎臓がん","肾癌|肾脏癌","腎癌|腎臟癌"],
 ["biliary","09","biliary tract cancer|gallbladder cancer|bile duct cancer|cholangiocarcinoma","胆道がん|胆管がん|胆のうがん","胆道癌|胆管癌|胆囊癌","膽道癌|膽管癌|膽囊癌"],
 ["liver","10","liver cancer","肝がん|肝臓がん","肝癌","肝癌"],
 ["lymphoma","11","lymphoma","リンパ腫|悪性リンパ腫","淋巴瘤","淋巴瘤"],
 ["cervical","12","cervical cancer","子宮頸がん|子宮頸癌","宫颈癌|子宫颈癌","子宮頸癌"],
 ["ovarian","13","ovarian cancer","卵巣がん|卵巣癌","卵巢癌","卵巢癌"],
 ["endometrial","14","endometrial cancer","子宮体がん|子宮内膜がん","子宫内膜癌","子宮內膜癌"],
 ["esophageal","15","esophageal cancer|oesophageal cancer","食道がん|食道癌","食管癌|食道癌","食道癌"],
 ["bladder","16","bladder cancer","膀胱がん|膀胱癌","膀胱癌","膀胱癌"],
 ["testicular","17","testicular cancer","精巣がん|精巣腫瘍","睾丸癌","睪丸癌"],
 ["oral","18","oral cancer|oral cavity cancer","口腔がん|口腔癌","口腔癌","口腔癌"],
 ["laryngeal","19","laryngeal cancer|larynx cancer","喉頭がん|喉頭癌","喉癌|喉头癌","喉癌|喉頭癌"],
 ["nasopharyngeal","20","nasopharyngeal cancer|nasopharyngeal carcinoma","上咽頭がん|上咽頭癌","鼻咽癌","鼻咽癌"],
 ["melanoma","21","melanoma|malignant melanoma","悪性黒色腫|メラノーマ","恶性黑色素瘤|黑色素瘤","惡性黑色素瘤|黑色素瘤"],
 ["sarcoma","22","soft tissue sarcoma","軟部肉腫","软组织肉瘤","軟組織肉瘤"],
 ["brain","23","adult malignant brain tumor|adult malignant brain tumour|adult malignant brain tumors|adult malignant brain tumours","成人悪性脳腫瘍|成人の悪性脳腫瘍","成人恶性脑肿瘤","成人惡性腦瘤|成人惡性腦腫瘤"],
 ["myeloma","24","multiple myeloma","多発性骨髄腫","多发性骨髓瘤","多發性骨髓瘤"],
 ["all","26","acute lymphoblastic leukemia|acute lymphoblastic leukaemia","急性リンパ性白血病|急性リンパ芽球性白血病","急性淋巴细胞白血病","急性淋巴性白血病|急性淋巴細胞白血病"],
 ["hodgkin","28","hodgkin lymphoma|hodgkin's lymphoma","ホジキンリンパ腫","霍奇金淋巴瘤","霍奇金淋巴瘤|何杰金氏淋巴瘤"],
 ["pcnsl","29","primary central nervous system lymphoma|primary cns lymphoma","中枢神経系原発リンパ腫|原発性中枢神経系リンパ腫","原发性中枢神经系统淋巴瘤","原發性中樞神經系統淋巴瘤"],
 ["cup","30","cancer of unknown primary|carcinoma of unknown primary","原発不明がん|原発不明癌","原发灶不明癌|原发部位不明癌","原發部位不明癌|原發不明癌"]
];
var internationalTerms=[
 ['neoadjuvant','neoadjuvant therapy','術前補助療法|ネオアジュバント療法','新辅助治疗','新輔助治療'],
 ['adjuvant','adjuvant therapy','術後補助療法|アジュバント療法','术后辅助治疗','術後輔助治療'],
 ['supportive-care','supportive care','支持療法','支持治疗','支持治療'],
 ['ki67','ki-67|ki67','ki-67','ki-67','ki-67'],
 ['kras','kras','kras','kras','kras'],
 ['egfr-l858r','egfr l858r','egfr l858r','egfr l858r','egfr l858r']
];
var internationalUI={
  en:['Related resources','FAQ','First 30 Days guide','Glossary','The linked material is currently in Korean. For general information, not medical advice.','Try a cancer name or a medical term. This search cannot assess symptoms. If this is urgent, contact local emergency services.'],
  ja:['関連資料','よくある質問','診断後最初の30日ガイド','用語集','リンク先は現在韓国語です。参考情報であり、診療に代わるものではありません。','がんの名前や医療用語で検索してください。この検索では症状を判断できません。緊急時は現地の救急サービスに連絡してください。'],
  'zh-Hans':['相关资料','常见问题','确诊后前30天指南','术语表','链接内容目前为韩语，仅供参考，不能代替医疗建议。','请尝试输入癌症名称或医学术语。本搜索无法判断症状。如遇紧急情况，请联系当地急救部门。'],
  'zh-Hant':['相關資料','常見問題','確診後前30天指南','術語表','連結內容目前為韓文，僅供參考，不能取代醫療建議。','請嘗試輸入癌症名稱或醫學用語。本搜尋無法判斷症狀。如遇緊急情況，請聯絡當地緊急救護服務。']
};
/* This is a search tool, not a triage tool. Do not assume country from language. */
function i18nUrgent(q,lang){
  if(lang==='en'&&/\b(?:can(?:not|'t) breathe|severe (?:chest pain|shortness of breath)|uncontrolled bleeding|won't stop bleeding)\b/.test(q))
    return 'If this is happening now, call your local emergency number immediately. Do not wait for a chatbot response.';
  if(lang==='ja'&&/息ができない|呼吸ができない|強い胸の痛み|出血が止まらない/.test(q))
    return '今この症状がある場合は、チャットの返答を待たず、現地の救急番号にすぐ連絡してください。';
  if(/^(?:zh-Hans|zh-Hant)$/.test(lang)&&/无法呼吸|無法呼吸|呼吸不了|喘不过气|喘不過氣|出血不止|剧烈胸痛|劇烈胸痛/.test(q))
    return lang==='zh-Hant'?'如果現在有這些症狀，請立刻撥打當地緊急救護電話，不要等待聊天機器人的回覆。':'如果现在有这些症状，请立即拨打当地急救电话，不要等待聊天机器人的回复。';
  return '';
}
// Exact navigation labels only; do not infer a medical term from a symptom report.
var internationalPilotLabels={"BASE-014":{"en":"Neoadjuvant therapy","ja":"術前補助療法","zh-Hans":"新辅助治疗","zh-Hant":"新輔助治療"},"BASE-015":{"en":"Postoperative adjuvant therapy","ja":"術後補助療法","zh-Hans":"术后辅助治疗","zh-Hant":"術後輔助治療"},"BASE-045":{"en":"Supportive care","ja":"支持療法","zh-Hans":"支持治疗","zh-Hant":"支持治療"},"BASE-050":{"en":"Implantable venous access port","ja":"皮下埋め込み型静脈ポート","zh-Hans":"植入式静脉输液港","zh-Hant":"植入式靜脈輸液港"},"CARE-048":{"en":"Oral mucositis","ja":"口腔粘膜炎","zh-Hans":"口腔黏膜炎","zh-Hant":"口腔黏膜炎"},"CARE-084":{"en":"Peripheral neuropathy","ja":"末梢神経障害","zh-Hans":"周围神经病变","zh-Hant":"周邊神經病變"},"CARE-176":{"en":"Lymphedema","ja":"リンパ浮腫","zh-Hans":"淋巴水肿","zh-Hant":"淋巴水腫"},"CARE-104":{"en":"Cancer-related fatigue","ja":"がん関連倦怠感","zh-Hans":"癌因性疲乏","zh-Hant":"癌症相關疲憊"},"BASE-001":{"en":"Ki-67 proliferation index","ja":"Ki-67増殖指数","zh-Hans":"Ki-67增殖指数","zh-Hant":"Ki-67增殖指數"},"LNG-003":{"en":"EGFR L858R variant","ja":"EGFR L858R変異","zh-Hans":"EGFR L858R变异","zh-Hant":"EGFR L858R變異"},"SURV-011":{"en":"Integrated support for cancer survivors","ja":"がんサバイバーへの包括的支援","zh-Hans":"癌症幸存者综合支持","zh-Hant":"癌症存活者整合支持"},"SCH-005":{"en":"Cycle and day notation in chemotherapy schedules","ja":"抗がん薬治療スケジュールのサイクル・日数表記","zh-Hans":"化疗日程中的周期与日期标记","zh-Hant":"化療時程中的週期與天數標記"},"BASE-009":{"en":"Next-generation sequencing","ja":"次世代シーケンシング","zh-Hans":"下一代测序","zh-Hant":"次世代定序"},"BASE-011":{"en":"Prostate-specific antigen","ja":"前立腺特異抗原","zh-Hans":"前列腺特异性抗原","zh-Hant":"前列腺特異抗原"},"BASE-012":{"en":"Tumor mutational burden","ja":"腫瘍遺伝子変異量","zh-Hans":"肿瘤突变负荷","zh-Hant":"腫瘤突變負荷"},"BASE-018":{"en":"Induction therapy","ja":"導入療法","zh-Hans":"诱导治疗","zh-Hant":"誘導治療"},"BASE-019":{"en":"Consolidation therapy","ja":"地固め療法","zh-Hans":"巩固治疗","zh-Hant":"鞏固治療"},"BASE-020":{"en":"Maintenance therapy","ja":"維持療法","zh-Hans":"维持治疗","zh-Hant":"維持治療"},"BASE-021":{"en":"First-line therapy","ja":"一次治療","zh-Hans":"一线治疗","zh-Hant":"第一線治療"},"BASE-022":{"en":"Second-line therapy","ja":"二次治療","zh-Hans":"二线治疗","zh-Hant":"第二線治療"},"BASE-028":{"en":"Targeted therapy","ja":"分子標的治療","zh-Hans":"靶向治疗","zh-Hant":"標靶治療"},"BASE-029":{"en":"Immunotherapy","ja":"免疫療法","zh-Hans":"免疫治疗","zh-Hant":"免疫治療"},"BASE-030":{"en":"Radiation therapy","ja":"放射線治療","zh-Hans":"放射治疗","zh-Hant":"放射治療"},"BASE-035":{"en":"Remission","ja":"寛解","zh-Hans":"缓解","zh-Hant":"緩解"},"BASE-036":{"en":"Complete response","ja":"完全奏効","zh-Hans":"完全缓解","zh-Hant":"完全緩解"},"BASE-037":{"en":"Partial response","ja":"部分奏効","zh-Hans":"部分缓解","zh-Hant":"部分緩解"},"BASE-038":{"en":"Stable disease","ja":"病勢安定","zh-Hans":"疾病稳定","zh-Hant":"疾病穩定"},"BASE-039":{"en":"Progressive disease","ja":"病勢進行","zh-Hans":"疾病进展","zh-Hant":"疾病進展"},"BASE-040":{"en":"Pathologic complete response","ja":"病理学的完全奏効","zh-Hans":"病理完全缓解","zh-Hant":"病理完全緩解"},"BASE-041":{"en":"Cancer recurrence","ja":"がんの再発","zh-Hans":"癌症复发","zh-Hant":"癌症復發"},"BASE-042":{"en":"Metastasis","ja":"がんの転移","zh-Hans":"癌症转移","zh-Hant":"癌症轉移"},"DX-001":{"en":"Cancer stage","ja":"がんの病期","zh-Hans":"癌症分期","zh-Hant":"癌症分期"},"DX-003":{"en":"Histologic grade","ja":"組織学的グレード","zh-Hans":"组织学分级","zh-Hant":"組織學分級"},"DX-006":{"en":"Sentinel lymph node biopsy","ja":"センチネルリンパ節生検","zh-Hans":"前哨淋巴结活检","zh-Hant":"前哨淋巴結切片檢查"},"DX-007":{"en":"Liquid biopsy","ja":"リキッドバイオプシー","zh-Hans":"液体活检","zh-Hant":"液態切片"},"DX-019":{"en":"Pathology report","ja":"病理診断報告書","zh-Hans":"病理报告","zh-Hant":"病理報告"},"LAB-001":{"en":"Complete blood count","ja":"全血球計算","zh-Hans":"全血细胞计数","zh-Hant":"全血球計數"},"LAB-002":{"en":"Complete blood count with differential","ja":"白血球分画付き全血球計算","zh-Hans":"全血细胞计数及白细胞分类","zh-Hant":"全血球計數與白血球分類"},"LAB-003":{"en":"Hemoglobin","ja":"ヘモグロビン","zh-Hans":"血红蛋白","zh-Hant":"血紅素"},"LAB-004":{"en":"Platelet count","ja":"血小板数","zh-Hans":"血小板计数","zh-Hant":"血小板計數"},"LAB-005":{"en":"Pancytopenia","ja":"汎血球減少症","zh-Hans":"全血细胞减少症","zh-Hant":"全血球減少症"},"LAB-006":{"en":"Creatinine","ja":"クレアチニン","zh-Hans":"肌酐","zh-Hant":"肌酸酐"},"LAB-007":{"en":"Estimated glomerular filtration rate","ja":"推算糸球体ろ過量","zh-Hans":"估算肾小球滤过率","zh-Hant":"估算腎絲球過濾率"},"LAB-008":{"en":"Blood urea nitrogen","ja":"血中尿素窒素","zh-Hans":"血尿素氮","zh-Hant":"血中尿素氮"},"LAB-009":{"en":"Liver function tests","ja":"肝機能検査","zh-Hans":"肝功能检查","zh-Hant":"肝功能檢查"},"LAB-010":{"en":"Alanine aminotransferase","ja":"アラニンアミノトランスフェラーゼ","zh-Hans":"丙氨酸氨基转移酶","zh-Hant":"丙胺酸轉胺酶"},"LAB-011":{"en":"Aspartate aminotransferase","ja":"アスパラギン酸アミノトランスフェラーゼ","zh-Hans":"天冬氨酸氨基转移酶","zh-Hant":"天門冬胺酸轉胺酶"},"LAB-012":{"en":"Bilirubin","ja":"ビリルビン","zh-Hans":"胆红素","zh-Hant":"膽紅素"},"LAB-013":{"en":"Electrolyte panel","ja":"電解質検査","zh-Hans":"电解质检查","zh-Hant":"電解質檢查"},"LAB-014":{"en":"C-reactive protein","ja":"C反応性タンパク質","zh-Hans":"C反应蛋白","zh-Hant":"C反應蛋白"},"LAB-015":{"en":"Albumin","ja":"アルブミン","zh-Hans":"白蛋白","zh-Hant":"白蛋白"},"CARE-005":{"en":"Myelosuppression","ja":"骨髄抑制","zh-Hans":"骨髓抑制","zh-Hant":"骨髓抑制"},"CARE-008":{"en":"Anemia","ja":"貧血","zh-Hans":"贫血","zh-Hant":"貧血"},"CARE-010":{"en":"Thrombocytopenia","ja":"血小板減少症","zh-Hans":"血小板减少症","zh-Hant":"血小板減少症"},"CARE-037":{"en":"Diarrhea","ja":"下痢","zh-Hans":"腹泻","zh-Hant":"腹瀉"},"CARE-038":{"en":"Constipation","ja":"便秘","zh-Hans":"便秘","zh-Hant":"便秘"},"CARE-069":{"en":"Alopecia","ja":"脱毛","zh-Hans":"脱发","zh-Hant":"掉髮"},"BASE-047":{"en":"Neutropenia","ja":"好中球減少症","zh-Hans":"中性粒细胞减少症","zh-Hant":"嗜中性白血球減少症"},"BASE-048":{"en":"Absolute neutrophil count","ja":"好中球絶対数","zh-Hans":"中性粒细胞绝对计数","zh-Hant":"嗜中性白血球絕對計數"},"BASE-049":{"en":"Febrile neutropenia","ja":"発熱性好中球減少症","zh-Hans":"发热性中性粒细胞减少症","zh-Hant":"發燒性嗜中性白血球減少症"},"BASE-052":{"en":"Biopsy","ja":"生検","zh-Hans":"活检","zh-Hant":"切片檢查"},"BASE-053":{"en":"Germline variant","ja":"生殖細胞系列変異","zh-Hans":"种系变异","zh-Hant":"生殖細胞變異"},"BASE-054":{"en":"Somatic variant","ja":"体細胞変異","zh-Hans":"体细胞变异","zh-Hant":"體細胞變異"},"DX-004":{"en":"Surgical margin","ja":"切除断端","zh-Hans":"手术切缘","zh-Hant":"手術切緣"},"DX-005":{"en":"Lymph node","ja":"リンパ節","zh-Hans":"淋巴结","zh-Hant":"淋巴結"},"DX-008":{"en":"Circulating tumor DNA","ja":"循環腫瘍DNA","zh-Hans":"循环肿瘤DNA","zh-Hant":"循環腫瘤DNA"},"DX-009":{"en":"Tumor marker","ja":"腫瘍マーカー","zh-Hans":"肿瘤标志物","zh-Hant":"腫瘤標記"},"DX-010":{"en":"Immunohistochemistry","ja":"免疫組織化学検査","zh-Hans":"免疫组织化学检查","zh-Hant":"免疫組織化學染色"},"DX-011":{"en":"Fluorescence in situ hybridization","ja":"蛍光in situハイブリダイゼーション","zh-Hans":"荧光原位杂交","zh-Hant":"螢光原位雜交"},"DX-012":{"en":"Computed tomography","ja":"コンピュータ断層撮影","zh-Hans":"计算机断层扫描","zh-Hant":"電腦斷層掃描"},"DX-013":{"en":"Magnetic resonance imaging","ja":"磁気共鳴画像法","zh-Hans":"磁共振成像","zh-Hant":"磁振造影"},"DX-014":{"en":"Positron emission tomography","ja":"陽電子放出断層撮影","zh-Hans":"正电子发射断层成像","zh-Hant":"正子斷層掃描"},"DX-015":{"en":"PET-CT scan","ja":"PET-CT検査","zh-Hans":"PET-CT检查","zh-Hant":"PET-CT檢查"},"DX-018":{"en":"Biomarker testing","ja":"バイオマーカー検査","zh-Hans":"生物标志物检测","zh-Hant":"生物標記檢測"},"SAFE-001":{"en":"Adverse event","ja":"有害事象","zh-Hans":"不良事件","zh-Hant":"不良事件"},"SAFE-002":{"en":"Adverse drug reaction","ja":"薬物有害反応","zh-Hans":"药品不良反应","zh-Hant":"藥品不良反應"},"SAFE-003":{"en":"Serious adverse event","ja":"重篤な有害事象","zh-Hans":"严重不良事件","zh-Hant":"嚴重不良事件"},"SCH-001":{"en":"Line of therapy","ja":"治療ライン","zh-Hans":"治疗线次","zh-Hant":"治療線別"},"SCH-004":{"en":"Chemotherapy regimen","ja":"化学療法レジメン","zh-Hans":"化疗方案","zh-Hant":"化療方案"},"SCH-006":{"en":"Planned treatment break","ja":"計画的な治療休止","zh-Hans":"计划性治疗暂停","zh-Hant":"計畫性治療暫停"},"SCH-007":{"en":"Treatment delay","ja":"治療延期","zh-Hans":"治疗推迟","zh-Hant":"治療延後"},"SCH-008":{"en":"Chemotherapy dose reduction","ja":"抗がん薬の減量","zh-Hans":"化疗剂量减少","zh-Hant":"化療劑量調降"},"SCH-009":{"en":"Intravenous infusion","ja":"点滴静注","zh-Hans":"静脉输注","zh-Hant":"靜脈輸注"},"SCH-010":{"en":"Continuous infusion","ja":"持続注入","zh-Hans":"持续输注","zh-Hant":"持續輸注"},"SCH-011":{"en":"Oral chemotherapy","ja":"経口化学療法","zh-Hans":"口服化疗","zh-Hant":"口服化療"},"SCH-012":{"en":"Dose-dense chemotherapy","ja":"用量密度を高めた化学療法","zh-Hans":"剂量密集化疗","zh-Hant":"劑量密集化療"},"SCH-013":{"en":"Chemotherapy treatment schedule","ja":"抗がん薬治療スケジュール","zh-Hans":"化疗日程","zh-Hant":"化療時程"},"BASE-017":{"en":"Perioperative therapy","ja":"周術期治療","zh-Hans":"围手术期治疗","zh-Hant":"圍手術期治療"},"BASE-023":{"en":"Salvage therapy","ja":"救援療法","zh-Hans":"挽救治疗","zh-Hant":"救援治療"},"BASE-024":{"en":"Treatment cycle","ja":"治療サイクル","zh-Hans":"治疗周期","zh-Hant":"治療週期"},"BASE-025":{"en":"Concurrent chemoradiotherapy","ja":"同時併用化学放射線療法","zh-Hans":"同步放化疗","zh-Hant":"同步化學放射治療"},"BASE-026":{"en":"Chemoradiation","ja":"化学放射線療法","zh-Hans":"放化疗","zh-Hant":"化學放射治療"},"BASE-027":{"en":"Cytotoxic chemotherapy","ja":"細胞傷害性化学療法","zh-Hans":"细胞毒性化疗","zh-Hant":"細胞毒性化療"},"BASE-031":{"en":"Endocrine therapy","ja":"内分泌療法","zh-Hans":"内分泌治疗","zh-Hant":"內分泌治療"},"BASE-032":{"en":"Combination therapy","ja":"併用療法","zh-Hans":"联合治疗","zh-Hant":"合併治療"},"BASE-033":{"en":"Monotherapy","ja":"単剤療法","zh-Hans":"单药治疗","zh-Hant":"單藥治療"},"BASE-034":{"en":"Systemic therapy","ja":"全身療法","zh-Hans":"全身治疗","zh-Hant":"全身性治療"},"BASE-043":{"en":"Refractory cancer","ja":"難治性のがん","zh-Hans":"难治性癌症","zh-Hant":"難治性癌症"},"BASE-044":{"en":"Measurable residual disease","ja":"測定可能残存病変","zh-Hans":"可测量残留病灶","zh-Hant":"可測量殘存疾病"},"BASE-046":{"en":"Palliative care","ja":"緩和ケア","zh-Hans":"姑息治疗","zh-Hant":"緩和醫療"},"BASE-051":{"en":"Ostomy","ja":"ストーマ","zh-Hans":"造口","zh-Hant":"造口"},"BASE-055":{"en":"Performance status","ja":"全身状態の評価","zh-Hans":"体能状态评分","zh-Hant":"體能狀態評分"},"BASE-002":{"en":"Epidermal growth factor receptor","ja":"上皮成長因子受容体","zh-Hans":"表皮生长因子受体","zh-Hant":"表皮生長因子受體"},"BASE-004":{"en":"Human epidermal growth factor receptor 2","ja":"ヒト上皮成長因子受容体2","zh-Hans":"人表皮生长因子受体2","zh-Hant":"人類表皮生長因子受體2"},"BASE-005":{"en":"Programmed death ligand 1","ja":"プログラム細胞死リガンド1","zh-Hans":"程序性死亡配体1","zh-Hant":"程式性細胞死亡配體1"},"BASE-006":{"en":"BRCA1 and BRCA2 genes","ja":"BRCA1・BRCA2遺伝子","zh-Hans":"BRCA1和BRCA2基因","zh-Hant":"BRCA1與BRCA2基因"},"BASE-007":{"en":"Microsatellite instability and mismatch repair deficiency","ja":"マイクロサテライト不安定性とミスマッチ修復欠損","zh-Hans":"微卫星不稳定性与错配修复缺陷","zh-Hant":"微衛星不穩定與錯配修復缺陷"},"BASE-008":{"en":"Anaplastic lymphoma kinase","ja":"未分化リンパ腫キナーゼ","zh-Hans":"间变性淋巴瘤激酶","zh-Hant":"間變性淋巴瘤激酶"},"LNG-001":{"en":"Driver alteration in lung cancer","ja":"肺がんのドライバー遺伝子異常","zh-Hans":"肺癌驱动基因改变","zh-Hant":"肺癌驅動基因變化"},"LNG-002":{"en":"EGFR exon 19 deletion","ja":"EGFRエクソン19欠失","zh-Hans":"EGFR外显子19缺失","zh-Hant":"EGFR外顯子19缺失"},"LNG-004":{"en":"EGFR exon 20 insertion","ja":"EGFRエクソン20挿入","zh-Hans":"EGFR外显子20插入","zh-Hant":"EGFR外顯子20插入"},"LNG-005":{"en":"EGFR T790M variant","ja":"EGFR T790M変異","zh-Hans":"EGFR T790M变异","zh-Hant":"EGFR T790M變異"},"LNG-006":{"en":"ROS1 gene fusion","ja":"ROS1融合遺伝子","zh-Hans":"ROS1基因融合","zh-Hant":"ROS1基因融合"},"LNG-007":{"en":"RET gene fusion","ja":"RET融合遺伝子","zh-Hans":"RET基因融合","zh-Hant":"RET基因融合"},"LNG-008":{"en":"MET exon 14 skipping","ja":"METエクソン14スキッピング","zh-Hans":"MET外显子14跳跃","zh-Hant":"MET外顯子14跳躍"},"LNG-009":{"en":"KRAS G12C variant","ja":"KRAS G12C変異","zh-Hans":"KRAS G12C变异","zh-Hant":"KRAS G12C變異"},"LNG-010":{"en":"BRAF V600E variant","ja":"BRAF V600E変異","zh-Hans":"BRAF V600E变异","zh-Hant":"BRAF V600E變異"},"LNG-011":{"en":"NTRK gene fusion","ja":"NTRK融合遺伝子","zh-Hans":"NTRK基因融合","zh-Hant":"NTRK基因融合"},"LNG-012":{"en":"EML4-ALK gene fusion","ja":"EML4-ALK融合遺伝子","zh-Hans":"EML4-ALK基因融合","zh-Hant":"EML4-ALK基因融合"},"LAB-HER2-MUT":{"en":"HER2 ERBB2 gene variant","ja":"HER2（ERBB2）遺伝子変異","zh-Hans":"HER2（ERBB2）基因变异","zh-Hant":"HER2（ERBB2）基因變異"},"RPT-001":{"en":"Cell-free DNA","ja":"細胞外遊離DNA","zh-Hans":"游离DNA","zh-Hant":"游離DNA"},"RPT-002":{"en":"Variant allele frequency","ja":"バリアントアレル頻度","zh-Hans":"变异等位基因频率","zh-Hant":"變異等位基因頻率"},"RPT-005":{"en":"Limit of detection","ja":"検出限界","zh-Hans":"检测限","zh-Hant":"檢測極限"},"RPT-006":{"en":"Sequencing read depth","ja":"シーケンス深度","zh-Hans":"测序深度","zh-Hant":"定序深度"},"LQB-001":{"en":"No variant detected in ctDNA testing","ja":"ctDNA検査で変異を検出せず","zh-Hans":"ctDNA检测未检出变异","zh-Hant":"ctDNA檢測未檢出變異"},"CARE-003":{"en":"Leukopenia","ja":"白血球減少症","zh-Hans":"白细胞减少症","zh-Hant":"白血球減少症"},"CARE-004":{"en":"Lymphopenia","ja":"リンパ球減少症","zh-Hans":"淋巴细胞减少症","zh-Hant":"淋巴球減少症"},"CARE-006":{"en":"Blood count nadir","ja":"血球数の最低値","zh-Hans":"血细胞计数最低点","zh-Hant":"血球計數低點"},"CARE-007":{"en":"White blood cell growth factor","ja":"白血球増殖因子","zh-Hans":"白细胞生长因子","zh-Hant":"白血球生長因子"},"CARE-032":{"en":"Nausea","ja":"吐き気","zh-Hans":"恶心","zh-Hant":"噁心"},"CARE-034":{"en":"Anticipatory nausea and vomiting","ja":"予期性悪心・嘔吐","zh-Hans":"预期性恶心呕吐","zh-Hant":"預期性噁心嘔吐"},"CARE-035":{"en":"Delayed nausea and vomiting","ja":"遅発性悪心・嘔吐","zh-Hans":"延迟性恶心呕吐","zh-Hant":"延遲性噁心嘔吐"},"CARE-036":{"en":"Antiemetic","ja":"制吐薬","zh-Hans":"止吐药","zh-Hant":"止吐藥"},"CARE-050":{"en":"Xerostomia","ja":"口腔乾燥","zh-Hans":"口腔干燥","zh-Hant":"口腔乾燥"},"CARE-056":{"en":"Dysphagia","ja":"嚥下障害","zh-Hans":"吞咽困难","zh-Hant":"吞嚥困難"},"CARE-059":{"en":"Dysgeusia","ja":"味覚障害","zh-Hans":"味觉障碍","zh-Hant":"味覺障礙"},"CARE-067":{"en":"Enteral nutrition","ja":"経腸栄養","zh-Hans":"肠内营养","zh-Hant":"腸道營養"},"CARE-068":{"en":"Parenteral nutrition","ja":"静脈栄養","zh-Hans":"肠外营养","zh-Hant":"靜脈營養"},"CARE-075":{"en":"Hand-foot syndrome","ja":"手足症候群","zh-Hans":"手足综合征","zh-Hant":"手足症候群"},"CARE-096":{"en":"Tinnitus","ja":"耳鳴り","zh-Hans":"耳鸣","zh-Hant":"耳鳴"},"CARE-106":{"en":"Insomnia","ja":"不眠","zh-Hans":"失眠","zh-Hant":"失眠"},"CARE-112":{"en":"Hot flash","ja":"ほてり・ホットフラッシュ","zh-Hans":"潮热","zh-Hant":"熱潮紅"},"CARE-114":{"en":"Edema","ja":"浮腫","zh-Hans":"水肿","zh-Hant":"水腫"},"CARE-124":{"en":"Immune-related adverse event","ja":"免疫関連有害事象","zh-Hans":"免疫相关不良事件","zh-Hant":"免疫相關不良事件"},"CARE-127":{"en":"Immune-related hepatitis","ja":"免疫関連肝炎","zh-Hans":"免疫相关肝炎","zh-Hant":"免疫相關肝炎"},"CARE-128":{"en":"Immune-related nephritis","ja":"免疫関連腎炎","zh-Hans":"免疫相关肾炎","zh-Hant":"免疫相關腎炎"},"CARE-129":{"en":"Immune-related thyroid dysfunction","ja":"免疫関連甲状腺機能障害","zh-Hans":"免疫相关甲状腺功能异常","zh-Hant":"免疫相關甲狀腺功能異常"},"CARE-131":{"en":"Immune-related hypophysitis","ja":"免疫関連下垂体炎","zh-Hans":"免疫相关垂体炎","zh-Hant":"免疫相關腦下垂體炎"},"CARE-134":{"en":"Radiation dermatitis","ja":"放射線皮膚炎","zh-Hans":"放射性皮炎","zh-Hant":"放射性皮膚炎"},"CARE-142":{"en":"Wound dressing","ja":"創傷ドレッシング","zh-Hans":"伤口敷料","zh-Hant":"傷口敷料"},"CARE-143":{"en":"Skin adhesive and wound closure strips","ja":"皮膚接着剤と創閉鎖テープ","zh-Hans":"皮肤黏合剂和伤口闭合贴","zh-Hant":"皮膚黏合劑與傷口閉合膠帶"},"CARE-144":{"en":"Staple and suture removal","ja":"抜鉤と抜糸","zh-Hans":"拆除皮肤缝合钉和缝线","zh-Hant":"拆除皮膚縫合釘與縫線"},"CARE-148":{"en":"Wound hematoma","ja":"創部血腫","zh-Hans":"伤口血肿","zh-Hant":"傷口血腫"},"CARE-149":{"en":"Seroma","ja":"漿液腫","zh-Hans":"浆液肿","zh-Hant":"漿液腫"},"CARE-152":{"en":"Drain output recording","ja":"排液量の記録","zh-Hans":"引流量记录","zh-Hant":"引流量紀錄"},"CARE-153":{"en":"Surgical drain removal","ja":"術後ドレーン抜去","zh-Hans":"拔除术后引流管","zh-Hant":"移除術後引流管"},"CARE-161":{"en":"Patient-controlled analgesia","ja":"患者自己調節鎮痛","zh-Hans":"患者自控镇痛","zh-Hant":"病人自控式止痛"},"CARE-166":{"en":"Incentive spirometer","ja":"インセンティブスパイロメーター","zh-Hans":"激励式肺量计","zh-Hant":"誘發性肺量計"},"CARE-167":{"en":"Atelectasis","ja":"無気肺","zh-Hans":"肺不张","zh-Hant":"肺不張"},"CARE-182":{"en":"Dumping syndrome","ja":"ダンピング症候群","zh-Hans":"倾倒综合征","zh-Hant":"傾倒症候群"},"CARE-185":{"en":"Nutritional follow-up after gastrectomy","ja":"胃切除後の栄養フォローアップ","zh-Hans":"胃切除术后营养随访","zh-Hant":"胃切除術後營養追蹤"},"CARE-186":{"en":"Reflux after esophagectomy","ja":"食道切除後の逆流","zh-Hans":"食管切除术后反流","zh-Hant":"食道切除術後逆流"},"CARE-189":{"en":"Exocrine pancreatic insufficiency","ja":"膵外分泌機能不全","zh-Hans":"胰腺外分泌功能不全","zh-Hant":"胰臟外分泌功能不全"},"CARE-190":{"en":"Pancreatic enzyme replacement therapy","ja":"膵消化酵素補充療法","zh-Hans":"胰酶替代治疗","zh-Hant":"胰臟酵素補充治療"},"CARE-201":{"en":"Ostomy reversal","ja":"ストーマ閉鎖術","zh-Hans":"造口还纳术","zh-Hant":"造口關閉手術"},"CARE-202":{"en":"Low anterior resection syndrome","ja":"低位前方切除症候群","zh-Hans":"低位前切除综合征","zh-Hant":"低位前切除症候群"},"CARE-203":{"en":"Bowel movement clustering","ja":"短時間に排便が繰り返される状態","zh-Hans":"短时间内反复排便","zh-Hant":"短時間內反覆排便"},"CARE-207":{"en":"Pleural effusion","ja":"胸水","zh-Hans":"胸腔积液","zh-Hant":"胸腔積液"},"PREV-001":{"en":"Chemotherapy-induced nausea and vomiting","ja":"化学療法誘発性悪心・嘔吐","zh-Hans":"化疗引起的恶心呕吐","zh-Hant":"化療引起的噁心嘔吐"},"PREV-002":{"en":"Acute nausea and vomiting","ja":"急性悪心・嘔吐","zh-Hans":"急性恶心呕吐","zh-Hant":"急性噁心嘔吐"},"PREV-005":{"en":"Breakthrough nausea and vomiting","ja":"突出性悪心・嘔吐","zh-Hans":"突破性恶心呕吐","zh-Hant":"突破性噁心嘔吐"},"PREV-007":{"en":"Antiemetic prophylaxis","ja":"予防的制吐療法","zh-Hans":"预防性止吐治疗","zh-Hant":"預防性止吐治療"},"PREV-008":{"en":"Rescue antiemetic","ja":"レスキュー制吐薬","zh-Hans":"补救性止吐药","zh-Hant":"救援性止吐藥"},"PREV-009":{"en":"5-HT3 receptor antagonist","ja":"5-HT3受容体拮抗薬","zh-Hans":"5-HT3受体拮抗剂","zh-Hant":"5-HT3受體拮抗劑"},"PREV-010":{"en":"NK1 receptor antagonist","ja":"NK1受容体拮抗薬","zh-Hans":"NK1受体拮抗剂","zh-Hant":"NK1受體拮抗劑"},"PREV-011":{"en":"Granulocyte colony-stimulating factor","ja":"顆粒球コロニー刺激因子","zh-Hans":"粒细胞集落刺激因子","zh-Hant":"顆粒球群落刺激因子"},"PREV-012":{"en":"Pegfilgrastim","ja":"ペグフィルグラスチム","zh-Hans":"培非格司亭","zh-Hant":"聚乙二醇化非格司亭"},"CELL-001":{"en":"Hematopoietic stem cell transplantation","ja":"造血幹細胞移植","zh-Hans":"造血干细胞移植","zh-Hant":"造血幹細胞移植"},"CELL-002":{"en":"Autologous hematopoietic stem cell transplantation","ja":"自家造血幹細胞移植","zh-Hans":"自体造血干细胞移植","zh-Hant":"自體造血幹細胞移植"},"CELL-003":{"en":"Allogeneic hematopoietic stem cell transplantation","ja":"同種造血幹細胞移植","zh-Hans":"异基因造血干细胞移植","zh-Hant":"異體造血幹細胞移植"},"CELL-004":{"en":"HLA and histocompatibility testing","ja":"HLA組織適合性検査","zh-Hans":"HLA组织相容性检测","zh-Hant":"HLA組織相容性檢測"},"CELL-005":{"en":"Transplant conditioning regimen","ja":"移植前処置","zh-Hans":"移植前预处理方案","zh-Hant":"移植前調理療程"},"CELL-006":{"en":"Stem cell engraftment","ja":"造血幹細胞の生着","zh-Hans":"造血干细胞植入","zh-Hant":"造血幹細胞植入"},"CELL-007":{"en":"Donor chimerism testing","ja":"ドナーキメリズム検査","zh-Hans":"供者嵌合体检测","zh-Hant":"捐贈者嵌合率檢測"},"CELL-008":{"en":"Graft-versus-host disease","ja":"移植片対宿主病","zh-Hans":"移植物抗宿主病","zh-Hant":"移植物抗宿主病"},"CELL-009":{"en":"Graft-versus-leukemia effect","ja":"移植片対白血病効果","zh-Hans":"移植物抗白血病效应","zh-Hant":"移植物抗白血病效應"},"CELL-010":{"en":"CAR-T cell therapy","ja":"CAR-T細胞療法","zh-Hans":"CAR-T细胞治疗","zh-Hant":"CAR-T細胞治療"},"CELL-011":{"en":"Leukapheresis","ja":"白血球成分採取","zh-Hans":"白细胞单采","zh-Hant":"白血球分離術"},"CELL-012":{"en":"Bridging therapy before CAR-T","ja":"CAR-T細胞療法前の橋渡し治療","zh-Hans":"CAR-T细胞治疗前的桥接治疗","zh-Hant":"CAR-T細胞治療前的橋接治療"},"CELL-013":{"en":"Lymphodepleting chemotherapy","ja":"リンパ球除去化学療法","zh-Hans":"淋巴细胞清除化疗","zh-Hant":"淋巴球清除化療"},"CELL-014":{"en":"Cytokine release syndrome","ja":"サイトカイン放出症候群","zh-Hans":"细胞因子释放综合征","zh-Hant":"細胞激素釋放症候群"},"CELL-015":{"en":"Immune effector cell-associated neurotoxicity syndrome","ja":"免疫エフェクター細胞関連神経毒性症候群","zh-Hans":"免疫效应细胞相关神经毒性综合征","zh-Hant":"免疫效應細胞相關神經毒性症候群"},"TRIAL-001":{"en":"Clinical trial","ja":"臨床試験","zh-Hans":"临床试验","zh-Hant":"臨床試驗"},"TRIAL-002":{"en":"Phase 1 clinical trial","ja":"第1相臨床試験","zh-Hans":"一期临床试验","zh-Hant":"第一期臨床試驗"},"TRIAL-003":{"en":"Phase 2 clinical trial","ja":"第2相臨床試験","zh-Hans":"二期临床试验","zh-Hant":"第二期臨床試驗"},"TRIAL-004":{"en":"Phase 3 clinical trial","ja":"第3相臨床試験","zh-Hans":"三期临床试验","zh-Hant":"第三期臨床試驗"},"TRIAL-005":{"en":"Phase 4 clinical trial","ja":"第4相臨床試験","zh-Hans":"四期临床试验","zh-Hant":"第四期臨床試驗"},"TRIAL-006":{"en":"Randomization","ja":"無作為割付","zh-Hans":"随机分组","zh-Hant":"隨機分派"},"TRIAL-007":{"en":"Control group","ja":"対照群","zh-Hans":"对照组","zh-Hant":"對照組"},"TRIAL-008":{"en":"Placebo","ja":"プラセボ","zh-Hans":"安慰剂","zh-Hant":"安慰劑"},"TRIAL-009":{"en":"Standard treatment","ja":"標準治療","zh-Hans":"标准治疗","zh-Hant":"標準治療"},"TRIAL-010":{"en":"Eligibility criteria","ja":"適格基準","zh-Hans":"入选和排除标准","zh-Hant":"納入及排除條件"},"TRIAL-011":{"en":"Trial eligibility screening","ja":"臨床試験参加の適格性確認","zh-Hans":"临床试验入组筛查","zh-Hant":"臨床試驗資格篩檢"},"TRIAL-012":{"en":"Informed consent for a clinical trial","ja":"臨床試験のインフォームドコンセント","zh-Hans":"临床试验知情同意","zh-Hant":"臨床試驗知情同意"},"TRIAL-013":{"en":"Blinding","ja":"盲検化","zh-Hans":"盲法","zh-Hant":"盲法"},"TRIAL-014":{"en":"Open-label trial","ja":"非盲検試験","zh-Hans":"开放标签试验","zh-Hant":"開放標籤試驗"},"TRIAL-015":{"en":"Clinical trial protocol","ja":"臨床試験実施計画書","zh-Hans":"临床试验方案","zh-Hant":"臨床試驗計畫書"},"TRIAL-016":{"en":"Institutional review board","ja":"施設内審査委員会","zh-Hans":"机构审查委员会","zh-Hant":"人體研究倫理審查委員會"},"RESP-001":{"en":"Objective response rate","ja":"客観的奏効率","zh-Hans":"客观缓解率","zh-Hant":"客觀反應率"},"RESP-002":{"en":"Duration of response","ja":"奏効期間","zh-Hans":"缓解持续时间","zh-Hant":"反應持續期間"},"RESP-003":{"en":"Progression-free survival","ja":"無増悪生存期間","zh-Hans":"无进展生存期","zh-Hant":"無惡化存活期"},"RESP-004":{"en":"Overall survival","ja":"全生存期間","zh-Hans":"总生存期","zh-Hant":"整體存活期"},"RESP-005":{"en":"Disease-free survival","ja":"無病生存期間","zh-Hans":"无病生存期","zh-Hant":"無病存活期"},"RESP-006":{"en":"Event-free survival","ja":"無イベント生存期間","zh-Hans":"无事件生存期","zh-Hant":"無事件存活期"},"RESP-007":{"en":"Time to progression","ja":"増悪までの期間","zh-Hans":"至疾病进展时间","zh-Hant":"至疾病惡化時間"},"RESP-008":{"en":"Median overall survival","ja":"全生存期間中央値","zh-Hans":"中位总生存期","zh-Hant":"整體存活期中位數"},"RESP-009":{"en":"Overall survival rate","ja":"全生存率","zh-Hans":"总生存率","zh-Hant":"整體存活率"},"RESP-010":{"en":"Response Evaluation Criteria in Solid Tumors","ja":"固形がんの治療効果判定基準","zh-Hans":"实体瘤疗效评价标准","zh-Hant":"實體腫瘤反應評估標準"},"RESP-011":{"en":"Residual disease","ja":"残存病変","zh-Hans":"残留疾病","zh-Hant":"殘存病灶"},"RESP-012":{"en":"Cure","ja":"治癒","zh-Hans":"治愈","zh-Hant":"治癒"},"RESP-013":{"en":"Polymerase chain reaction test","ja":"ポリメラーゼ連鎖反応検査","zh-Hans":"聚合酶链式反应检测","zh-Hant":"聚合酶連鎖反應檢測"},"SAFE-004":{"en":"Treatment-emergent adverse event","ja":"治療下で発現した有害事象","zh-Hans":"治疗期间出现的不良事件","zh-Hant":"治療期間發生的不良事件"},"SAFE-005":{"en":"Treatment-related adverse event","ja":"治療関連有害事象","zh-Hans":"治疗相关不良事件","zh-Hant":"治療相關不良事件"},"SAFE-006":{"en":"Common Terminology Criteria for Adverse Events","ja":"有害事象共通用語規準","zh-Hans":"常见不良事件评价标准","zh-Hant":"常見不良事件評估標準"},"SAFE-007":{"en":"Adverse event severity grade","ja":"有害事象の重症度グレード","zh-Hans":"不良事件严重程度分级","zh-Hant":"不良事件嚴重程度分級"},"SAFE-008":{"en":"Patient-reported outcome","ja":"患者報告アウトカム","zh-Hans":"患者报告结局","zh-Hant":"病人報告結果"},"SAFE-009":{"en":"Patient-reported CTCAE questionnaire","ja":"患者報告版CTCAE質問票","zh-Hans":"患者报告版CTCAE问卷","zh-Hant":"病人報告版CTCAE問卷"},"SAFE-010":{"en":"Dose-limiting toxicity","ja":"用量制限毒性","zh-Hans":"剂量限制性毒性","zh-Hant":"劑量限制毒性"},"SAFE-011":{"en":"Maximum tolerated dose","ja":"最大耐用量","zh-Hans":"最大耐受剂量","zh-Hant":"最大耐受劑量"},"SURV-001":{"en":"Follow-up care after cancer treatment","ja":"がん治療後の経過観察診療","zh-Hans":"癌症治疗后随访","zh-Hant":"癌症治療後追蹤照護"},"SURV-002":{"en":"Survivorship care plan","ja":"がん治療後のケア計画","zh-Hans":"癌症生存者照护计划","zh-Hant":"癌症存活者照護計畫"},"SURV-003":{"en":"Cancer treatment summary","ja":"がん治療の要約書","zh-Hans":"癌症治疗摘要","zh-Hant":"癌症治療摘要"},"SURV-004":{"en":"Late effect of cancer treatment","ja":"がん治療の晩期合併症","zh-Hans":"癌症治疗的迟发效应","zh-Hant":"癌症治療的晚期影響"},"SURV-005":{"en":"Long-term effects of cancer treatment","ja":"がん治療の長期に続く影響","zh-Hans":"癌症治疗的长期影响","zh-Hant":"癌症治療的長期影響"},"SURV-006":{"en":"Second primary cancer","ja":"第二原発がん","zh-Hans":"第二原发癌","zh-Hant":"第二原發癌"},"SURV-007":{"en":"Recurrence surveillance after treatment","ja":"治療後の再発サーベイランス","zh-Hans":"治疗后复发监测","zh-Hant":"治療後復發監測"},"SURV-008":{"en":"Cardiotoxicity","ja":"心毒性","zh-Hans":"心脏毒性","zh-Hant":"心臟毒性"},"SURV-009":{"en":"Pulmonary toxicity","ja":"肺毒性","zh-Hans":"肺毒性","zh-Hant":"肺毒性"},"SURV-010":{"en":"Fertility preservation","ja":"妊孕性温存","zh-Hans":"生育力保存","zh-Hant":"生育力保存"},"SURV-012":{"en":"Fear of cancer recurrence","ja":"がん再発への不安","zh-Hans":"癌症复发恐惧","zh-Hant":"癌症復發恐懼"},"CML-001":{"en":"BCR::ABL1 fusion gene","ja":"BCR::ABL1融合遺伝子","zh-Hans":"BCR::ABL1融合基因","zh-Hant":"BCR::ABL1融合基因"},"CML-002":{"en":"Philadelphia chromosome","ja":"フィラデルフィア染色体","zh-Hans":"费城染色体","zh-Hant":"費城染色體"},"CML-003":{"en":"Quantitative PCR for BCR::ABL1","ja":"BCR::ABL1定量PCR検査","zh-Hans":"BCR::ABL1定量PCR检测","zh-Hant":"BCR::ABL1定量PCR檢測"},"CML-004":{"en":"International Scale for BCR::ABL1","ja":"BCR::ABL1国際標準値","zh-Hans":"BCR::ABL1国际标准尺度","zh-Hant":"BCR::ABL1國際標準尺度"},"CML-005":{"en":"Major molecular response in CML","ja":"CMLの主要分子遺伝学的奏効","zh-Hans":"CML主要分子学反应","zh-Hant":"CML主要分子反應"},"CML-006":{"en":"Deep molecular response in CML","ja":"CMLの深い分子遺伝学的奏効","zh-Hans":"CML深度分子学反应","zh-Hant":"CML深度分子反應"},"CML-007":{"en":"Molecular response MR4","ja":"分子遺伝学的奏効MR4","zh-Hans":"分子学反应MR4","zh-Hant":"分子反應MR4"},"CML-008":{"en":"Molecular response MR4.5","ja":"分子遺伝学的奏効MR4.5","zh-Hans":"分子学反应MR4.5","zh-Hant":"分子反應MR4.5"},"CML-009":{"en":"Treatment-free remission","ja":"無治療寛解","zh-Hans":"无治疗缓解","zh-Hant":"無治療緩解"},"CML-010":{"en":"DNA mismatch repair","ja":"DNAミスマッチ修復","zh-Hans":"DNA错配修复","zh-Hant":"DNA錯配修復"},"CML-011":{"en":"Complete cytogenetic response","ja":"完全細胞遺伝学的奏効","zh-Hans":"完全细胞遗传学反应","zh-Hant":"完全細胞遺傳學反應"},"CML-012":{"en":"Complete hematologic response","ja":"完全血液学的奏効","zh-Hans":"完全血液学反应","zh-Hant":"完全血液學反應"},"HL-001":{"en":"B symptoms of lymphoma","ja":"リンパ腫のB症状","zh-Hans":"淋巴瘤B症状","zh-Hant":"淋巴瘤B症狀"},"HL-002":{"en":"Bulky disease in Hodgkin lymphoma","ja":"ホジキンリンパ腫の巨大腫瘤","zh-Hans":"霍奇金淋巴瘤大肿块","zh-Hant":"霍奇金淋巴瘤巨大腫塊"},"HL-003":{"en":"Early-stage favorable Hodgkin lymphoma","ja":"早期予後良好群ホジキンリンパ腫","zh-Hans":"早期预后良好型霍奇金淋巴瘤","zh-Hant":"早期預後良好型霍奇金淋巴瘤"},"HL-004":{"en":"Early-stage unfavorable Hodgkin lymphoma","ja":"早期予後不良群ホジキンリンパ腫","zh-Hans":"早期预后不良型霍奇金淋巴瘤","zh-Hant":"早期預後不良型霍奇金淋巴瘤"},"HL-005":{"en":"Erythrocyte sedimentation rate","ja":"赤血球沈降速度","zh-Hans":"红细胞沉降率","zh-Hant":"紅血球沉降速率"},"HL-006":{"en":"Baseline PET-CT","ja":"治療前の基準PET-CT","zh-Hans":"治疗前基线PET-CT","zh-Hant":"治療前基準PET-CT"},"HL-007":{"en":"Interim PET-CT in Hodgkin lymphoma","ja":"ホジキンリンパ腫の中間PET-CT","zh-Hans":"霍奇金淋巴瘤中期PET-CT","zh-Hant":"霍奇金淋巴瘤期中PET-CT"},"HL-008":{"en":"End-of-treatment PET-CT in Hodgkin lymphoma","ja":"ホジキンリンパ腫の治療終了時PET-CT","zh-Hans":"霍奇金淋巴瘤治疗结束PET-CT","zh-Hant":"霍奇金淋巴瘤治療結束PET-CT"},"HL-009":{"en":"Deauville score","ja":"ドーヴィルスコア","zh-Hans":"多维尔评分","zh-Hant":"多維爾評分"},"HL-010":{"en":"Post-treatment residual mass","ja":"治療後の残存腫瘤","zh-Hans":"治疗后残余肿块","zh-Hant":"治療後殘餘腫塊"},"HL-011":{"en":"ABVD chemotherapy regimen","ja":"ABVD療法","zh-Hans":"ABVD化疗方案","zh-Hant":"ABVD化療方案"},"HL-012":{"en":"AVD chemotherapy regimen","ja":"AVD療法","zh-Hans":"AVD化疗方案","zh-Hant":"AVD化療方案"},"HL-013":{"en":"Involved-site radiation therapy","ja":"病変部位放射線治療","zh-Hans":"受累部位放射治疗","zh-Hant":"受侵犯部位放射治療"},"HL-014":{"en":"PET response-adapted treatment","ja":"PET反応に応じた治療調整","zh-Hans":"根据PET反应调整治疗","zh-Hant":"依PET反應調整治療"},"RPT-003":{"en":"Plasma tumor DNA fraction","ja":"血漿中の腫瘍DNA分画","zh-Hans":"血浆肿瘤DNA比例","zh-Hant":"血漿腫瘤DNA比例"},"RPT-004":{"en":"Tumor cellularity in tissue","ja":"組織検体内の腫瘍細胞割合","zh-Hans":"组织样本中肿瘤细胞比例","zh-Hant":"組織檢體中腫瘤細胞比例"},"RPT-007":{"en":"Sequencing coverage breadth","ja":"シーケンス解析範囲のカバー率","zh-Hans":"测序覆盖广度","zh-Hant":"定序涵蓋範圍"},"RPT-008":{"en":"Specimen quantity not sufficient","ja":"検体量不足","zh-Hans":"样本量不足","zh-Hant":"檢體量不足"},"RPT-009":{"en":"Indeterminate genomic test result","ja":"遺伝子検査結果判定不能","zh-Hans":"基因检测结果无法判定","zh-Hant":"基因檢測結果無法判定"},"RPT-010":{"en":"Clonal hematopoiesis of indeterminate potential","ja":"意義不明のクローン性造血","zh-Hans":"意义未明的克隆性造血","zh-Hant":"意義未明的克隆性造血"},"RPT-011":{"en":"Paired tumor-normal sequencing","ja":"腫瘍・正常ペアシーケンス","zh-Hans":"肿瘤与正常样本配对测序","zh-Hant":"腫瘤與正常檢體配對定序"},"RPT-012":{"en":"RNA-based next-generation sequencing","ja":"RNAベースの次世代シーケンシング","zh-Hans":"基于RNA的下一代测序","zh-Hant":"以RNA為基礎的次世代定序"},"RPT-013":{"en":"Specimen quality criteria not met","ja":"検体品質基準を満たさない","zh-Hans":"样本未达到质量标准","zh-Hant":"檢體未達品質標準"},"RPT-014":{"en":"Clonal hematopoiesis","ja":"クローン性造血","zh-Hans":"克隆性造血","zh-Hant":"克隆性造血"},"RPT-015":{"en":"Matched plasma and white blood cell DNA sequencing","ja":"血漿と白血球の対応DNAシーケンス","zh-Hans":"血浆和白细胞DNA配对测序","zh-Hant":"血漿與白血球DNA配對定序"},"PATH-001":{"en":"Excisional biopsy","ja":"切除生検","zh-Hans":"切除活检","zh-Hant":"切除切片檢查"},"PATH-002":{"en":"Incisional biopsy","ja":"切開生検","zh-Hans":"切开活检","zh-Hant":"切開切片檢查"},"PATH-003":{"en":"Core needle biopsy (CNB)","ja":"針生検（CNB）","zh-Hans":"粗针穿刺活检（CNB）","zh-Hant":"粗針穿刺切片（CNB）"},"PATH-004":{"en":"Fine-needle aspiration (FNA)","ja":"穿刺吸引細胞診（FNA）","zh-Hans":"细针穿刺抽吸（FNA）","zh-Hant":"細針抽吸（FNA）"},"PATH-005":{"en":"Cytology examination","ja":"細胞診検査","zh-Hans":"细胞学检查","zh-Hant":"細胞學檢查"},"PATH-006":{"en":"Frozen section examination","ja":"凍結切片検査","zh-Hans":"冰冻切片检查","zh-Hant":"冷凍切片檢查"},"PATH-007":{"en":"Permanent histology section","ja":"永久組織標本","zh-Hans":"永久组织切片","zh-Hant":"永久組織切片"},"PATH-008":{"en":"Positive surgical margin","ja":"切除断端陽性","zh-Hans":"手术切缘阳性","zh-Hant":"手術切緣陽性"},"PATH-009":{"en":"Negative surgical margin","ja":"切除断端陰性","zh-Hans":"手术切缘阴性","zh-Hant":"手術切緣陰性"},"PATH-010":{"en":"Lymphovascular invasion (LVI)","ja":"脈管侵襲（LVI）","zh-Hans":"淋巴血管侵犯（LVI）","zh-Hant":"淋巴血管侵犯（LVI）"},"PATH-011":{"en":"Perineural invasion (PNI)","ja":"神経周囲浸潤（PNI）","zh-Hans":"神经周围侵犯（PNI）","zh-Hant":"神經周圍侵犯（PNI）"},"PATH-012":{"en":"Carcinoma in situ","ja":"上皮内がん","zh-Hans":"原位癌","zh-Hant":"原位癌"},"PATH-013":{"en":"Invasive carcinoma on pathology","ja":"病理診断の浸潤がん","zh-Hans":"病理报告中的浸润癌","zh-Hant":"病理報告中的浸潤癌"},"PATH-014":{"en":"Reed–Sternberg cells","ja":"リード・シュテルンベルク細胞","zh-Hans":"里德-斯滕伯格细胞","zh-Hant":"里德-斯滕伯格細胞"},"PATH-015":{"en":"CD30 marker on pathology","ja":"病理検査でのCD30マーカー","zh-Hans":"病理报告中的CD30标志物","zh-Hant":"病理報告中的CD30標記"},"PATH-016":{"en":"Immunophenotyping test","ja":"免疫表現型検査","zh-Hans":"免疫表型检测","zh-Hant":"免疫表型檢測"},"IMG-001":{"en":"Findings section of an imaging report","ja":"画像診断報告書の所見欄","zh-Hans":"影像报告的所见栏","zh-Hant":"影像報告的所見欄"},"IMG-002":{"en":"Impression section of an imaging report","ja":"画像診断報告書の結論欄","zh-Hans":"影像报告的诊断意见栏","zh-Hant":"影像報告的診斷意見欄"},"IMG-003":{"en":"Comparison with prior imaging","ja":"過去の画像との比較","zh-Hans":"与既往影像对比","zh-Hant":"與先前影像比較"},"IMG-004":{"en":"Pulmonary nodule on imaging","ja":"画像で見つかった肺結節","zh-Hans":"影像发现肺结节","zh-Hant":"影像發現肺結節"},"IMG-005":{"en":"Indeterminate pulmonary nodule","ja":"性状がはっきりしない肺結節","zh-Hans":"性质未定的肺结节","zh-Hant":"性質未定的肺結節"},"IMG-006":{"en":"Incidental imaging finding","ja":"画像検査で偶然見つかった所見","zh-Hans":"影像检查中的偶然发现","zh-Hant":"影像檢查中的意外發現"},"IMG-007":{"en":"Ground-glass opacity (GGO)","ja":"すりガラス陰影（GGO）","zh-Hans":"磨玻璃影（GGO）","zh-Hant":"毛玻璃陰影（GGO）"},"IMG-008":{"en":"Contrast agent for imaging","ja":"画像検査の造影剤","zh-Hans":"影像检查用造影剂","zh-Hant":"影像檢查用顯影劑"},"IMG-009":{"en":"Contrast enhancement on imaging","ja":"画像検査での造影増強","zh-Hans":"影像检查中的对比增强","zh-Hant":"影像檢查中的顯影增強"},"IMG-010":{"en":"CT without contrast","ja":"単純CT（造影剤なし）","zh-Hans":"非增强CT（CT平扫）","zh-Hant":"無顯影劑電腦斷層（非增強CT）"},"IMG-011":{"en":"Low-dose CT (LDCT)","ja":"低線量CT（LDCT）","zh-Hans":"低剂量CT（LDCT）","zh-Hant":"低劑量電腦斷層（LDCT）"},"IMG-012":{"en":"Increased FDG uptake on PET","ja":"PETでのFDG集積亢進","zh-Hans":"PET显示FDG摄取增高","zh-Hant":"PET顯示FDG攝取增加"},"IMG-013":{"en":"Standardized uptake value (SUV) on PET","ja":"PETの標準化集積値（SUV）","zh-Hans":"PET的标准摄取值（SUV）","zh-Hant":"PET的標準攝取值（SUV）"},"BRN-001":{"en":"Integrated diagnosis of glioma","ja":"神経膠腫の統合診断","zh-Hans":"胶质瘤的整合诊断","zh-Hant":"膠質瘤的整合診斷"},"BRN-002":{"en":"WHO grade for central nervous system tumors","ja":"中枢神経系腫瘍のWHOグレード","zh-Hans":"中枢神经系统肿瘤WHO分级","zh-Hant":"中樞神經系統腫瘤WHO分級"},"BRN-003":{"en":"IDH mutation in glioma","ja":"神経膠腫のIDH変異","zh-Hans":"胶质瘤IDH突变","zh-Hant":"膠質瘤IDH突變"},"BRN-004":{"en":"IDH wild-type glioma","ja":"IDH野生型の神経膠腫","zh-Hans":"IDH野生型胶质瘤","zh-Hant":"IDH野生型膠質瘤"},"BRN-005":{"en":"IDH1 R132H testing in glioma","ja":"神経膠腫のIDH1 R132H検査","zh-Hans":"胶质瘤IDH1 R132H检测","zh-Hant":"膠質瘤IDH1 R132H檢測"},"BRN-006":{"en":"1p/19q codeletion","ja":"1p/19q共欠失","zh-Hans":"1p/19q联合缺失","zh-Hant":"1p/19q共同缺失"},"BRN-007":{"en":"Oligodendroglioma","ja":"乏突起膠腫","zh-Hans":"少突胶质细胞瘤","zh-Hant":"寡突膠質細胞瘤"},"BRN-008":{"en":"ATRX loss in glioma","ja":"神経膠腫のATRX消失","zh-Hans":"胶质瘤ATRX表达缺失","zh-Hant":"膠質瘤ATRX表現缺失"},"BRN-009":{"en":"CDKN2A/B homozygous deletion in glioma","ja":"神経膠腫のCDKN2A/Bホモ接合性欠失","zh-Hans":"胶质瘤CDKN2A/B纯合缺失","zh-Hant":"膠質瘤CDKN2A/B同型合子缺失"},"BRN-010":{"en":"MGMT promoter methylation in glioblastoma","ja":"膠芽腫のMGMTプロモーターのメチル化","zh-Hans":"胶质母细胞瘤MGMT启动子甲基化","zh-Hant":"膠質母細胞瘤MGMT啟動子甲基化"},"BRN-011":{"en":"Astrocytoma, IDH-mutant","ja":"星細胞腫、IDH変異型","zh-Hans":"星形细胞瘤，IDH突变型","zh-Hant":"星狀細胞瘤，IDH突變型"},"BRN-012":{"en":"Pseudoprogression in glioma","ja":"神経膠腫の偽増悪","zh-Hans":"胶质瘤假性进展","zh-Hant":"膠質瘤假性進展"},"CRC-001":{"en":"Proficient mismatch repair (pMMR)","ja":"ミスマッチ修復機能保持（pMMR）","zh-Hans":"错配修复功能正常（pMMR）","zh-Hant":"錯配修復功能完整（pMMR）"},"CRC-002":{"en":"Microsatellite stable (MSS)","ja":"マイクロサテライト安定（MSS）","zh-Hans":"微卫星稳定（MSS）","zh-Hant":"微衛星穩定（MSS）"},"CRC-003":{"en":"Microsatellite instability-low (MSI-L)","ja":"低頻度マイクロサテライト不安定性（MSI-L）","zh-Hans":"低度微卫星不稳定（MSI-L）","zh-Hant":"低度微衛星不穩定（MSI-L）"},"CRC-004":{"en":"Mismatch repair protein immunohistochemistry (MMR IHC)","ja":"ミスマッチ修復タンパク質の免疫染色（MMR IHC）","zh-Hans":"错配修复蛋白免疫组化（MMR IHC）","zh-Hant":"錯配修復蛋白免疫組織化學染色（MMR IHC）"},"CRC-005":{"en":"PCR testing for microsatellite instability (MSI-PCR)","ja":"PCR法によるマイクロサテライト不安定性検査（MSI-PCR）","zh-Hans":"微卫星不稳定性PCR检测（MSI-PCR）","zh-Hant":"微衛星不穩定性PCR檢測（MSI-PCR）"},"CRC-006":{"en":"Loss of MLH1 and PMS2 protein expression","ja":"MLH1・PMS2の発現消失","zh-Hans":"MLH1及PMS2蛋白表达缺失","zh-Hant":"MLH1與PMS2蛋白表現缺失"},"CRC-007":{"en":"Loss of MSH2 and MSH6 protein expression","ja":"MSH2・MSH6の発現消失","zh-Hans":"MSH2及MSH6蛋白表达缺失","zh-Hant":"MSH2與MSH6蛋白表現缺失"},"CRC-008":{"en":"Isolated loss of PMS2 expression","ja":"PMS2単独の発現消失","zh-Hans":"仅PMS2表达缺失","zh-Hant":"僅PMS2表現缺失"},"CRC-009":{"en":"Isolated loss of MSH6 expression","ja":"MSH6単独の発現消失","zh-Hans":"仅MSH6表达缺失","zh-Hant":"僅MSH6表現缺失"},"CRC-010":{"en":"MLH1 promoter methylation","ja":"MLH1プロモーターのメチル化","zh-Hans":"MLH1启动子甲基化","zh-Hant":"MLH1啟動子甲基化"},"CRC-011":{"en":"Lynch syndrome","ja":"リンチ症候群","zh-Hans":"林奇综合征","zh-Hant":"林奇症候群"},"CRC-012":{"en":"RAS wild type in colorectal cancer","ja":"大腸がんのRAS野生型","zh-Hans":"结直肠癌RAS野生型","zh-Hant":"大腸直腸癌RAS野生型"},"ALL-001":{"en":"B-cell acute lymphoblastic leukemia (B-ALL)","ja":"B細胞性急性リンパ芽球性白血病（B-ALL）","zh-Hans":"B细胞急性淋巴细胞白血病（B-ALL）","zh-Hant":"B細胞急性淋巴性白血病（B-ALL）"},"ALL-002":{"en":"T-cell acute lymphoblastic leukemia (T-ALL)","ja":"T細胞性急性リンパ芽球性白血病（T-ALL）","zh-Hans":"T细胞急性淋巴细胞白血病（T-ALL）","zh-Hant":"T細胞急性淋巴性白血病（T-ALL）"},"ALL-003":{"en":"Philadelphia chromosome-positive ALL (Ph+ ALL)","ja":"フィラデルフィア染色体陽性ALL（Ph+ ALL）","zh-Hans":"费城染色体阳性ALL（Ph+ ALL）","zh-Hant":"費城染色體陽性ALL（Ph+ ALL）"},"ALL-004":{"en":"Philadelphia chromosome-like ALL (Ph-like ALL)","ja":"フィラデルフィア染色体陽性類似ALL（Ph-like ALL）","zh-Hans":"费城染色体样ALL（Ph-like ALL）","zh-Hant":"費城染色體樣ALL（Ph-like ALL）"},"ALL-005":{"en":"Lymphoblast","ja":"リンパ芽球","zh-Hans":"淋巴母细胞","zh-Hant":"淋巴母細胞"},"ALL-006":{"en":"Flow cytometry","ja":"フローサイトメトリー","zh-Hans":"流式细胞术","zh-Hant":"流式細胞分析"},"ALL-007":{"en":"Lumbar puncture","ja":"腰椎穿刺","zh-Hans":"腰椎穿刺","zh-Hant":"腰椎穿刺"},"ALL-008":{"en":"Cerebrospinal fluid (CSF)","ja":"脳脊髄液（CSF）","zh-Hans":"脑脊液（CSF）","zh-Hant":"腦脊髓液（CSF）"},"ALL-009":{"en":"Intrathecal chemotherapy","ja":"髄腔内化学療法","zh-Hans":"鞘内化疗","zh-Hant":"鞘內化學治療"},"ALL-010":{"en":"Central nervous system prophylaxis in ALL","ja":"ALLの中枢神経系再発予防","zh-Hans":"ALL的中枢神经系统预防治疗","zh-Hant":"ALL的中樞神經系統預防性治療"},"ALL-011":{"en":"CD19 cell surface marker","ja":"細胞表面マーカーCD19","zh-Hans":"CD19细胞表面标志物","zh-Hant":"CD19細胞表面標記"},"ALL-012":{"en":"CD22 cell surface marker","ja":"細胞表面マーカーCD22","zh-Hans":"CD22细胞表面标志物","zh-Hant":"CD22細胞表面標記"},"ALL-013":{"en":"Colony-stimulating factor (CSF)","ja":"コロニー刺激因子（CSF）","zh-Hans":"集落刺激因子（CSF）","zh-Hant":"群落刺激因子（CSF）"},"AML-001":{"en":"Blast cells in leukemia","ja":"白血病の芽球","zh-Hans":"白血病中的原始细胞","zh-Hant":"白血病中的芽細胞"},"AML-002":{"en":"Karyotype testing in leukemia","ja":"白血病の核型検査","zh-Hans":"白血病核型分析","zh-Hant":"白血病核型分析"},"AML-003":{"en":"European LeukemiaNet genetic risk classification in AML","ja":"AMLのELN遺伝学的リスク分類","zh-Hans":"欧洲白血病网AML遗传风险分层","zh-Hant":"歐洲白血病網AML遺傳風險分層"},"AML-004":{"en":"FLT3 gene in AML","ja":"AMLのFLT3遺伝子","zh-Hans":"AML的FLT3基因","zh-Hant":"AML的FLT3基因"},"AML-005":{"en":"FLT3 internal tandem duplication (FLT3-ITD)","ja":"FLT3遺伝子の内部縦列重複（FLT3-ITD）","zh-Hans":"FLT3内部串联重复（FLT3-ITD）","zh-Hant":"FLT3內部串聯重複（FLT3-ITD）"},"AML-006":{"en":"FLT3 tyrosine kinase domain mutation (FLT3-TKD)","ja":"FLT3チロシンキナーゼ領域変異（FLT3-TKD）","zh-Hans":"FLT3酪氨酸激酶结构域突变（FLT3-TKD）","zh-Hant":"FLT3酪胺酸激酶結構域突變（FLT3-TKD）"},"AML-007":{"en":"NPM1 gene in AML","ja":"AMLのNPM1遺伝子","zh-Hans":"AML的NPM1基因","zh-Hant":"AML的NPM1基因"},"AML-008":{"en":"CEBPA gene in AML","ja":"AMLのCEBPA遺伝子","zh-Hans":"AML的CEBPA基因","zh-Hant":"AML的CEBPA基因"},"AML-009":{"en":"Core-binding factor acute myeloid leukemia (CBF-AML)","ja":"コア結合因子急性骨髄性白血病（CBF-AML）","zh-Hans":"核心结合因子急性髓系白血病（CBF-AML）","zh-Hant":"核心結合因子急性骨髓性白血病（CBF-AML）"},"AML-010":{"en":"Acute promyelocytic leukemia (APL)","ja":"急性前骨髄球性白血病（APL）","zh-Hans":"急性早幼粒细胞白血病（APL）","zh-Hant":"急性前骨髓性白血病（APL）"},"AML-011":{"en":"PML::RARA fusion gene","ja":"PML::RARA融合遺伝子","zh-Hans":"PML::RARA融合基因","zh-Hant":"PML::RARA融合基因"},"AML-012":{"en":"Myeloid sarcoma","ja":"骨髄肉腫","zh-Hans":"髓系肉瘤","zh-Hant":"骨髓性肉瘤"},"BPR-001":{"en":"Pathologic complete response (pCR) in breast cancer","ja":"乳がんの病理学的完全奏効（pCR）","zh-Hans":"乳腺癌病理完全缓解（pCR）","zh-Hant":"乳癌病理完全反應（pCR）"},"BPR-002":{"en":"Residual cancer burden index (RCB) in breast cancer","ja":"乳がんの残存がん量指標（RCB）","zh-Hans":"乳腺癌残余肿瘤负荷指数（RCB）","zh-Hant":"乳癌殘餘腫瘤負荷指數（RCB）"},"BPR-003":{"en":"Residual cancer burden class in breast cancer","ja":"乳がんの残存がん量クラス（RCBクラス）","zh-Hans":"乳腺癌残余肿瘤负荷分级（RCB分级）","zh-Hant":"乳癌殘餘腫瘤負荷分級（RCB分級）"},"BPR-004":{"en":"Breast tumor bed after neoadjuvant therapy","ja":"乳がん術前治療後の腫瘍床","zh-Hans":"乳腺癌新辅助治疗后的肿瘤床","zh-Hant":"乳癌術前輔助治療後的腫瘤床"},"BPR-005":{"en":"Post-neoadjuvant pathologic stage (ypTNM) in breast cancer","ja":"乳がん術前治療後の病理病期（ypTNM）","zh-Hans":"乳腺癌新辅助治疗后病理分期（ypTNM）","zh-Hant":"乳癌術前輔助治療後病理分期（ypTNM）"},"BPR-006":{"en":"ypT0/is ypN0 in breast cancer pathology","ja":"乳がん病理報告のypT0/is ypN0","zh-Hans":"乳腺癌病理报告的ypT0/is ypN0","zh-Hant":"乳癌病理報告的ypT0/is ypN0"},"BPR-007":{"en":"Isolated tumor cells (ITCs) in breast cancer lymph nodes","ja":"乳がんリンパ節の孤立性腫瘍細胞（ITC）","zh-Hans":"乳腺癌淋巴结孤立肿瘤细胞（ITC）","zh-Hant":"乳癌淋巴結孤立腫瘤細胞（ITC）"},"BPR-008":{"en":"Lymph node micrometastasis in post-treatment breast pathology","ja":"乳がん治療後病理のリンパ節微小転移","zh-Hans":"乳腺癌治疗后病理的淋巴结微转移","zh-Hant":"乳癌治療後病理的淋巴結微轉移"},"BPR-009":{"en":"Residual invasive breast cancer after neoadjuvant therapy","ja":"乳がん術前治療後の残存浸潤がん","zh-Hans":"乳腺癌新辅助治疗后残留浸润癌","zh-Hant":"乳癌術前輔助治療後殘存浸潤癌"},"BR-001":{"en":"Estrogen receptor (ER) in breast cancer","ja":"乳がんのエストロゲン受容体（ER）","zh-Hans":"乳腺癌雌激素受体（ER）","zh-Hant":"乳癌雌激素受體（ER）"},"BR-002":{"en":"Progesterone receptor (PR) in breast cancer","ja":"乳がんのプロゲステロン受容体（PR）","zh-Hans":"乳腺癌孕激素受体（PR）","zh-Hant":"乳癌黃體素受體（PR）"},"BR-003":{"en":"Hormone receptor-positive breast cancer (HR+)","ja":"ホルモン受容体陽性乳がん（HR+）","zh-Hans":"激素受体阳性乳腺癌（HR+）","zh-Hant":"荷爾蒙受體陽性乳癌（HR+）"},"BR-004":{"en":"ER low positive breast cancer","ja":"ER低陽性乳がん","zh-Hans":"ER低阳性乳腺癌","zh-Hant":"ER低陽性乳癌"},"BR-005":{"en":"HER2 immunohistochemistry (IHC) in breast cancer","ja":"乳がんのHER2免疫染色（IHC）","zh-Hans":"乳腺癌HER2免疫组化（IHC）","zh-Hant":"乳癌HER2免疫組織化學染色（IHC）"},"BR-006":{"en":"HER2 IHC 2+ in breast cancer","ja":"乳がんのHER2免疫染色2+","zh-Hans":"乳腺癌HER2免疫组化2+","zh-Hant":"乳癌HER2免疫染色2+"},"BR-007":{"en":"HER2 in situ hybridization (ISH) in breast cancer","ja":"乳がんのHER2 in situハイブリダイゼーション（ISH）","zh-Hans":"乳腺癌HER2原位杂交（ISH）","zh-Hant":"乳癌HER2原位雜交（ISH）"},"BR-008":{"en":"HER2-positive breast cancer","ja":"HER2陽性乳がん","zh-Hans":"HER2阳性乳腺癌","zh-Hant":"HER2陽性乳癌"},"BR-009":{"en":"HER2-low breast cancer","ja":"HER2低発現乳がん","zh-Hans":"HER2低表达乳腺癌","zh-Hant":"HER2低表現乳癌"},"BR-010":{"en":"HER2-ultralow breast cancer","ja":"HER2超低発現乳がん","zh-Hans":"HER2超低表达乳腺癌","zh-Hant":"HER2超低表現乳癌"},"BR-011":{"en":"Luminal A breast cancer","ja":"ルミナルA型乳がん","zh-Hans":"管腔A型乳腺癌","zh-Hant":"管腔A型乳癌"},"BR-012":{"en":"Luminal B breast cancer","ja":"ルミナルB型乳がん","zh-Hans":"管腔B型乳腺癌","zh-Hant":"管腔B型乳癌"},"BRP-021":{"en":"PIK3CA gene mutation in breast cancer","ja":"乳がんのPIK3CA遺伝子変異","zh-Hans":"乳腺癌PIK3CA基因突变","zh-Hant":"乳癌PIK3CA基因突變"},"BRP-022":{"en":"AKT1 gene mutation in breast cancer","ja":"乳がんのAKT1遺伝子変異","zh-Hans":"乳腺癌AKT1基因突变","zh-Hant":"乳癌AKT1基因突變"},"BRP-023":{"en":"PTEN gene alteration in breast cancer","ja":"乳がんのPTEN遺伝子異常","zh-Hans":"乳腺癌PTEN基因改变","zh-Hant":"乳癌PTEN基因變異"},"BRP-024":{"en":"PTEN protein loss in breast cancer","ja":"乳がんのPTENタンパク質発現消失","zh-Hans":"乳腺癌PTEN蛋白表达缺失","zh-Hant":"乳癌PTEN蛋白表現缺失"},"BRP-025":{"en":"ESR1 gene mutation in breast cancer","ja":"乳がんのESR1遺伝子変異","zh-Hans":"乳腺癌ESR1基因突变","zh-Hant":"乳癌ESR1基因突變"},"BRP-026":{"en":"ESR1 Y537S variant","ja":"ESR1 Y537S変異","zh-Hans":"ESR1 Y537S突变","zh-Hant":"ESR1 Y537S突變"},"BRP-027":{"en":"ESR1 D538G variant","ja":"ESR1 D538G変異","zh-Hans":"ESR1 D538G突变","zh-Hant":"ESR1 D538G突變"},"BRP-028":{"en":"Nottingham histologic grade in breast cancer","ja":"乳がんのノッティンガム組織学的グレード","zh-Hans":"乳腺癌诺丁汉组织学分级","zh-Hant":"乳癌諾丁漢組織學分級"},"BRP-029":{"en":"Breast cancer stage","ja":"乳がんの病期","zh-Hans":"乳腺癌分期","zh-Hant":"乳癌分期"},"BRP-030":{"en":"Pretreatment clinical TNM stage (cTNM)","ja":"治療前の臨床TNM分類（cTNM）","zh-Hans":"治疗前临床TNM分期（cTNM）","zh-Hant":"治療前臨床TNM分期（cTNM）"},"BRP-031":{"en":"Pathologic TNM stage (pTNM)","ja":"病理学的TNM分類（pTNM）","zh-Hans":"病理TNM分期（pTNM）","zh-Hant":"病理TNM分期（pTNM）"},"BIL-001":{"en":"Biliary tract cancer (BTC)","ja":"胆道がん（BTC）","zh-Hans":"胆道癌（BTC）","zh-Hant":"膽道癌（BTC）"},"BIL-002":{"en":"Cholangiocarcinoma (CCA)","ja":"胆管がん（CCA）","zh-Hans":"胆管癌（CCA）","zh-Hant":"膽管癌（CCA）"},"BIL-003":{"en":"Intrahepatic cholangiocarcinoma (iCCA)","ja":"肝内胆管がん（iCCA）","zh-Hans":"肝内胆管癌（iCCA）","zh-Hant":"肝內膽管癌（iCCA）"},"BIL-004":{"en":"Perihilar cholangiocarcinoma (pCCA)","ja":"肝門部胆管がん（pCCA）","zh-Hans":"肝门部胆管癌（pCCA）","zh-Hant":"肝門部膽管癌（pCCA）"},"BIL-005":{"en":"Distal cholangiocarcinoma (dCCA)","ja":"遠位胆管がん（dCCA）","zh-Hans":"远端胆管癌（dCCA）","zh-Hant":"遠端膽管癌（dCCA）"},"BIL-006":{"en":"Gallbladder cancer","ja":"胆のうがん","zh-Hans":"胆囊癌","zh-Hant":"膽囊癌"},"BIL-007":{"en":"FGFR2 fusion or rearrangement in bile duct cancer","ja":"胆管がんのFGFR2融合・再構成","zh-Hans":"胆管癌FGFR2融合或重排","zh-Hant":"膽管癌FGFR2融合或重排"},"BIL-008":{"en":"IDH1 R132 mutation in cholangiocarcinoma","ja":"胆管がんのIDH1 R132変異","zh-Hans":"胆管癌IDH1 R132突变","zh-Hant":"膽管癌IDH1 R132突變"},"BIL-009":{"en":"HER2 protein staining in biliary tract cancer","ja":"胆道がんのHER2免疫染色","zh-Hans":"胆道癌HER2蛋白免疫组化","zh-Hant":"膽道癌HER2蛋白免疫組織化學染色"},"BIL-010":{"en":"Magnetic resonance cholangiopancreatography (MRCP)","ja":"磁気共鳴胆管膵管撮影（MRCP）","zh-Hans":"磁共振胰胆管成像（MRCP）","zh-Hant":"磁振膽胰管攝影（MRCP）"},"BIL-011":{"en":"Percutaneous transhepatic biliary drainage (PTBD)","ja":"経皮経肝胆道ドレナージ（PTBD）","zh-Hans":"经皮肝穿刺胆道引流（PTBD）","zh-Hant":"經皮穿肝膽道引流（PTBD）"},"BIL-012":{"en":"Bile duct obstruction","ja":"胆管閉塞","zh-Hans":"胆管梗阻","zh-Hant":"膽管阻塞"},"BLA-001":{"en":"Bladder cystoscopy","ja":"膀胱鏡検査","zh-Hans":"膀胱镜检查","zh-Hant":"膀胱鏡檢查"},"BLA-002":{"en":"Urine cytology","ja":"尿細胞診","zh-Hans":"尿液细胞学检查","zh-Hant":"尿液細胞學檢查"},"BLA-003":{"en":"Non-muscle-invasive bladder cancer (NMIBC)","ja":"筋層非浸潤性膀胱がん（NMIBC）","zh-Hans":"非肌层浸润性膀胱癌（NMIBC）","zh-Hant":"非肌肉侵犯性膀胱癌（NMIBC）"},"BLA-004":{"en":"Muscle-invasive bladder cancer (MIBC)","ja":"筋層浸潤性膀胱がん（MIBC）","zh-Hans":"肌层浸润性膀胱癌（MIBC）","zh-Hant":"肌肉侵犯性膀胱癌（MIBC）"},"BLA-005":{"en":"Bladder carcinoma in situ (CIS)","ja":"膀胱上皮内がん（CIS）","zh-Hans":"膀胱原位癌（CIS）","zh-Hant":"膀胱原位癌（CIS）"},"BLA-006":{"en":"Transurethral resection of bladder tumor (TURBT)","ja":"経尿道的膀胱腫瘍切除術（TURBT）","zh-Hans":"经尿道膀胱肿瘤切除术（TURBT）","zh-Hant":"經尿道膀胱腫瘤切除術（TURBT）"},"BLA-007":{"en":"Repeat transurethral resection of bladder tumor","ja":"再経尿道的膀胱腫瘍切除術","zh-Hans":"二次经尿道膀胱肿瘤切除术","zh-Hant":"二次經尿道膀胱腫瘤切除術"},"BLA-008":{"en":"Intravesical BCG treatment","ja":"BCG膀胱内注入療法","zh-Hans":"膀胱内卡介苗灌注治疗（BCG）","zh-Hant":"膀胱內卡介苗灌注治療（BCG）"},"PAN-001":{"en":"Pancreatic ductal adenocarcinoma (PDAC)","ja":"膵管腺がん（PDAC）","zh-Hans":"胰腺导管腺癌（PDAC）","zh-Hant":"胰臟導管腺癌（PDAC）"},"PAN-002":{"en":"Resectable pancreatic cancer","ja":"切除可能膵がん","zh-Hans":"可切除胰腺癌","zh-Hant":"可切除胰臟癌"},"PAN-003":{"en":"Borderline resectable pancreatic cancer","ja":"切除可能境界膵がん","zh-Hans":"交界可切除胰腺癌","zh-Hant":"邊緣可切除胰臟癌"},"PAN-004":{"en":"Locally advanced pancreatic cancer","ja":"局所進行膵がん","zh-Hans":"局部晚期胰腺癌","zh-Hant":"局部晚期胰臟癌"},"PAN-005":{"en":"Pancreas protocol CT","ja":"膵臓専用プロトコルのCT","zh-Hans":"胰腺专用方案CT","zh-Hant":"胰臟專用電腦斷層"},"PAN-006":{"en":"Endoscopic ultrasound (EUS)","ja":"超音波内視鏡検査（EUS）","zh-Hans":"内镜超声检查（EUS）","zh-Hant":"內視鏡超音波檢查（EUS）"},"PAN-007":{"en":"Endoscopic ultrasound-guided fine-needle biopsy (EUS-FNB)","ja":"超音波内視鏡ガイド下組織生検（EUS-FNB）","zh-Hans":"超声内镜引导下细针组织活检（EUS-FNB）","zh-Hant":"內視鏡超音波導引細針組織切片（EUS-FNB）"},"PAN-008":{"en":"Endoscopic retrograde cholangiopancreatography (ERCP)","ja":"内視鏡的逆行性胆管膵管造影（ERCP）","zh-Hans":"内镜逆行胰胆管造影（ERCP）","zh-Hant":"內視鏡逆行性膽胰管攝影（ERCP）"},"PAN-009":{"en":"Biliary stent","ja":"胆道ステント","zh-Hans":"胆道支架","zh-Hant":"膽道支架"},"PAN-010":{"en":"Carbohydrate antigen 19-9 (CA19-9)","ja":"糖鎖抗原19-9（CA19-9）","zh-Hans":"糖类抗原19-9（CA19-9）","zh-Hant":"醣類抗原19-9（CA19-9）"},"PAN-011":{"en":"Pancreaticoduodenectomy (Whipple procedure)","ja":"膵頭十二指腸切除術（ウィップル手術）","zh-Hans":"胰十二指肠切除术（Whipple手术）","zh-Hant":"胰十二指腸切除術（惠普爾手術）"},"PAN-012":{"en":"Distal pancreatectomy","ja":"膵体尾部切除術","zh-Hans":"远端胰腺切除术","zh-Hant":"遠端胰臟切除術"},"PRO-001":{"en":"Prostate-specific antigen density (PSAD)","ja":"PSA密度（PSAD）","zh-Hans":"前列腺特异性抗原密度（PSAD）","zh-Hant":"攝護腺特異抗原密度（PSAD）"},"PRO-002":{"en":"Prostate-specific antigen velocity (PSAV)","ja":"PSA上昇速度（PSAV）","zh-Hans":"前列腺特异性抗原变化速度（PSAV）","zh-Hant":"攝護腺特異抗原變化速率（PSAV）"},"PRO-003":{"en":"Percentage of free PSA","ja":"遊離型PSA比率","zh-Hans":"游离PSA百分比","zh-Hant":"游離PSA百分比"},"PRO-004":{"en":"Prostate Imaging Reporting and Data System (PI-RADS)","ja":"前立腺MRI評価分類（PI-RADS）","zh-Hans":"前列腺MRI报告及数据系统（PI-RADS）","zh-Hant":"攝護腺MRI報告與資料系統（PI-RADS）"},"PRO-005":{"en":"Multiparametric prostate MRI (mpMRI)","ja":"前立腺マルチパラメトリックMRI（mpMRI）","zh-Hans":"前列腺多参数磁共振成像（mpMRI）","zh-Hant":"攝護腺多參數磁振造影（mpMRI）"},"PRO-006":{"en":"Gleason score in prostate cancer","ja":"前立腺がんのグリソンスコア","zh-Hans":"前列腺癌格里森评分","zh-Hant":"攝護腺癌葛里森分數"},"PRO-007":{"en":"Prostate cancer pathology Grade Group","ja":"前立腺がん病理のグレードグループ","zh-Hans":"前列腺癌病理分级组","zh-Hant":"攝護腺癌病理分級組"},"PRO-008":{"en":"Prostate Gleason score 3+4=7","ja":"前立腺グリソンスコア3+4=7","zh-Hans":"前列腺格里森评分3+4=7","zh-Hant":"攝護腺葛里森分數3+4=7"},"PRO-009":{"en":"Prostate Gleason score 4+3=7","ja":"前立腺グリソンスコア4+3=7","zh-Hans":"前列腺格里森评分4+3=7","zh-Hant":"攝護腺葛里森分數4+3=7"},"PRO-010":{"en":"MRI-targeted prostate biopsy","ja":"MRI標的前立腺生検","zh-Hans":"MRI靶向前列腺活检","zh-Hant":"MRI標靶攝護腺切片"},"PRO-011":{"en":"Systematic prostate biopsy","ja":"系統的前立腺生検","zh-Hans":"系统性前列腺活检","zh-Hant":"系統性攝護腺切片"},"PRO-012":{"en":"Prostate-specific membrane antigen PET (PSMA PET)","ja":"前立腺特異的膜抗原PET（PSMA PET）","zh-Hans":"前列腺特异性膜抗原PET（PSMA PET）","zh-Hant":"攝護腺特異性膜抗原PET（PSMA PET）"},"THY-001":{"en":"Korean Thyroid Imaging Reporting and Data System (K-TIRADS)","ja":"韓国の甲状腺超音波分類（K-TIRADS）","zh-Hans":"韩国甲状腺超声报告分类（K-TIRADS）","zh-Hant":"韓國甲狀腺超音波報告分類（K-TIRADS）"},"THY-002":{"en":"K-TIRADS 3: low suspicion thyroid ultrasound","ja":"K-TIRADS 3：甲状腺超音波で低疑い","zh-Hans":"K-TIRADS 3：甲状腺超声低度可疑","zh-Hant":"K-TIRADS 3：甲狀腺超音波低度可疑"},"THY-003":{"en":"K-TIRADS 4: intermediate suspicion thyroid ultrasound","ja":"K-TIRADS 4：甲状腺超音波で中等度疑い","zh-Hans":"K-TIRADS 4：甲状腺超声中度可疑","zh-Hant":"K-TIRADS 4：甲狀腺超音波中度可疑"},"THY-004":{"en":"K-TIRADS 5: high suspicion thyroid ultrasound","ja":"K-TIRADS 5：甲状腺超音波で高い疑い","zh-Hans":"K-TIRADS 5：甲状腺超声高度可疑","zh-Hant":"K-TIRADS 5：甲狀腺超音波高度可疑"},"THY-005":{"en":"Bethesda System for Reporting Thyroid Cytopathology","ja":"甲状腺細胞診のベセスダ分類","zh-Hans":"甲状腺细胞病理学贝塞斯达分类","zh-Hant":"甲狀腺細胞病理貝塞斯達分類"},"THY-006":{"en":"Thyroid Bethesda I: nondiagnostic","ja":"甲状腺ベセスダI：診断不能","zh-Hans":"甲状腺贝塞斯达I类：无法诊断","zh-Hant":"甲狀腺貝塞斯達I類：無法診斷"},"THY-007":{"en":"Thyroid Bethesda II: benign","ja":"甲状腺ベセスダII：良性","zh-Hans":"甲状腺贝塞斯达II类：良性","zh-Hant":"甲狀腺貝塞斯達II類：良性"},"THY-008":{"en":"Thyroid Bethesda III: atypia of undetermined significance","ja":"甲状腺ベセスダIII：意義不明な異型","zh-Hans":"甲状腺贝塞斯达III类：意义不明的非典型","zh-Hant":"甲狀腺貝塞斯達III類：意義未明的非典型"},"THY-009":{"en":"Thyroid Bethesda IV: follicular neoplasm","ja":"甲状腺ベセスダIV：濾胞性腫瘍","zh-Hans":"甲状腺贝塞斯达IV类：滤泡性肿瘤","zh-Hant":"甲狀腺貝塞斯達IV類：濾泡性腫瘤"},"THY-010":{"en":"Thyroid Bethesda V: suspicious for malignancy","ja":"甲状腺ベセスダV：悪性疑い","zh-Hans":"甲状腺贝塞斯达V类：可疑恶性","zh-Hant":"甲狀腺貝塞斯達V類：疑似惡性"},"THY-011":{"en":"Thyroid Bethesda VI: malignant","ja":"甲状腺ベセスダVI：悪性","zh-Hans":"甲状腺贝塞斯达VI类：恶性","zh-Hant":"甲狀腺貝塞斯達VI類：惡性"},"THY-012":{"en":"Thyroglobulin antibody (TgAb)","ja":"抗サイログロブリン抗体（TgAb）","zh-Hans":"抗甲状腺球蛋白抗体（TgAb）","zh-Hant":"抗甲狀腺球蛋白抗體（TgAb）"},"ESO-001":{"en":"Esophageal squamous cell carcinoma (ESCC)","ja":"食道扁平上皮がん（ESCC）","zh-Hans":"食管鳞状细胞癌（ESCC）","zh-Hant":"食道鱗狀細胞癌（ESCC）"},"ESO-002":{"en":"Esophageal adenocarcinoma (EAC)","ja":"食道腺がん（EAC）","zh-Hans":"食管腺癌（EAC）","zh-Hant":"食道腺癌（EAC）"},"ESO-003":{"en":"Endoscopic ultrasound staging of esophageal cancer","ja":"食道がんの超音波内視鏡による病期診断","zh-Hans":"食管癌超声内镜分期","zh-Hant":"食道癌內視鏡超音波分期"},"ESO-004":{"en":"Barrett esophagus","ja":"バレット食道","zh-Hans":"巴雷特食管","zh-Hant":"巴瑞特氏食道"},"ESO-005":{"en":"Low-grade dysplasia in Barrett esophagus","ja":"バレット食道の低異型度異形成","zh-Hans":"巴雷特食管低级别异型增生","zh-Hant":"巴瑞特氏食道低度異生"},"ESO-006":{"en":"High-grade dysplasia in Barrett esophagus","ja":"バレット食道の高異型度異形成","zh-Hans":"巴雷特食管高级别异型增生","zh-Hant":"巴瑞特氏食道高度異生"},"ESO-007":{"en":"Esophageal cancer T1a: mucosal invasion","ja":"食道がんT1a：粘膜層浸潤","zh-Hans":"食管癌T1a：侵犯黏膜层","zh-Hant":"食道癌T1a：侵犯黏膜層"},"ESO-008":{"en":"Esophageal cancer T1b: submucosal invasion","ja":"食道がんT1b：粘膜下層浸潤","zh-Hans":"食管癌T1b：侵犯黏膜下层","zh-Hant":"食道癌T1b：侵犯黏膜下層"},"ESO-009":{"en":"Esophageal endoscopic mucosal resection (EMR)","ja":"食道内視鏡的粘膜切除術（EMR）","zh-Hans":"食管内镜黏膜切除术（EMR）","zh-Hant":"食道內視鏡黏膜切除術（EMR）"},"ESO-010":{"en":"Esophageal endoscopic submucosal dissection (ESD)","ja":"食道内視鏡的粘膜下層剥離術（ESD）","zh-Hans":"食管内镜黏膜下剥离术（ESD）","zh-Hant":"食道內視鏡黏膜下剝離術（ESD）"},"ESO-011":{"en":"Vertical margin of esophageal endoscopic resection","ja":"食道内視鏡切除の垂直断端","zh-Hans":"食管内镜切除的垂直切缘","zh-Hant":"食道內視鏡切除的垂直切緣"},"ESO-012":{"en":"Lymphovascular invasion in esophageal cancer (LVI)","ja":"食道がんの脈管侵襲（LVI）","zh-Hans":"食管癌淋巴血管侵犯（LVI）","zh-Hant":"食道癌淋巴血管侵犯（LVI）"},"GSP-001":{"en":"Lauren intestinal-type gastric cancer","ja":"胃がんのLauren分類・腸型","zh-Hans":"胃癌Lauren分型：肠型","zh-Hant":"胃癌Lauren分型：腸型"},"GSP-002":{"en":"Lauren diffuse-type gastric cancer","ja":"胃がんのLauren分類・びまん型","zh-Hans":"胃癌Lauren分型：弥漫型","zh-Hant":"胃癌Lauren分型：瀰漫型"},"GSP-003":{"en":"Poorly cohesive carcinoma of the stomach","ja":"胃の低接着性癌","zh-Hans":"胃低黏附性癌","zh-Hant":"胃低黏附性癌"},"GSP-004":{"en":"Gastric signet-ring cell carcinoma","ja":"胃印環細胞がん","zh-Hans":"胃印戒细胞癌","zh-Hant":"胃印戒細胞癌"},"GSP-005":{"en":"Gastric cancer subserosal invasion (pT3)","ja":"胃がんの漿膜下層浸潤（pT3）","zh-Hans":"胃癌侵犯浆膜下层（pT3）","zh-Hant":"胃癌侵犯漿膜下層（pT3）"},"GSP-006":{"en":"Gastric cancer serosal invasion (pT4a)","ja":"胃がんの漿膜浸潤（pT4a）","zh-Hans":"胃癌侵犯浆膜（pT4a）","zh-Hant":"胃癌侵犯漿膜（pT4a）"},"GSP-007":{"en":"Examined and positive lymph node counts in gastric cancer","ja":"胃がんの検索リンパ節数と転移リンパ節数","zh-Hans":"胃癌检查淋巴结数与转移淋巴结数","zh-Hant":"胃癌檢查淋巴結數與轉移淋巴結數"},"GSP-008":{"en":"D2 lymph node dissection for gastric cancer","ja":"胃がんのD2リンパ節郭清","zh-Hans":"胃癌D2淋巴结清扫","zh-Hant":"胃癌D2淋巴結廓清"},"GSP-009":{"en":"Proximal margin in gastric cancer surgery","ja":"胃がん切除の口側断端","zh-Hans":"胃癌手术近端切缘","zh-Hant":"胃癌手術近端切緣"},"GSP-010":{"en":"Distal margin in gastric cancer surgery","ja":"胃がん切除の肛門側断端","zh-Hans":"胃癌手术远端切缘","zh-Hant":"胃癌手術遠端切緣"},"GST-001":{"en":"Gastroesophageal junction (GEJ)","ja":"食道胃接合部（GEJ）","zh-Hans":"胃食管结合部（GEJ）","zh-Hant":"胃食道交界處（GEJ）"},"GST-002":{"en":"Gastroesophageal junction adenocarcinoma","ja":"食道胃接合部腺がん","zh-Hans":"胃食管结合部腺癌","zh-Hant":"胃食道交界處腺癌"},"GST-003":{"en":"HER2 immunostaining in gastric cancer","ja":"胃がんのHER2免疫染色","zh-Hans":"胃癌HER2蛋白免疫组化","zh-Hant":"胃癌HER2蛋白免疫組織化學染色"},"GST-004":{"en":"HER2 IHC 2+ in gastric cancer","ja":"胃がんのHER2免疫染色2+","zh-Hans":"胃癌HER2免疫组化2+","zh-Hant":"胃癌HER2免疫染色2+"},"GST-005":{"en":"HER2 gene amplification testing in gastric cancer","ja":"胃がんのHER2遺伝子増幅検査","zh-Hans":"胃癌HER2基因扩增检测","zh-Hant":"胃癌HER2基因擴增檢測"},"GST-006":{"en":"Regional heterogeneity of HER2 expression in gastric cancer","ja":"胃がんのHER2発現の部位による違い","zh-Hans":"胃癌HER2表达的区域异质性","zh-Hant":"胃癌HER2表現的區域異質性"},"GST-007":{"en":"Claudin 18.2 (CLDN18.2)","ja":"クローディン18.2（CLDN18.2）","zh-Hans":"紧密连接蛋白18.2（CLDN18.2）","zh-Hant":"緊密連接蛋白18.2（CLDN18.2）"},"GST-008":{"en":"CLDN18.2 protein immunostaining","ja":"CLDN18.2タンパク質の免疫染色","zh-Hans":"CLDN18.2蛋白免疫组化","zh-Hant":"CLDN18.2蛋白免疫組織化學染色"},"GST-009":{"en":"CLDN18.2 positive result","ja":"CLDN18.2陽性の結果","zh-Hans":"CLDN18.2检测阳性","zh-Hant":"CLDN18.2檢測陽性"},"GST-010":{"en":"PD-L1 combined positive score (CPS) in gastric cancer","ja":"胃がんのPD-L1 CPS（複合陽性スコア）","zh-Hans":"胃癌PD-L1联合阳性评分（CPS）","zh-Hant":"胃癌PD-L1綜合陽性分數（CPS）"},"GST-011":{"en":"Epstein–Barr virus-associated gastric cancer","ja":"EBウイルス関連胃がん","zh-Hans":"EB病毒相关胃癌","zh-Hant":"EB病毒相關胃癌"},"GST-012":{"en":"EBER in situ hybridization (EBER ISH) in gastric cancer","ja":"胃がんのEBER in situハイブリダイゼーション","zh-Hans":"胃癌EBER原位杂交（EBER ISH）","zh-Hant":"胃癌EBER原位雜交（EBER ISH）"},"KID-001":{"en":"Renal cell carcinoma (RCC)","ja":"腎細胞がん（RCC）","zh-Hans":"肾细胞癌（RCC）","zh-Hant":"腎細胞癌（RCC）"},"KID-002":{"en":"Clear cell renal cell carcinoma (ccRCC)","ja":"淡明細胞型腎細胞がん（ccRCC）","zh-Hans":"透明细胞肾细胞癌（ccRCC）","zh-Hant":"透明細胞腎細胞癌（ccRCC）"},"KID-003":{"en":"Papillary renal cell carcinoma (pRCC)","ja":"乳頭状腎細胞がん（pRCC）","zh-Hans":"乳头状肾细胞癌（pRCC）","zh-Hant":"乳突型腎細胞癌（pRCC）"},"KID-004":{"en":"Chromophobe renal cell carcinoma (chRCC)","ja":"嫌色素性腎細胞がん（chRCC）","zh-Hans":"嫌色细胞肾细胞癌（chRCC）","zh-Hant":"嫌色性腎細胞癌（chRCC）"},"KID-005":{"en":"WHO/ISUP grade in renal cell carcinoma","ja":"腎細胞がんのWHO/ISUP核異型度","zh-Hans":"肾细胞癌WHO/ISUP分级","zh-Hant":"腎細胞癌WHO/ISUP分級"},"KID-006":{"en":"Sarcomatoid differentiation in renal cell carcinoma","ja":"腎細胞がんの肉腫様分化","zh-Hans":"肾细胞癌肉瘤样分化","zh-Hant":"腎細胞癌肉瘤樣分化"},"KID-007":{"en":"Partial nephrectomy for kidney cancer","ja":"腎がんの腎部分切除術","zh-Hans":"肾癌肾部分切除术","zh-Hant":"腎癌腎部分切除術"},"KID-008":{"en":"Radical nephrectomy for kidney cancer","ja":"腎がんの根治的腎摘除術","zh-Hans":"肾癌根治性肾切除术","zh-Hant":"腎癌根治性腎切除術"},"KID-009":{"en":"Positive surgical margin in kidney cancer","ja":"腎がん手術の切除断端陽性","zh-Hans":"肾癌手术切缘阳性","zh-Hant":"腎癌手術切緣陽性"},"KID-010":{"en":"Renal mass biopsy","ja":"腎腫瘤生検","zh-Hans":"肾脏肿块活检","zh-Hant":"腎腫塊切片檢查"},"KID-011":{"en":"VHL gene in renal cell carcinoma","ja":"腎細胞がんのVHL遺伝子","zh-Hans":"肾细胞癌VHL基因","zh-Hant":"腎細胞癌VHL基因"},"KID-012":{"en":"IMDC risk groups in metastatic renal cell carcinoma","ja":"転移性腎細胞がんのIMDCリスク分類","zh-Hans":"转移性肾细胞癌IMDC风险分组","zh-Hant":"轉移性腎細胞癌IMDC風險分組"},"LIV-001":{"en":"Liver Imaging Reporting and Data System for CT/MRI (LI-RADS)","ja":"肝CT・MRIのLI-RADS分類","zh-Hans":"肝脏CT和MRI的LI-RADS分类","zh-Hant":"肝臟CT與MRI的LI-RADS分類"},"LIV-002":{"en":"LI-RADS LR-3: intermediate probability of HCC","ja":"LI-RADS LR-3：肝細胞がんの可能性が中等度","zh-Hans":"LI-RADS LR-3：肝细胞癌可能性中等","zh-Hant":"LI-RADS LR-3：肝細胞癌可能性中等"},"LIV-003":{"en":"LI-RADS LR-4: probable HCC","ja":"LI-RADS LR-4：肝細胞がんの可能性が高い","zh-Hans":"LI-RADS LR-4：肝细胞癌可能性高","zh-Hant":"LI-RADS LR-4：肝細胞癌可能性高"},"LIV-004":{"en":"LI-RADS LR-5: imaging criteria for HCC","ja":"LI-RADS LR-5：肝細胞がんの画像診断基準を満たす","zh-Hans":"LI-RADS LR-5：符合肝细胞癌影像标准","zh-Hant":"LI-RADS LR-5：符合肝細胞癌影像標準"},"LIV-005":{"en":"LI-RADS LR-M: likely malignant, not specific for HCC","ja":"LI-RADS LR-M：悪性が疑われるが肝細胞がんに特異的でない","zh-Hans":"LI-RADS LR-M：疑似恶性但对肝细胞癌无特异性","zh-Hant":"LI-RADS LR-M：疑似惡性但非肝細胞癌特異"},"LIV-006":{"en":"LI-RADS LR-TIV: tumor in vein","ja":"LI-RADS LR-TIV：静脈内腫瘍","zh-Hans":"LI-RADS LR-TIV：静脉内肿瘤","zh-Hant":"LI-RADS LR-TIV：靜脈內腫瘤"},"LIV-007":{"en":"Arterial phase hyperenhancement (APHE) on liver imaging","ja":"肝画像の動脈相濃染（APHE）","zh-Hans":"肝影像动脉期高强化（APHE）","zh-Hant":"肝影像動脈期高增強（APHE）"},"LIV-008":{"en":"Contrast washout on liver imaging","ja":"肝画像の造影剤洗い出し所見","zh-Hans":"肝影像的对比剂洗脱","zh-Hant":"肝影像的顯影劑洗出"},"LIV-009":{"en":"Alpha-fetoprotein (AFP) in liver cancer","ja":"肝がんのアルファフェトプロテイン（AFP）","zh-Hans":"肝癌甲胎蛋白（AFP）","zh-Hant":"肝癌甲型胎兒蛋白（AFP）"},"LIV-010":{"en":"PIVKA-II (DCP) liver tumor marker","ja":"肝がん腫瘍マーカーPIVKA-II（DCP）","zh-Hans":"肝癌肿瘤标志物PIVKA-II（DCP）","zh-Hant":"肝癌腫瘤標記PIVKA-II（DCP）"},"LIV-011":{"en":"Child–Pugh liver function classification","ja":"Child–Pugh肝機能分類","zh-Hans":"Child–Pugh肝功能分级","zh-Hant":"Child–Pugh肝功能分級"},"LIV-012":{"en":"Albumin–bilirubin grade (ALBI)","ja":"アルブミン・ビリルビングレード（ALBI）","zh-Hans":"白蛋白-胆红素分级（ALBI）","zh-Hant":"白蛋白-膽紅素分級（ALBI）"},"CEV-001":{"en":"Atypical squamous cells of undetermined significance (ASC-US)","ja":"意義不明な異型扁平上皮細胞（ASC-US）","zh-Hans":"意义不明确的非典型鳞状细胞（ASC-US）","zh-Hant":"意義未明的非典型鱗狀細胞（ASC-US）"},"CEV-002":{"en":"Atypical squamous cells, cannot exclude HSIL (ASC-H)","ja":"HSILを除外できない異型扁平上皮細胞（ASC-H）","zh-Hans":"不能排除HSIL的非典型鳞状细胞（ASC-H）","zh-Hant":"無法排除HSIL的非典型鱗狀細胞（ASC-H）"},"CEV-003":{"en":"Cervical low-grade squamous intraepithelial lesion (LSIL)","ja":"子宮頸部の低異型度扁平上皮内病変（LSIL）","zh-Hans":"宫颈低级别鳞状上皮内病变（LSIL）","zh-Hant":"子宮頸低度鱗狀上皮內病變（LSIL）"},"CEV-004":{"en":"Cervical high-grade squamous intraepithelial lesion (HSIL)","ja":"子宮頸部の高異型度扁平上皮内病変（HSIL）","zh-Hans":"宫颈高级别鳞状上皮内病变（HSIL）","zh-Hant":"子宮頸高度鱗狀上皮內病變（HSIL）"},"CEV-005":{"en":"Atypical glandular cells (AGC) on cervical cytology","ja":"子宮頸部細胞診の異型腺細胞（AGC）","zh-Hans":"宫颈细胞学非典型腺细胞（AGC）","zh-Hant":"子宮頸細胞學非典型腺細胞（AGC）"},"CEV-006":{"en":"High-risk HPV types 16 and 18","ja":"高リスクHPV 16型・18型","zh-Hans":"高危HPV 16型和18型","zh-Hant":"高風險HPV 16型與18型"},"CEV-007":{"en":"Cervical intraepithelial neoplasia grade 1 (CIN 1)","ja":"子宮頸部上皮内腫瘍1（CIN 1）","zh-Hans":"宫颈上皮内瘤变1级（CIN 1）","zh-Hant":"子宮頸上皮內瘤變1級（CIN 1）"},"CEV-008":{"en":"Cervical intraepithelial neoplasia grade 2 (CIN 2)","ja":"子宮頸部上皮内腫瘍2（CIN 2）","zh-Hans":"宫颈上皮内瘤变2级（CIN 2）","zh-Hant":"子宮頸上皮內瘤變2級（CIN 2）"},"CEV-009":{"en":"Cervical intraepithelial neoplasia grade 3 (CIN 3)","ja":"子宮頸部上皮内腫瘍3（CIN 3）","zh-Hans":"宫颈上皮内瘤变3级（CIN 3）","zh-Hant":"子宮頸上皮內瘤變3級（CIN 3）"},"CEV-010":{"en":"Cervical adenocarcinoma in situ (AIS)","ja":"子宮頸部上皮内腺がん（AIS）","zh-Hans":"宫颈原位腺癌（AIS）","zh-Hant":"子宮頸原位腺癌（AIS）"},"CEV-011":{"en":"Colposcopy of the cervix","ja":"子宮頸部コルポスコピー","zh-Hans":"宫颈阴道镜检查","zh-Hant":"子宮頸陰道鏡檢查"},"CEV-012":{"en":"Loop electrosurgical excision procedure (LEEP)","ja":"ループ電気切除術（LEEP）","zh-Hans":"宫颈电环切除术（LEEP）","zh-Hant":"子宮頸電環切除術（LEEP）"},"END-001":{"en":"Pathogenic POLE mutation in endometrial cancer (POLEmut)","ja":"子宮内膜がんの病的POLE変異（POLEmut）","zh-Hans":"子宫内膜癌致病性POLE突变（POLEmut）","zh-Hant":"子宮內膜癌致病性POLE突變（POLEmut）"},"END-002":{"en":"p53 abnormal endometrial cancer (p53abn)","ja":"p53異常型子宮内膜がん（p53abn）","zh-Hans":"p53异常型子宫内膜癌（p53abn）","zh-Hant":"p53異常型子宮內膜癌（p53abn）"},"END-003":{"en":"No specific molecular profile in endometrial cancer (NSMP)","ja":"子宮内膜がんの特異的分子プロファイルなし（NSMP）","zh-Hans":"子宫内膜癌无特异性分子特征（NSMP）","zh-Hant":"子宮內膜癌無特定分子特徵（NSMP）"},"END-004":{"en":"Mismatch repair-deficient endometrial cancer (MMRd)","ja":"ミスマッチ修復欠損型子宮内膜がん（MMRd）","zh-Hans":"错配修复缺陷型子宫内膜癌（MMRd）","zh-Hant":"錯配修復缺陷型子宮內膜癌（MMRd）"},"END-005":{"en":"Sentinel lymph node assessment in endometrial cancer","ja":"子宮内膜がんのセンチネルリンパ節評価","zh-Hans":"子宫内膜癌前哨淋巴结评估","zh-Hant":"子宮內膜癌前哨淋巴結評估"},"END-006":{"en":"Lymphovascular space invasion in endometrial cancer (LVSI)","ja":"子宮内膜がんの脈管侵襲（LVSI）","zh-Hans":"子宫内膜癌淋巴脉管间隙侵犯（LVSI）","zh-Hant":"子宮內膜癌淋巴血管間隙侵犯（LVSI）"},"END-007":{"en":"Endometrioid carcinoma of the endometrium","ja":"子宮内膜の類内膜がん","zh-Hans":"子宫内膜样癌","zh-Hant":"子宮內膜樣癌"},"END-008":{"en":"Uterine serous carcinoma","ja":"子宮漿液性がん","zh-Hans":"子宫浆液性癌","zh-Hant":"子宮漿液性癌"},"ENM-001":{"en":"MMR immunohistochemistry in endometrial cancer","ja":"子宮内膜がんのMMR免疫染色","zh-Hans":"子宫内膜癌MMR免疫组化","zh-Hant":"子宮內膜癌MMR免疫組織化學染色"},"ENM-002":{"en":"MLH1 and PMS2 loss in endometrial cancer","ja":"子宮内膜がんのMLH1・PMS2発現消失","zh-Hans":"子宫内膜癌MLH1和PMS2表达缺失","zh-Hant":"子宮內膜癌MLH1與PMS2表現缺失"},"ENM-003":{"en":"MSH2 and MSH6 loss in endometrial cancer","ja":"子宮内膜がんのMSH2・MSH6発現消失","zh-Hans":"子宫内膜癌MSH2和MSH6表达缺失","zh-Hant":"子宮內膜癌MSH2與MSH6表現缺失"},"ENM-004":{"en":"Isolated PMS2 loss in endometrial cancer","ja":"子宮内膜がんのPMS2単独発現消失","zh-Hans":"子宫内膜癌仅PMS2表达缺失","zh-Hant":"子宮內膜癌僅PMS2表現缺失"},"ENM-005":{"en":"Isolated MSH6 loss in endometrial cancer","ja":"子宮内膜がんのMSH6単独発現消失","zh-Hans":"子宫内膜癌仅MSH6表达缺失","zh-Hant":"子宮內膜癌僅MSH6表現缺失"},"ENM-006":{"en":"MLH1 promoter methylation in endometrial cancer","ja":"子宮内膜がんのMLH1プロモーターのメチル化","zh-Hans":"子宫内膜癌MLH1启动子甲基化","zh-Hant":"子宮內膜癌MLH1啟動子甲基化"},"ENM-007":{"en":"High microsatellite instability in endometrial cancer (MSI-H)","ja":"子宮内膜がんの高頻度マイクロサテライト不安定性（MSI-H）","zh-Hans":"子宫内膜癌高度微卫星不稳定（MSI-H）","zh-Hant":"子宮內膜癌高度微衛星不穩定（MSI-H）"},"ENM-008":{"en":"Germline testing for Lynch syndrome after endometrial cancer","ja":"子宮内膜がん診断後のリンチ症候群の生殖細胞系列検査","zh-Hans":"子宫内膜癌诊断后林奇综合征胚系基因检测","zh-Hant":"子宮內膜癌診斷後林奇症候群生殖系基因檢測"},"OVA-001":{"en":"CA-125 tumor marker in ovarian cancer","ja":"卵巣がんの腫瘍マーカーCA-125","zh-Hans":"卵巢癌肿瘤标志物CA-125","zh-Hant":"卵巢癌腫瘤標記CA-125"},"OVA-002":{"en":"Homologous recombination deficiency in ovarian cancer (HRD)","ja":"卵巣がんの相同組換え修復欠損（HRD）","zh-Hans":"卵巢癌同源重组缺陷（HRD）","zh-Hant":"卵巢癌同源重組缺陷（HRD）"},"OVA-003":{"en":"High-grade serous ovarian carcinoma (HGSC)","ja":"卵巣高異型度漿液性がん（HGSC）","zh-Hans":"高级别浆液性卵巢癌（HGSC）","zh-Hant":"高級別漿液性卵巢癌（HGSC）"},"OVA-004":{"en":"Low-grade serous ovarian carcinoma (LGSC)","ja":"卵巣低異型度漿液性がん（LGSC）","zh-Hans":"低级别浆液性卵巢癌（LGSC）","zh-Hant":"低級別漿液性卵巢癌（LGSC）"},"OVA-005":{"en":"Borderline ovarian tumor","ja":"卵巣境界悪性腫瘍","zh-Hans":"卵巢交界性肿瘤","zh-Hant":"卵巢邊緣性腫瘤"},"OVA-006":{"en":"Primary cytoreductive surgery for ovarian cancer","ja":"卵巣がんの初回腫瘍減量手術","zh-Hans":"卵巢癌初次肿瘤细胞减灭术","zh-Hant":"卵巢癌初次腫瘤減積手術"},"OVA-007":{"en":"Interval cytoreductive surgery for ovarian cancer","ja":"卵巣がんのインターバル腫瘍減量手術","zh-Hans":"卵巢癌间期肿瘤细胞减灭术","zh-Hant":"卵巢癌間隔性腫瘤減積手術"},"OVA-008":{"en":"No visible residual tumor after ovarian cancer surgery","ja":"卵巣がん手術後の肉眼的残存腫瘍なし","zh-Hans":"卵巢癌术后无肉眼可见残留肿瘤","zh-Hant":"卵巢癌術後無肉眼可見殘存腫瘤"},"OVA-009":{"en":"Omentectomy in ovarian cancer","ja":"卵巣がんの大網切除術","zh-Hans":"卵巢癌大网膜切除术","zh-Hant":"卵巢癌大網膜切除術"},"OVA-010":{"en":"Primary peritoneal cancer","ja":"原発性腹膜がん","zh-Hans":"原发性腹膜癌","zh-Hant":"原發性腹膜癌"},"OVG-001":{"en":"Germline BRCA testing in ovarian cancer","ja":"卵巣がんの生殖細胞系列BRCA検査","zh-Hans":"卵巢癌BRCA胚系检测","zh-Hant":"卵巢癌BRCA生殖系檢測"},"OVG-002":{"en":"Tumor BRCA testing in ovarian cancer","ja":"卵巣がんの腫瘍組織BRCA検査","zh-Hans":"卵巢癌肿瘤组织BRCA检测","zh-Hant":"卵巢癌腫瘤組織BRCA檢測"},"OVG-003":{"en":"BRCA variant of uncertain significance in ovarian cancer (VUS)","ja":"卵巣がんのBRCA意義不明バリアント（VUS）","zh-Hans":"卵巢癌BRCA意义未明变异（VUS）","zh-Hant":"卵巢癌BRCA意義未明變異（VUS）"},"OVG-004":{"en":"Negative germline BRCA test in ovarian cancer","ja":"卵巣がんの生殖細胞系列BRCA検査陰性","zh-Hans":"卵巢癌BRCA胚系检测阴性","zh-Hant":"卵巢癌BRCA生殖系檢測陰性"},"OVG-005":{"en":"Negative HRD test in ovarian cancer","ja":"卵巣がんのHRD検査陰性","zh-Hans":"卵巢癌HRD检测阴性","zh-Hant":"卵巢癌HRD檢測陰性"},"OVG-006":{"en":"Inconclusive HRD test in ovarian cancer","ja":"卵巣がんのHRD検査判定不能","zh-Hans":"卵巢癌HRD检测无法判定","zh-Hant":"卵巢癌HRD檢測無法判定"},"OVG-007":{"en":"Rising CA-125 during ovarian cancer follow-up","ja":"卵巣がんの経過観察中のCA-125上昇","zh-Hans":"卵巢癌随访期间CA-125升高","zh-Hant":"卵巢癌追蹤期間CA-125上升"},"OVG-008":{"en":"Normal CA-125 before ovarian cancer treatment","ja":"卵巣がん治療前のCA-125が正常","zh-Hans":"卵巢癌治疗前CA-125正常","zh-Hant":"卵巢癌治療前CA-125正常"},"LYM-001":{"en":"Lugano classification for lymphoma","ja":"リンパ腫のルガーノ分類","zh-Hans":"淋巴瘤卢加诺分类","zh-Hant":"淋巴瘤盧加諾分類"},"LYM-002":{"en":"Interim PET (iPET) in lymphoma","ja":"リンパ腫治療中間のPET（iPET）","zh-Hans":"淋巴瘤治疗中期PET（iPET）","zh-Hant":"淋巴瘤治療中期PET（iPET）"},"LYM-003":{"en":"End-of-treatment PET (EOT PET) in lymphoma","ja":"リンパ腫治療終了時のPET（EOT PET）","zh-Hans":"淋巴瘤治疗结束时PET（EOT PET）","zh-Hant":"淋巴瘤治療結束時PET（EOT PET）"},"LYM-004":{"en":"Complete metabolic response (CMR) in lymphoma","ja":"リンパ腫の完全代謝奏効（CMR）","zh-Hans":"淋巴瘤完全代谢缓解（CMR）","zh-Hant":"淋巴瘤完全代謝反應（CMR）"},"LYM-005":{"en":"MYC and BCL2 double expression in lymphoma","ja":"リンパ腫のMYC・BCL2二重発現","zh-Hans":"淋巴瘤MYC和BCL2双表达","zh-Hant":"淋巴瘤MYC與BCL2雙表現"},"LYM-006":{"en":"MYC and BCL2 double rearrangement in lymphoma","ja":"リンパ腫のMYC・BCL2二重再構成","zh-Hans":"淋巴瘤MYC和BCL2双重重排","zh-Hant":"淋巴瘤MYC與BCL2雙重重排"},"LYM-007":{"en":"Fluorescence in situ hybridization (FISH) in lymphoma","ja":"リンパ腫のFISH検査","zh-Hans":"淋巴瘤荧光原位杂交（FISH）","zh-Hant":"淋巴瘤螢光原位雜交（FISH）"},"LYM-008":{"en":"Lactate dehydrogenase (LDH) in lymphoma","ja":"リンパ腫で測る乳酸脱水素酵素（LDH）","zh-Hans":"淋巴瘤乳酸脱氢酶（LDH）","zh-Hant":"淋巴瘤乳酸脫氫酶（LDH）"},"LYM-009":{"en":"International Prognostic Index (IPI) in lymphoma","ja":"リンパ腫の国際予後指標（IPI）","zh-Hans":"淋巴瘤国际预后指数（IPI）","zh-Hant":"淋巴瘤國際預後指數（IPI）"},"LYM-010":{"en":"CD20 cell marker in lymphoma","ja":"リンパ腫の細胞マーカーCD20","zh-Hans":"淋巴瘤CD20细胞标志物","zh-Hant":"淋巴瘤CD20細胞標記"},"MEL-001":{"en":"Breslow thickness of melanoma","ja":"悪性黒色腫のブレスロー厚","zh-Hans":"黑色素瘤Breslow厚度","zh-Hant":"黑色素瘤Breslow厚度"},"MEL-002":{"en":"Ulceration in melanoma pathology","ja":"悪性黒色腫の病理所見の潰瘍","zh-Hans":"黑色素瘤病理报告的溃疡","zh-Hant":"黑色素瘤病理報告的潰瘍"},"MEL-003":{"en":"Mitotic count in melanoma","ja":"悪性黒色腫の核分裂数","zh-Hans":"黑色素瘤有丝分裂计数","zh-Hant":"黑色素瘤有絲分裂計數"},"MEL-004":{"en":"Minimum measured melanoma thickness on biopsy","ja":"悪性黒色腫の生検で確認された最小の厚さ","zh-Hans":"黑色素瘤活检测得的最小厚度","zh-Hant":"黑色素瘤切片測得的最小厚度"},"MEL-005":{"en":"Microsatellite lesions in melanoma","ja":"悪性黒色腫の顕微鏡的衛星病変","zh-Hans":"黑色素瘤微卫星灶","zh-Hant":"黑色素瘤微衛星病灶"},"MEL-006":{"en":"Wide local excision for melanoma","ja":"悪性黒色腫の広範局所切除","zh-Hans":"黑色素瘤广泛局部切除术","zh-Hant":"黑色素瘤廣泛局部切除術"},"MEL-007":{"en":"Sentinel lymph node biopsy (SLNB) for melanoma","ja":"悪性黒色腫のセンチネルリンパ節生検（SLNB）","zh-Hans":"黑色素瘤前哨淋巴结活检（SLNB）","zh-Hant":"黑色素瘤前哨淋巴結切片（SLNB）"},"MEL-008":{"en":"Negative sentinel lymph node biopsy in melanoma","ja":"悪性黒色腫のセンチネルリンパ節生検陰性","zh-Hans":"黑色素瘤前哨淋巴结活检阴性","zh-Hant":"黑色素瘤前哨淋巴結切片陰性"},"MEL-009":{"en":"Positive sentinel lymph node biopsy in melanoma","ja":"悪性黒色腫のセンチネルリンパ節生検陽性","zh-Hans":"黑色素瘤前哨淋巴结活检阳性","zh-Hant":"黑色素瘤前哨淋巴結切片陽性"},"MEL-010":{"en":"Completion lymph node dissection for melanoma","ja":"悪性黒色腫の追加リンパ節郭清","zh-Hans":"黑色素瘤追加淋巴结清扫","zh-Hant":"黑色素瘤追加淋巴結廓清"},"ORL-001":{"en":"Depth of invasion (DOI) in oral cancer","ja":"口腔がんの浸潤の深さ（DOI）","zh-Hans":"口腔癌浸润深度（DOI）","zh-Hant":"口腔癌浸潤深度（DOI）"},"ORL-002":{"en":"Tumor thickness in oral cancer","ja":"口腔がんの腫瘍の厚さ","zh-Hans":"口腔癌肿瘤厚度","zh-Hant":"口腔癌腫瘤厚度"},"ORL-003":{"en":"Negative surgical margin in oral cancer","ja":"口腔がんの切除断端陰性","zh-Hans":"口腔癌手术切缘阴性","zh-Hant":"口腔癌手術切緣陰性"},"ORL-004":{"en":"Positive surgical margin in oral cancer","ja":"口腔がんの切除断端陽性","zh-Hans":"口腔癌手术切缘阳性","zh-Hant":"口腔癌手術切緣陽性"},"ORL-005":{"en":"Close surgical margin in oral cancer","ja":"口腔がんの近接切除断端","zh-Hans":"口腔癌手术切缘接近肿瘤","zh-Hant":"口腔癌手術切緣接近腫瘤"},"ORL-006":{"en":"Extranodal extension (ENE) in oral cancer","ja":"口腔がんのリンパ節節外進展（ENE）","zh-Hans":"口腔癌淋巴结结外侵犯（ENE）","zh-Hant":"口腔癌淋巴結結外侵犯（ENE）"},"ORL-007":{"en":"Perineural invasion (PNI) in oral cancer","ja":"口腔がんの神経周囲浸潤（PNI）","zh-Hans":"口腔癌神经周围侵犯（PNI）","zh-Hant":"口腔癌神經周圍侵犯（PNI）"},"ORL-008":{"en":"Lymphovascular invasion (LVI) in oral cancer","ja":"口腔がんの脈管侵襲（LVI）","zh-Hans":"口腔癌淋巴血管侵犯（LVI）","zh-Hant":"口腔癌淋巴血管侵犯（LVI）"},"ORL-009":{"en":"Pathologic lymph node category (pN) in oral cancer","ja":"口腔がんの病理学的リンパ節分類（pN）","zh-Hans":"口腔癌病理淋巴结分期（pN）","zh-Hant":"口腔癌病理淋巴結分期（pN）"},"ORL-010":{"en":"Occult lymph node metastasis in oral cancer","ja":"口腔がんの潜在性リンパ節転移","zh-Hans":"口腔癌隐匿性淋巴结转移","zh-Hant":"口腔癌隱匿性淋巴結轉移"},"LAR-001":{"en":"Glottis of the larynx","ja":"喉頭の声門","zh-Hans":"喉部声门","zh-Hant":"喉部聲門"},"LAR-002":{"en":"Supraglottis of the larynx","ja":"喉頭の声門上部","zh-Hans":"喉部声门上区","zh-Hant":"喉部聲門上區"},"LAR-003":{"en":"Subglottis of the larynx","ja":"喉頭の声門下部","zh-Hans":"喉部声门下区","zh-Hant":"喉部聲門下區"},"LAR-004":{"en":"Laryngoscopy examination","ja":"喉頭内視鏡検査","zh-Hans":"喉镜检查","zh-Hant":"喉內視鏡檢查"},"LAR-005":{"en":"Impaired vocal cord mobility in laryngeal cancer","ja":"喉頭がんの声帯可動性低下","zh-Hans":"喉癌声带活动受限","zh-Hant":"喉癌聲帶活動受限"},"LAR-006":{"en":"Vocal cord fixation in laryngeal cancer","ja":"喉頭がんの声帯固定","zh-Hans":"喉癌声带固定","zh-Hant":"喉癌聲帶固定"},"LAR-007":{"en":"Thyroid cartilage invasion in laryngeal cancer","ja":"喉頭がんの甲状軟骨浸潤","zh-Hans":"喉癌甲状软骨侵犯","zh-Hant":"喉癌甲狀軟骨侵犯"},"LAR-008":{"en":"Paraglottic space invasion in laryngeal cancer","ja":"喉頭がんの傍声門間隙浸潤","zh-Hans":"喉癌声门旁间隙侵犯","zh-Hant":"喉癌聲門旁間隙侵犯"},"LAR-009":{"en":"Larynx-preserving treatment","ja":"喉頭温存治療","zh-Hans":"保喉治疗","zh-Hant":"喉部保留治療"},"NPCP-001":{"en":"Tissue EBER in situ hybridization in nasopharyngeal cancer","ja":"上咽頭がん組織のEBER in situハイブリダイゼーション","zh-Hans":"鼻咽癌组织EBER原位杂交","zh-Hant":"鼻咽癌組織EBER原位雜交"},"NPCP-002":{"en":"Plasma EBV DNA testing in nasopharyngeal cancer","ja":"上咽頭がんの血漿EBV DNA検査","zh-Hans":"鼻咽癌血浆EBV DNA检测","zh-Hant":"鼻咽癌血漿EBV DNA檢測"},"NPCP-003":{"en":"EBV antibody testing in nasopharyngeal cancer","ja":"上咽頭がんのEBV抗体検査","zh-Hans":"鼻咽癌EBV抗体检测","zh-Hant":"鼻咽癌EBV抗體檢測"},"NPCP-004":{"en":"Nonkeratinizing nasopharyngeal carcinoma","ja":"非角化型上咽頭がん","zh-Hans":"非角化型鼻咽癌","zh-Hant":"非角化型鼻咽癌"},"NPCP-005":{"en":"Keratinizing nasopharyngeal carcinoma","ja":"角化型上咽頭がん","zh-Hans":"角化型鼻咽癌","zh-Hant":"角化型鼻咽癌"},"NPCP-006":{"en":"Undetectable plasma EBV DNA in nasopharyngeal cancer","ja":"上咽頭がんの血漿EBV DNA検出なし","zh-Hans":"鼻咽癌血浆EBV DNA未检出","zh-Hant":"鼻咽癌血漿EBV DNA未檢出"},"NPCP-007":{"en":"Pretreatment baseline plasma EBV DNA in nasopharyngeal cancer","ja":"上咽頭がん治療前の血漿EBV DNAベースライン値","zh-Hans":"鼻咽癌治疗前血浆EBV DNA基线值","zh-Hant":"鼻咽癌治療前血漿EBV DNA基線值"},"NPCP-008":{"en":"Detectable EBV DNA after nasopharyngeal cancer treatment","ja":"上咽頭がん治療後のEBV DNA検出","zh-Hans":"鼻咽癌治疗后检出EBV DNA","zh-Hant":"鼻咽癌治療後檢出EBV DNA"},"TES-001":{"en":"Testicular seminoma","ja":"精巣セミノーマ","zh-Hans":"睾丸精原细胞瘤","zh-Hant":"睪丸精原細胞瘤"},"TES-002":{"en":"Nonseminomatous testicular germ cell tumor (NSGCT)","ja":"精巣非セミノーマ性胚細胞腫瘍（NSGCT）","zh-Hans":"睾丸非精原细胞性生殖细胞肿瘤（NSGCT）","zh-Hant":"睪丸非精原細胞性生殖細胞腫瘤（NSGCT）"},"TES-003":{"en":"Lymphovascular invasion (LVI) in testicular cancer","ja":"精巣がんの脈管侵襲（LVI）","zh-Hans":"睾丸癌淋巴血管侵犯（LVI）","zh-Hant":"睪丸癌淋巴血管侵犯（LVI）"},"TES-004":{"en":"Alpha-fetoprotein (AFP) in testicular cancer","ja":"精巣がんで測るアルファフェトプロテイン（AFP）","zh-Hans":"睾丸癌甲胎蛋白（AFP）","zh-Hant":"睪丸癌甲型胎兒蛋白（AFP）"},"TES-005":{"en":"Beta human chorionic gonadotropin (β-hCG) in testicular cancer","ja":"精巣がんで測るβヒト絨毛性ゴナドトロピン（β-hCG）","zh-Hans":"睾丸癌β人绒毛膜促性腺激素（β-hCG）","zh-Hant":"睪丸癌β人類絨毛膜促性腺激素（β-hCG）"},"TES-006":{"en":"Lactate dehydrogenase (LDH) in testicular cancer","ja":"精巣がんで測る乳酸脱水素酵素（LDH）","zh-Hans":"睾丸癌乳酸脱氢酶（LDH）","zh-Hant":"睪丸癌乳酸脫氫酶（LDH）"},"TES-007":{"en":"Tumor marker half-life in testicular cancer","ja":"精巣がん腫瘍マーカーの半減期","zh-Hans":"睾丸癌肿瘤标志物半衰期","zh-Hant":"睪丸癌腫瘤標記半衰期"},"TES-008":{"en":"Mixed testicular germ cell tumor","ja":"精巣混合型胚細胞腫瘍","zh-Hans":"睾丸混合性生殖细胞肿瘤","zh-Hant":"睪丸混合性生殖細胞腫瘤"},"CUPP-001":{"en":"Immunohistochemistry in cancer of unknown primary","ja":"原発不明がんの免疫染色","zh-Hans":"原发灶不明癌免疫组化","zh-Hant":"原發不明癌免疫組織化學染色"},"CUPP-002":{"en":"CK7 and CK20 immunostaining pattern in cancer of unknown primary","ja":"原発不明がんのCK7・CK20免疫染色パターン","zh-Hans":"原发灶不明癌CK7和CK20免疫组化模式","zh-Hant":"原發不明癌CK7與CK20免疫染色組合"},"CUPP-003":{"en":"Tumor next-generation sequencing (NGS) in cancer of unknown primary","ja":"原発不明がんの腫瘍組織次世代シーケンシング（NGS）","zh-Hans":"原发灶不明癌肿瘤二代测序（NGS）","zh-Hant":"原發不明癌腫瘤次世代定序（NGS）"},"CUPP-004":{"en":"Potentially actionable variant in cancer of unknown primary","ja":"原発不明がんの治療候補につながり得る変異","zh-Hans":"原发灶不明癌可能关联治疗选择的变异","zh-Hant":"原發不明癌可能關聯治療選擇的變異"},"CUPP-005":{"en":"Circulating tumor DNA (ctDNA) in cancer of unknown primary","ja":"原発不明がんの血中循環腫瘍DNA（ctDNA）","zh-Hans":"原发灶不明癌血液循环肿瘤DNA（ctDNA）","zh-Hant":"原發不明癌血液循環腫瘤DNA（ctDNA）"},"CUPP-006":{"en":"Tissue of origin prediction in cancer of unknown primary","ja":"原発不明がんの原発組織の推定","zh-Hans":"原发灶不明癌原发组织推断","zh-Hant":"原發不明癌原發組織推估"},"CUPP-007":{"en":"Gene expression profiling in cancer of unknown primary","ja":"原発不明がんの遺伝子発現プロファイリング","zh-Hans":"原发灶不明癌基因表达谱分析","zh-Hant":"原發不明癌基因表現譜分析"},"CUPP-008":{"en":"Variant of uncertain significance (VUS) in cancer of unknown primary","ja":"原発不明がんの意義不明バリアント（VUS）","zh-Hans":"原发灶不明癌意义未明变异（VUS）","zh-Hant":"原發不明癌意義未明變異（VUS）"},"UTP-001":{"en":"Upper tract urothelial carcinoma (UTUC)","ja":"上部尿路尿路上皮がん（UTUC）","zh-Hans":"上尿路尿路上皮癌（UTUC）","zh-Hant":"上泌尿道尿路上皮癌（UTUC）"},"UTP-002":{"en":"pT3 renal pelvis cancer","ja":"腎盂がんのpT3","zh-Hans":"肾盂癌pT3","zh-Hant":"腎盂癌pT3"},"UTP-003":{"en":"pT3 ureter cancer","ja":"尿管がんのpT3","zh-Hans":"输尿管癌pT3","zh-Hant":"輸尿管癌pT3"},"UTP-004":{"en":"High-grade upper tract urothelial carcinoma","ja":"高異型度の上部尿路上皮がん","zh-Hans":"高级别上尿路尿路上皮癌","zh-Hant":"高級別上泌尿道尿路上皮癌"},"UTP-005":{"en":"Ureteroscopic biopsy for upper tract urothelial carcinoma","ja":"上部尿路上皮がんの尿管鏡下生検","zh-Hans":"上尿路尿路上皮癌输尿管镜活检","zh-Hant":"上泌尿道尿路上皮癌輸尿管鏡切片"},"UTP-006":{"en":"Selective upper tract urine cytology","ja":"上部尿路の選択的尿細胞診","zh-Hans":"上尿路选择性尿液细胞学检查","zh-Hant":"上泌尿道選擇性尿液細胞學檢查"},"UTP-007":{"en":"Radical nephroureterectomy (RNU) for upper tract urothelial carcinoma","ja":"上部尿路上皮がんの根治的腎尿管全摘除術（RNU）","zh-Hans":"上尿路尿路上皮癌根治性肾输尿管切除术（RNU）","zh-Hant":"上泌尿道尿路上皮癌根治性腎輸尿管切除術（RNU）"},"UTP-008":{"en":"Bladder cuff excision for upper tract urothelial carcinoma","ja":"上部尿路上皮がんの膀胱カフ切除","zh-Hans":"上尿路尿路上皮癌膀胱袖状切除","zh-Hant":"上泌尿道尿路上皮癌膀胱袖口切除"},"GBP-001":{"en":"Incidentally discovered gallbladder cancer after surgery","ja":"術後に偶然見つかった胆のうがん","zh-Hans":"术后偶然发现的胆囊癌","zh-Hant":"術後偶然發現的膽囊癌"},"GBP-002":{"en":"Gallbladder cancer pT1a: lamina propria invasion","ja":"胆のうがんpT1a：粘膜固有層浸潤","zh-Hans":"胆囊癌pT1a：侵犯黏膜固有层","zh-Hant":"膽囊癌pT1a：侵犯黏膜固有層"},"GBP-003":{"en":"Gallbladder cancer pT1b: muscle layer invasion","ja":"胆のうがんpT1b：筋層浸潤","zh-Hans":"胆囊癌pT1b：侵犯肌层","zh-Hant":"膽囊癌pT1b：侵犯肌層"},"GBP-004":{"en":"Gallbladder cancer pT2a: peritoneal-side invasion","ja":"胆のうがんpT2a：腹膜側浸潤","zh-Hans":"胆囊癌pT2a：腹膜侧侵犯","zh-Hant":"膽囊癌pT2a：腹膜側侵犯"},"GBP-005":{"en":"Gallbladder cancer pT2b: hepatic-side invasion","ja":"胆のうがんpT2b：肝側浸潤","zh-Hans":"胆囊癌pT2b：肝侧侵犯","zh-Hant":"膽囊癌pT2b：肝側侵犯"},"GBP-006":{"en":"Direct liver invasion by gallbladder cancer","ja":"胆のうがんの肝への直接浸潤","zh-Hans":"胆囊癌直接侵犯肝脏","zh-Hant":"膽囊癌直接侵犯肝臟"},"GBP-007":{"en":"Cystic duct margin in gallbladder cancer","ja":"胆のうがんの胆のう管断端","zh-Hans":"胆囊癌胆囊管切缘","zh-Hant":"膽囊癌膽囊管切緣"},"GBP-008":{"en":"Liver parenchymal margin in gallbladder cancer","ja":"胆のうがんの肝実質切離面","zh-Hans":"胆囊癌肝实质切缘","zh-Hant":"膽囊癌肝實質切緣"},"GBP-009":{"en":"Lymphatic and vascular invasion in gallbladder cancer","ja":"胆のうがんのリンパ管・血管侵襲","zh-Hans":"胆囊癌淋巴管或血管侵犯","zh-Hant":"膽囊癌淋巴管或血管侵犯"},"GBP-010":{"en":"Perineural invasion in gallbladder cancer","ja":"胆のうがんの神経周囲浸潤","zh-Hans":"胆囊癌神经周围侵犯","zh-Hant":"膽囊癌神經周圍侵犯"},"CRP-001":{"en":"Circumferential resection margin (CRM) in rectal cancer","ja":"直腸がんの環周切除断端（CRM）","zh-Hans":"直肠癌环周切缘（CRM）","zh-Hant":"直腸癌環周切緣（CRM）"},"CRP-002":{"en":"Proximal and distal margins in colorectal cancer","ja":"大腸がんの口側・肛門側切除断端","zh-Hans":"结直肠癌近端和远端切缘","zh-Hant":"大腸直腸癌近端與遠端切緣"},"CRP-003":{"en":"Tumor deposits in colorectal cancer","ja":"大腸がんの腫瘍結節（tumor deposits）","zh-Hans":"结直肠癌肿瘤沉积","zh-Hant":"大腸直腸癌腫瘤沉積"},"CRP-004":{"en":"Pathologic nodal category pN1c in colorectal cancer","ja":"大腸がんの病理リンパ節分類pN1c","zh-Hans":"结直肠癌病理淋巴结分期pN1c","zh-Hant":"大腸直腸癌病理淋巴結分期pN1c"},"CRP-005":{"en":"Examined and positive lymph node counts in colorectal cancer","ja":"大腸がんの検索リンパ節数と転移リンパ節数","zh-Hans":"结直肠癌检查与转移淋巴结数","zh-Hant":"大腸直腸癌檢查與轉移淋巴結數"},"CRP-006":{"en":"Tumor budding in colorectal cancer","ja":"大腸がんの腫瘍簇出","zh-Hans":"结直肠癌肿瘤出芽","zh-Hant":"大腸直腸癌腫瘤出芽"},"CRP-007":{"en":"Extramural venous invasion (EMVI) in colorectal cancer","ja":"大腸がんの壁外静脈侵襲（EMVI）","zh-Hans":"结直肠癌壁外静脉侵犯（EMVI）","zh-Hant":"大腸直腸癌壁外靜脈侵犯（EMVI）"},"CRP-008":{"en":"Total mesorectal excision (TME) for rectal cancer","ja":"直腸がんの全直腸間膜切除（TME）","zh-Hans":"直肠癌全直肠系膜切除术（TME）","zh-Hant":"直腸癌全直腸繫膜切除術（TME）"},"CRP-009":{"en":"Tumor regression grade (TRG) in rectal cancer","ja":"直腸がんの腫瘍退縮グレード（TRG）","zh-Hans":"直肠癌肿瘤退缩分级（TRG）","zh-Hant":"直腸癌腫瘤退縮分級（TRG）"},"CRP-010":{"en":"Post-neoadjuvant pathologic staging (ypTNM) in rectal cancer","ja":"直腸がん術前治療後の病理病期（ypTNM）","zh-Hans":"直肠癌新辅助治疗后病理分期（ypTNM）","zh-Hant":"直腸癌術前輔助治療後病理分期（ypTNM）"},"PCP-001":{"en":"MRI contrast enhancement in CNS lymphoma","ja":"中枢神経系リンパ腫のMRI造影増強","zh-Hans":"中枢神经系统淋巴瘤MRI对比增强","zh-Hant":"中樞神經系統淋巴瘤MRI顯影增強"},"PCP-002":{"en":"Diffusion-weighted MRI (DWI) in CNS lymphoma","ja":"中枢神経系リンパ腫の拡散強調画像（DWI）","zh-Hans":"中枢神经系统淋巴瘤弥散加权成像（DWI）","zh-Hant":"中樞神經系統淋巴瘤擴散加權影像（DWI）"},"PCP-003":{"en":"Stereotactic brain biopsy for CNS lymphoma","ja":"中枢神経系リンパ腫の定位脳生検","zh-Hans":"中枢神经系统淋巴瘤立体定向脑活检","zh-Hant":"中樞神經系統淋巴瘤立體定位腦切片"},"PCP-004":{"en":"Cerebrospinal fluid cytology in CNS lymphoma","ja":"中枢神経系リンパ腫の髄液細胞診","zh-Hans":"中枢神经系统淋巴瘤脑脊液细胞学检查","zh-Hant":"中樞神經系統淋巴瘤腦脊髓液細胞學檢查"},"PCP-005":{"en":"Cerebrospinal fluid flow cytometry in CNS lymphoma","ja":"中枢神経系リンパ腫の髄液フローサイトメトリー","zh-Hans":"中枢神经系统淋巴瘤脑脊液流式细胞术","zh-Hant":"中樞神經系統淋巴瘤腦脊髓液流式細胞分析"},"PCP-006":{"en":"MYD88 L265P in CNS lymphoma","ja":"中枢神経系リンパ腫のMYD88 L265P","zh-Hans":"中枢神经系统淋巴瘤MYD88 L265P","zh-Hant":"中樞神經系統淋巴瘤MYD88 L265P"},"PCP-007":{"en":"Cerebrospinal fluid IL-10 in CNS lymphoma","ja":"中枢神経系リンパ腫の髄液IL-10","zh-Hans":"中枢神经系统淋巴瘤脑脊液IL-10","zh-Hant":"中樞神經系統淋巴瘤腦脊髓液IL-10"},"PCP-008":{"en":"Vitreoretinal involvement in CNS lymphoma","ja":"中枢神経系リンパ腫の硝子体・網膜浸潤","zh-Hans":"中枢神经系统淋巴瘤玻璃体和视网膜受累","zh-Hant":"中樞神經系統淋巴瘤玻璃體與視網膜受侵犯"},"NOD-001":{"en":"Breast cancer lymph node macrometastasis","ja":"乳がんのリンパ節マクロ転移","zh-Hans":"乳腺癌淋巴结宏转移","zh-Hant":"乳癌淋巴結巨轉移"},"NOD-002":{"en":"Extension beyond the lymph node capsule (ENE)","ja":"リンパ節被膜外進展（ENE）","zh-Hans":"淋巴结包膜外侵犯（ENE）","zh-Hant":"淋巴結被膜外侵犯（ENE）"},"NOD-003":{"en":"Lymphovascular invasion (LVI) in breast cancer","ja":"乳がんの脈管侵襲（LVI）","zh-Hans":"乳腺癌淋巴血管侵犯（LVI）","zh-Hant":"乳癌淋巴血管侵犯（LVI）"},"NOD-004":{"en":"Surgical margin of invasive breast carcinoma","ja":"乳房浸潤がんの切除断端","zh-Hans":"乳腺浸润癌手术切缘","zh-Hant":"乳房浸潤癌手術切緣"},"NOD-005":{"en":"Surgical margin of ductal carcinoma in situ (DCIS)","ja":"非浸潤性乳管がん（DCIS）の切除断端","zh-Hans":"乳管原位癌（DCIS）手术切缘","zh-Hant":"乳管原位癌（DCIS）手術切緣"},"BASE-003":{"en":"KRAS gene","ja":"KRAS遺伝子","zh-Hans":"KRAS基因","zh-Hant":"KRAS基因"},"BASE-010":{"en":"BRAF gene","ja":"BRAF遺伝子","zh-Hans":"BRAF基因","zh-Hant":"BRAF基因"},"BRC-001":{"en":"BRCA tumor testing","ja":"腫瘍のBRCA検査","zh-Hans":"肿瘤BRCA基因检测","zh-Hant":"腫瘤BRCA基因檢測"},"BRC-002":{"en":"BRCA germline testing","ja":"BRCA生殖細胞系列遺伝学的検査","zh-Hans":"BRCA胚系遗传检测","zh-Hant":"BRCA生殖細胞系遺傳檢測"},"DX-002":{"en":"TNM staging","ja":"TNM病期分類","zh-Hans":"TNM分期","zh-Hant":"TNM分期"},"DX-016":{"en":"Histologic type","ja":"組織型","zh-Hans":"组织学类型","zh-Hant":"組織學類型"},"DX-017":{"en":"Degree of differentiation","ja":"分化度","zh-Hans":"分化程度","zh-Hant":"分化程度"},"EXTRA-POLYP":{"en":"Polyp","ja":"ポリープ","zh-Hans":"息肉","zh-Hant":"息肉"},"GEN-001":{"en":"Variant of uncertain significance (VUS)","ja":"意義不明のバリアント（VUS）","zh-Hans":"临床意义未明变异（VUS）","zh-Hant":"臨床意義未明變異（VUS）"},"GEN-002":{"en":"Pathogenic variant","ja":"病的バリアント","zh-Hans":"致病性变异","zh-Hant":"致病性變異"},"GEN-003":{"en":"Gene fusion","ja":"遺伝子融合","zh-Hans":"基因融合","zh-Hant":"基因融合"},"GEN-004":{"en":"Gene amplification","ja":"遺伝子増幅","zh-Hans":"基因扩增","zh-Hant":"基因擴增"},"GEN-005":{"en":"Copy number variation (CNV)","ja":"コピー数変異（CNV）","zh-Hans":"拷贝数变异（CNV）","zh-Hant":"拷貝數變異（CNV）"},"GEN-006":{"en":"Genetic variant that may inform treatment selection","ja":"治療選択の参考となる遺伝子変化","zh-Hans":"可能为治疗选择提供参考的基因变异","zh-Hant":"可能為治療選擇提供參考的基因變異"},"GEN-007":{"en":"Companion diagnostic (CDx)","ja":"コンパニオン診断（CDx）","zh-Hans":"伴随诊断（CDx）","zh-Hant":"伴隨式診斷（CDx）"},"GEN-008":{"en":"No genetic variant detected","ja":"遺伝子変化が検出されなかった","zh-Hans":"未检出基因变异","zh-Hant":"未檢出基因變異"},"GEN-009":{"en":"Microsatellite instability-high (MSI-H)","ja":"高頻度マイクロサテライト不安定性（MSI-H）","zh-Hans":"高度微卫星不稳定性（MSI-H）","zh-Hant":"高微衛星不穩定性（MSI-H）"},"GEN-010":{"en":"Deficient DNA mismatch repair (dMMR)","ja":"DNAミスマッチ修復欠損（dMMR）","zh-Hans":"DNA错配修复缺陷（dMMR）","zh-Hant":"DNA錯配修復缺陷（dMMR）"},"GEN-011":{"en":"High tumor mutational burden (TMB-high)","ja":"腫瘍遺伝子変異量高値（TMB-high）","zh-Hans":"高肿瘤突变负荷（TMB-high）","zh-Hant":"高腫瘤突變負荷（TMB-high）"},"GEN-012":{"en":"Genetic counseling","ja":"遺伝カウンセリング","zh-Hans":"遗传咨询","zh-Hant":"遺傳諮詢"},"GEN-013":{"en":"Negative hereditary cancer genetic test result","ja":"遺伝性がんの遺伝学的検査で陰性","zh-Hans":"遗传性癌症基因检测阴性","zh-Hant":"遺傳性癌症基因檢測陰性"},"IMM-001":{"en":"Immune checkpoint","ja":"免疫チェックポイント","zh-Hans":"免疫检查点","zh-Hant":"免疫檢查點"},"IMM-002":{"en":"Immune checkpoint inhibitor (ICI)","ja":"免疫チェックポイント阻害薬（ICI）","zh-Hans":"免疫检查点抑制剂（ICI）","zh-Hant":"免疫檢查點抑制劑（ICI）"},"IMM-003":{"en":"Programmed cell death protein 1 (PD-1)","ja":"プログラム細胞死タンパク質1（PD-1）","zh-Hans":"程序性细胞死亡蛋白1（PD-1）","zh-Hant":"程式性細胞死亡蛋白1（PD-1）"},"IMM-004":{"en":"Programmed death ligand 2 (PD-L2)","ja":"プログラム細胞死リガンド2（PD-L2）","zh-Hans":"程序性死亡配体2（PD-L2）","zh-Hant":"程式性死亡配體2（PD-L2）"},"IMM-005":{"en":"Cytotoxic T-lymphocyte-associated protein 4 (CTLA-4)","ja":"細胞傷害性Tリンパ球関連タンパク質4（CTLA-4）","zh-Hans":"细胞毒性T淋巴细胞相关蛋白4（CTLA-4）","zh-Hant":"細胞毒性T淋巴細胞相關蛋白4（CTLA-4）"},"IMM-006":{"en":"PD-1 inhibitor","ja":"PD-1阻害薬","zh-Hans":"PD-1抑制剂","zh-Hant":"PD-1抑制劑"},"IMM-007":{"en":"PD-L1 inhibitor","ja":"PD-L1阻害薬","zh-Hans":"PD-L1抑制剂","zh-Hant":"PD-L1抑制劑"},"IMM-008":{"en":"Tumor proportion score (TPS)","ja":"腫瘍細胞陽性割合（TPS）","zh-Hans":"肿瘤细胞阳性比例评分（TPS）","zh-Hant":"腫瘤細胞陽性比例評分（TPS）"},"IMM-009":{"en":"Combined positive score (CPS)","ja":"複合陽性スコア（CPS）","zh-Hans":"联合阳性评分（CPS）","zh-Hant":"綜合陽性評分（CPS）"},"LAB-HCG":{"en":"Human chorionic gonadotropin (hCG and β-hCG)","ja":"ヒト絨毛性ゴナドトロピン（hCG・β-hCG）","zh-Hans":"人绒毛膜促性腺激素（hCG和β-hCG）","zh-Hant":"人類絨毛膜促性腺激素（hCG與β-hCG）"},"LPA-001":{"en":"Lung cancer PD-L1 tumor proportion score (TPS)","ja":"肺がんのPD-L1腫瘍細胞陽性割合（TPS）","zh-Hans":"肺癌PD-L1肿瘤细胞阳性比例评分（TPS）","zh-Hant":"肺癌PD-L1腫瘤細胞陽性比例評分（TPS）"},"LPA-002":{"en":"Lung cancer PD-L1 22C3 test","ja":"肺がんのPD-L1 22C3検査","zh-Hans":"肺癌PD-L1 22C3检测","zh-Hant":"肺癌PD-L1 22C3檢測"},"LPA-003":{"en":"Uninterpretable PD-L1 test in lung cancer","ja":"肺がんのPD-L1検査が判定不能","zh-Hans":"肺癌PD-L1检测无法判读","zh-Hant":"肺癌PD-L1檢測無法判讀"},"LPA-004":{"en":"Spread through air spaces (STAS) in lung cancer","ja":"肺がんの気腔内散布（STAS）","zh-Hans":"肺癌肿瘤经气腔播散（STAS）","zh-Hant":"肺癌腫瘤經氣腔播散（STAS）"},"LPA-005":{"en":"Visceral pleural invasion (VPI) in lung cancer","ja":"肺がんの臓側胸膜浸潤（VPI）","zh-Hans":"肺癌脏层胸膜侵犯（VPI）","zh-Hant":"肺癌臟層胸膜侵犯（VPI）"},"LPA-006":{"en":"PL1 pleural invasion in lung cancer","ja":"肺がんの胸膜浸潤PL1","zh-Hans":"肺癌胸膜侵犯PL1","zh-Hant":"肺癌胸膜侵犯PL1"},"LPA-007":{"en":"PL2 pleural invasion in lung cancer","ja":"肺がんの胸膜浸潤PL2","zh-Hans":"肺癌胸膜侵犯PL2","zh-Hant":"肺癌胸膜侵犯PL2"},"LPA-008":{"en":"Lepidic growth pattern in lung adenocarcinoma","ja":"肺腺がんの置換性増殖パターン","zh-Hans":"肺腺癌贴壁生长方式","zh-Hant":"肺腺癌貼壁生長型態"},"LPA-009":{"en":"Micropapillary growth pattern in lung adenocarcinoma","ja":"肺腺がんの微小乳頭状増殖パターン","zh-Hans":"肺腺癌微乳头状生长方式","zh-Hant":"肺腺癌微乳突狀生長型態"},"LPA-010":{"en":"Invasive component size in lung adenocarcinoma","ja":"肺腺がんの浸潤径","zh-Hans":"肺腺癌浸润成分大小","zh-Hant":"肺腺癌浸潤成分大小"},"LPA-013":{"en":"ALK immunohistochemistry (IHC) in lung cancer","ja":"肺がんのALK免疫組織化学染色（IHC）","zh-Hans":"肺癌ALK免疫组织化学检测（IHC）","zh-Hant":"肺癌ALK免疫組織化學檢測（IHC）"},"LPA-014":{"en":"ROS1 immunohistochemistry (IHC) in lung cancer","ja":"肺がんのROS1免疫組織化学染色（IHC）","zh-Hans":"肺癌ROS1免疫组织化学检测（IHC）","zh-Hant":"肺癌ROS1免疫組織化學檢測（IHC）"},"LPA-015":{"en":"MET gene amplification in lung cancer","ja":"肺がんのMET遺伝子増幅","zh-Hans":"肺癌MET基因扩增","zh-Hant":"肺癌MET基因擴增"},"LPA-016":{"en":"c-Met protein staining and overexpression in lung cancer","ja":"肺がんのc-Metタンパク質染色と過剰発現","zh-Hans":"肺癌c-Met蛋白染色与过表达","zh-Hant":"肺癌c-Met蛋白染色與過度表現"},"LPA-017":{"en":"NRG1 gene fusion","ja":"NRG1遺伝子融合","zh-Hans":"NRG1基因融合","zh-Hant":"NRG1基因融合"},"LPA-018":{"en":"HER3 protein expression","ja":"HER3タンパク質発現","zh-Hans":"HER3蛋白表达","zh-Hant":"HER3蛋白表現"},"LPA-019":{"en":"KRAS G12D variant","ja":"KRAS G12D変異","zh-Hans":"KRAS G12D变异","zh-Hant":"KRAS G12D變異"},"LPA-020":{"en":"BRAF V600K variant","ja":"BRAF V600K変異","zh-Hans":"BRAF V600K变异","zh-Hant":"BRAF V600K變異"},"LPA-021":{"en":"BRAF non-V600 variant","ja":"BRAF非V600変異","zh-Hans":"BRAF非V600变异","zh-Hant":"BRAF非V600變異"},"MMX-003":{"en":"Discordant MSI and MMR test results","ja":"MSI検査とMMR検査の結果不一致","zh-Hans":"MSI与MMR检测结果不一致","zh-Hant":"MSI與MMR檢測結果不一致"},"MST-001":{"en":"International Staging System (ISS) for multiple myeloma","ja":"多発性骨髄腫の国際病期分類（ISS）","zh-Hans":"多发性骨髓瘤国际分期系统（ISS）","zh-Hant":"多發性骨髓瘤國際分期系統（ISS）"},"MST-002":{"en":"Revised International Staging System (R-ISS) for multiple myeloma","ja":"多発性骨髄腫の改訂国際病期分類（R-ISS）","zh-Hans":"多发性骨髓瘤修订版国际分期系统（R-ISS）","zh-Hant":"多發性骨髓瘤修訂版國際分期系統（R-ISS）"},"MST-003":{"en":"Second Revision of the International Staging System (R2-ISS) for multiple myeloma","ja":"多発性骨髄腫の第2次改訂国際病期分類（R2-ISS）","zh-Hans":"多发性骨髓瘤第二次修订版国际分期系统（R2-ISS）","zh-Hant":"多發性骨髓瘤第二次修訂版國際分期系統（R2-ISS）"},"MST-004":{"en":"Beta-2 microglobulin (β2M)","ja":"β2ミクログロブリン（β2M）","zh-Hans":"β2微球蛋白（β2M）","zh-Hant":"β2微球蛋白（β2M）"},"MST-005":{"en":"Lactate dehydrogenase (LDH) in multiple myeloma","ja":"多発性骨髄腫の乳酸脱水素酵素（LDH）","zh-Hans":"多发性骨髓瘤的乳酸脱氢酶（LDH）","zh-Hant":"多發性骨髓瘤的乳酸脫氫酶（LDH）"},"MST-006":{"en":"Chromosome 17p deletion (del17p) in multiple myeloma","ja":"多発性骨髄腫の17番染色体短腕欠失（del17p）","zh-Hans":"多发性骨髓瘤17号染色体短臂缺失（del17p）","zh-Hant":"多發性骨髓瘤17號染色體短臂缺失（del17p）"},"MST-007":{"en":"Translocation between chromosomes 4 and 14 [t(4;14)]","ja":"4番・14番染色体転座［t(4;14)］","zh-Hans":"4号与14号染色体易位［t(4;14)］","zh-Hant":"4號與14號染色體易位［t(4;14)］"},"MST-008":{"en":"Translocation between chromosomes 14 and 16 [t(14;16)]","ja":"14番・16番染色体転座［t(14;16)］","zh-Hans":"14号与16号染色体易位［t(14;16)］","zh-Hant":"14號與16號染色體易位［t(14;16)］"},"MST-009":{"en":"Chromosome 1q gain or amplification (1q+) in multiple myeloma","ja":"多発性骨髄腫の1番染色体長腕コピー数増加（1q+）","zh-Hans":"多发性骨髓瘤1号染色体长臂拷贝数增加（1q+）","zh-Hant":"多發性骨髓瘤1號染色體長臂拷貝數增加（1q+）"},"MST-010":{"en":"Very good partial response (VGPR) in multiple myeloma","ja":"多発性骨髄腫の最良部分奏効（VGPR）","zh-Hans":"多发性骨髓瘤非常好的部分缓解（VGPR）","zh-Hant":"多發性骨髓瘤非常好的部分緩解（VGPR）"},"MST-011":{"en":"Stringent complete response (sCR) in multiple myeloma","ja":"多発性骨髄腫の厳格完全奏効（sCR）","zh-Hans":"多发性骨髓瘤严格意义的完全缓解（sCR）","zh-Hant":"多發性骨髓瘤嚴格定義的完全緩解（sCR）"},"MST-012":{"en":"Measurable residual disease negativity (MRD-negative) in multiple myeloma","ja":"多発性骨髄腫の測定可能残存病変陰性（MRD陰性）","zh-Hans":"多发性骨髓瘤可测量残留病灶阴性（MRD阴性）","zh-Hant":"多發性骨髓瘤可測量殘存疾病陰性（MRD陰性）"},"MYE-001":{"en":"Plasma cell","ja":"形質細胞","zh-Hans":"浆细胞","zh-Hant":"漿細胞"},"MYE-002":{"en":"Monoclonal protein (M protein)","ja":"単クローン性タンパク質（Mタンパク）","zh-Hans":"单克隆蛋白（M蛋白）","zh-Hant":"單株蛋白（M蛋白）"},"MYE-003":{"en":"M spike","ja":"Mスパイク","zh-Hans":"M蛋白峰","zh-Hant":"M蛋白峰"},"MYE-004":{"en":"Serum protein electrophoresis (SPEP)","ja":"血清タンパク電気泳動（SPEP）","zh-Hans":"血清蛋白电泳（SPEP）","zh-Hant":"血清蛋白電泳（SPEP）"},"MYE-005":{"en":"Immunofixation electrophoresis (IFE)","ja":"免疫固定電気泳動（IFE）","zh-Hans":"免疫固定电泳（IFE）","zh-Hant":"免疫固定電泳（IFE）"},"MYE-006":{"en":"Serum free light chains (sFLC)","ja":"血清遊離軽鎖（sFLC）","zh-Hans":"血清游离轻链（sFLC）","zh-Hant":"血清游離輕鏈（sFLC）"},"MYE-007":{"en":"Free light chain ratio (FLC ratio)","ja":"遊離軽鎖比（FLC比）","zh-Hans":"游离轻链比值（FLC比值）","zh-Hant":"游離輕鏈比值（FLC比值）"},"MYE-008":{"en":"Monoclonal gammopathy of undetermined significance (MGUS)","ja":"意義不明の単クローン性免疫グロブリン血症（MGUS）","zh-Hans":"意义未明的单克隆免疫球蛋白血症（MGUS）","zh-Hant":"意義未明的單株免疫球蛋白血症（MGUS）"},"MYE-009":{"en":"Smoldering multiple myeloma (SMM)","ja":"くすぶり型多発性骨髄腫（SMM）","zh-Hans":"冒烟型多发性骨髓瘤（SMM）","zh-Hant":"無症狀多發性骨髓瘤（SMM）"},"MYE-010":{"en":"CRAB criteria for multiple myeloma","ja":"多発性骨髄腫のCRAB基準","zh-Hans":"多发性骨髓瘤CRAB标准","zh-Hant":"多發性骨髓瘤CRAB標準"},"MYE-011":{"en":"SLiM-CRAB criteria for multiple myeloma","ja":"多発性骨髄腫のSLiM-CRAB基準","zh-Hans":"多发性骨髓瘤SLiM-CRAB标准","zh-Hant":"多發性骨髓瘤SLiM-CRAB標準"},"MYE-012":{"en":"Lytic bone lesion","ja":"溶骨性病変","zh-Hans":"溶骨性病变","zh-Hant":"溶骨性病變"},"MYE-013":{"en":"Bence Jones protein","ja":"ベンス・ジョーンズタンパク","zh-Hans":"本周蛋白（Bence Jones蛋白）","zh-Hant":"本周氏蛋白（Bence Jones蛋白）"},"MYE-014":{"en":"Plasmacytoma","ja":"形質細胞腫","zh-Hans":"浆细胞瘤","zh-Hant":"漿細胞瘤"},"MYE-015":{"en":"Multiple myeloma","ja":"多発性骨髄腫","zh-Hans":"多发性骨髓瘤","zh-Hant":"多發性骨髓瘤"},"NTR-001":{"en":"Pan-TRK immunohistochemistry","ja":"pan-TRK免疫組織化学染色","zh-Hans":"pan-TRK免疫组织化学检测","zh-Hant":"pan-TRK免疫組織化學檢測"},"ONCO-001":{"en":"Acute myeloid leukemia (AML)","ja":"急性骨髄性白血病（AML）","zh-Hans":"急性髓系白血病（AML）","zh-Hant":"急性骨髓性白血病（AML）"},"ONCO-002":{"en":"Acute lymphoblastic leukemia (ALL)","ja":"急性リンパ芽球性白血病（ALL）","zh-Hans":"急性淋巴细胞白血病（ALL）","zh-Hant":"急性淋巴性白血病（ALL）"},"ONCO-003":{"en":"Chronic myeloid leukemia (CML)","ja":"慢性骨髄性白血病（CML）","zh-Hans":"慢性髓系白血病（CML）","zh-Hant":"慢性骨髓性白血病（CML）"},"ONCO-004":{"en":"Chronic lymphocytic leukemia (CLL)","ja":"慢性リンパ性白血病（CLL）","zh-Hans":"慢性淋巴细胞白血病（CLL）","zh-Hant":"慢性淋巴球性白血病（CLL）"},"ONCO-005":{"en":"Non-small cell lung cancer (NSCLC)","ja":"非小細胞肺がん（NSCLC）","zh-Hans":"非小细胞肺癌（NSCLC）","zh-Hant":"非小細胞肺癌（NSCLC）"},"ONCO-006":{"en":"Small cell lung cancer (SCLC)","ja":"小細胞肺がん（SCLC）","zh-Hans":"小细胞肺癌（SCLC）","zh-Hant":"小細胞肺癌（SCLC）"},"ONCO-007":{"en":"Triple-negative breast cancer (TNBC)","ja":"トリプルネガティブ乳がん（TNBC）","zh-Hans":"三阴性乳腺癌（TNBC）","zh-Hant":"三陰性乳癌（TNBC）"},"ONCO-008":{"en":"Glioblastoma (GBM)","ja":"膠芽腫（GBM）","zh-Hans":"胶质母细胞瘤（GBM）","zh-Hant":"膠質母細胞瘤（GBM）"},"ONCO-009":{"en":"Diffuse large B-cell lymphoma (DLBCL)","ja":"びまん性大細胞型B細胞リンパ腫（DLBCL）","zh-Hans":"弥漫性大B细胞淋巴瘤（DLBCL）","zh-Hant":"瀰漫性大B細胞淋巴瘤（DLBCL）"},"ONCO-010":{"en":"Primary central nervous system lymphoma (PCNSL)","ja":"原発性中枢神経系リンパ腫（PCNSL）","zh-Hans":"原发性中枢神经系统淋巴瘤（PCNSL）","zh-Hant":"原發性中樞神經系統淋巴瘤（PCNSL）"},"ONCO-011":{"en":"Lung cancer","ja":"肺がん","zh-Hans":"肺癌","zh-Hant":"肺癌"},"ONCO-012":{"en":"Breast cancer","ja":"乳がん","zh-Hans":"乳腺癌","zh-Hant":"乳癌"},"PDL-ESO":{"en":"Esophageal cancer PD-L1 combined positive score (CPS)","ja":"食道がんのPD-L1複合陽性スコア（CPS）","zh-Hans":"食管癌PD-L1联合阳性评分（CPS）","zh-Hant":"食道癌PD-L1綜合陽性評分（CPS）"},"PDL-ORAL":{"en":"Oral cancer PD-L1 combined positive score (CPS)","ja":"口腔がんのPD-L1複合陽性スコア（CPS）","zh-Hans":"口腔癌PD-L1联合阳性评分（CPS）","zh-Hant":"口腔癌PD-L1綜合陽性評分（CPS）"},"RAD-001":{"en":"External beam radiation therapy","ja":"外部放射線治療","zh-Hans":"外照射放射治疗","zh-Hant":"體外放射治療"},"RAD-002":{"en":"Brachytherapy","ja":"小線源治療","zh-Hans":"近距离放射治疗","zh-Hant":"近接放射治療"},"RAD-003":{"en":"Radiation therapy planning CT (CT simulation)","ja":"放射線治療計画用CT（CTシミュレーション）","zh-Hans":"放疗定位CT（模拟定位CT）","zh-Hant":"放射治療定位電腦斷層（模擬定位CT）"},"RAD-004":{"en":"Radiation dose fractionation","ja":"放射線の分割照射","zh-Hans":"放射治疗分次照射","zh-Hant":"放射治療分次照射"},"RAD-005":{"en":"Hypofractionated radiation therapy","ja":"寡分割放射線治療","zh-Hans":"低分割放射治疗","zh-Hant":"低分次放射治療"},"RAD-006":{"en":"Three-dimensional conformal radiation therapy (3D-CRT)","ja":"三次元原体放射線治療（3D-CRT）","zh-Hans":"三维适形放射治疗（3D-CRT）","zh-Hant":"三維順形放射治療（3D-CRT）"},"RAD-007":{"en":"Intensity-modulated radiation therapy (IMRT)","ja":"強度変調放射線治療（IMRT）","zh-Hans":"调强放射治疗（IMRT）","zh-Hant":"強度調控放射治療（IMRT）"},"RAD-008":{"en":"Image-guided radiation therapy (IGRT)","ja":"画像誘導放射線治療（IGRT）","zh-Hans":"图像引导放射治疗（IGRT）","zh-Hant":"影像導引放射治療（IGRT）"},"RAD-009":{"en":"Stereotactic body radiation therapy (SBRT or SABR)","ja":"体幹部定位放射線治療（SBRT・SABR）","zh-Hans":"立体定向体部放射治疗（SBRT或SABR）","zh-Hant":"立體定位體部放射治療（SBRT或SABR）"},"RAD-010":{"en":"Stereotactic radiosurgery (SRS)","ja":"定位放射線手術（SRS）","zh-Hans":"立体定向放射外科（SRS）","zh-Hant":"立體定位放射手術（SRS）"},"RAD-011":{"en":"Proton therapy","ja":"陽子線治療","zh-Hans":"质子治疗","zh-Hant":"質子治療"},"RAD-012":{"en":"Radiation boost","ja":"放射線の追加照射（ブースト）","zh-Hans":"放射治疗追加照射","zh-Hant":"放射治療追加照射"},"RAD-013":{"en":"Deep inspiration breath hold (DIBH)","ja":"深吸気息止め（DIBH）","zh-Hans":"深吸气屏气（DIBH）","zh-Hant":"深吸氣閉氣（DIBH）"},"RAD-014":{"en":"Total body irradiation (TBI)","ja":"全身放射線照射（TBI）","zh-Hans":"全身放射照射（TBI）","zh-Hant":"全身放射照射（TBI）"},"RET-001":{"en":"Tumor RET variant in medullary thyroid cancer","ja":"甲状腺髄様がんの腫瘍RET変異","zh-Hans":"甲状腺髓样癌肿瘤RET变异","zh-Hant":"甲狀腺髓質癌腫瘤RET變異"},"RET-002":{"en":"RET germline testing","ja":"RET生殖細胞系列遺伝学的検査","zh-Hans":"RET胚系遗传检测","zh-Hant":"RET生殖細胞系遺傳檢測"},"RET-003":{"en":"Multiple endocrine neoplasia type 2 (MEN2)","ja":"多発性内分泌腫瘍症2型（MEN2）","zh-Hans":"2型多发性内分泌腺瘤病（MEN2）","zh-Hant":"多發性內分泌腫瘤症第2型（MEN2）"},"TARG-001":{"en":"Antibody-drug conjugate (ADC)","ja":"抗体薬物複合体（ADC）","zh-Hans":"抗体药物偶联物（ADC）","zh-Hant":"抗體藥物複合體（ADC）"},"TARG-002":{"en":"Apparent diffusion coefficient (ADC) on MRI","ja":"MRIの見かけの拡散係数（ADC）","zh-Hans":"MRI表观扩散系数（ADC）","zh-Hant":"MRI表觀擴散係數（ADC）"},"TARG-003":{"en":"Monoclonal antibody","ja":"モノクローナル抗体","zh-Hans":"单克隆抗体","zh-Hant":"單株抗體"},"TARG-004":{"en":"Bispecific antibody","ja":"二重特異性抗体","zh-Hans":"双特异性抗体","zh-Hant":"雙特異性抗體"},"TARG-005":{"en":"Bispecific T-cell engager (BiTE)","ja":"二重特異性T細胞誘導抗体（BiTE）","zh-Hans":"双特异性T细胞衔接器（BiTE）","zh-Hant":"雙特異性T細胞連接器（BiTE）"},"TARG-006":{"en":"Tyrosine kinase inhibitor (TKI)","ja":"チロシンキナーゼ阻害薬（TKI）","zh-Hans":"酪氨酸激酶抑制剂（TKI）","zh-Hant":"酪胺酸激酶抑制劑（TKI）"},"TARG-007":{"en":"Small-molecule targeted therapy","ja":"低分子分子標的薬","zh-Hans":"小分子靶向治疗药物","zh-Hant":"小分子標靶藥物"},"TARG-008":{"en":"CD20 protein","ja":"CD20タンパク質","zh-Hans":"CD20蛋白","zh-Hant":"CD20蛋白"},"TARG-009":{"en":"B-cell maturation antigen (BCMA)","ja":"B細胞成熟抗原（BCMA）","zh-Hans":"B细胞成熟抗原（BCMA）","zh-Hant":"B細胞成熟抗原（BCMA）"},"TARG-010":{"en":"Brentuximab vedotin (BV)","ja":"ブレンツキシマブ ベドチン（BV）","zh-Hans":"维布妥昔单抗（BV）","zh-Hant":"Brentuximab vedotin（BV）"},"TARG-011":{"en":"Trastuzumab deruxtecan (T-DXd)","ja":"トラスツズマブ デルクステカン（T-DXd）","zh-Hans":"德曲妥珠单抗（T-DXd）","zh-Hant":"Trastuzumab deruxtecan（T-DXd）"},"TARG-012":{"en":"Trastuzumab emtansine (T-DM1)","ja":"トラスツズマブ エムタンシン（T-DM1）","zh-Hans":"恩美曲妥珠单抗（T-DM1）","zh-Hant":"Trastuzumab emtansine（T-DM1）"},"TARG-013":{"en":"HER2-targeted therapy","ja":"HER2標的治療","zh-Hans":"HER2靶向治疗","zh-Hant":"HER2標靶治療"},"CARE-141":{"en":"Surgical incision care","ja":"手術創のケア","zh-Hans":"手术切口护理","zh-Hant":"手術切口照護"},"CARE-151":{"en":"Surgical drain","ja":"術後ドレーン","zh-Hans":"术后引流管","zh-Hant":"術後引流管"},"CARE-155":{"en":"Scar tightness after surgery","ja":"手術瘢痕のつっぱり","zh-Hans":"术后瘢痕紧绷","zh-Hant":"術後疤痕緊繃"},"CARE-156":{"en":"Thickened surgical scar","ja":"手術瘢痕の肥厚","zh-Hans":"手术瘢痕增厚","zh-Hant":"手術疤痕增厚"},"CARE-157":{"en":"Numbness around the surgical incision","ja":"手術創周囲の感覚低下","zh-Hans":"手术切口周围感觉减退","zh-Hant":"手術切口周圍感覺減退"},"CARE-159":{"en":"Showering and bathing after discharge","ja":"退院後のシャワーと入浴","zh-Hans":"出院后的淋浴与泡澡","zh-Hant":"出院後的淋浴與泡澡"},"CARE-164":{"en":"Walking after surgery","ja":"手術後の歩行","zh-Hans":"术后步行","zh-Hant":"術後步行"},"CARE-165":{"en":"Activity restrictions after surgery","ja":"手術後の活動制限","zh-Hans":"术后活动限制","zh-Hant":"術後活動限制"},"CARE-175":{"en":"Outpatient follow-up schedule after discharge","ja":"退院後の外来受診予定","zh-Hans":"出院后门诊复诊安排","zh-Hant":"出院後門診回診安排"},"CARE-177":{"en":"Lymphedema rehabilitation","ja":"リンパ浮腫のリハビリテーション","zh-Hans":"淋巴水肿康复","zh-Hant":"淋巴水腫復健"},"CARE-179":{"en":"Limited shoulder range of motion","ja":"肩関節の可動域制限","zh-Hans":"肩关节活动范围受限","zh-Hant":"肩關節活動範圍受限"},"CARE-180":{"en":"Pain after mastectomy","ja":"乳房切除術後の痛み","zh-Hans":"乳房切除术后疼痛","zh-Hant":"乳房切除術後疼痛"},"CARE-181":{"en":"Discomfort after breast reconstruction","ja":"乳房再建術後の不快感","zh-Hans":"乳房重建术后不适","zh-Hant":"乳房重建術後不適"},"CARE-183":{"en":"Small meals after gastrectomy","ja":"胃切除後の少量ずつの食事","zh-Hans":"胃切除术后的少量进餐","zh-Hant":"胃切除術後的少量進食"},"CARE-184":{"en":"Weight loss after gastrectomy","ja":"胃切除後の体重減少","zh-Hans":"胃切除术后体重减轻","zh-Hant":"胃切除術後體重減輕"},"CARE-192":{"en":"Changing an ostomy pouch","ja":"ストーマ装具の交換","zh-Hans":"更换造口袋","zh-Hant":"更換造口袋"},"CARE-193":{"en":"Ostomy pouch leakage","ja":"ストーマ装具からの漏れ","zh-Hans":"造口袋渗漏","zh-Hant":"造口袋滲漏"},"CARE-194":{"en":"Skin irritation around a stoma","ja":"ストーマ周囲の皮膚刺激","zh-Hans":"造口周围皮肤刺激","zh-Hant":"造口周圍皮膚刺激"},"CARE-209":{"en":"Respiratory rehabilitation after thoracic surgery","ja":"胸部手術後の呼吸リハビリテーション","zh-Hans":"胸部手术后的呼吸康复","zh-Hant":"胸部手術後的呼吸復健"},"CARE-210":{"en":"Voice changes after thyroid surgery","ja":"甲状腺手術後の声の変化","zh-Hans":"甲状腺手术后声音变化","zh-Hant":"甲狀腺手術後的聲音變化"},"CARE-215":{"en":"Alternative ways to speak after laryngectomy","ja":"喉頭摘出後の代用音声","zh-Hans":"喉切除术后的替代发声","zh-Hant":"喉切除術後的替代發聲"},"CARE-217":{"en":"Swallowing rehabilitation after head and neck surgery","ja":"頭頸部手術後の嚥下リハビリテーション","zh-Hans":"头颈部手术后吞咽康复","zh-Hant":"頭頸部手術後的吞嚥復健"},"CARE-218":{"en":"Urinary incontinence after prostate surgery","ja":"前立腺手術後の尿失禁","zh-Hans":"前列腺手术后尿失禁","zh-Hant":"攝護腺手術後的尿失禁"},"CARE-219":{"en":"Erectile dysfunction after prostate surgery","ja":"前立腺手術後の勃起障害","zh-Hans":"前列腺手术后勃起功能障碍","zh-Hant":"攝護腺手術後的勃起功能障礙"},"CARE-223":{"en":"Kidney function follow-up after kidney surgery","ja":"腎臓手術後の腎機能フォローアップ","zh-Hans":"肾脏手术后肾功能随访","zh-Hant":"腎臟手術後的腎功能追蹤"},"CARE-224":{"en":"Pelvic floor rehabilitation","ja":"骨盤底リハビリテーション","zh-Hans":"盆底康复","zh-Hant":"骨盆底復健"},"CARE-009":{"en":"Red blood cell transfusion","ja":"赤血球輸血","zh-Hans":"红细胞输注","zh-Hant":"紅血球輸血"},"CARE-011":{"en":"Platelet transfusion","ja":"血小板輸血","zh-Hans":"血小板输注","zh-Hant":"血小板輸血"},"CARE-051":{"en":"Thick, sticky saliva","ja":"唾液が粘つく","zh-Hans":"唾液黏稠","zh-Hant":"唾液黏稠"},"CARE-060":{"en":"Metallic taste in the mouth","ja":"口の中で金属の味がする","zh-Hans":"嘴里有金属味","zh-Hant":"嘴裡有金屬味"},"CARE-061":{"en":"Changes in sense of smell","ja":"においの感じ方の変化","zh-Hans":"嗅觉变化","zh-Hant":"嗅覺改變"},"CARE-062":{"en":"Loss of appetite during cancer treatment","ja":"がん治療中の食欲低下","zh-Hans":"癌症治疗期间食欲下降","zh-Hant":"癌症治療期間食慾下降"},"CARE-063":{"en":"Feeling full after eating a small amount","ja":"少し食べただけでお腹がいっぱいになる","zh-Hans":"吃一点就觉得饱","zh-Hant":"吃一點就覺得飽"},"CARE-064":{"en":"Weight loss during cancer treatment","ja":"がん治療中の体重減少","zh-Hans":"癌症治疗期间体重下降","zh-Hant":"癌症治療期間體重下降"},"CARE-066":{"en":"Malnutrition during cancer treatment","ja":"がん治療中の低栄養","zh-Hans":"癌症治疗期间营养不良","zh-Hant":"癌症治療期間營養不良"},"CARE-071":{"en":"Dry skin during cancer treatment","ja":"がん治療中の皮膚の乾燥","zh-Hans":"癌症治疗期间皮肤干燥","zh-Hant":"癌症治療期間皮膚乾燥"},"CARE-072":{"en":"Itchy skin during cancer treatment","ja":"がん治療中の皮膚のかゆみ","zh-Hans":"癌症治疗期间皮肤瘙痒","zh-Hant":"癌症治療期間皮膚搔癢"},"CARE-074":{"en":"Acne-like rash during cancer treatment","ja":"がん治療中のざ瘡様皮疹","zh-Hans":"癌症治疗期间的痤疮样皮疹","zh-Hant":"癌症治療期間的痤瘡樣皮疹"},"CARE-076":{"en":"Cracked skin on palms and soles","ja":"手のひらや足の裏のひび割れ","zh-Hans":"手掌和脚底皮肤开裂","zh-Hant":"手掌和腳底皮膚龜裂"},"CARE-077":{"en":"Nail changes during cancer treatment","ja":"がん治療中の爪の変化","zh-Hans":"癌症治疗期间指甲或趾甲的变化","zh-Hant":"癌症治療期間指甲或趾甲的變化"},"CARE-078":{"en":"Nail lifting from the nail bed","ja":"爪が爪床から浮く","zh-Hans":"指甲或趾甲与甲床分离","zh-Hant":"指甲或趾甲與甲床分離"},"CARE-080":{"en":"Skin hyperpigmentation during cancer treatment","ja":"がん治療中の皮膚の色素沈着","zh-Hans":"癌症治疗期间皮肤色素沉着","zh-Hant":"癌症治療期間皮膚色素沉著"},"CARE-081":{"en":"Skin sensitivity to sunlight during cancer treatment","ja":"がん治療中に日光に敏感になる","zh-Hans":"癌症治疗期间皮肤对日光敏感","zh-Hant":"癌症治療期間皮膚對日光敏感"},"CARE-085":{"en":"Tingling triggered by cold","ja":"冷たいものに触れるとピリピリする","zh-Hans":"遇冷时出现刺麻感","zh-Hant":"遇冷時出現刺麻感"},"CARE-086":{"en":"Reduced sensation in the hands or feet","ja":"手足の感覚が鈍くなる","zh-Hans":"手脚感觉减退","zh-Hant":"手腳感覺減退"},"CARE-087":{"en":"Difficulty with fine hand movements","ja":"手先の細かい動作がしにくい","zh-Hans":"手部精细动作困难","zh-Hant":"手部精細動作困難"},"CARE-108":{"en":"Memory or thinking difficulties during cancer treatment","ja":"がん治療中の記憶や思考のしづらさ","zh-Hans":"癌症治疗期间记忆或思考困难","zh-Hant":"癌症治療期間記憶或思考困難"},"CARE-109":{"en":"Anxiety during cancer care","ja":"がん療養中の不安","zh-Hans":"癌症治疗和康复期间的焦虑","zh-Hant":"癌症治療和康復期間的焦慮"},"CARE-110":{"en":"Low mood during cancer care","ja":"がん療養中の気分の落ち込み","zh-Hans":"癌症治疗和康复期间的情绪低落","zh-Hant":"癌症治療和康復期間的情緒低落"},"CARE-120":{"en":"Menstrual changes during cancer treatment","ja":"がん治療中の月経の変化","zh-Hans":"癌症治疗期间月经变化","zh-Hant":"癌症治療期間月經變化"},"CARE-121":{"en":"Changes in sexual function during cancer care","ja":"がん療養中の性機能の変化","zh-Hans":"癌症治疗和康复期间的性功能变化","zh-Hant":"癌症治療和康復期間的性功能變化"},"CARE-122":{"en":"Vaginal dryness during cancer treatment","ja":"がん治療中の腟の乾燥","zh-Hans":"癌症治疗期间阴道干涩","zh-Hant":"癌症治療期間陰道乾澀"},"CARE-137":{"en":"Dry mouth from radiotherapy","ja":"放射線治療による口の乾き","zh-Hans":"放疗引起的口干","zh-Hant":"放射治療引起的口乾"},"CARE-173":{"en":"Indwelling urinary catheter care","ja":"尿道留置カテーテルのケア","zh-Hans":"留置导尿管护理","zh-Hant":"留置導尿管照護"},"CARE-200":{"en":"Hernia around a stoma","ja":"ストーマ周囲のヘルニア","zh-Hans":"造口旁疝","zh-Hant":"造口旁疝氣"},"CARE-213":{"en":"Thyroid hormone replacement","ja":"甲状腺ホルモン補充療法","zh-Hans":"甲状腺激素替代治疗","zh-Hant":"甲狀腺荷爾蒙補充治療"},"CARE-214":{"en":"Stoma care after laryngectomy","ja":"喉頭摘出後の永久気管孔のケア","zh-Hans":"喉切除术后气管造口护理","zh-Hant":"喉切除術後氣管造口照護"},"CARE-216":{"en":"Limited mouth opening after oral or jaw surgery","ja":"口腔や顎の手術後に口が開きにくい","zh-Hans":"口腔或颌部手术后张口受限","zh-Hant":"口腔或顎部手術後張口受限"},"CARE-220":{"en":"Urinary diversion care","ja":"尿路変向術後のケア","zh-Hans":"尿流改道术后护理","zh-Hant":"尿路改道術後照護"},"CARE-018":{"en":"Guide to blood tests before an infusion","ja":"点滴治療前の血液検査ガイド","zh-Hans":"输注治疗前的血液检查指南","zh-Hant":"輸注治療前的血液檢查指南"},"CARE-070":{"en":"Guide to eyebrow and eyelash loss during cancer treatment","ja":"がん治療中の眉毛・まつ毛の脱毛ガイド","zh-Hans":"癌症治疗期间眉毛和睫毛脱落指南","zh-Hant":"癌症治療期間眉毛和睫毛脫落指南"},"CARE-082":{"en":"Guide to dry peeling skin during radiation therapy","ja":"放射線治療中の乾燥・皮むけのガイド","zh-Hans":"放疗期间皮肤干燥和脱屑指南","zh-Hant":"放射治療期間皮膚乾燥與脫屑指南"},"CARE-123":{"en":"Guide to fertility preservation before cancer treatment","ja":"がん治療前の妊孕性温存ガイド","zh-Hans":"癌症治疗前生育力保存指南","zh-Hant":"癌症治療前生育力保存指南"},"CARE-136":{"en":"Guide to radiation-related esophagitis","ja":"放射線治療による食道炎のガイド","zh-Hans":"放射性食管炎患者指南","zh-Hant":"放射性食道炎病人指南"},"CARE-139":{"en":"Guide to bladder irritation from radiation therapy","ja":"放射線治療による膀胱の刺激症状ガイド","zh-Hans":"放疗引起膀胱刺激症状的指南","zh-Hant":"放射治療引起膀胱刺激症狀的指南"},"CARE-160":{"en":"Guide to discussing pain control after surgery","ja":"手術後の痛みの管理を相談するためのガイド","zh-Hans":"术后疼痛管理咨询指南","zh-Hant":"術後疼痛管理諮詢指南"},"CARE-191":{"en":"Guide to blood sugar changes after the Whipple procedure","ja":"膵頭十二指腸切除術後の血糖変化のガイド","zh-Hans":"胰十二指肠切除术后血糖变化指南","zh-Hant":"胰十二指腸切除術後血糖變化指南"},"CARE-204":{"en":"Guide to chest tubes after thoracic surgery","ja":"胸部手術後の胸腔ドレーンガイド","zh-Hans":"胸部手术后胸腔引流管指南","zh-Hant":"胸部手術後胸腔引流管指南"},"CARE-225":{"en":"Guide to sexual health after pelvic cancer surgery","ja":"骨盤内のがん手術後の性の健康ガイド","zh-Hans":"盆腔癌症手术后性健康指南","zh-Hant":"骨盆腔癌症手術後性健康指南"},"CARE-045":{"en":"Guide to bowel urgency after low anterior resection","ja":"直腸の低位前方切除術後の便意切迫のガイド","zh-Hans":"直肠低位前切除术后便急指南","zh-Hant":"直腸低位前切除術後便意急迫指南"},"CARE-049":{"en":"Guide to mouth sores during cancer treatment","ja":"がん治療中の口内炎ガイド","zh-Hans":"癌症治疗期间口腔溃疡指南","zh-Hant":"癌症治療期間口腔潰瘍指南"},"CARE-097":{"en":"Guide to hearing changes after cancer treatment","ja":"がん治療後の聴力変化ガイド","zh-Hans":"癌症治疗后听力变化指南","zh-Hant":"癌症治療後聽力變化指南"},"CARE-099":{"en":"Guide to dry eyes during breast cancer chemotherapy","ja":"乳がんの化学療法中の目の乾きに関するガイド","zh-Hans":"乳腺癌化疗期间眼睛干涩指南","zh-Hant":"乳癌化療期間眼睛乾澀指南"},"CARE-100":{"en":"Guide to watery eyes during breast cancer chemotherapy","ja":"乳がんの化学療法中に涙が多くなるときのガイド","zh-Hans":"乳腺癌化疗期间流泪增多指南","zh-Hant":"乳癌化療期間流淚增多指南"},"CARE-138":{"en":"Guide to radiation proctitis","ja":"放射線性直腸炎ガイド","zh-Hans":"放射性直肠炎患者指南","zh-Hant":"放射性直腸炎病人指南"},"CARE-171":{"en":"Guide to incisional hernia after urinary diversion surgery","ja":"尿路変向術後の腹壁瘢痕ヘルニアに関するガイド","zh-Hans":"尿流改道术后切口疝指南","zh-Hant":"尿路改道術後切口疝氣指南"},"CARE-221":{"en":"Guide to the urination schedule after neobladder surgery","ja":"新膀胱手術後の排尿スケジュールガイド","zh-Hans":"新膀胱手术后定时排尿指南","zh-Hant":"新膀胱手術後定時排尿指南"},"CARE-043":{"en":"Guide to reflux after esophageal cancer surgery","ja":"食道がん手術後の逆流に関するガイド","zh-Hans":"食管癌术后反流指南","zh-Hant":"食道癌術後逆流指南"},"CARE-052":{"en":"Guide to oral thrush during cancer treatment","ja":"がん治療中の口腔カンジダ症ガイド","zh-Hans":"癌症治疗期间口腔念珠菌病指南","zh-Hant":"癌症治療期間口腔念珠菌感染指南"},"CARE-057":{"en":"Guide to painful swallowing during cancer treatment","ja":"がん治療中の飲み込むときの痛みに関するガイド","zh-Hans":"癌症治疗期间吞咽疼痛指南","zh-Hant":"癌症治療期間吞嚥疼痛指南"},"CARE-079":{"en":"Guide to nail-fold inflammation during cancer treatment","ja":"がん治療中の爪周囲炎ガイド","zh-Hans":"癌症治疗期间甲沟炎指南","zh-Hant":"癌症治療期間甲溝炎指南"},"CARE-089":{"en":"Guide to nerve pain from cancer treatment","ja":"がん治療に伴う神経の痛みに関するガイド","zh-Hans":"癌症治疗相关神经痛指南","zh-Hant":"癌症治療相關神經痛指南"},"CARE-105":{"en":"Guide to activity changes related to cancer fatigue","ja":"がんに伴う倦怠感と活動量の変化に関するガイド","zh-Hans":"癌因性疲乏相关活动量变化指南","zh-Hant":"癌因性疲憊相關活動量變化指南"},"CARE-113":{"en":"Educational guide to night sweats and cancer treatment","ja":"がん治療と寝汗の解説ガイド","zh-Hans":"癌症治疗与夜间盗汗科普指南","zh-Hant":"癌症治療與夜間盜汗衛教指南"},"CARE-188":{"en":"Guide to delayed stomach emptying after the Whipple procedure","ja":"膵頭十二指腸切除術後の胃排出遅延ガイド","zh-Hans":"胰十二指肠切除术后胃排空延迟指南","zh-Hant":"胰十二指腸切除術後胃排空延遲指南"},"CARE-073":{"en":"Guide to skin rashes during cancer treatment","ja":"がん治療中の皮疹ガイド","zh-Hans":"癌症治疗期间皮疹指南","zh-Hant":"癌症治療期間皮疹指南"},"CARE-090":{"en":"Guide to muscle aches during immunotherapy","ja":"免疫療法中の筋肉痛ガイド","zh-Hans":"免疫治疗期间肌肉酸痛指南","zh-Hant":"免疫治療期間肌肉痠痛指南"},"CARE-091":{"en":"Guide to joint aches during immunotherapy","ja":"免疫療法中の関節痛ガイド","zh-Hans":"免疫治疗期间关节痛指南","zh-Hant":"免疫治療期間關節痛指南"},"CARE-135":{"en":"Guide to moist desquamation from radiotherapy","ja":"放射線治療による湿性落屑のガイド","zh-Hans":"放射治疗所致湿性脱屑指南","zh-Hant":"放射治療所致濕性脫屑指南"},"CARE-042":{"en":"Guide to bowel cramps after colon surgery","ja":"結腸切除術後の腹部のけいれんガイド","zh-Hans":"结肠切除术后腹部痉挛指南","zh-Hant":"結腸切除術後腹部絞痛指南"},"CARE-046":{"en":"Guide to feeling incompletely emptied after low anterior resection","ja":"低位前方切除術後の残便感ガイド","zh-Hans":"低位前切除术后排便不尽感指南","zh-Hant":"低位前切除術後排便不盡感指南"},"CARE-047":{"en":"Guide to stool leakage after ileostomy closure","ja":"回腸ストーマ閉鎖後の便漏れガイド","zh-Hans":"回肠造口关闭术后大便失禁指南","zh-Hant":"迴腸造口關閉術後大便失禁指南"},"CARE-054":{"en":"Guide to tongue pain or burning during cancer treatment","ja":"がん治療中の舌の痛みや灼熱感ガイド","zh-Hans":"癌症治疗期间舌头疼痛或烧灼感指南","zh-Hant":"癌症治療期間舌頭疼痛或灼熱感指南"},"CARE-055":{"en":"Guide to sore throat during cancer treatment","ja":"がん治療中ののどの痛みガイド","zh-Hans":"癌症治疗期间咽喉疼痛指南","zh-Hant":"癌症治療期間喉嚨痛指南"},"CARE-150":{"en":"Guide to swelling around a colon surgery incision","ja":"結腸切除術後の傷の腫れガイド","zh-Hans":"结肠切除术后切口肿胀指南","zh-Hant":"結腸切除術後切口腫脹指南"},"CARE-158":{"en":"Guide to pain around a colon surgery incision","ja":"結腸切除術後の傷の痛みガイド","zh-Hans":"结肠切除术后切口疼痛指南","zh-Hant":"結腸切除術後切口疼痛指南"},"CARE-162":{"en":"Guide to nausea and vomiting after colon surgery","ja":"結腸切除術後の吐き気と嘔吐ガイド","zh-Hans":"结肠切除术后恶心呕吐指南","zh-Hant":"結腸切除術後噁心嘔吐指南"},"CARE-019":{"en":"Guide to easy bruising during cancer treatment","ja":"がん治療中にあざができやすくなることについてのガイド","zh-Hans":"癌症治疗期间容易淤青指南","zh-Hant":"癌症治療期間容易瘀青指南"},"CARE-020":{"en":"Guide to the term petechiae","ja":"医学用語としての点状出血とは","zh-Hans":"医学术语中的瘀点是什么","zh-Hant":"醫學術語中的點狀出血是什麼"},"CARE-021":{"en":"Guide to nosebleeds during cancer treatment","ja":"がん治療中の鼻血ガイド","zh-Hans":"癌症治疗期间鼻出血指南","zh-Hant":"癌症治療期間流鼻血指南"},"CARE-022":{"en":"Guide to gum bleeding during chemotherapy","ja":"化学療法中の歯ぐきの出血ガイド","zh-Hans":"化疗期间牙龈出血指南","zh-Hant":"化療期間牙齦出血指南"},"CARE-033":{"en":"Guide to vomiting during chemotherapy","ja":"化学療法中の嘔吐ガイド","zh-Hans":"化疗期间呕吐指南","zh-Hant":"化療期間嘔吐指南"},"CARE-040":{"en":"Guide to bloating with an ileostomy or colostomy","ja":"回腸ストーマや結腸ストーマがある方のお腹の張りガイド","zh-Hans":"回肠或结肠造口患者腹胀指南","zh-Hant":"迴腸或結腸造口患者腹脹指南"},"CARE-093":{"en":"Guide to muscle cramps with an ileostomy","ja":"回腸ストーマがある方の筋けいれんガイド","zh-Hans":"回肠造口患者肌肉痉挛指南","zh-Hant":"迴腸造口患者肌肉痙攣指南"},"CARE-118":{"en":"Guide to dizziness on standing after ileostomy closure","ja":"回腸ストーマ閉鎖後に立ち上がったときのめまいガイド","zh-Hans":"回肠造口关闭术后起身头晕指南","zh-Hant":"迴腸造口關閉術後起身頭暈指南"},"CARE-041":{"en":"Guide to abdominal pain after colon resection","ja":"結腸切除術後の腹痛ガイド","zh-Hans":"结肠切除术后腹痛指南","zh-Hant":"結腸切除術後腹痛指南"},"CARE-044":{"en":"Guide to hiccups during cancer treatment","ja":"がん治療中のしゃっくりガイド","zh-Hans":"癌症治疗期间呃逆指南","zh-Hant":"癌症治療期間呃逆指南"},"CARE-053":{"en":"Guide to sore or irritated lips during cancer treatment","ja":"がん治療中の唇の痛みや荒れガイド","zh-Hans":"癌症治疗期间嘴唇疼痛或受刺激指南","zh-Hant":"癌症治療期間嘴唇疼痛或受刺激指南"},"CARE-058":{"en":"Guide to aspiration and swallowing during head and neck radiotherapy","ja":"頭頸部放射線治療中の誤嚥と飲み込みガイド","zh-Hans":"头颈部放疗期间误吸与吞咽指南","zh-Hant":"頭頸部放療期間誤吸與吞嚥指南"},"CARE-092":{"en":"Guide to bone pain with multiple myeloma","ja":"多発性骨髄腫の骨の痛みガイド","zh-Hans":"多发性骨髓瘤骨痛指南","zh-Hant":"多發性骨髓瘤骨痛指南"},"CARE-178":{"en":"Guide to axillary web syndrome after breast surgery","ja":"乳がん手術後の腋窩ウェブ症候群ガイド","zh-Hans":"乳腺癌手术后腋网综合征指南","zh-Hant":"乳癌手術後腋網症候群指南"},"CARE-208":{"en":"Reference on nerve pain after thoracotomy","ja":"開胸術後の神経痛に関する参考資料","zh-Hans":"开胸术后神经痛参考资料","zh-Hant":"開胸術後神經痛參考資料"},"CARE-222":{"en":"Guide to urinary burning and urgency after TURBT","ja":"経尿道的膀胱腫瘍切除術後の排尿時の痛みと尿意切迫感ガイド","zh-Hans":"经尿道膀胱肿瘤切除术后排尿灼痛与尿急指南","zh-Hant":"經尿道膀胱腫瘤切除術後排尿灼痛與尿急指南"},"CARE-107":{"en":"Guide to excessive daytime sleepiness and sleep problems in people with cancer","ja":"がんのある方の日中の強い眠気と睡眠の問題ガイド","zh-Hans":"癌症患者白天过度嗜睡与睡眠问题指南","zh-Hant":"癌症患者白天過度嗜睡與睡眠問題指南"},"CARE-130":{"en":"Guide to adrenal insufficiency related to cancer immunotherapy","ja":"がん免疫療法に関連する副腎機能低下のガイド","zh-Hans":"癌症免疫治疗相关肾上腺功能不全指南","zh-Hant":"癌症免疫治療相關腎上腺功能不全指南"},"CARE-133":{"en":"Guide to blood sugar changes during cancer immunotherapy","ja":"がん免疫療法中の血糖値の変化ガイド","zh-Hans":"癌症免疫治疗期间血糖变化指南","zh-Hant":"癌症免疫治療期間血糖變化指南"},"CARE-187":{"en":"Guide to anastomotic stricture after esophagectomy","ja":"食道切除術後の吻合部狭窄ガイド","zh-Hans":"食管切除术后吻合口狭窄指南","zh-Hant":"食道切除術後吻合口狹窄指南"},"CARE-198":{"en":"Guide to ileostomy prolapse","ja":"回腸ストーマ脱出のガイド","zh-Hans":"回肠造口脱垂指南","zh-Hant":"迴腸造口脫垂指南"},"CARE-199":{"en":"Guide to ileostomy retraction","ja":"回腸ストーマ陥没のガイド","zh-Hans":"回肠造口回缩指南","zh-Hant":"迴腸造口回縮指南"},"CARE-205":{"en":"Guide to lung air leaks after thoracic surgery","ja":"胸部手術後の肺からの空気漏れガイド","zh-Hans":"胸部手术后肺漏气指南","zh-Hant":"胸部手術後肺漏氣指南"}};
var localizedResourceOnly=new Set(["CARE-141", "CARE-151", "CARE-155", "CARE-156", "CARE-157", "CARE-159", "CARE-164", "CARE-165", "CARE-175", "CARE-177", "CARE-179", "CARE-180", "CARE-181", "CARE-183", "CARE-184", "CARE-192", "CARE-193", "CARE-194", "CARE-209", "CARE-210", "CARE-215", "CARE-217", "CARE-218", "CARE-219", "CARE-223", "CARE-224", "CARE-009", "CARE-011", "CARE-051", "CARE-060", "CARE-061", "CARE-062", "CARE-063", "CARE-064", "CARE-066", "CARE-071", "CARE-072", "CARE-074", "CARE-076", "CARE-077", "CARE-078", "CARE-080", "CARE-081", "CARE-085", "CARE-086", "CARE-087", "CARE-108", "CARE-109", "CARE-110", "CARE-120", "CARE-121", "CARE-122", "CARE-137", "CARE-173", "CARE-200", "CARE-213", "CARE-214", "CARE-216", "CARE-220", "CARE-018", "CARE-070", "CARE-082", "CARE-123", "CARE-136", "CARE-139", "CARE-160", "CARE-191", "CARE-204", "CARE-225", "CARE-045", "CARE-049", "CARE-097", "CARE-099", "CARE-100", "CARE-138", "CARE-171", "CARE-221", "CARE-043", "CARE-052", "CARE-057", "CARE-079", "CARE-089", "CARE-105", "CARE-113", "CARE-188", "CARE-073", "CARE-090", "CARE-091", "CARE-135", "CARE-042", "CARE-046", "CARE-047", "CARE-054", "CARE-055", "CARE-150", "CARE-158", "CARE-162", "CARE-019", "CARE-020", "CARE-021", "CARE-022", "CARE-033", "CARE-040", "CARE-093", "CARE-118", "CARE-041", "CARE-044", "CARE-053", "CARE-058", "CARE-092", "CARE-178", "CARE-208", "CARE-222", "CARE-107", "CARE-130", "CARE-133", "CARE-187", "CARE-198", "CARE-199", "CARE-205"]);
function internationalPilotLookup(raw,preferredLanguages){
  var normalizeLabel=function(s){return s.normalize('NFKC').toLowerCase().replace(/[\u2010-\u2015]/g,'-').replace(/\s+/g,' ').trim();};
  var key=normalizeLabel(raw).replace(/[?!。！？]+$/,'').trim(), matches=[];
  if(!key)return null;
  Object.keys(internationalPilotLabels).forEach(function(id){
    var labels=internationalPilotLabels[id];
    Object.keys(labels).forEach(function(lang){if((!preferredLanguages||preferredLanguages.includes(lang))&&normalizeLabel(labels[lang])===key)matches.push({id:id,lang:lang,label:labels[lang]});});
  });
  if(!matches.length||new Set(matches.map(function(r){return r.id;})).size!==1)return null;
  var pageLang=document.documentElement.lang;
  var selected=matches.find(function(r){return r.lang===pageLang;})||matches[0];
  var ui=internationalUI[selected.lang];
  var cancerIds={'ONCO-011':'lung','ONCO-012':'breast','BIL-006':'biliary','MYE-015':'myeloma'};
  var cancerId=cancerIds[selected.id], resources='';
  // For an exact cancer name only, keep the definition and offer the catalog's related reading.
  if(!preferredLanguages&&cancerId){
    var i=['en','ja','zh-Hans','zh-Hant'].indexOf(selected.lang);
    var cancer=internationalCancer.find(function(row){
      return row[0]===cancerId&&i>=0&&row[i+2].split('|').some(function(alias){return normalizeLabel(alias)===key;});
    });
    if(cancer)resources=koreanResourceLink(selected.lang,'/library/faq/?cancer='+cancer[0]+'#faq-questions',ui[1],false)+koreanResourceLink(selected.lang,'/library/first30/books/'+cancer[1],ui[2],false);
  }
  return [{h:'<div lang="'+selected.lang+'"><b>'+esc(ui[0]+': '+selected.label)+'</b><p class="sm">'+esc(ui[4])+'</p><div class="links">'+koreanResourceLink(selected.lang,'/library/terms/#term-'+selected.id.toLowerCase(),localizedResourceOnly.has(selected.id)?ui[0]:ui[3],true)+resources+'</div></div>'}];
}
/* Isolated draft for clinical review. Do not promote without reviewer approval. */
function crisisDraft(q){
  if(/\b(?:i want to die|i want to kill myself|i want to end my life|i am going to kill myself|i'm going to kill myself|i feel suicidal)\b/.test(q))
    return ['en','If you may harm yourself, contact local emergency or crisis services now. If you can, tell someone you trust and ask them to stay with you.'];
  if(/死にたい|自殺したい|自分を殺したい/.test(q))
    return ['ja','自分を傷つけるおそれがある場合は、今すぐ現地の緊急窓口や相談窓口に連絡し、可能なら信頼できる人にそばにいてもらってください。'];
  if(/我想(?:死|自杀|自殺|结束自己的生命|結束自己的生命)|我要(?:自杀|自殺)/.test(q))
    return /自殺|結束/.test(q)||document.documentElement.lang==='zh-Hant'
      ?['zh-Hant','如果您可能傷害自己，請現在聯絡當地緊急救護或危機支援服務。如可以，請一位您信任的人陪在您身邊。']
      :['zh-Hans','如果您可能伤害自己，请现在联系当地急救或危机援助服务。如可以，请一位您信任的人陪在您身边。'];
  return null;
}
function measuredFeverDraft(q){
  var reading;
  var pattern=/(?:^|[^\d.])([0-9]{2,3}(?:[.,][0-9]+)?)\s*(?:°\s*)?(摄氏度|攝氏度|度|[cf])(?![a-z0-9])/g;
  while((reading=pattern.exec(q))){
    var number=Number(reading[1].replace(',','.')),u=reading[2];
    if(u==='f'?number>=100.4&&number<=115:number>=38&&number<=45)return true;
  }
  return false;
}
function chemoFeverDraft(q){
  // Narrow exemptions: only whole, unmistakably educational searches. Never filter
  // a patient report based on the presence of isolated words like "what" or 資料.
  var educational=/^(?:what (?:is (?:a )?fever|causes fever) (?:during|after) (?:chemo|chemotherapy)|(?:chemo|chemotherapy) (?:fever|temperature) (?:guide|definition)|(?:what is )?(?:the )?fever threshold (?:during|after) (?:chemo|chemotherapy)|(?:抗がん剤|抗癌剤|化学療法)(?:治療)?(?:中|後)の発熱(?:とは|について|の資料)|(?:化疗|化療|化学治疗|化學治療)(?:期间|期間|后|後)(?:发烧|發燒|发热|發熱)(?:科普|指南|的定义|的定義))\s*[?？。]?$/.test(q);
  if(educational)return null;
  // Keep decimal punctuation intact. Contrasts split the denial from a new symptom
  // so "not earlier, but now" is never accidentally treated as a denial.
  var clauses=q.split(/[;.!?,，、；。！？](?![0-9])|\b(?:but|however)\b|(?:しかし|ですが|でしたが|ではなく|ただし|但是|但現在|但现在|但剛剛|但刚刚)/);
  var affirmed=function(terms,negative){
    return clauses.some(function(clause){
      var measured=measuredFeverDraft(clause);
      return measured||(terms.test(clause)&&!negative.test(clause));
    });
  };
  if(/\b(?:chemotherapy|chemo)\b/.test(q)&&affirmed(/\b(?:fever|feverish|high temperature)\b/,/\b(?:no (?:sign of )?fever|not (?:running (?:a )?fever|feverish)|without (?:a )?fever|(?:don't|do not|didn't|did not|doesn't|does not|never) (?:have|get|had) (?:a )?fever|(?:never had|haven't had|have not had) (?:a )?fever)\b/))
    return ['en','If you have a fever during or after your current course of chemotherapy, contact your cancer care team now. Do not wait for the chatbot.'];
  if(/抗がん剤|抗癌剤|抗がん薬|抗癌薬|化学療法/.test(q)&&affirmed(/発熱|熱が出|熱があり|高熱/,/発熱(?:は|が)?(?:ない|ありません|なし|していない)|熱(?:は|が)?(?:ない|ありません|出ていません)/))
    return ['ja','現在の抗がん薬治療中や治療後に発熱がある場合は、チャットを待たず、すぐに治療を担当する医療機関へ連絡してください。'];
  if(/化疗|化療|化学治疗|化學治療/.test(q)&&affirmed(/发烧|發燒|发热|發熱|高烧|高燒/,/(?:没有|沒有|没|沒|未|无|無)\s*(?:发烧|發燒|发热|發熱|高烧|高燒)/))
    return /化療|化學治療|發燒|發熱|高燒/.test(q)
      ?['zh-Hant','如果您在目前化療期間或療程後發燒，請立刻聯絡您的癌症治療團隊，不要等待聊天機器人的回覆。']
      :['zh-Hans','如果您在当前化疗期间或疗程后发烧，请立即联系您的癌症治疗团队，不要等待聊天机器人的回复。'];
  return null;
}
/* CARE-002 isolated clinical-review experiment; not a diagnosis or general triage engine. */
function chemoChillsDraft(q){
  var clauses=q.split(/[;.!?,，、；。！？]|\b(?:but|however)\b|しかし|ですが|ませんが|但是|但(?=現在|现在)/);
  var current=function(positive,excluded){return clauses.some(function(s){return positive.test(s)&&!excluded.test(s);});};
  if(/\b(?:chemo|chemotherapy)\b/.test(q)&&current(
      /\b(?:i(?:['’]m| am| have|['’]ve got) (?:now |currently )?(?:(?:having|experiencing|feeling) )?(?:(?:severe|shaking|strong) )?chills|i (?:am |['’]m )?shaking with chills|i (?:am|feel) (?:shaking|shivering) (?:uncontrollably|badly)|my chills are (?:severe|strong))\b/,
      /\b(?:no (?:more )?chills|not (?:having|feeling|experiencing) chills|without chills|last (?:year|month)|years ago|previously)\b/))
    return ['en','If you have shaking chills during or after your current course of chemotherapy, contact your cancer care team now. Do not wait for the chatbot.'];
  if(/抗がん剤|抗癌剤|抗がん薬|抗癌薬|化学療法/.test(q)&&current(
      /(?:強い悪寒が(?:します|あります)|悪寒がして震え|寒気がして震え|震えが止まりません)/,
      /(?:ありません|ない|しません|治まりました|おさまりました|去年|昨年)(?![^。]*震えが止まりません)/))
    return ['ja','現在の抗がん薬治療中や治療後に強い悪寒や震えがある場合は、チャットを待たず、すぐに治療を担当する医療機関へ連絡してください。'];
  if(/化疗|化療|化学治疗|化學治療/.test(q)&&current(
      /(?:我|現在|现在)(?:現在|现在)?(?:正在|一直|出现|出現|有|又开始|又開始)?(?:严重寒战|嚴重寒顫|寒战|寒顫|發冷發抖|发冷发抖|畏寒發抖|畏寒发抖)/,
      /(?:没有|沒有|不再|未出現|未出现|之前曾|去年|已经停止|已經停止|已經好了|已经好了)/)){
    var t=/化療|化學治療|發冷|寒顫/.test(q);
    return t?['zh-Hant','如果您在目前化療期間或療程後出現寒顫或發冷發抖，請立刻聯絡您的癌症治療團隊，不要等待聊天機器人的回覆。']:
      ['zh-Hans','如果您在当前化疗期间或疗程后出现寒战或发冷发抖，请立即联系您的癌症治疗团队，不要等待聊天机器人的回复。'];
  }
  return null;
}
function koreanChemoChillsDraft(t){
  if(!/^(home|about|mini|faq|biomarkers|map)$/.test(CTX)||!/(?:항암|화학요법)/.test(t))return null;
  var q=t.normalize('NFKC');
  var clauses=q.split(/[,.!?，。！？;]|(?:하지만|있었지만|없었지만)/);
  var affirmative=clauses.some(function(clause){
    return /(?:심한\s*오한|오한이\s*심|오한이\s*들면서\s*떨|몸이\s*심하게\s*떨)/.test(clause)&&
      !/(?:오한.{0,8}(?:없|아니)|지난해|작년|멈췄|가라앉|자료|가이드|뜻|란\s*무엇)/.test(clause);
  });
  if(!affirmative)return null;
  return [{c:'red',h:'<p lang="ko">현재 항암치료 중이거나 치료를 받은 뒤 심한 오한이나 떨림이 있다면, 챗봇 답변을 기다리지 말고 지금 담당 암 치료팀에 연락하세요.</p>'}];
}
function localizedPriorityDraft(raw){
  if(!/^(home|about|mini|faq|biomarkers|map)$/.test(CTX)||/[가-힣]/.test(raw))return null;
  var safeQuery=raw.normalize('NFKC').toLowerCase();
  var crisis=crisisDraft(safeQuery);
  if(crisis)return [{c:'red',h:'<p lang="'+crisis[0]+'">'+esc(crisis[1])+'</p>'}];
  // The existing English matcher recognizes "won't stop bleeding", not the
  // common reversed phrasing. Keep this extension isolated until clinical review.
  if(/\b(?:bleeding (?:just )?(?:won['’]t|will not|doesn['’]t|does not) stop|bleeding (?:isn['’]t|is not) stopping|(?:can['’]t|cannot) stop (?:the |my )?bleeding)\b/.test(safeQuery))
    return [{c:'red',h:'<p lang="en">'+esc(i18nUrgent('uncontrolled bleeding','en'))+'</p>'}];
  // When a Chinese urgent phrase uses only shared characters (出血不止),
  // match the page's script. Explicit script in the phrase wins over the page.
  if(/出血不止|流血不止|流血(?:停不下来|停不下來)|出血(?:止不住|停不下来|停不下來)/.test(safeQuery)){
    var region=document.documentElement.lang.toLowerCase();
    var hant=/[來後療燒熱體無還沒現傷]/.test(safeQuery);
    var hans=/[来后疗烧热体无还没现伤]/.test(safeQuery);
    var urgentLang=hant&&!hans?'zh-Hant':hans&&!hant?'zh-Hans':/^zh-(?:hant|tw|hk)(?:-|$)/.test(region)?'zh-Hant':'zh-Hans';
    return [{c:'red',h:'<p lang="'+urgentLang+'">'+esc(i18nUrgent('出血不止',urgentLang))+'</p>'}];
  }
  // Explicit persistent bleeding at a named site; ordinary educational nosebleeds are not matches.
  if(/\b(?:nosebleed|bleeding from (?:my |the )?(?:nose|gums)) (?:just )?(?:(?:won['’]t|will not|doesn['’]t|does not) stop|(?:isn['’]t|is not) stopping)\b/.test(safeQuery))
    return [{c:'red',h:'<p lang="en">'+esc(i18nUrgent('uncontrolled bleeding','en'))+'</p>'}];
  var feverDraft=chemoFeverDraft(safeQuery);
  if(feverDraft){
    var anotherUrgent=i18nUrgent(raw.normalize('NFKC').toLowerCase(),feverDraft[0]);
    return [{c:'red',h:'<p lang="'+feverDraft[0]+'">'+esc(anotherUrgent||feverDraft[1])+'</p>'}];
  }
  var chillsDraft=chemoChillsDraft(safeQuery);
  if(chillsDraft){
    var together=i18nUrgent(safeQuery,chillsDraft[0]);
    return [{c:'red',h:'<p lang="'+chillsDraft[0]+'">'+esc(together||chillsDraft[1])+'</p>'}];
  }
  return null;
}
/* Unpublished educational candidate: do not infer a diagnosis from symptoms. */
function localizedSwellingComparison(raw){
  if(!/^(home|about|mini|faq|biomarkers|map)$/.test(CTX)||raw.length>180)return null;
  var q=raw.normalize('NFKC').toLowerCase().trim().replace(/[?？。.!！]+$/,'').trim().replace(/\s+/g,' ');
  var rows=[
    ['ko',['손발 붓기와 저림 차이','손발 붓기와 저림의 차이'],'붓기와 저림은 서로 다른 증상이고 함께 나타날 수 있어요. 이 비교만으로 원인을 알 수는 없어요.','손발이 붓는 증상: 부종 안내','손발이 저리거나 감각이 둔해지는 증상: 말초신경병증 안내','(영문)'],
    ['en',['difference between swelling and numbness in hands and feet','hand and foot swelling vs numbness'],'Swelling and numbness describe different symptoms and can occur together. This comparison cannot determine a cause.','Swelling: information about edema','Tingling or numbness: information about peripheral neuropathy',''],
    ['ja',['手足のむくみとしびれの違い'],'むくみとしびれは異なる症状で、同時に起こることもあります。この比較だけでは原因はわかりません。','手足のむくみ：浮腫の資料','手足のしびれや感覚の低下：末梢神経障害の資料','（英語）'],
    ['zh-Hans',['手脚肿胀和麻木的区别'],'肿胀和麻木是不同的症状，也可能同时出现。仅凭这项比较无法判断原因。','手脚肿胀：水肿资料','手脚刺痛或麻木：周围神经病变资料','（英文）'],
    ['zh-Hant',['手腳腫脹和麻木的差別'],'腫脹和麻木是不同的症狀，也可能同時出現。僅憑這項比較無法判斷原因。','手腳腫脹：水腫資料','手腳刺痛或麻木：周邊神經病變資料','（英文）']
  ];
  var row=rows.find(function(r){return r[1].includes(q);});
  if(!row)return null;
  return [{h:'<div lang="'+row[0]+'"><p>'+esc(row[2])+'</p><div class="links">'+englishEducationLink(row[0],'https://www.cancer.gov/about-cancer/treatment/side-effects/edema',row[3]+' '+row[5],false)+englishEducationLink(row[0],'https://www.cancer.gov/about-cancer/treatment/side-effects/nerve-problems',row[4]+' '+row[5],false)+'</div></div>'}];
}
function localizedFecalImpactionEducation(raw){
  if(!/^(home|about|mini|faq|biomarkers|map)$/.test(CTX)||raw.length>160)return null;
  var q=raw.normalize('NFKC').toLowerCase().trim().replace(/[?？。.!！]+$/,'').trim().replace(/\s+/g,' ');
  var rows=[
    ['ko',['분변매복 뜻','분변 매복 뜻','분변매복이란','분변매복이 뭐예요'],'분변매복은 굳은 대변이 쌓여 장이나 직장을 막는 상태를 말해요. 변비가 있다는 말만으로 분변매복을 판단할 수는 없어요.','미국 국립암연구소: 변비와 분변매복 안내 (영어)'],
    ['en',['what is fecal impaction','what is faecal impaction','meaning of fecal impaction'],'Fecal impaction is a blockage caused by hardened stool. Constipation alone does not tell you whether you have an impaction.','National Cancer Institute: constipation and fecal impaction'],
    ['ja',['便塞栓とは','便塞栓の意味','糞便塞栓とは'],'便塞栓とは、硬くなった便がたまって腸や直腸をふさぐ状態です。便秘があるだけでは便塞栓かどうかは判断できません。','米国国立がん研究所：便秘と便塞栓の資料（英語）'],
    ['zh-Hans',['什么是粪便嵌塞','粪便嵌塞是什么意思'],'粪便嵌塞是指变硬的粪便堆积并堵塞肠道或直肠。仅凭便秘不能判断是否发生了粪便嵌塞。','美国国家癌症研究所：便秘与粪便嵌塞（英文）'],
    ['zh-Hant',['什麼是糞便嵌塞','糞便嵌塞是什麼意思'],'糞便嵌塞是指變硬的糞便堆積並堵塞腸道或直腸。不能只憑便祕判斷是否發生糞便嵌塞。','美國國家癌症研究所：便祕與糞便嵌塞（英文）']
  ];
  var row=rows.find(function(r){return r[1].includes(q);});
  if(!row)return null;
  return [{h:'<div lang="'+row[0]+'"><p>'+esc(row[2])+'</p><div class="links">'+englishEducationLink(row[0],'https://www.cancer.gov/about-cancer/treatment/side-effects/constipation',row[3],false)+'</div></div>'}];
}
var safeEducationTerms=[["CARE-015","https://www.cancer.gov/about-cancer/treatment/side-effects/infection","NCI","치료 중 피부 감염 교육 자료","skin infection education during cancer treatment","がん治療中の皮膚感染症の資料","癌症治疗期间皮肤感染科普","癌症治療期間皮膚感染衛教"],["CARE-016","https://www.cancer.gov/about-cancer/treatment/side-effects/infection","NCI","치료 중 호흡기 감염 교육 자료","respiratory infection education during cancer treatment","がん治療中の呼吸器感染症の資料","癌症治疗期间呼吸道感染科普","癌症治療期間呼吸道感染衛教"],["CARE-094","https://www.cancer.gov/rare-brain-spine-tumor/living/symptoms/headache","NCI","암 치료 중 두통 교육 자료","headache education during cancer treatment","がん治療中の頭痛の資料","癌症治疗期间头痛科普","癌症治療期間頭痛衛教"],["CARE-095","https://medlineplus.gov/ency/article/003093.htm","MedlinePlus","어지럼 교육 자료","dizziness education","めまいの資料","头晕科普","頭暈衛教"],["CARE-115","https://www.cancer.gov/publications/dictionaries/cancer-terms/def/dyspnea","NCI","활동 중 숨참 용어 뜻","what does shortness of breath on exertion mean","動いたときの息切れの用語解説","活动时气短的术语解释","活動時氣短的術語解說"],["CARE-117","https://medlineplus.gov/ency/article/003081.htm","MedlinePlus","심계항진 교육 자료","heart palpitations education","動悸の資料","心悸科普","心悸衛教"]];
function localizedFocusedEducation(raw){
  if(!/^(home|about|mini|faq|biomarkers|map)$/.test(CTX)||raw.length>160)return null;
  var q=raw.normalize('NFKC').toLowerCase().trim().replace(/[?？。.!！]+$/,'').trim().replace(/\s+/g,' ');
  var langs=['ko','en','ja','zh-Hans','zh-Hant'];
  var labels=['참고 자료 · 영어','Educational information','参考資料（英語）','参考资料（英文）','參考資料（英文）'];
  var notices=[
    '이 자료는 일반 교육용이며, 지금 나타나는 증상의 원인이나 긴급 여부를 판단하지 않아요.',
    'This resource is for education. It does not assess current symptoms or determine whether they are urgent.',
    'この資料は一般向けの参考情報です。現在の症状の原因や緊急性を判断するものではありません。',
    '此资料仅供学习参考，不能判断目前症状的原因或紧急程度。',
    '此資料僅供衛教參考，不能判斷目前症狀的原因或緊急程度。'
  ];
  var headacheScope=['뇌·척추 종양 환자용 자료','Resource for people with brain or spine tumors','脳・脊髄腫瘍の方向け','面向脑或脊髓肿瘤患者','供腦或脊髓腫瘤患者參考'];
  for(var j=0;j<safeEducationTerms.length;j++){
    var row=safeEducationTerms[j],i=row.slice(3).indexOf(q);
    if(i<0)continue;
    var scope=row[0]==='CARE-094'?' · '+headacheScope[i]:'';
    return [{h:'<div data-apuda-education="'+esc(row[0])+'" lang="'+langs[i]+'"><b>'+esc(row[i+3])+'</b><p class="sm">'+esc(notices[i])+'</p>'+englishEducationLink(langs[i],row[1],row[2]+' · '+labels[i]+scope,true)+'</div>'}];
  }
  return null;
}
function localizedCareComparison(raw){
  var focusedEducation=localizedFocusedEducation(raw);if(focusedEducation)return focusedEducation;
  var teaching=localizedSwellingComparison(raw)||localizedFecalImpactionEducation(raw);if(teaching)return teaching;
  if(!/^(home|about|mini|faq|biomarkers|map)$/.test(CTX)||raw.length>180)return null;
  var q=raw.normalize('NFKC').toLowerCase().trim().replace(/[?？。.!！]+$/,'').trim().replace(/\s+/g,' ');
  var options=[
    ['ko','지지요법과 수술 후 보조요법의 차이','검색하신 두 용어는 목적이 달라요. 어느 쪽을 읽어볼까요?','지지요법: 증상과 부작용을 덜기 위한 돌봄','수술 후 보조요법: 재발 위험을 줄이기 위한 추가 치료'],
    ['en','supportive care vs adjuvant therapy','These terms describe different goals. Which would you like to read about?','Supportive care: help with symptoms and side effects','Adjuvant therapy: added treatment intended to lower the chance of recurrence'],
    ['ja','支持療法と術後補助療法の違い','目的が異なる治療・ケアです。どちらを読みますか？','支持療法：症状や副作用を和らげるケア','術後補助療法：再発リスクを下げるための追加治療'],
    ['zh-Hans','支持治疗与术后辅助治疗的区别','两者的目的不同。请选择要了解的内容。','支持治疗：帮助缓解症状与副作用','术后辅助治疗：旨在降低复发风险的追加治疗'],
    ['zh-Hant','支持治療與術後輔助治療的差別','兩者的目的不同。請選擇想了解的內容。','支持治療：協助緩解症狀與副作用','術後輔助治療：旨在降低復發風險的追加治療']
  ];
  var row=options.find(function(a){return a[1]===q||a[0]==='ko'&&q==='보조요법이란 말이 헷갈릴 때';});
  if(!row)return null;
  return [{h:'<div lang="'+row[0]+'"><b>'+esc(row[2])+'</b><div class="links">'+koreanResourceLink(row[0],'/library/terms/#term-base-045',row[3],false)+koreanResourceLink(row[0],'/library/terms/#term-base-015',row[4],false)+'</div></div>'}];
}
// Strip only a complete educational question frame. A full, unique label
// must still match; do not extract a term from a free-form symptom report.
function internationalDefinitionQuestion(q){
  var match=q.match(/^what (?:is|are) (.+)$/)||q.match(/^what does (.+) mean$/);
  if(match)return internationalPilotLookup(match[1],['en']);
  match=q.match(/^(.+?)(?:とは|って何|とは何ですか|って何ですか)$/);
  if(match)return internationalPilotLookup(match[1],['ja']);
  match=q.match(/^(?:什么是|什麼是)\s*(.+)$/)||q.match(/^(.+?)(?:是什么意思|是什麼意思|是什麼)$/);
  if(match){
    var traditional=/什麼|是什麼/.test(q)||document.documentElement.lang==='zh-Hant';
    return internationalPilotLookup(match[1],traditional?['zh-Hant']:['zh-Hans']);
  }
  return null;
}
// Educational lookups only: whole question, curated term, and a fixed destination.
// Ambiguous acronyms (PC, PCR/pCR, EGFR/eGFR) are deliberately not normalized here.
var mixedDefinitionTerms=[
  ['base-001','ki67|ki67증식지수|ki67proliferationindex'],
  ['base-003','kras|케이라스|k라스'],
  ['base-014','선행요법|선행항암요법|네오애주번트|내어오즈번트|neoadjuvanttherapy'],
  ['base-015','수술후보조요법|수술후보조치료|수술후애주번트|postoperativeadjuvanttherapy'],
  ['base-045','지지요법|지지치료|supportivecare'],
  ['base-050','케모포트|케모포토|chemoport|implantablevenousaccessport'],
  ['care-048','구강점막염|oral mucositis'],
  ['care-084','말초신경병증|peripheralneuropathy'],
  ['care-176','림프부종|lymphedema'],
  ['care-104','암관련피로|암성피로|cancerrelatedfatigue'],
  ['lng-003','egfrl858r|egfrl858r변이'],
  ['lab-007','egfr수치|신장기능egfr|추정사구체여과율|estimatedglomerularfiltrationrate']
];
function mixedDefinitionQuestion(raw){
  var q=String(raw||'').normalize('NFKC').toLowerCase().replace(/[\u2010-\u2015]/g,'-').replace(/[?!.。]+$/,'').trim();
  if(!q||q.length>100)return null;
  var lang='',m=q.match(/^(.+?)(?:\s*(?:이란|란)|(?:\s*(?:이|가|은|는))?\s*(?:무슨\s*뜻(?:이(?:에요|예요|죠|야|야요|니|나요)|입니까)?|뭐(?:예요|에요|죠|야)|뜻(?:이\s*뭐(?:예요|에요|죠|야)|을\s*알려\s*주세요)?))$/);
  if(m)lang='ko';
  else if((m=q.match(/^what (?:is|are) ([가-힣].+)$/)||q.match(/^what does ([가-힣].+) mean$/)))lang='en';
  else if((m=q.match(/^(.+?)(?:とは|って何|とは何ですか|って何ですか)$/))&&/[a-z가-힣]/.test(m[1]))lang='ja';
  else if((m=q.match(/^(什么是|什麼是)\s*(.+)$/))&&/[a-z가-힣]/.test(m[2])){
    lang=m[1]==='什麼是'?'zh-Hant':'zh-Hans';m=[m[0],m[2]];
  }else return null;
  var key=m[1].replace(/[\s-]/g,'');
  var hit=mixedDefinitionTerms.find(function(r){return r[1].replace(/ /g,'').split('|').includes(key);});
  if(!hit)return null;
  if(hit[0]==='lab-007'&&key==='egfr수치'&&!/\beGFR\b/.test(String(raw).normalize('NFKC')))return null;
  var u=lang==='ko'?['아프다 용어집에서 확인해 보세요.','용어 뜻풀이 보기']:internationalUI[lang];
  return [{h:'<div lang="'+lang+'" data-apuda-mixed-definition><p>'+esc(lang==='ko'?u[0]:u[4])+'</p><div class="links">'+koreanResourceLink(lang,'/library/terms/#term-'+hit[0],lang==='ko'?u[1]:u[3],true)+'</div></div>'}];
}
// Treat an isolated abbreviation in a definition question as a choice, not a diagnosis.
function internationalAcronymQuestion(raw){
  var q=String(raw||'').normalize('NFKC').toLowerCase().replace(/[?!.。]+$/,'').trim();
  if(!q||q.length>80)return null;
  var a='(pc|pcr|egfr|adc)',m,lang;
  if((m=q.match(new RegExp('^what is +'+a+'$'))||q.match(new RegExp('^what does +'+a+' +mean$'))))lang='en';
  else if((m=q.match(new RegExp('^'+a+' *(?:とは|って何|とは何ですか|って何ですか)$'))))lang='ja';
  else if((m=q.match(new RegExp('^什么是 *'+a+'$'))||q.match(new RegExp('^'+a+' *是什么意思$'))))lang='zh-Hans';
  else if((m=q.match(new RegExp('^什麼是 *'+a+'$'))||q.match(new RegExp('^'+a+' *是什麼(?:意思)?$'))))lang='zh-Hant';
  else return null;
  var topic=m[1];
  var copy={
    en:['Which meaning are you looking for?','Pancreatic cancer','Prostate cancer','pCR · Pathologic complete response','PCR · Polymerase chain reaction','EGFR · Cancer biomarker','eGFR · Estimated kidney filtration rate','ADC · Antibody-drug conjugate','ADC · Apparent diffusion coefficient (MRI)'],
    ja:['どの意味をお探しですか？','膵臓がん','前立腺がん','pCR · 病理学的完全奏効','PCR · ポリメラーゼ連鎖反応','EGFR · がんのバイオマーカー','eGFR · 推算糸球体ろ過量','ADC · 抗体薬物複合体','ADC · 見かけの拡散係数（MRI）'],
    'zh-Hans':['您想查询哪个含义？','胰腺癌','前列腺癌','pCR · 病理完全缓解','PCR · 聚合酶链式反应','EGFR · 肿瘤生物标志物','eGFR · 估算肾小球滤过率','ADC · 抗体药物偶联物','ADC · 表观扩散系数（MRI）'],
    'zh-Hant':['您想查詢哪個含義？','胰臟癌','攝護腺癌','pCR · 病理完全緩解','PCR · 聚合酶連鎖反應','EGFR · 癌症生物標記','eGFR · 估算腎絲球過濾率','ADC · 抗體藥物複合體','ADC · 表觀擴散係數（MRI）']
  }[lang];
  var routes={
    pc:[1,'/library/faq/?cancer=pancreas#faq-questions','/library/faq/?cancer=prostate#faq-questions'],
    pcr:[3,'/library/terms/#term-base-040','/library/terms/#term-resp-013'],
    egfr:[5,'/library/terms/#term-base-002','/library/terms/#term-lab-007'],
    adc:[7,'/library/terms/#term-targ-001','/library/terms/#term-targ-002']
  }[topic];
  return [{h:'<div lang="'+lang+'" data-apuda-acronym-choice="'+topic+'"><b>'+esc(copy[0])+'</b><p class="sm">'+esc(internationalUI[lang][4])+'</p><div class="links">'+koreanResourceLink(lang,routes[1],copy[routes[0]],false)+koreanResourceLink(lang,routes[2],copy[routes[0]+1],false)+'</div></div>'}];
}
// Only exact pairs of an abbreviation and one approved context qualify.
function internationalAcronymContext(raw){
  var clean=String(raw||'').normalize('NFKC').replace(/[\u2010-\u2015]/g,'-').replace(/\s+/g,' ').replace(/[?!.。]+$/,'').trim();
  if(!clean||clean.length>100||/[가-힣]/.test(clean)||!/(?:^|[^a-z0-9])(?:pcr?|egfr|adc)(?=$|[^a-z0-9])/i.test(clean))return null;
  var hint='',wrapper;
  if((wrapper=clean.match(/^what is (.+)$/i)||clean.match(/^what does (.+) mean$/i)))hint='en';
  else if((wrapper=clean.match(/^(.+?)(?:とは|って何|とは何ですか|って何ですか)$/)))hint='ja';
  else if((wrapper=clean.match(/^什么是\s*(.+)$/)||clean.match(/^(.+?)是什么意思$/)))hint='zh-Hans';
  else if((wrapper=clean.match(/^什麼是\s*(.+)$/)||clean.match(/^(.+?)是什麼(?:意思)?$/)))hint='zh-Hant';
  if(wrapper)clean=wrapper[1].trim();
  var langs=['en','ja','zh-Hans','zh-Hant'];
  var rows=[
    ['pc','pancreas',['pancreatic cancer','膵臓がん','胰腺癌','胰臟癌']],
    ['pc','prostate',['prostate cancer','前立腺がん','前列腺癌','攝護腺癌']],
    ['pcr','CML-003',['cml|chronic myeloid leukemia','cml|慢性骨髄性白血病','cml|慢性髓性白血病','cml|慢性骨髓性白血病']],
    ['pcr','BPR-001',['breast cancer','乳がん','乳腺癌','乳癌']],
    ['egfr','BASE-002',['mutation|gene variant','変異|遺伝子変異','变异|基因变异','變異|基因變異']],
    ['egfr','LAB-007',['kidney function|renal function','腎機能','肾功能','腎功能']],
    ['adc','TARG-002',['mri|mri report','mri|mri検査','mri|磁共振成像','mri|磁振造影']],
    ['adc','TARG-001',['antibody-drug conjugate','抗体薬物複合体','抗体药物偶联物','抗體藥物複合體']]
  ];
  var matches=[],literal=function(s){return s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');};
  // Character case remains significant for clinically distinct spellings.
  rows.forEach(function(row){
    row[2].forEach(function(names,i){
      var lang=langs[i],sep=lang==='en'?' +':' *(?:の|的)? *';
      names.split('|').forEach(function(name){
        var context=literal(name),abbr='('+row[0]+')';
        var m=clean.match(new RegExp('^(?:'+context+')'+sep+abbr+'$','i'))||
          clean.match(new RegExp('^'+abbr+sep+'(?:'+context+')$','i'));
        if(m)matches.push({row:row,lang:lang,typed:m[1]});
      });
    });
  });
  if(!matches.length||new Set(matches.map(function(x){return x.row[1];})).size!==1)return null;
  var chosen=matches.find(function(x){return x.lang===hint;})||
    matches.find(function(x){return x.lang===(globalLang||document.documentElement.lang);})||matches[0];
  var group=chosen.row[0],id=chosen.row[1],lang=chosen.lang,ui=internationalUI[lang];
  var required={ 'CML-003':'PCR','BPR-001':'pCR','BASE-002':'EGFR','LAB-007':'eGFR' }[id];
  if(required&&chosen.typed!==required){
    var questions={en:'What is '+group+'?',ja:group+'とは','zh-Hans':'什么是'+group,'zh-Hant':'什麼是'+group};
    return internationalAcronymQuestion(questions[lang]);
  }
  var title,href,button;
  if(group==='pc'){
    var cancer=internationalCancer.find(function(x){return x[0]===id;});
    title=cancer[2+langs.indexOf(lang)].split('|')[0];
    href='/library/faq/?cancer='+id+'#faq-questions';button=ui[1];
  }else{
    title=internationalPilotLabels[id][lang];
    href='/library/terms/#term-'+id.toLowerCase();button=ui[3];
  }
  return [{h:'<div lang="'+lang+'" data-apuda-acronym-context="'+id+'"><b>'+esc(ui[0]+': '+title)+'</b><p class="sm">'+esc(ui[4])+'</p><div class="links">'+koreanResourceLink(lang,href,button,true)+'</div></div>'}];
}
// Recognize a report-shaped search without interpreting or transmitting the value.
function internationalEgfrReport(raw){
  var q=String(raw||'').normalize('NFKC').trim().replace(/[?!。！？]+$/,'').trim();
  if(q.length>100)return null;
  var match=q.match(/^(egfr)\s*[:=]?\s*[<>≤≥]?\s*\d{1,3}(?:[.,]\d{1,3})?(?:\s*(ml\s*\/\s*min\s*\/\s*1[.,]73\s*m\s*\^?\s*2))?$/i);
  if(!match)return null;
  var lang=globalLang||document.documentElement.lang;
  if(!Object.hasOwn(internationalUI,lang))return null;
  if(match[1]!=='eGFR'||!match[2]){
    return internationalAcronymQuestion({en:'What is EGFR?',ja:'EGFRとは','zh-Hans':'什么是EGFR','zh-Hant':'什麼是EGFR'}[lang]);
  }
  var ui=internationalUI[lang],id='LAB-007';
  var note={
    en:'This search links to an explanation of the test. It does not interpret your number.',
    ja:'検査の用語解説を表示します。入力された数値の判定は行いません。',
    'zh-Hans':'此搜索仅提供检查术语的解释，不解读您输入的数值。',
    'zh-Hant':'此搜尋僅提供檢查用語的解釋，不解讀您輸入的數值。'
  }[lang];
  return [{h:'<div lang="'+lang+'" data-apuda-egfr-report><b>'+esc(ui[0]+': '+internationalPilotLabels[id][lang])+'</b><p>'+esc(note)+'</p><p class="sm">'+esc(ui[4])+'</p><div class="links">'+koreanResourceLink(lang,'/library/terms/#term-lab-007',ui[3],true)+'</div></div>'}];
}
// Catalog-level searches never infer a cancer type.
function localizedGuideIndex(raw){
  var q=raw.normalize('NFKC').toLowerCase().trim().replace(/[?!.。？！]+$/,'').trim().replace(/\s+/g,' ');
  if(!q||q.length>120)return null;
  var rows=[
    ['en',['first 30 days','first 30 days guide','first 30 days after diagnosis','first 30 days after cancer diagnosis','newly diagnosed with cancer'],['cancer faq','cancer faqs','cancer questions and answers'],'Choose a cancer type to find the relevant material.'],
    ['ja',['診断後の最初の30日','診断後最初の30日','がん診断後の最初の30日','がんと診断されたばかり','がん診断後30日ガイド'],['がんのよくある質問','がんのfaq','がんの質問と回答'],'該当するがんの種類を選んで資料をご覧ください。'],
    ['zh-Hans',['确诊后前30天','确诊后前30天指南','癌症确诊后前30天','刚确诊癌症','癌症确诊初期指南'],['癌症常见问题','癌症faq','癌症问答'],'请选择相应癌种查看资料。'],
    ['zh-Hant',['確診後前30天','確診後前30天指南','癌症確診後前30天','剛確診癌症','癌症確診初期指南'],['癌症常見問題','癌症faq','癌症問答'],'請選擇相應癌別查看資料。']
  ];
  var hits=rows.filter(function(r){return r[1].includes(q)||r[2].includes(q);});
  var row=hits.find(function(r){return r[0]===(globalLang||document.documentElement.lang);})||hits[0];
  if(!row)return null;
  var lang=row[0],ui=internationalUI[lang],guide=row[1].includes(q);
  var href=guide?'/library/first30/':'/library/faq/';
  return [{h:'<div lang="'+lang+'" data-apuda-guide-index><b>'+esc(row[3])+'</b><p class="sm">'+esc(ui[4])+'</p><div class="links">'+koreanResourceLink(lang,href,guide?ui[2]:ui[1],true)+'</div></div>'}];
}
// Offer the requested resource for each possible reading, without guessing an acronym.
function localizedAmbiguousCancerResource(lang,key,faq){
  var pc=/^pc$/i.test(key);
  if(!pc&&!/^(?:lc\s*(?:[\/,+・·&]\s*)?bc|bc\s*(?:[\/,+・·&]\s*)?lc)$/i.test(key))return null;
  var i=['en','ja','zh-Hans','zh-Hant'].indexOf(lang);
  if(i<0)return null;
  var ui=internationalUI[lang];
  var prompt=['Choose the cancer you meant:','お探しのがんを選んでください。','请选择要查找的癌种：','請選擇要查找的癌別：'][i];
  var links=(pc?['pancreas','prostate']:['lung','breast']).map(function(id,j){
    var cancer=internationalCancer.find(function(row){return row[0]===id;});
    var title=(pc?'':j?'BC · ':'LC · ')+cancer[i+2].split('|')[0];
    var href=faq?'/library/faq/?cancer='+id+'#faq-questions':'/library/first30/books/'+cancer[1];
    return koreanResourceLink(lang,href,title+' · '+(faq?ui[1]:ui[2]),false);
  }).join('');
  return [{h:'<div lang="'+lang+'" data-apuda-ambiguous-resource><b>'+esc(prompt)+'</b><p class="sm">'+esc(ui[4])+'</p><div class="links">'+links+'</div></div>'}];
}
// Route complete navigation requests using the existing cancer catalog.
function localizedCancerResourceRequest(q){
  var shapes=[
    ['en',/^(?:i was just diagnosed with |i just got diagnosed with |(?:i was )?newly diagnosed with )(.+)$/,/^(?:the )?first 30 days after (?:a )?(.+) diagnosis$/],
    ['ja',/^(.+)と診断されたばかり(?:です)?$/,/^(.+)の診断後の?最初の30日(?:ガイド)?$/],
    ['zh-Hans',/^(?:我)?刚(?:被)?确诊(?:为)?(.+)$/,/^(.+)确诊后的?前30天(?:指南)?$/],
    ['zh-Hant',/^(?:我)?剛(?:被)?確診(?:為)?(.+)$/,/^(.+)確診後的?前30天(?:指南)?$/]
  ];
  var faqShapes=[
    [/^where can i (?:find|read) (?:the )?(?:faqs?|frequently asked questions) (?:about|for) (.+)$/, /^show me (?:the )?(?:faqs?|frequently asked questions) (?:about|for) (.+)$/],
    [/^(.+)のよくある質問を見たい(?:です)?$/, /^(.+)のfaqはどこですか$/],
    [/^(?:我)?想看看?(.+)的常见问题$/, /^哪里可以(?:查看|找到)(.+)的常见问题$/],
    [/^(?:我)?想看看?(.+)的常見問題$/, /^哪裡可以(?:查看|找到)(.+)的常見問題$/]
  ];
  var matches=[], choices=[];
  shapes.forEach(function(row,i){
    var value=i===0?q:q.replace(/\s+/g,'');
    var faq=value.match(faqShapes[i][0])||value.match(faqShapes[i][1]);
    var m=faq||value.match(row[1])||value.match(row[2]);
    if(!m)return;
    var choice=localizedAmbiguousCancerResource(row[0],m[1],!!faq);
    if(choice){choices.push({lang:row[0],result:choice});return;}
    internationalCancer.forEach(function(cancer){
      if(cancer[i+2].split('|').includes(m[1]))matches.push({faq:!!faq,lang:row[0],cancer:cancer,label:cancer[i+2].split('|')[0]});
    });
  });
  if(choices.length===1&&!matches.length){
    var warning=i18nUrgent(q,choices[0].lang);
    return warning?[{c:'red',h:'<p lang="'+choices[0].lang+'">'+esc(warning)+'</p>'}]:choices[0].result;
  }
  if(matches.length!==1)return null;
  var hit=matches[0],lang=hit.lang,ui=internationalUI[lang];
  var urgent=i18nUrgent(q,lang);
  if(urgent)return [{c:'red',h:'<p lang="'+lang+'">'+esc(urgent)+'</p>'}];
  var g=koreanResourceLink(lang,'/library/first30/books/'+hit.cancer[1],ui[2],!hit.faq);
  var f=koreanResourceLink(lang,'/library/faq/?cancer='+hit.cancer[0]+'#faq-questions',ui[1],hit.faq);
  return [{h:'<div lang="'+lang+'" '+(hit.faq?'data-apuda-specific-faq':'data-apuda-new-diagnosis')+'><b>'+esc(ui[0]+': '+hit.label)+'</b><p class="sm">'+esc(ui[4])+'</p><div class="links">'+(hit.faq?f+g:g+f)+'</div></div>'}];
}
// Broader cancer names and look-alike terms are not aliases for a specific diagnosis.
function localizedCancerNameGuard(raw){
  var q=raw.normalize('NFKC').toLowerCase().trim().replace(/[?!。！？.]+$/,'').trim();
  if(q.length>120)return null;
  var rows=[
    ['en',/^(?:what is |information about )?uterine cancer(?: faq| first 30 days)?$/,'Uterine cancer is a broad term. Check the specific name in your report before choosing a cancer guide.','NCI: Uterine cancer'],
    ['ja',/^子宮(?:がん|癌)(?:とは|のよくある質問|の最初の30日)?$/,'「子宮がん」だけでは種類を特定できません。資料を選ぶ前に、検査報告書の正式な名前をご確認ください。','米国国立がん研究所：子宮がん'],
    ['zh-Hans',/^(?:什么是)?子宫癌(?:常见问题|确诊后前30天)?$/,'“子宫癌”并不指某一种具体癌症。选择资料前，请核对检查报告上的完整名称。','美国国家癌症研究所：子宫癌'],
    ['zh-Hant',/^(?:什麼是)?子宮癌(?:常見問題|確診後前30天)?$/,'「子宮癌」並非單指一種癌症。選擇資料前，請核對檢查報告上的完整名稱。','美國國家癌症研究所：子宮癌']
  ];
  var hits=rows.filter(function(r){return r[1].test(q);});
  var pageLanguage=globalLang||document.documentElement.lang;
  var row=hits.find(function(r){return r[0]===pageLanguage;})||
    (hits.length===1?hits[0]:pageLanguage==='zh-Hans'?hits.find(function(r){return r[0]==='zh-Hant';}):null);
  var url='https://www.cancer.gov/types/uterine',kind='uterine';
  if(/^(?:what is |information about )?endocrine cancer(?: faq)?$/.test(q)){
    row=['en',null,'Endocrine cancer and endometrial cancer are different terms. Check the exact wording in your report.','NCI: Endocrine cancer'];
    url='https://www.cancer.gov/publications/dictionaries/cancer-terms/def/endocrine-cancer';kind='endocrine';
  }
  if(!row)return null;
  return [{h:'<div lang="'+row[0]+'" data-apuda-cancer-name-guard="'+kind+'"><p>'+esc(row[2])+'</p><div class="links">'+englishEducationLink(row[0],url,row[3],true)+'</div></div>'}];
}
function localizedBrainNameGuide(raw){
  var q=raw.normalize('NFKC').toLowerCase().trim().replace(/[?!.。？！]+$/,'').trim().replace(/\s+/g,' ');
  if(!q||q.length>120)return null;
  var rows=[
    ['en',/^(?:what is (?:a )?)?brain tumou?rs?(?: faq)?$/,/^(?:what is )?(?:glioblastoma(?: multiforme)?|gbm)(?: faq| first 30 days)?$/,'A brain tumor may be benign or malignant. This term alone does not identify a specific type.','NCI: Brain tumor','Glioblastoma (GBM)','The linked ApuDa resources cover adult malignant brain tumors, including glioblastoma.'],
    ['ja',/^脳腫瘍(?:とは|のよくある質問)?$/,/^(?:膠芽腫|gbm)(?:とは|のよくある質問|の最初の30日)?$/,'脳腫瘍には良性と悪性があります。この言葉だけでは種類を特定できません。','米国国立がん研究所：脳腫瘍','膠芽腫（GBM）','リンク先は、膠芽腫を含む成人の悪性脳腫瘍の資料です。'],
    ['zh-Hans',/^(?:什么是)?脑肿瘤(?:常见问题)?$/,/^(?:什么是)?(?:胶质母细胞瘤|gbm)(?:常见问题|确诊后前30天)?$/,'脑肿瘤有良性和恶性之分。仅凭这个词无法确定具体类型。','美国国家癌症研究所：脑肿瘤','胶质母细胞瘤（GBM）','链接资料介绍成人恶性脑肿瘤，其中包括胶质母细胞瘤。'],
    ['zh-Hant',/^(?:什麼是)?腦腫瘤(?:常見問題)?$/,/^(?:什麼是)?(?:膠質母細胞瘤|gbm)(?:常見問題|確診後前30天)?$/,'腦腫瘤有良性和惡性之分。僅憑這個詞無法確定具體類型。','美國國家癌症研究所：腦腫瘤','膠質母細胞瘤（GBM）','連結資料介紹成人惡性腦腫瘤，其中包括膠質母細胞瘤。']
  ];
  if(q==='gbm'&&/^ko(?:-|$)/i.test(document.documentElement.lang))return null;
  var hits=rows.filter(function(r){return r[1].test(q)||r[2].test(q);});
  var row=hits.find(function(r){return r[0]===(globalLang||document.documentElement.lang);})||hits[0];
  if(!row)return null;
  var lang=row[0],ui=internationalUI[lang];
  if(row[1].test(q)){
    var overview=englishEducationLink(lang,'https://www.cancer.gov/publications/dictionaries/cancer-terms/def/brain-tumor',row[4],true);
    return [{h:'<div lang="'+lang+'" data-apuda-brain-name="broad"><p>'+esc(row[3])+'</p><div class="links">'+overview+'</div></div>'}];
  }
  var guide=/(?:first 30 days|の最初の30日|确诊后前30天|確診後前30天)$/.test(q);
  var f=koreanResourceLink(lang,'/library/faq/?cancer=brain#faq-questions',ui[1],!guide);
  var g=koreanResourceLink(lang,'/library/first30/books/23',ui[2],guide);
  return [{h:'<div lang="'+lang+'" data-apuda-brain-name="gbm"><b>'+esc(row[5])+'</b><p>'+esc(row[6])+'</p><p class="sm">'+esc(ui[4])+'</p><div class="links">'+(guide?g+f:f+g)+'</div></div>'}];
}
function localizedSarcomaNameGuide(raw){
  var q=raw.normalize('NFKC').toLowerCase().trim().replace(/[?!.。？！]+$/,'').trim().replace(/\s+/g,' ');
  if(!q||q.length>120)return null;
  var rows=[
    ['en',/^(?:what is (?:a )?)?(sarcoma|osteosarcoma|liposarcoma)(?: faq)?$/,['Sarcoma can start in bone or soft tissue. Check the specific name in your report before choosing a guide.','Osteosarcoma is a bone cancer.','Liposarcoma is a type of soft tissue sarcoma.'],['Sarcoma','Osteosarcoma','Liposarcoma'],'ApuDa FAQ: Lipoma and liposarcoma'],
    ['ja',/^(肉腫|骨肉腫|脂肪肉腫)(?:とは|のよくある質問)?$/,['肉腫は骨や軟部組織に発生します。資料を選ぶ前に、検査報告書の正式な名前をご確認ください。','骨肉腫は骨に発生するがんです。','脂肪肉腫は軟部肉腫の一種です。'],['肉腫','骨肉腫','脂肪肉腫'],'ApuDaのFAQ：脂肪腫と脂肪肉腫'],
    ['zh-Hans',/^(?:什么是)?(肉瘤|骨肉瘤|脂肪肉瘤)(?:常见问题)?$/,['肉瘤可发生于骨或软组织。选择资料前，请核对检查报告上的完整名称。','骨肉瘤是一种骨癌。','脂肪肉瘤是一种软组织肉瘤。'],['肉瘤','骨肉瘤','脂肪肉瘤'],'ApuDa 常见问题：脂肪瘤与脂肪肉瘤'],
    ['zh-Hant',/^(?:什麼是)?(肉瘤|骨肉瘤|脂肪肉瘤)(?:常見問題)?$/,['肉瘤可發生於骨或軟組織。選擇資料前，請核對檢查報告上的完整名稱。','骨肉瘤是一種骨癌。','脂肪肉瘤是一種軟組織肉瘤。'],['肉瘤','骨肉瘤','脂肪肉瘤'],'ApuDa 常見問題：脂肪瘤與脂肪肉瘤']
  ];
  var hits=rows.filter(function(r){return r[1].test(q);});
  var row=hits.find(function(r){return r[0]===(globalLang||document.documentElement.lang);})||hits[0];
  if(!row)return null;
  var lang=row[0],key=q.match(row[1])[1];
  var idx=/^(?:osteo|骨)/.test(key)?1:/^(?:lipo|脂肪)/.test(key)?2:0;
  var id=['sarcoma','osteosarcoma','liposarcoma'][idx];
  var labels={en:'NCI: ',ja:'米国国立がん研究所：','zh-Hans':'美国国家癌症研究所：','zh-Hant':'美國國家癌症研究所：'};
  var source=englishEducationLink(lang,'https://www.cancer.gov/publications/dictionaries/cancer-terms/def/'+id,labels[lang]+row[3][idx],true);
  var related=idx===2?koreanResourceLink(lang,'/library/faq/?cancer=sarcoma#q22',row[4],false):'';
  return [{h:'<div lang="'+lang+'" data-apuda-sarcoma-name="'+id+'"><p>'+esc(row[2][idx])+'</p><div class="links">'+source+related+'</div></div>'}];
}
// Keep the direction of spread explicit; the liver is not always the primary site.
function localizedLiverNameGuide(raw){
  var q=raw.normalize('NFKC').toLowerCase().trim().replace(/[?!.。？！]+$/,'').trim().replace(/\s+/g,' ');
  if(!q||q.length>120)return null;
  if(q==='hcc'&&/^ko(?:-|$)/i.test(document.documentElement.lang))return null;
  var rows=[
    ['en',/^(?:what (?:is|are) )?(?:liver metastas(?:is|es)|cancer spread to (?:the )?liver|secondary liver cancer)(?: faq)?$/,/^(?:what is )?(?:hepatocellular carcinoma|hcc|primary liver cancer)(?: faq| first 30 days)?$/,'Cancer that has spread to the liver started elsewhere. Do not use a primary liver cancer guide in place of information about the cancer that started it.','NCI: Primary and secondary liver cancer','ApuDa glossary: Metastasis','ApuDa: Primary liver cancer resources'],
    ['ja',/^(?:肝転移|肝臓へのがんの転移|転移性肝がん)(?:とは|のよくある質問)?$/,/^(?:肝細胞がん|肝細胞癌|原発性肝がん|hcc)(?:とは|のよくある質問|の最初の30日)?$/,'肝転移は、ほかの部位で発生したがんが肝臓に広がったことを指します。肝臓から始まるがんとは区別して、元のがんの資料をご確認ください。','米国国立がん研究所：原発性肝がんと肝転移','ApuDa用語集：転移','ApuDa：原発性肝がんの資料'],
    ['zh-Hans',/^(?:什么是)?(?:肝转移|癌症转移到肝脏|转移性肝癌)(?:常见问题)?$/,/^(?:什么是)?(?:肝细胞癌|原发性肝癌|hcc)(?:常见问题|确诊后前30天)?$/,'肝转移指起源于身体其他部位的癌症扩散到了肝脏。请区分原发性肝癌，并查阅原发癌种的资料。','美国国家癌症研究所：原发性肝癌与肝转移','ApuDa 术语表：转移','ApuDa：原发性肝癌资料'],
    ['zh-Hant',/^(?:什麼是)?(?:肝轉移|癌症轉移到肝臟|轉移性肝癌)(?:常見問題)?$/,/^(?:什麼是)?(?:肝細胞癌|原發性肝癌|hcc)(?:常見問題|確診後前30天)?$/,'肝轉移指起源於身體其他部位的癌症擴散到了肝臟。請區分原發性肝癌，並查閱原發癌別的資料。','美國國家癌症研究所：原發性肝癌與肝轉移','ApuDa 術語表：轉移','ApuDa：原發性肝癌資料']
  ];
  var pageLanguage=globalLang||document.documentElement.lang;
  var hits=rows.filter(function(r){return r[1].test(q)||r[2].test(q);});
  var row=hits.find(function(r){return r[0]===pageLanguage;})||hits[0];
  var source='https://www.cancer.gov/publications/dictionaries/cancer-terms/def/liver-cancer';
  if(/^(?:what is )?metastatic liver cancer(?: faq)?$/.test(q)){
    return [{h:'<div lang="en" data-apuda-liver-name="ambiguous"><p>Check where the cancer started. Cancer that spread to the liver is different from cancer that started in the liver and then spread elsewhere.</p><div class="links">'+englishEducationLink('en',source,'NCI: Primary and secondary liver cancer',true)+'</div></div>'}];
  }
  if(!row)return null;
  var lang=row[0],ui=internationalUI[lang];
  if(row[1].test(q)){
    return [{h:'<div lang="'+lang+'" data-apuda-liver-name="spread"><p>'+esc(row[3])+'</p><div class="links">'+englishEducationLink(lang,source,row[4],true)+koreanResourceLink(lang,'/library/terms/#term-base-042',row[5],false)+'</div></div>'}];
  }
  var first=/first 30 days|最初の30日|前30天/.test(q);
  var f=koreanResourceLink(lang,'/library/faq/?cancer=liver#faq-questions',ui[1],!first);
  var g=koreanResourceLink(lang,'/library/first30/books/10',ui[2],first);
  return [{h:'<div lang="'+lang+'" data-apuda-liver-name="primary"><b>'+esc(row[6])+'</b><p class="sm">'+esc(ui[4])+'</p><div class="links">'+(first?g+f:f+g)+'</div></div>'}];
}
// Read the stated primary site from a complete directional phrase; never infer it.
function localizedMetastasisOrigin(raw){
  var q=raw.normalize('NFKC').toLowerCase().trim().replace(/[?!.。？！]+$/,'').trim().replace(/\s+/g,' ');
  if(!q||q.length>140)return null;
  var rows=[
    ['en',/^(.+?) (?:has )?spread to (?:the )?(liver|brain|lungs?|bones?)$/,/^(liver|brain|lung|bone) metastas(?:is|es) from (.+)$/,['colon cancer','rectal cancer'],'This is general information about the cancer named in your search, not a diagnosis or a guide specific to liver metastases.','FAQ: ','Metastasis glossary','This is general information about the cancer named in your search, not a diagnosis or a guide specific to where it spread.'],
    ['ja',/^(.+?)(?:が(肝臓|脳|肺|骨)(?:へ|に)転移(?:した|しました)?|の(肝|脳|肺|骨)転移)$/,/^(.+?)からの(肝|脳|肺|骨)転移$/,['結腸がん','直腸がん'],'入力したがんの一般資料です。診断や肝転移に特化したガイドではありません。','よくある質問：','用語集：転移','入力したがんの一般資料です。診断や転移先に特化したガイドではありません。'],
    ['zh-Hans',/^(.+?)转移到(肝(?:脏)?|脑(?:部)?|肺(?:部)?|骨(?:骼)?)$/,/^由(.+?)引起的(肝|脑|肺|骨)转移$/,['结肠癌','直肠癌'],'这里提供您输入的癌种的一般资料，不用于诊断，也不是专门的肝转移指南。','常见问题：','术语表：转移','这里提供您输入的癌种的一般资料，不用于诊断，也不针对特定转移部位。'],
    ['zh-Hant',/^(.+?)轉移到(肝(?:臟)?|腦(?:部)?|肺(?:部)?|骨(?:骼)?)$/,/^由(.+?)引起的(肝|腦|肺|骨)轉移$/,['結腸癌','直腸癌'],'這裡提供您輸入的癌別的一般資料，不用於診斷，也不是專門的肝轉移指南。','常見問題：','術語表：轉移','這裡提供您輸入的癌別的一般資料，不用於診斷，也不針對特定轉移部位。']
  ];
  var sites={liver:'liver',brain:'brain',lung:'lung',lungs:'lung',bone:'bone',bones:'bone',
    '肝':'liver','肝臓':'liver','肝脏':'liver','肝臟':'liver','脳':'brain','脑':'brain','脑部':'brain','腦':'brain','腦部':'brain',
    '肺':'lung','肺部':'lung','骨':'bone','骨骼':'bone'};
  var hits=[];
  rows.forEach(function(row,i){
    var inverse=q.match(row[2]),m=inverse||q.match(row[1]);
    if(!m)return;
    var name=inverse&&i===0?m[2]:m[1];
    var place=inverse&&i===0?m[1]:(m[2]||m[3]);
    var site=Object.hasOwn(sites,place)?sites[place]:null;
    if(!site)return;
    var matches=internationalCancer.filter(function(c){
      return c[0]!==site&&!(site==='brain'&&c[0]==='pcnsl')&&(c[i+2].split('|').includes(name)||(c[0]==='colorectal'&&row[3].includes(name)));
    });
    matches.forEach(function(c){hits.push({copy:row,lang:row[0],slug:c[0],site:site,title:c[i+2].split('|')[0]});});
  });
  if(!hits.length||new Set(hits.map(function(h){return h.slug+'|'+h.site;})).size!==1)return null;
  var hit=hits.find(function(h){return h.lang===(globalLang||document.documentElement.lang);})||hits[0];
  var faq=koreanResourceLink(hit.lang,'/library/faq/?cancer='+hit.slug+'#faq-questions',hit.copy[5]+hit.title,true);
  var terms=koreanResourceLink(hit.lang,'/library/terms/#term-base-042',hit.copy[6],false);
  return [{h:'<div lang="'+hit.lang+'" data-apuda-metastasis-origin="'+hit.slug+'" data-apuda-metastasis-site="'+hit.site+'"'+(hit.site==='liver'?' data-apuda-liver-origin="'+hit.slug+'"':'')+'><p>'+esc(hit.copy[hit.site==='liver'?4:7])+'</p><div class="links">'+faq+terms+'</div></div>'}];
}
// Match complete Korean phrases only when both the original cancer and destination are stated.
function koreanMetastasisOrigin(raw){
  var q=raw.normalize('NFKC').trim().replace(/[?!.。？！]+$/,'').trim().replace(/\s+/g,'');
  if(!q||q.length>80)return null;
  var m=q.match(/^(.+?)(?:이|가|에서)(간장?|폐|뇌|뼈|골)(?:으로|로|에)(?:전이(?:(?:됐|되었|했)(?:어요|습니다|대요)?|된건가요|(?:됐|되었|했)다고(?:해요|합니다)?)?|퍼졌(?:어요|습니다|대요|다고(?:해요|합니다))?)$/)
    ||q.match(/^(.+?)(?:의)?(간장?|폐|뇌|뼈|골)전이(?:가뭔가요|란|뜻)?$/);
  if(!m)return null;
  var aliases={'결장암':'대장암','직장암':'대장암','갑상샘암':'갑상선암','콩팥암':'신장암','간세포암':'간암'};
  var sites={'간':'liver','간장':'liver','폐':'lung','뇌':'brain','뼈':'bone','골':'bone'};
  var name=Object.hasOwn(aliases,m[1])?aliases[m[1]]:m[1],site=sites[m[2]];
  var cancer=CANCER.find(function(c){return c[1]===name;});
  if(!cancer||cancer[0]===site)return null;
  return [{h:'<div lang="ko" data-apuda-metastasis-origin="'+cancer[0]+'" data-apuda-metastasis-site="'+site+'"><p>입력하신 원래 암의 일반 자료와 전이 뜻풀이를 연결했어요. 이 검색만으로 전이 여부를 판단할 수 없으며, 아래 FAQ는 전이 부위별 치료 안내가 아닙니다.</p><div class="links">'+link('/library/faq/?cancer='+cancer[0]+'#faq-questions',cancer[1]+' 자주 묻는 질문',true)+link('/library/terms/#term-base-042','용어집: 전이')+'</div></div>'}];
}

function koreanMetastasisUnspecified(raw){
  var q=raw.normalize('NFKC').trim().replace(/[?!.。？！]+$/,'').replace(/\s+/g,'');
  if(!q||q.length>50)return null;
  var ask='(?:란|뜻(?:이뭐예요)?|이란|가뭐예요|가뭔가요|무슨뜻인가요|무슨뜻|뭐예요|뜻을알려주세요)?';
  var destination=new RegExp('^(간(?:장)?|폐|뇌|뼈|골)(?:의|에|으로|로)?전이(?:(?:됐|되었)(?:어요|습니다|대요)|'+ask+')$').exec(q);
  var ambiguous=new RegExp('^전이성(간암|폐암|뇌암|골암|뼈암)'+ask+'$').exec(q);
  if(!destination&&!ambiguous)return null;
  var copy=destination?'이 표현에서는 암이 어디로 퍼졌는지를 말해요. 어떤 암에서 시작됐는지는 이 표현만으로 알 수 없어요.':'이 표현만으로는 이 부위에서 시작한 암이 다른 곳으로 퍼졌는지, 다른 곳에서 시작한 암이 이 부위로 퍼졌는지 확정할 수 없어요.';
  return [{h:'<div lang="ko" data-apuda-metastasis-unspecified="'+(destination?'destination':'ambiguous')+'"><b>'+(destination?'전이 부위와 처음 생긴 암은 달라요':'처음 생긴 암과 전이 부위를 구분해요')+'</b><p>'+esc(copy)+'</p><p class="sm">검사 결과에서 처음 진단받은 암과 전이 부위를 확인해 주세요. 예: “유방암이 뼈로 전이”.</p><div class="links">'+link('/library/terms/#term-base-042','용어집: 전이',true)+link('https://www.cancer.gov/types/metastatic-cancer','미국 국립암연구소: 전이암 안내 (영문)')+'</div></div>'}];
}

// Korean aliases are exact matches from the public First 30 Days catalog.
var koreanResourceCatalog=[
  ["breast","01","유방암"],
  ["lung","02","폐암"],
  ["stomach","03","위암"],
  ["colorectal","04","대장암"],
  ["thyroid","05","갑상선암"],
  ["kidney","06","신장암"],
  ["prostate","07","전립선암"],
  ["pancreas","08","췌장암"],
  ["biliary","09","담도암"],
  ["liver","10","간암"],
  ["lymphoma","11","림프종"],
  ["cervical","12","자궁경부암"],
  ["ovarian","13","난소암"],
  ["endometrial","14","자궁내막암"],
  ["esophageal","15","식도암"],
  ["bladder","16","방광암"],
  ["testicular","17","고환암"],
  ["oral","18","구강암"],
  ["laryngeal","19","후두암"],
  ["nasopharyngeal","20","비인두암"],
  ["melanoma","21","악성 흑색종"],
  ["sarcoma","22","연부조직육종"],
  ["brain","23","성인 악성 뇌종양"],
  ["myeloma","24","다발성골수종"],
  ["aml","25","급성골수성백혈병"],
  ["all","26","급성림프모구백혈병"],
  ["cml","27","만성골수성백혈병"],
  ["hodgkin","28","호지킨림프종"],
  ["pcnsl","29","원발성 중추신경계 림프종"],
  ["cup","30","원발불명암"]
];
// An imprecise label is a starting point for navigation, never a diagnosis.
function koreanBroadCancerResource(key,kind){
  if(key!=='자궁암'&&key!=='뇌종양')return null;
  var faq=kind==='faq', womb=key==='자궁암';
  var body=womb?'‘자궁암’만으로는 정확한 암 이름을 알기 어려워요. 진단서에 자궁경부암 또는 자궁내막암이라고 적혀 있다면 해당 자료를 고르세요. 그 외 이름이거나 모르면 아래 전체 목록에서 찾아보세요.':'‘뇌종양’만으로는 종양 종류나 양성·악성 여부를 알 수 없어요. 성인 악성 뇌종양 자료로 바로 보내지 않고, 전체 목록과 일반 용어 안내를 보여드려요.';
  function topic(slug,book,title){
    return link(faq?'/library/faq/?cancer='+slug+'#faq-questions':'/library/first30/books/'+book,title+(faq?' 자주 묻는 질문':' 첫 30일 안내'),false);
  }
  var choices=womb?topic('cervical','12','자궁경부암')+topic('endometrial','14','자궁내막암'):'';
  var index=link(faq?'/library/faq/':'/library/first30/',faq?'암종별 자주 묻는 질문 전체 목록':'암종별 첫 30일 안내 전체 목록',!womb);
  var source=link(womb?'https://www.cancer.gov/types/uterine':'https://www.cancer.gov/publications/dictionaries/cancer-terms/def/brain-tumor',womb?'미국 국립암연구소: 자궁체부암 자료 (영문)':'미국 국립암연구소: 뇌종양 용어 (영문)');
  return [{h:'<div lang="ko" data-apuda-ko-broad-name="'+(womb?'uterine':'brain')+'" data-apuda-ko-resource-first="'+kind+'"><b>진단서에 적힌 이름을 확인해 주세요</b><p>'+esc(body)+'</p><div class="links">'+choices+index+source+'</div></div>'}];
}
function koreanCancerResourceRequest(raw){
  var q=raw.normalize('NFKC').trim().toLowerCase().replace(/[?!.。？！]+$/,'').replace(/\s+/g,'');
  if(!q||q.length>100)return null;
  // Generic catalog requests don't require an exact cancer name.
  var allFaq=/^(?:전체faq|암(?:종별)?faqs?|암(?:종별)?자주묻는질문|암종별질문과답변)(?:을?보고싶어요|찾기|보기|어디에있나요)?$/.test(q);
  var allGuides=/^(?:(?:암)?진단(?:받은)?(?:후|뒤)첫30일|(?:암진단)?첫30일)(?:안내서?|가이드|책)?(?:[을를]?보고싶어요|찾기|보기)?$/.test(q)
    ||/^(?:막|방금|처음|최근에?)?(?:암)?진단(?:을)?받(?:았어요|았습니다)$/.test(q)
    ||/^(?:막|방금|처음|최근에?)암(?:으로)?진단받(?:았어요|았습니다)$/.test(q);
  if(allFaq||allGuides){
    var catalogPath=allFaq?'/library/faq/':'/library/first30/#catalog';
    var label=allFaq?'암종별 자주 묻는 질문에서 고르기':'암종별 첫 30일 안내에서 고르기';
    return [{h:'<div lang="ko" data-apuda-ko-catalog="'+(allFaq?'faq':'guide')+'"><b>'+esc(label)+'</b><p>암 이름을 다시 입력하지 않아도, 목록을 열어 진단서에 적힌 이름과 맞는 자료를 고를 수 있어요.</p><div class="links">'+link(catalogPath,label,true)+'</div></div>'}];
  }
  var faq=q.match(/^(.+?)(?:의)?(?:faqs?|자주묻는질문)(?:을?보고싶어요|알려주세요|어디에있나요)?$/);
  var guide=q.match(/^(.+?)(?:의)?(?:진단(?:받은)?후)?첫30일(?:안내서?|가이드|책)?(?:을?보고싶어요|알려주세요)?$/);
  var diagnosis=q.match(/^(?:방금|최근에?)?(.+?)(?:으로|로)?진단받(?:았어요|았습니다)$/);
  // Patient/caregiver phrasing: navigation only, not requests for medical decisions.
  faq=faq||q.match(/^(.+?)(?:의)?(?:faqs?|자주묻는질문)(?:어디서(?:봐요|볼수있나요)|찾아줘요?|보여줘요?)$/);
  guide=guide||q.match(/^(.+?)(?:의)?(?:진단(?:받은)?(?:후|뒤))?첫30일(?:안내서?|가이드|책)?(?:[을를]?(?:보여줘요?|읽고싶어요)|어디서(?:봐요|볼수있나요))$/);
  var familySubject='(?:가족이|부모님이|어머니가|엄마가|아버지가|아빠가|배우자가|남편이|아내가|동생이|언니가|오빠가)';
  diagnosis=q.match(new RegExp('^'+familySubject+'(?:방금|막|최근에?)?(.+?)(?:으로|로)?진단(?:을)?받(?:았어요|았습니다|았대요)$'))||diagnosis;
  diagnosis=diagnosis||q.match(new RegExp('^(?:'+familySubject+')?(?:방금|막|최근에?)?(.+?)(?:으로|로)?진단(?:을)?받았는데(?:어떤자료부터(?:읽으면|보면)(?:되나요|될까요)|뭐부터읽(?:으면(?:되나요|될까요)|어야(?:하나요|해요)))$'));
  // Exact single-line diagnosis labels only; no interpretation of report narrative or codes.
  var reportQuery=!/[\r\n]/.test(raw.trim())&&q.match(/^(?:진단명|최종진단명|병리진단명):([가-힣a-z]{2,36}(?:\([a-z]{3,6}\))?)$/);
  var match=faq||guide||diagnosis||reportQuery;
  var broad=koreanBroadCancerResource(match?match[1]:q,faq||!match?'faq':'guide');
  if(broad)return broad;
  if(!match)return null;
  var key=match[1];
  // Shortcodes are recognized only with an explicit request for FAQ or the guide.
  if(faq||guide||reportQuery){
    var compactChoice=key==='pc'?'pc':/^(?:lc[+/·]?bc|bc[+/·]lc)$/.test(key)?'lcbc':null;
    if(compactChoice){
      var candidates=compactChoice==='pc'?['pancreas','prostate']:['lung','breast'];
      var choices=candidates.map(function(slug){return koreanResourceCatalog.find(function(row){return row[0]===slug;});});
      var access=choices.map(function(row){
        return link(faq?'/library/faq/?cancer='+row[0]+'#faq-questions':'/library/first30/books/'+row[1],row[2]+(faq?' 자주 묻는 질문':' 첫 30일 안내'),false);
      }).join('');
      return [{h:'<div lang="ko" data-apuda-ko-shortcode-choices="'+compactChoice+'"><b>찾으시는 암 이름을 골라 주세요</b><p>약자만으로는 어느 암인지 단정할 수 없어요. 진단서의 전체 이름과 맞는 자료를 선택하세요.</p><div class="links">'+access+'</div></div>'}];
    }
    var shortcodeNames={aml:'급성골수성백혈병',cml:'만성골수성백혈병',all:'급성림프모구백혈병',gbm:'교모세포종',pcnsl:'원발성중추신경계림프종',cup:'원발불명암',nsclc:'비소세포폐암'};
    if(Object.hasOwn(shortcodeNames,key)){
      if(key==='all'&&!/\bALL\b/.test(raw.normalize('NFKC')))return null;
      key=shortcodeNames[key];
    }
  }
  // A report-like full name and acronym must agree before selecting a resource.
  var paired=key.match(/^([가-힣]+)\(([a-z]{3,6})\)$/);
  if(paired){
    var reportAliases={
      aml:['급성골수성백혈병'],all:['급성림프모구백혈병','급성림프구성백혈병'],cml:['만성골수성백혈병'],
      gbm:['교모세포종'],pcnsl:['원발성중추신경계림프종'],cup:['원발불명암'],nsclc:['비소세포폐암']
    };
    var full=paired[1],abbr=paired[2];
    if(!Object.hasOwn(reportAliases,abbr))return null;
    if(!reportAliases[abbr].includes(full)){
      var recognized=Object.values(reportAliases).some(function(names){return names.includes(full);})||
        koreanResourceCatalog.some(function(row){return norm(row[2])===full;});
      if(!recognized)return null;
      var choose=faq?'/library/faq/':'/library/first30/';
      return [{h:'<div lang="ko" data-apuda-ko-report-confirm="true"><b>진단서의 암 이름과 약자를 다시 확인해 주세요</b><p>입력하신 한글 이름과 괄호 속 약자를 같은 뜻으로 연결할 수 없어요. 한쪽을 추정하지 않고 전체 자료 목록을 보여드려요.</p><div class="links">'+link(choose,faq?'암종별 자주 묻는 질문 전체 목록':'암종별 첫 30일 안내 전체 목록',true)+'</div></div>'}];
    }
    key=full;
  }
  var aliases={
    '직장암':['colorectal','직장암을 포함한 대장암'],'결장암':['colorectal','결장암을 포함한 대장암'],
    '갑상샘암':['thyroid'],'콩팥암':['kidney'],'다발골수종':['myeloma'],'급성림프구성백혈병':['all'],
    '교모세포종':['brain','교모세포종을 포함한 성인 악성 뇌종양'],
    '비소세포폐암':['lung','비소세포폐암을 포함한 폐암'],'담관암':['biliary','담관암을 포함한 담도암']
  };
  var alias=Object.hasOwn(aliases,key)?aliases[key]:null;
  var row=koreanResourceCatalog.find(function(r){return alias?r[0]===alias[0]:norm(r[2])===key;});
  if(!row){
    // A short, unmatched cancer name can open the requested catalog without guessing.
    if(!(faq||guide)||!(/^[가-힣]{1,14}(?:암|육종|림프종|백혈병|종양)$/.test(key))||
       /또는|이거나|아닌|아니|전이|부작용|검사|의심|암(?:과|이나|뿐)|종양(?:과|이나)|^항암$/.test(key))return null;
    var catalogHref=faq?'/library/faq/':'/library/first30/#catalog';
    var label=faq?'암종별 자주 묻는 질문 보기':'암종별 첫 30일 안내 보기';
    return [{h:'<div lang="ko" data-apuda-ko-resource-recovery="'+(faq?'faq':'guide')+'"><b>이 이름의 자료를 바로 찾지 못했어요</b><p>진단서에 적힌 암 이름으로 다시 검색하거나, 전체 목록에서 찾아보세요. 다른 암 자료로 자동 연결하지 않아요.</p><div class="links">'+link(catalogHref,label,true)+'<button type="button" class="go" data-ko-resource-retry>검색어 다시 입력</button></div></div>'}];
  }
  var name=alias&&alias[1]||row[2];
  var f=link('/library/faq/?cancer='+row[0]+'#faq-questions',name+' 자주 묻는 질문',!!faq);
  var g=link('/library/first30/books/'+row[1],name+' 진단 첫 30일 안내',!faq);
  return [{h:'<div lang="ko" data-apuda-ko-resources="'+row[0]+'" data-apuda-ko-resource-first="'+(faq?'faq':'guide')+'"><b>'+esc(name)+' 자료</b><p class="sm">환자와 보호자를 위한 일반 안내예요. 개인의 진단이나 치료 판단을 대신하지 않아요.</p><div class="links">'+(faq?f+g:g+f)+'</div></div>'}];
}
function internationalResources(raw){
  var priorityDraft=localizedPriorityDraft(raw);if(priorityDraft)return priorityDraft;
  if(!/^(home|about|mini|faq|biomarkers|map)$/.test(CTX)||raw.length>180)return null;
  var nameGuard=localizedCancerNameGuard(raw);if(nameGuard)return nameGuard;
  var brainName=localizedBrainNameGuide(raw);if(brainName)return brainName;
  var sarcomaName=localizedSarcomaNameGuide(raw);if(sarcomaName)return sarcomaName;
  var liverName=localizedLiverNameGuide(raw);if(liverName)return liverName;
  var statedOrigin=localizedMetastasisOrigin(raw);if(statedOrigin)return statedOrigin;
  var indexGuide=localizedGuideIndex(raw);if(indexGuide)return indexGuide;
  // An explicit PC or LC/BC FAQ request on the Korean home keeps the direct, two-choice path.
  if(koreanHomeReturn&&/^(?:pc|lc[+/·]?bc|bc[+/·]lc)faqs?$/.test(raw.normalize('NFKC').toLowerCase().replace(/[?!.。？！]+$/,'').replace(/\s+/g,''))){
    var homeShortFaq=koreanCancerResourceRequest(raw);if(homeShortFaq)return homeShortFaq;
  }
  var acronymQuestion=internationalAcronymQuestion(raw);if(acronymQuestion)return acronymQuestion;
  if(/[가-힣]/.test(raw))return koreanMetastasisOrigin(raw)||koreanMetastasisUnspecified(raw)||koreanCancerResourceRequest(raw)||mixedDefinitionQuestion(raw);
  var comparison=localizedCareComparison(raw);if(comparison)return comparison;
  var pilot=internationalPilotLookup(raw);if(pilot)return pilot;
  var egfrReport=internationalEgfrReport(raw);if(egfrReport)return egfrReport;
  var acronymContext=internationalAcronymContext(raw);if(acronymContext)return acronymContext;
  var q=raw.normalize('NFKC').toLowerCase().replace(/[\u2010-\u2015]/g,'-').replace(/\s+/g,' ').replace(/[?!。！？]+$/,'').trim();
  var resourceRequest=localizedCancerResourceRequest(q.replace(/[.]+$/,'').trim());if(resourceRequest)return resourceRequest;
  var exactEnglishTopic=q.replace(/(?: faq| frequently asked questions| first 30 days(?: guide)?| guide)$/,'');
  var en=internationalCancer.some(function(row){return row[2].split('|').includes(exactEnglishTopic);})||q.match(/^(?:what is |what does |show me |find |information about |i |my |we )/)||q.match(/\b(?:cancer|leukemia|leukaemia|therapy|care|symptoms|help|cannot|breathing)\b/);
  var ja=/[ぁ-ゖァ-ヺ]|髄|術前補助|術後補助療法|膵/.test(q);
  var zh=/\p{Script=Han}/u.test(q);
  var traditional=/[腸攝臟輔問與麼體資關確診訊脈發樞經統惡腦腫軟組織膽狀頸內]/.test(q)&&!/[疗辅问关诊肠]/.test(q);
  var pageLang=document.documentElement.lang.toLowerCase();
  if(zh&&!ja&&/^ja(?:-|$)/.test(pageLang)&&internationalCancer.some(function(row){return row[3].split('|').includes(q);}))ja=true;
  if(zh&&!ja&&!traditional&&/^zh-(?:hant|tw|hk)(?:-|$)/.test(pageLang)&&internationalCancer.some(function(row){return row[4].split('|').includes(q)&&row[5].split('|').includes(q);}))traditional=true;
  var lang=ja?'ja':zh?(traditional?'zh-Hant':'zh-Hans'):en?'en':null;
  if(!lang&&globalLang&&internationalTerms.some(function(row){return row[1+['en','ja','zh-Hans','zh-Hant'].indexOf(globalLang)].split('|').includes(q);}))lang=globalLang;
  if(!lang)return null; // A bare ambiguous acronym stays in the existing Korean disambiguation flow.
  var ui=internationalUI[lang];
  var urgent=i18nUrgent(q,lang);
  if(urgent)return [{c:'red',h:'<p lang="'+lang+'">'+esc(urgent)+'</p>'}];
  var i=['en','ja','zh-Hans','zh-Hant'].indexOf(lang);
  var key=q, faq=false, guide=false;
  if(i===0){
    key=key.replace(/^(?:what is |what does |show me |find |information about )/,'').replace(/ mean$/,'');
    faq=/(?: faq| frequently asked questions)$/.test(key);guide=/(?: first 30 days(?: guide)?| guide)$/.test(key);
    key=key.replace(/(?: faq| frequently asked questions| first 30 days(?: guide)?| guide)$/,'');
  }else{
    key=key.replace(/\s+/g,'');
    faq=/(?:の?よくある質問|常见问题|常見問題|faq)$/.test(key);
    guide=/(?:の?最初の30日(?:ガイド)?|确诊后前30天(?:指南)?|確診後前30天(?:指南)?)$/.test(key);
    key=key.replace(/(?:の?よくある質問|常见问题|常見問題|faq|の?最初の30日(?:ガイド)?|确诊后前30天(?:指南)?|確診後前30天(?:指南)?|とは|って何|是什么意思|是什麼|是什麼意思)$/,'').replace(/^(?:什么是|什麼是|请问|請問)/,'');
    key=key.replace(/^egfrl858r$/,'egfr l858r');
  }
  var hit=internationalCancer.find(function(row){return row[2+i].split('|').includes(key)||(i===2&&row[5].split('|').includes(key))||(i===3&&row[4].split('|').includes(key));});
  var term=!hit&&!faq&&!guide&&internationalTerms.find(function(row){return row[1+i].split('|').includes(key);});
  var title=hit?hit[2+i].split('|')[0]:term?term[1+i].split('|')[0]:'';
  var resourceLinks='';
  if(hit){
    var f=koreanResourceLink(lang,'/library/faq/?cancer='+hit[0]+'#faq-questions',ui[1],!guide);
    var g=koreanResourceLink(lang,'/library/first30/books/'+hit[1],ui[2],guide);
    resourceLinks=guide?g+f:f+g;
  } else if(term)resourceLinks=koreanResourceLink(lang,'/library/terms/#'+term[0],ui[3],true);
  if(!hit&&!term){var definitionQuestion=internationalDefinitionQuestion(q)||mixedDefinitionQuestion(raw);if(definitionQuestion)return definitionQuestion;}
  if(!hit&&!term&&!zh&&!/^(?:what is |what does |show me |find |information about )/.test(q)&&!(/\b(?:i |my |me |can't |cannot )/.test(q)))return null;
  return [{noMatch:!resourceLinks,h:'<div lang="'+lang+'">'+(resourceLinks?'<b>'+esc(ui[0]+': '+title)+'</b><p class="sm">'+esc(ui[4])+'</p><div class="links">'+resourceLinks+'</div>':'<p>'+esc(ui[5])+'</p>')+'</div>'}];
}

var globalChrome={
  en:['ApuDa resource search','Cancer name or medical term','Search','Close','Enter a cancer name or type the abbreviation as printed, or choose an example. Check the language label on resource links.','General information only. In an emergency, call your local emergency number.'],
  ja:['ApuDa がん情報検索','がんの名前または医療用語','検索','閉じる','がんの名前や、検査票に記載されたとおりの略語を入力するか、検索例を選んでください。資料の言語はリンクの表示をご確認ください。','参考情報です。緊急時は現地の救急番号に連絡してください。'],
  'zh-Hans':['ApuDa 癌症资料搜索','癌症名称或医学术语','搜索','关闭','请输入癌症名称或按报告原样输入缩写，也可选择下方的搜索示例。请查看资料链接上的语言标识。','仅供参考。遇到紧急情况请联系当地急救部门。']
};
var globalLang=DS.globalSearch==='true'&&Object.hasOwn(globalChrome,document.documentElement.lang)?document.documentElement.lang:null;
var chrome=globalLang&&globalChrome[globalLang];
var globalRetryCopy={
  en:['No matching resource found.','Edit search','Lung cancer FAQ','What is Ki-67?'],
  ja:['一致する資料が見つかりませんでした。','検索語を修正','乳がんのよくある質問','術前補助療法とは'],
  'zh-Hans':['没有找到匹配的资料。','修改搜索词','肺癌常见问题','什么是支持治疗？'],
  'zh-Hant':['找不到相符的資料。','修改搜尋詞','肺癌常見問題','什麼是支持療法？']
};
// Only switch the no-result reply on clear question markers. Keep short or mixed terms
// in the interface language; this does not affect routing or translate user input.
function globalRetryLanguage(raw){
  var q=String(raw||'').normalize('NFKC').trim();
  if(!q||q.length>180||/[가-힣]/.test(q))return globalLang;
  if(/[ぁ-ゖァ-ヺ]/.test(q)&&/(?:とは|って何|どこですか|教えて)(?:ですか)?[?？。!！]*$/.test(q))return 'ja';
  if(!/[ぁ-ゖァ-ヺ]/.test(q)){
    var hant=/^(?:什麼是|請問|哪裡可以)|(?:是什麼|是什麼意思)[?？。!！]*$/.test(q);
    var hans=/^(?:什么是|请问|哪里可以)|(?:是什么意思|是什么)[?？。!！]*$/.test(q);
    if(hant!==hans)return hant?'zh-Hant':'zh-Hans';
  }
  if(/^(?:what is |what does |where can i (?:find|read) )/i.test(q)&&!(/\p{Script=Han}|[ぁ-ゖァ-ヺ]/u.test(q)))return 'en';
  return globalLang;
}
function globalNoMatch(raw){
  var lang=globalRetryLanguage(raw),copy=globalRetryCopy[lang],ui=internationalUI[lang];
  var browse={
    en:'Or browse by cancer type:',
    ja:'がんの種類から探す：',
    'zh-Hans':'也可以按癌种查找：',
    'zh-Hant':'也可依癌別查找：'
  }[lang];
  var catalogs=koreanResourceLink(lang,'/library/faq/',ui[1],false)+
    koreanResourceLink(lang,'/library/first30/',ui[2],false);
  return [{h:'<div lang="'+lang+'" data-apuda-no-match><b>'+esc(copy[0])+'</b><p class="sm">'+esc(ui[5])+'</p>'+
    '<div class="qr global-retry"><button type="button" class="qb" data-edit-search>'+esc(copy[1])+'</button>'+q(copy[2])+q(copy[3])+'</div>'+
    '<p class="sm">'+esc(browse)+'</p><div class="links" data-apuda-browse-catalogs>'+catalogs+'</div></div>'}];
}
function globalAcronym(raw){
  var key=String(raw||'').normalize('NFKC').trim().replace(/[?!。！？]+$/,'').trim();
  var known={aml:'aml',cml:'cml',cup:'cup',pcnsl:'pcnsl'};
  var i=['en','ja','zh-Hans','zh-Hant'].indexOf(globalLang),ui=internationalUI[globalLang];
  if(/^(?:LC\s*(?:[\/,+・·&]\s*)?BC|BC\s*(?:[\/,+・·&]\s*)?LC)$/i.test(key)){
    var lcBcPrompt={en:'Choose the cancer resource you meant:',ja:'お探しのがんを選んでください。','zh-Hans':'请选择要查找的癌症资料：'};
    var pair=['lung','breast'].map(function(id,j){
      var row=internationalCancer.find(function(r){return r[0]===id;});
      var name=row[i+2].split('|')[0];
      return koreanResourceLink(globalLang,'/library/faq/?cancer='+id+'#faq-questions',(j?'BC':'LC')+' · '+name,false);
    }).join('');
    return [{h:'<div lang="'+globalLang+'"><b>'+esc(lcBcPrompt[globalLang])+'</b><p class="sm">'+esc(ui[4])+'</p><div class="links">'+pair+'</div></div>'}];
  }
  var request=key.match(/^([a-z]+)\s+(faq|first 30 days(?: guide)?)$/i)||
    key.match(/^([a-z]+)\s*(のよくある質問|常见问题|の最初の30日(?:ガイド)?|确诊后前30天(?:指南)?)$/i);
  var choiceCommand=key.match(/^(.+?)\s+(faq|first 30 days(?: guide)?)$/i)||
    key.match(/^(.+?)\s*(のよくある質問|常见问题|常見問題|の最初の30日(?:ガイド)?|确诊后前30天(?:指南)?|確診後前30天(?:指南)?)$/i);
  if(choiceCommand){
    var wantsFaq=/^(?:faq|のよくある質問|常见问题|常見問題)$/i.test(choiceCommand[2]);
    // Keep the existing English PC FAQ presentation; add missing localized and guide paths.
    if(!(wantsFaq&&/^pc$/i.test(choiceCommand[1])&&/^faq$/i.test(choiceCommand[2]))){
      var choice=localizedAmbiguousCancerResource(globalLang,choiceCommand[1],wantsFaq);
      if(choice)return choice;
    }
  }
  var shortName=request?request[1]:key;
  var guideFirst=!!(request&&/(?:first 30 days|最初の30日|确诊后前30天)/i.test(request[2]));
  var slug=shortName==='ALL'?'all':Object.hasOwn(known,shortName.toLowerCase())?known[shortName.toLowerCase()]:null;
  if(slug){
    var row=internationalCancer.find(function(r){return r[0]===slug;});
    if(!row)return null;
    var title=row[2+i].split('|')[0];
    var faqLink=koreanResourceLink(globalLang,'/library/faq/?cancer='+slug+'#faq-questions',ui[1],!guideFirst);
    var guideLink=koreanResourceLink(globalLang,'/library/first30/books/'+row[1],ui[2],guideFirst);
    return [{h:'<div lang="'+globalLang+'"><b>'+esc(title)+'</b><p class="sm">'+esc(ui[4])+'</p><div class="links">'+(guideFirst?guideLink+faqLink:faqLink+guideLink)+'</div></div>'}];
  }
  if(!/^pc(?:\s+(?:faq|info))?$/i.test(key))return null;
  var choices={en:['PC can have more than one meaning. Which cancer do you mean?','Pancreatic cancer','Prostate cancer'],ja:['PC は複数の意味を持つ略語です。どちらのがんですか？','膵臓がん','前立腺がん'],'zh-Hans':['PC 可能有多个含义。您想了解哪种癌症？','胰腺癌','前列腺癌']};
  var copy=choices[globalLang];
  if(!copy)return null;
  return [{h:'<div lang="'+globalLang+'"><b>'+esc(copy[0])+'</b><p class="sm">'+esc(ui[4])+'</p><div class="links">'+koreanResourceLink(globalLang,'/library/faq/?cancer=pancreas#faq-questions',copy[1],false)+koreanResourceLink(globalLang,'/library/faq/?cancer=prostate#faq-questions',copy[2],false)+'</div></div>'}];
}
/* Unpublished emergency-priority candidate. Never infer a diagnosis or country. */
function explicitEmergencyReview(raw,allowCare){
  if(!(allowCare&&CTX==='care')&&!/^(home|about|mini|faq|biomarkers|map)$/.test(CTX))return null;
  var q=String(raw||'').normalize('NFKC').toLowerCase().replace(/[’‘]/g,"'");
  if(!q||q.length>400)return null;
  var pageLang=document.documentElement.lang.toLowerCase();
  var kind=/[가-힣]/.test(q)?'ko':/[ぁ-ゖァ-ヺ]/.test(q)?'ja':/\p{Script=Han}/u.test(q)?
    (/^(?:zh-hant|zh-tw|zh-hk)(?:-|$)/.test(pageLang)||/[無體劇發療現頸無靜傷覺暈聲]/.test(q)?'zh-Hant':'zh-Hans'):'en';
  var text={
    ko:'이 증상이 지금 나타나고 있다면 챗봇 답변을 기다리지 말고 현지 응급전화로 즉시 연락하세요. 한국에 있다면 119입니다.',
    en:'If this is happening now, call your local emergency number immediately. Do not wait for a chatbot response.',
    ja:'今この症状がある場合は、チャットの返答を待たず、現地の救急番号にすぐ連絡してください。',
    'zh-Hans':'如果现在有这些症状，请立即拨打当地急救电话，不要等待聊天机器人的回复。',
    'zh-Hant':'如果現在有這些症狀，請立刻撥打當地緊急救護電話，不要等待聊天機器人的回覆。'
  };
  var cn=/^(?:zh-Hans|zh-Hant)$/.test(kind);
  var units=q.split(/[.!?;。！？；]|\b(?:but now|however now)\b|でも今|但現在|但现在|하지만 지금/);
  var isExplicit=units.some(function(s){
    if(kind==='ko'){
      if(/(?:뜻이|뜻\s*$|의미|교육 자료|예시|가이드|작년|지난달|지난주|어제는|지금은 (?:괜찮|없)|(?:증상|통증|출혈|경련)이? 없|가정하면)/.test(s))return false;
      return /(?:숨을?\s*(?:도저히\s*)?못\s*쉬|숨을?\s*쉴\s*수\s*없|갑자기.{0,14}가슴이.{0,7}(?:심하게|너무)\s*아프|갑자기.{0,14}가슴이.{0,7}(?:심하게|너무)\s*아파|심한\s*흉통|갑작스럽고\s*심한\s*가슴\s*통증|피가.{0,9}(?:많이|계속)\s*(?:나고|나는데|나서).{0,12}멈추지\s*않|대량\s*출혈.{0,8}멈추지\s*않|한쪽\s*얼굴.{0,14}(?:처지|쳐지|늘어지|처지고).{0,18}(?:말이\s*어눌|말을\s*못)|의식을\s*잃었|(?:지금|현재).{0,12}경련(?:을)?\s*(?:하고\s*(?:있어요|있습니다|있는 상태)|합니다|중(?:이에요|입니다)))/u.test(s);
    }
    if(kind==='en'){
      if(/\b(?:what (?:is|does|causes)|meaning of|education|guide to|if someone|last (?:year|month|week)|yesterday|no longer|no (?:severe )?(?:chest pain|bleeding|seizure)|not (?:having|bleeding|unconscious)|resolved)\b/.test(s))return false;
      return /\b(?:can(?:not|'t) breathe|unable to breathe|severe chest pain|bleeding (?:heavily|profusely).{0,28}(?:won't|will not) stop|(?:my|his|her) face is drooping.{0,45}(?:slurred speech|speech is.{0,14}slurred)|(?:is|are) unconscious.{0,20}(?:won't|will not) wake|(?:is|are|am) having a seizure (?:right )?now)\b/.test(s);
    }
    if(kind==='ja'){
      if(/とは$|とは何|意味|資料|解説|もしも|昨年|先月|先週|治まりました|意識を失っていません|けいれんしていません/.test(s))return false;
      return /(?:息|呼吸)ができ(?:ない|ず|ません|なくなり)|(?:胸が激しく痛|強い胸の痛み)|(?:ひどく|大量に)出血して?止まりません|出血がひどく止まりません|顔の片側が(?:下が|垂れ).{0,22}ろれつが回りません|意識を失って反応しません|今.{0,6}(?:けいれん|痙攣)しています/.test(s);
    }
    if(cn){
      if(/什[么麼]是|什么意思|什麼意思|科普|卫教|衛教|如果有人|去年|上个月|上個月|上周|上週|已经缓解|已經緩解|没有(?:剧烈胸痛|大量出血|抽搐)|沒有(?:劇烈胸痛|大量出血|抽搐)/.test(s))return false;
      return /无法呼吸|無法呼吸|呼吸不了|喘不[过過][气氣]|[剧劇]烈胸痛|大量出血.{0,10}(?:止不住|停不下[来來])|一[侧側][脸臉].{0,9}下垂.{0,20}(?:说话|說話).{0,8}(?:含糊|不清)|失去意[识識].{0,12}(?:叫不醒|没反应|沒反應)|[现現]在.{0,9}(?:正在)?抽搐/.test(s);
    }
    return false;
  });
  return isExplicit?[{c:'red',h:'<p data-apuda-explicit-emergency="candidate" lang="'+kind+'">'+esc(text[kind])+'</p>'}]:null;
}

/* Separate clearly stated reference questions and past/negated symptoms from
   current reports; never infer that the person is safe. Scope: whole input only. */
function reviewedNonCurrentIntent(raw){
  if(!/^(home|about|mini|faq|biomarkers|map)$/.test(CTX))return null;
  var q=String(raw||'').normalize('NFKC').toLowerCase().replace(/[’‘]/g,"'").trim().replace(/[?？。.!！]+$/,'').trim().replace(/\s+/g,' ');
  if(!q||q.length>180)return null;
  var page=document.documentElement.lang.toLowerCase();
  var lang=null, mode=null;
  if(/^(?:what is|what does) (?:severe chest pain|uncontrolled bleeding)(?: mean)?$/.test(q)){lang='en';mode='learn';}
  else if(/^(?:強い胸の痛み|出血が止まらない状態)(?:とは(?:何ですか)?|の意味|の解説)$/.test(q)){lang='ja';mode='learn';}
  else if(/^(?:심한 흉통|멈추지 않는 출혈)(?:의)? (?:뜻이 궁금해요|뜻|용어 설명)$/.test(q)){lang='ko';mode='learn';}
  else if(/^(?:什[么麼]是)?(?:[剧劇]烈胸痛|大量出血止不住)(?:(?:的)?(?:科普(?:[资資]料)?|[卫衛]教(?:[资資]料)?|是什[么麼]意思))?$/.test(q)&&/什[么麼]|科普|[卫衛]教/.test(q)){
    lang=/[劇麼資衛]/.test(q)||(/^zh-(?:hant|tw|hk)/.test(page)&&!/[剧么资卫]/.test(q))?'zh-Hant':'zh-Hans';mode='learn';
  }else if(/^(?:上个月我|上周我|我上个月|我上周)无法呼吸[, ]*(?:但)?现在(?:已经缓解|没这个症状了|已经恢复了)$/.test(q)){lang='zh-Hans';mode='past';}
  else if(/^(?:上個月我|上週我|我上個月|我上週)無法呼吸[, ]*(?:但)?現在(?:已經緩解|沒這個症狀了|已經恢復了)$/.test(q)){lang='zh-Hant';mode='past';}
  else if(/^(?:가족(?:이|은)|아버지(?:가|는)|어머니(?:가|는)) (?:지금|현재) (?:경련을 하고 있지 않아요|경련은 없어요|경련이 없어요|경련을 하지 않아요)$/.test(q)){lang='ko';mode='negated';}
  if(!lang)return null;
  var learn={
   ko:['지금 증상을 판단하는 대신 일반 참고 자료를 보여드려요. 위급한 증상이 지금 있다면 현지 응급전화에 연락하세요.','미국 국립의학도서관 · 응급 신호 자료 (영어)'],
   en:['This is general information, not an assessment. If severe symptoms are happening now, contact local emergency services.','MedlinePlus: Recognizing medical emergencies'],
   ja:['一般向けの参考資料です。症状の判断はできません。緊急の症状が今ある場合は、現地の救急サービスに連絡してください。','MedlinePlus：緊急時の症状（英語）'],
   'zh-Hans':['这是一般科普资料，不能评估症状。如果现在出现紧急症状，请联系当地急救服务。','MedlinePlus：识别紧急医疗情况（英文）'],
   'zh-Hant':['這是一般衛教資料，不能評估症狀。如果現在出現緊急症狀，請聯絡當地緊急救護服務。','MedlinePlus：辨識醫療緊急狀況（英文）']
  };
  var past={
   'zh-Hans':'您描述的是过去的情况。症状缓解也不能仅凭聊天判断原因；如果之前没有就医，请联系医疗团队讨论。如果现在再次无法呼吸，请立即联系当地急救服务。',
   'zh-Hant':'您描述的是過去的情況。症狀緩解也不能只憑聊天判斷原因；如果之前沒有就醫，請聯絡醫療團隊討論。如果現在再次無法呼吸，請立刻聯絡當地緊急救護服務。'
  };
  var msg=mode==='learn'?learn[lang][0]:mode==='past'?past[lang]:'지금 경련이 없다고 하셨군요. 이 말만으로 상태를 판단할 수는 없어요. 이전에 경련이 있었다면 의료진에게 알리고, 지금 위급한 증상이 있다면 현지 응급전화로 연락하세요.';
  return [{h:'<div data-apuda-non-current="'+mode+'" lang="'+lang+'"><p>'+esc(msg)+'</p>'+
    (mode==='learn'?link('https://medlineplus.gov/ency/article/001927.htm',learn[lang][1],false):'')+'</div>'}];
}

/* Isolated contact guidance; requires a current report and a matching care setting. */
function contextContactReview(raw) {
  if(!/^(home|about|mini|faq|biomarkers|map)$/.test(CTX))return null;
  var q=String(raw||'').normalize('NFKC').toLowerCase().trim().replace(/[’‘]/g,"'");
  if(!q||q.length>250)return null;
  var p=document.documentElement.lang.toLowerCase();
  var lang=/[가-힣]/.test(q)?'ko':/[ぁ-ゖァ-ヺ]/.test(q)?'ja':/\p{Script=Han}/u.test(q)?
      (/^(?:zh-hant|zh-tw|zh-hk)/.test(p)||/[療術瀉潰傷顏發紅樣現臟膿瀝]/.test(q)?'zh-Hant':'zh-Hans'):'en';
  var zh=/^zh-/.test(lang),k=lang==='ko',e=lang==='en';
  // Refuse timing ambiguity and negated target symptoms rather than guessing.
  if(k?/(?:교육|자료|용어|뜻|예시|가정|작년|지난달|지난주|지금은.{0,6}(?:없|괜찮)|(?:설사|통증|기침|숨참|고름|두근거림|출혈)(?:이|은|는|도)?\s*(?:없|아니|안\s*(?:나오|나와|해|나))|나아졌|가라앉)/.test(q):
     e?/\b(?:education(?:al)?|guide|what (?:is|does)|definition|meaning|if someone|last (?:week|month|year)|previously|resolved|used to|(?:no|without) (?:new |any )?(?:diarrhea|abdominal pain|cough|shortness of breath|palpitations|pus)|not (?:coughing|having diarrhea))\b/.test(q):
     zh?/科普|衛教|卫教|資[料訊]|资料|什么是|什麼是|上周|上週|上个月|上個月|去年|已经缓解|已經緩解|没[有在]?(?:腹泻|腹痛|咳嗽|气短|心悸|流脓)|沒[有在]?(?:腹瀉|腹痛|咳嗽|氣短|心悸|流膿)/.test(q):
     /資料|説明|解説|とは|意味|先月|先週|去年|治まりました|(?:下痢|腹痛|せき|咳|息切れ|動悸|膿)(?:は|が)?(?:ありません|出ていません)/.test(q))return null;
  var id=null, type=null;
  var immun=k?/면역\s*항암|면역\s*치료/.test(q):e?/\bimmunotherapy\b|\bimmune checkpoint (?:inhibitor|treatment)\b/.test(q):zh?/免疫治[疗療]/.test(q):/免疫療法|免疫チェックポイント阻害/.test(q);
  var fresh=k?/지금|오늘|새로|생겼|출현/.test(q):e?/\b(?:new|newly|now|today|just started|recently developed)\b/.test(q):zh?/[现現]在|今天|新出[现現]|[刚剛]/.test(q):/今|今日|新た|出始め/.test(q);
  if(immun&&fresh) {
    var breath=k?/숨(?:이|이\s*)?\s*(?:차|찹)|숨참|호흡곤란/.test(q):e?/shortness of breath|new breathlessness|short of breath/.test(q):zh?/气短|氣短|呼吸困[难難]/.test(q):/息切れ|息苦しさ/.test(q);
    if(breath&&(k?/두근거|심계항진/.test(q):e?/palpitations|heart is racing/.test(q):zh?/心悸|心跳很快/.test(q):/動悸|心臓がどきどき/.test(q)))id='CARE-132';
    else if(breath&&(k?/기침/.test(q):e?/\bcough\b|coughing/.test(q):zh?/咳嗽/.test(q):/せき|咳/.test(q)))id='CARE-126';
    else if(k?/설사/.test(q)&&/복통|배가 아파/.test(q):e?/diarrh(?:ea|oea)/.test(q)&&/(?:abdominal|belly|stomach) pain/.test(q):zh?/腹[泻瀉]/.test(q)&&/腹痛|肚子痛/.test(q):/下痢/.test(q)&&/腹痛|お腹が痛/.test(q))id='CARE-125';
    if(id)type='oncology';
  }
  var stoma=k?/장루/.test(q):e?/\b(?:my|the) stoma\b/.test(q):zh?/造口/.test(q):/ストーマ/.test(q);
  if(!id&&stoma){
    if(k?/(?:배출|나오는 게).{0,12}(?:멈추|멈췄|없(?:고|어요))/.test(q)&&/복통|배가 아파/.test(q):
      e?/(?:stopped producing output|no output|output has stopped)/.test(q)&&/abdominal pain|abdomen hurts|belly pain/.test(q):
      zh?/停止排出|[没沒]有排出|停止排便/.test(q)&&/腹痛|肚子痛/.test(q):
      /排出が(?:なくな|止ま)/.test(q)&&/お腹が痛|腹痛/.test(q)){id='CARE-196';type='stoma';}
    else if(k?/(?:평소보다|급격히).{0,10}(?:많|늘|증가)/.test(q)&&/물 같|물처럼|수양/.test(q):
      e?/much (?:higher|more) than usual|higher|increased/.test(q)&&/watery/.test(q):
      zh?/比平[时時]多|[显顯]著增加/.test(q)&&/水[样樣]|水狀/.test(q):
      /(?:いつも|普段)より多/.test(q)&&/水っぽい|水様/.test(q)){id='CARE-197';type='stoma';}
  }
  if(!id&&(k?/수술\s*상처/.test(q)&&/붉|빨갛/.test(q)&&/고름/.test(q):
    e?/\bmy (?:surgical wound|incision)\b/.test(q)&&/\b(?:red|redness)\b/.test(q)&&/\bpus\b/.test(q):
    zh?/手[术術][伤傷]口/.test(q)&&/[发發][红紅]/.test(q)&&/流[脓膿]|有[脓膿]/.test(q):
    /手術の傷/.test(q)&&/赤/.test(q)&&/膿/.test(q))){id='CARE-145';type='surgery';}
  if(!id)return null;
  var words={
   ko:['암 치료팀에 지금 연락하세요.','장루 담당 간호사나 수술팀에 지금 연락하세요.','수술팀에 지금 연락하세요.','이 증상만으로 원인을 판단할 수 없으며, 챗봇 답변을 기다리지 마세요. 지금 심한 호흡곤란이나 의식 저하처럼 위급한 증상이 있다면 현지 응급전화로 연락하세요.'],
   en:['Contact your cancer care team now.','Contact your stoma nurse or surgical team now.','Contact your surgical team now.','This cannot determine the cause. Do not wait for the chatbot. If you have severe difficulty breathing or reduced consciousness now, contact local emergency services.'],
   ja:['今すぐがん治療を担当する医療機関に連絡してください。','今すぐストーマ担当看護師または手術を担当した医療機関に連絡してください。','今すぐ手術を担当した医療機関に連絡してください。','この症状だけでは原因は判断できません。チャットの返答を待たないでください。今、強い呼吸困難や意識の低下がある場合は、現地の救急サービスに連絡してください。'],
   'zh-Hans':['请现在联系您的癌症治疗团队。','请现在联系造口护士或手术团队。','请现在联系您的手术团队。','仅凭这些症状不能判断原因，请不要等待聊天机器人的回复。如果现在有严重呼吸困难或意识下降，请联系当地急救服务。'],
   'zh-Hant':['請現在聯絡您的癌症治療團隊。','請現在聯絡造口護理師或手術團隊。','請現在聯絡您的手術團隊。','僅憑這些症狀無法判斷原因，請不要等待聊天機器人的回覆。如果現在有嚴重呼吸困難或意識下降，請聯絡當地緊急救護服務。']
  }[lang];
  var i=type==='oncology'?0:type==='stoma'?1:2;
  return [{c:'red',h:'<div data-apuda-contact-review="'+id+'" lang="'+lang+'"><b>'+esc(words[i])+'</b><p>'+esc(words[3])+'</p></div>'}];
}

/* Contact guidance only. Do not determine infection, drain thresholds or lab results. */
function surgeryCatheterContactReview(raw){
  if(!/^(home|about|mini|faq|biomarkers|map)$/.test(CTX))return null;
  var q=String(raw||'').normalize('NFKC').toLowerCase().replace(/[’‘]/g,"'").trim();
  if(!q||q.length>240)return null;
  var p=document.documentElement.lang.toLowerCase();
  var l=/[가-힣]/.test(q)?0:/[ぁ-ゖァ-ヺ]/.test(q)?2:/\p{Script=Han}/u.test(q)?
    (!/[静术颜烧后颊现变开围红]/.test(q)&&(/^(?:zh-hant|zh-tw|zh-hk)/.test(p)||/[靜術顏燒後頰現變開圍紅]/.test(q))?4:3):1;
  var patterns=[
   [/(?:교육|자료|가이드|용어|예시|가정|지난달|지난주|작년|(?:열|기침|통증|저림)이?\s*(?:없|아니)|열은\s*(?:없|안 나)|열이\s*나지\s*않|(?:상처|피부).{0,8}(?:안 벌어|벌어지지\s*않)|달라지지\s*않|가라앉)/, /수술(?:하고|\s*후|\s*뒤)|수술\s*(?:상처|배액관)/,/중심정맥(?:관|\s*카테터)/, /붉|빨갛|발적/, /아파|통증/, /(?:벌어졌|열렸|벌어져)/, /배액관|배액/, /양/, /색/, /달라|바뀌|변했/, /(?:열이\s*나|발열(?:이\s*있|이\s*생겼)?|열이\s*났)/, /기침/, /갑상선\s*수술/, /입\s*주위|입술|입가/, /저려|저림|감각이 둔/],
   [/\b(?:education(?:al)?|example|guide|what (?:is|does)|if someone|last (?:week|month|year)|used to|resolved|no (?:fever|cough|pain|tingling)|not (?:painful|open|opened|come apart|changed|coughing|tingling)|normal per)\b/,/after (?:my |the )?(?:\w+ ){0,2}surgery|surgical wound|surgical drain|postoperative|post-op/,/\bmy (?:central line|central venous catheter)\b/,/\bred\b|redness/,/\bpainful\b|\bpain\b|\bhurts\b/,/opened up|come apart|split open|has opened/,/surgical drain|drain fluid/,/\bamount\b|\bvolume\b/,/colou?r/,/changed|different/,/\b(?:have|developed|running) (?:a )?(?:cough and (?:a )?)?fever\b/,/\bcough\b|coughing/,/thyroid (?:removal|surgery)|thyroidectomy/,/my lips|around my mouth|around the lips/,/tingling|numbness|feels? numb/],
   [/資料|説明|解説|とは|もしも|先月|先週|去年|治まりました|(?:発熱|せき|咳|しびれ|痛み)(?:が|は)?ありません|開いていません|量も色も変わっていません/,/手術後|手術の傷|手術のあと|術後/,/中心静脈カテーテル|中心静脈ライン/,/赤く|赤み/,/痛い|痛み/,/傷口が開い|傷が開い|傷口が離れ/,/ドレーン|排液/,/量/,/色/,/変わ|変化/,/熱が出|発熱(?:が|し|を)/,/せき|咳/,/甲状腺の手術|甲状腺手術/,/口の周り|唇/,/しびれ|感覚が鈍/],
   [/科普|衛教|卫教|資[料訊]|资料|如果有人|什么是|什麼是|上周|上週|上个月|上個月|去年|已经缓解|已經緩解|(?:没|沒|无|無)有?(?:发热|發燒|咳嗽|疼痛|麻木)|(?:没有|沒有)[裂]开|(?:没有|沒有)裂開|量和[颜顏]色都[没沒][变變]/,/手[术術][后後]|[术術][后後]|手[术術][伤傷]口/,/中心[静靜]脉|中心靜脈[导導]管/,/[发發][红紅]|[红紅][肿腫]/,/疼痛|痛/,/裂[开開]|口子[开開]了/,/[引排]流/,/量/,/[颜顏]色|色[泽澤]/,/[变變]了|[发發]生[变變]化/,/[发發][热熱燒烧]|体温升高|體溫升高/,/咳嗽/,/甲[状狀]腺手[术術]/,/嘴周|口周|唇周|嘴唇/,/发麻|發麻|麻木/]
  ][l===4?3:l];
  var hit=function(i){return patterns[i].test(q);};
  if(hit(0))return null;
  var key=null;
  if(hit(2)&&hit(3)&&hit(4))key='CARE-014';
  else if(hit(1)){
    if(hit(12)&&hit(13)&&hit(14))key='CARE-211';
    else if(hit(5))key='CARE-146';
    else if(hit(6)&&hit(7)&&hit(8)&&hit(9))key='CARE-154';
    else if(hit(10)&&!/(?:복통|배가 아|배 통증|abdominal pain|belly pain|腹痛|肚子痛|의식|confus|混乱|混亂)/.test(q))key=hit(11)?'CARE-168':'CARE-163';
  }
  if(!key)return null;
  var words=[
    ['암 치료팀에 지금 연락하세요.','수술팀에 지금 연락하세요.','배액관 변화가 퇴원 안내와 다르거나 예상하지 못한 경우 수술팀에 연락하세요.','이 내용만으로 원인을 판단할 수 없어요. 심한 호흡곤란이나 의식 저하가 지금 있다면 현지 응급전화로 연락하세요.'],
    ['Contact your cancer care team now.','Contact your surgical team now.','Contact your surgical team if the drain change is unexpected or differs from your discharge instructions.','This cannot determine the cause. If you have severe trouble breathing or reduced consciousness now, contact local emergency services.'],
    ['今すぐがん治療を担当する医療機関に連絡してください。','今すぐ手術を担当した医療機関に連絡してください。','排液の変化が予想外であったり、退院時の説明と異なったりする場合は、手術を担当した医療機関に連絡してください。','この情報だけでは原因は判断できません。強い呼吸困難や意識の低下が今ある場合は、現地の救急サービスに連絡してください。'],
    ['请现在联系您的癌症治疗团队。','请现在联系您的手术团队。','如果引流变化出乎预料或与出院说明不符，请联系手术团队。','仅凭这些信息无法判断原因。如果现在有严重呼吸困难或意识下降，请联系当地急救服务。'],
    ['請現在聯絡您的癌症治療團隊。','請現在聯絡您的手術團隊。','如果引流變化出乎預期或與出院說明不符，請聯絡手術團隊。','僅憑這些資訊無法判斷原因。如果現在有嚴重呼吸困難或意識下降，請聯絡當地緊急救護服務。']
  ][l], lang=['ko','en','ja','zh-Hans','zh-Hant'][l];
  var drain=key==='CARE-154';
  return [{c:drain?'':'red',h:'<div data-apuda-contact-review="'+key+'" lang="'+lang+'"><b>'+esc(words[key==='CARE-014'?0:drain?2:1])+'</b><p>'+esc(words[3])+'</p></div>'}];
}

/* Scope: clearly ongoing transfusion, or new confusion with infection or after surgery.
   Findings do not diagnose sepsis, classify transfusion reactions or instruct treatment. */
function wardUrgencyReview(raw) {
  if(!/^(home|about|mini|faq|biomarkers|map)$/.test(CTX))return null;
  var q=String(raw||'').normalize('NFKC').toLowerCase().replace(/[’‘]/g,"'").trim();
  if(!q||q.length>240)return null;
  var p=document.documentElement.lang.toLowerCase();
  var l=/[가-힣]/.test(q)?0:/[ぁ-ゖァ-ヺ]/.test(q)?2:/\p{Script=Han}/u.test(q)?
    (!/[输发烧识刚现应]/.test(q)&&(/^(?:zh-hant|zh-tw|zh-hk)/.test(p)||/[輸發燒識剛現應]/.test(q))?4:3):1;
  var patterns=[
   [/(?:교육|자료|가이드|용어|뜻|가정|예시|지난달|지난주|작년|어제|수혈이?\s*끝|이전에는|지금은.{0,5}(?:괜찮|없)|떨리지\s*않|오한이?\s*없|혼란스럽지\s*않|혼란이\s*없|감염이\s*없)/,
    /수혈\s*(?:중|받는 중|하고 있)/, /떨려|떨리|떨고|오한|숨참|두드러기/,
    /감염(?:이|을|된|에|으로| 진단)/, /열이\s*(?:나|났)|발열|고열/, /(?:갑자기|새로|지금).{0,24}(?:혼란|헷갈|의식이 흐)|정신이\s*혼란스러/],
   [/\b(?:education(?:al)?|guide|example|what (?:is|does)|definition|meaning of|if someone|last (?:week|month|year)|yesterday|used to|resolved|no longer|no (?:new )?(?:confusion|shaking|chills|infection)|not (?:shaking|confused))\b/,
    /\bduring (?:a |my |the )?(?:blood )?transfusion\b|\b(?:am|i'm|is) (?:currently )?(?:getting|receiving) (?:a |my |the )?(?:blood )?transfusion\b/, /\bshaking\b|\bchills\b|shivering|new hives|shortness of breath/,
    /\binfection\b|\binfected\b/, /\bfever\b|temperature is high/, /new confusion|(?:suddenly|now) (?:very )?(?:confused|disoriented)|(?:become|became) (?:very )?(?:confused|disoriented)/],
   [/資料|解説|説明|例文|とは|もしも|先月|先週|去年|昨日|治まりました|(?:悪寒|震え|混乱)(?:が|は)?ありません|震えていません|混乱していません|感染(?:症)?(?:は|が)ありません/,
    /輸血中|輸血を受けてい/,/震え|悪寒|じんましん|息切れ/,
    /感染(?:症|して|があ)/,/発熱|熱が/,/(?:急に|新たに|今).{0,12}(?:混乱|もうろう)|突然.{0,12}混乱/],
   [/科普|衛教|卫教|資料|资料|意思|如果有人|什么是|什麼是|上周|上週|上个月|上個月|去年|昨天|已经缓解|已經緩解|(?:没|沒)有(?:发抖|發抖|寒战|寒顫|意识混乱|意識混亂|感染)/,
    /[输輸]血(?:时|時|中|期间|期間)|正在[输輸]血/, /[发發]抖|寒[战顫]|[荨蕁]麻疹|[气氣]短/,
    /(?:有|出现|出現|确诊|確診)感染|感染后|感染後/,/[发發][热熱烧燒]|高[热熱]/,/(?:突然|新出[现現]).{0,16}(?:意[识識]混[乱亂]|神志不清)/]
  ][l===4?3:l], r=function(i){return patterns[i].test(q);};
  if(r(0))return null;
  var post=[/수술\s*(?:후|뒤)|수술한\s*(?:가족|환자|아버지|어머니)/,/after (?:my |the |their )?(?:\w+ ){0,2}surgery|post-?op(?:eratively)?/,/手術後|術後/,/手[术術][后後]|[术術][后後]/][l===4?3:l].test(q);
  var transfusing=r(1)&&r(2), infected=r(3)&&r(5), postMental=post&&r(5);
  if(!transfusing&&!infected&&!postMental)return null;
  var a=[
    ['지금 수혈 중이라면 곁에 있는 의료진에게 즉시 알려주세요. 챗봇 답변을 기다리지 마세요.','갑자기 혼란스러워지거나 의식이 흐려졌다면 즉시 응급 평가가 필요합니다. 병원에 있다면 곁에 있는 의료진에게 바로 알리고, 그 밖의 장소라면 현지 응급전화로 연락하세요. 챗봇은 원인을 판단할 수 없어요.'],
    ['If the transfusion is happening now, tell the nurse or clinician with you immediately. Do not wait for the chatbot.','Sudden confusion or a new change in alertness needs immediate medical evaluation. Alert staff right away if you are in a care facility. Elsewhere, call your local emergency number. This is not a diagnosis.'],
    ['輸血中でしたら、その場の医師や看護師にすぐ知らせてください。チャットの返答を待たないでください。','急に混乱したり意識がぼんやりしたりした場合は、すぐに救急での評価が必要です。医療機関にいる場合は職員に直ちに知らせ、それ以外では現地の救急番号に連絡してください。ここで原因は判断できません。'],
    ['如果现在正在输血，请立即告诉身边的护士或医生，不要等待聊天机器人的回复。','突然出现意识混乱或清醒程度下降时，需要立即接受紧急医疗评估。若在医疗机构，请立即告知医护人员；否则请拨打当地急救电话。聊天不能判断病因。'],
    ['如果現在正在輸血，請立即告知身邊的護理師或醫師，不要等待聊天機器人的回覆。','突然出現意識混亂或清醒程度下降時，需要立即接受緊急醫療評估。若在醫療機構，請立即告知醫護人員；否則請撥打當地緊急救護電話。聊天無法判斷病因。']
  ][l];
  var severe=[
    '지금 숨쉬기 매우 어렵거나 의식이 떨어지고 주변에 의료진이 없다면 현지 응급전화로 즉시 연락하세요.',
    'If breathing is very difficult or alertness is reduced and medical staff are not with you, call your local emergency number now.',
    '強い呼吸困難や意識の低下があり、そばに医療従事者がいない場合は、すぐに現地の救急番号に連絡してください。',
    '如果现在严重呼吸困难或意识下降，且身边没有医护人员，请立即拨打当地急救电话。',
    '如果現在嚴重呼吸困難或意識下降，而且身邊沒有醫護人員，請立刻撥打當地緊急救護電話。'
  ][l], lang=['ko','en','ja','zh-Hans','zh-Hant'][l];
  var id=transfusing?'CARE-012':infected?'CARE-013':'CARE-174';
  return [{c:'red',h:'<div data-apuda-contact-review="'+id+'" lang="'+lang+'"><b>'+esc(a[transfusing?0:1])+'</b>'+(transfusing?'<p>'+esc(severe)+'</p>':'')+'</div>'}];
}

/* Unpublished contact guidance. Distinguish the site reported without diagnosing a source. */
function bleedingSiteReview(raw){
  if(!/^(home|about|mini|faq|biomarkers|map)$/.test(CTX))return null;
  var q=String(raw||'').normalize('NFKC').toLowerCase().replace(/[’‘]/g,"'").trim();
  if(!q||q.length>220)return null;
  var p=document.documentElement.lang.toLowerCase();
  var l=/[가-힣]/.test(q)?0:/[ぁ-ゖァ-ヺ]/.test(q)?2:/\p{Script=Han}/u.test(q)?
       (!/[刚发现带里红样这]/.test(q)&&(/^(?:zh-hant|zh-tw|zh-hk)/.test(p)||/[剛發現帶裡紅樣這]/.test(q))?4:3):1;
  // Educational, negated or historical phrases do not enter the new contact path.
  var phrase=[
    [/교육|자료|가이드|뜻|용어|예시|가정|작년|지난달|지난주|예전에|지금은.{0,8}(?:없|괜찮)|피가\s*(?:없|안 나|나오지\s*않)|피를\s*토하지\s*않/,
     /(?:방금|오늘|지금|갑자기).{0,8}피를\s*토했|피를\s*토하고\s*있/,/(?:기침|가래).{0,18}피가.{0,7}(?:나왔|나와|섞)/,/(?:갑자기|오늘|지금).{0,12}검고\s*끈적.{0,6}변|검고\s*끈적한\s*변이\s*나왔/,/소변에.{0,8}피가.{0,8}(?:섞|보였|나왔|나와)/,/(?:대변|변)에.{0,12}피가.{0,8}(?:보였|섞였|나왔|나와)/],
    [/\b(?:education(?:al)?|guide|example|what (?:is|does)|meaning of|if (?:someone|you) were|last (?:week|month|year)|years ago|used to|never|no longer|no blood|did not|didn't|not (?:vomiting|coughing|bleeding))\b/,
     /\b(?:i|my (?:mother|father|partner)) (?:just vomited|am vomiting|is vomiting|vomited) blood\b/, /\b(?:i|my (?:mother|father|partner)) (?:coughed up|am coughing up|is coughing up) blood\b/,
     /\b(?:i|my (?:mother|father|partner)) (?:suddenly |just )?(?:passed|noticed|saw) (?:a )?black[ ,]+tarry stools?\b/, /\bi (?:noticed|saw|found|have) (?:some |red )?blood in my urine\b/, /\bi (?:noticed|saw|found|have) (?:some |red )?blood in my stool\b/],
    [/資料|説明|解説|とは|例文|もしも|去年|先月|先週|以前|治まりました|血が出ていません|血を吐いていません|血は混じっていません/,
     /(?:先ほど|今|たった今).{0,5}血を吐(?:きました|いています)/,/(?:せき|咳).{0,20}血が(?:出|混じ)/,/(?:急に|今|今日).{0,7}黒く.{0,9}タール状の便が出/,/尿に血が混じってい(?:ました|ます)|尿に血が混じりました/,/便に赤い血が混じってい(?:ました|ます)|便に血が混じりました/],
    [/科普|衛教|卫教|資[料訊]|资料|意思|什么是|什麼是|假如|上周|上週|上个月|上個月|去年|已[经經]停止|[没沒]有(?:吐血|咳血|血尿|便血|排出黑便)|[没沒]有[发發][现現].{0,9}(?:有血|[带帶]血)/,
     /(?:[刚剛][刚剛]|[现現]在|正在).{0,5}吐血/, /(?:今天|[刚剛][刚剛]|[现現]在).{0,6}咳(?:出了血|血|出血)/,/(?:突然|今天|[刚剛][刚剛]).{0,8}排出黑色柏油[样樣]大便/,/(?:[发發][现現]|看到).{0,12}尿[里裡液中]有血/, /(?:[发發][现現]|看到).{0,12}(?:大便|粪便|糞便)[带帶]血/]
  ][l===4?3:l];
  if(phrase[0].test(q))return null;
  var which=phrase.findIndex(function(re,i){return i>0&&re.test(q);});
  if(which<1)return null;
  var ids=[null,'CARE-026','CARE-028','CARE-025','CARE-027','CARE-024'];
  var msg=[
   ['지금 피를 토했다면 즉시 응급 진료를 받으세요.','기침할 때 피가 나왔다면 바로 의료진에게 연락해 빠르게 진료받으세요.','검고 끈적한 변이 갑자기 나왔다면 지금 의료진에게 연락해 빠르게 진료받으세요.','소변에 피가 보였다면 소량이어도 오늘 의료진에게 연락해 진료받으세요.','대변에 피가 보였다면 오늘 담당 의료진에 연락해 진료받으세요.','원인을 판단하는 답변은 아니에요. 피가 많이 나거나 멈추지 않거나, 숨쉬기 어렵거나 가슴이 아프거나 쓰러질 것 같으면 현지 응급전화에 즉시 연락하세요.'],
   ['If you just vomited blood, seek emergency medical care now.','If you coughed up blood, contact a healthcare professional now for urgent assessment.','If you recently passed a black, tarry stool, contact a healthcare professional now for urgent assessment.','If you saw blood in your urine, contact a healthcare professional today, even if it was only a small amount.','If you saw blood in your stool, contact your healthcare team today to be assessed.','This cannot determine the cause. If bleeding is heavy or does not stop, or you have trouble breathing, chest pain, or feel faint, call your local emergency number immediately.'],
   ['今、血を吐いた場合は直ちに救急医療を受けてください。','せきと一緒に血が出た場合は、すぐに医療機関へ連絡して早めに診察を受けてください。','黒く粘つくタール状の便が急に出た場合は、すぐに医療機関へ連絡して早めに診察を受けてください。','尿に血が混じった場合は、少量でも今日中に医療機関へ連絡してください。','便に血が混じった場合は、今日中に医療機関へ連絡してください。','この情報だけでは原因は判断できません。大量の出血、止まらない出血、呼吸困難、胸痛、失神しそうな場合は、現地の救急番号にすぐ連絡してください。'],
   ['如果刚刚吐血，请立即就医接受急诊评估。','如果咳出血，请现在联系医务人员，尽快接受评估。','如果突然排出黑色柏油样大便，请现在联系医务人员，尽快接受评估。','如果尿中有血，即使量少，也请今天联系医务人员。','如果大便带血，请今天联系医务人员。','不能仅凭这些描述判断原因。如果大量出血、出血不止、呼吸困难、胸痛或感觉快要晕倒，请立即拨打当地急救电话。'],
   ['如果剛剛吐血，請立即就醫接受急診評估。','如果咳出血，請現在聯絡醫護人員，儘快接受評估。','如果突然排出黑色柏油樣大便，請現在聯絡醫護人員，儘快接受評估。','如果尿中有血，即使量少，也請今天聯絡醫護人員。','如果大便帶血，請今天聯絡醫護人員。','不能僅憑這些描述判斷原因。如果大量出血、出血不止、呼吸困難、胸痛或感覺快要暈倒，請立刻撥打當地緊急救護電話。']
  ][l], lang=['ko','en','ja','zh-Hans','zh-Hant'][l];
  return [{c:which<=3?'red':'',h:'<div data-apuda-contact-review="'+ids[which]+'" lang="'+lang+'"><b>'+esc(msg[which-1])+'</b><p>'+esc(msg[5])+'</p></div>'}];
}

/* Review candidate: contact guidance, not diagnosis or remote severity assessment. */
function stripStandaloneChestDenial(raw){
  return String(raw||'').split(/([.!?;。！？；])/).map(function(clause){
    return /^(?:지금\s*)?(?:가슴\s*통증|흉통)(?:은|이)?\s*없(?:어요|습니다)$/.test(clause.trim())?'':clause;
  }).join('');
}
function complexSignsReview(raw){
  if(!/^(home|about|mini|faq|biomarkers|map)$/.test(CTX))return null;
  var q=String(raw||'').normalize('NFKC').toLowerCase().replace(/[’‘]/g,"'").trim();
  if(!q||q.length>220)return null;
  var p=document.documentElement.lang.toLowerCase();
  var l=/[가-힣]/.test(q)?0:/[ぁ-ゖァ-ヺ]/.test(q)?2:/\p{Script=Han}/u.test(q)?
    (!/[稳发刚现肿呕视后]/.test(q)&&(/^(?:zh-hant|zh-tw|zh-hk)/.test(p)||/[穩發剛現腫嘔視後隻]/.test(q))?4:3):1;
  var rr=[
    [/교육|자료|가이드|뜻|용어|예시|가정|지난달|지난주|작년|가라앉|지금은.{0,8}(?:없|괜찮)|(?:통증|물집|구토|붓기|시야 변화)(?:은|이|가)?\s*없|갑자기.{0,9}(?:않았|않아요)/, /갑자기|새로|급격|방금/, /한\s*쪽\s*다리|다리\s*한쪽/, /붓|부었|부종/, /아파|아프|통증/, /(?:계속|자꾸|반복).{0,8}(?:토|구토)/, /(?:물|수분|음료).{0,8}못\s*마시|마시면.{0,8}토/, /소변(?:이|량이)?\s*(?:줄|감소)|소변을\s*덜/, /(?:피부|살갗).{0,8}물집|피부에 물집/, /(?:넓게|광범위|여러 부위).{0,8}벗겨/, /(?:걷|걸을|걸음).{0,12}(?:휘청|균형.{0,6}잃)|걸을 수 없/, /시야가?.{0,8}흐려|눈.{0,12}잘 안 보/, /숨(?:이|이\s*)?\s*(?:차|찹)|숨참|가슴이.{0,6}아파|흉통/],
    [/\b(?:education(?:al)?|example|guide|what (?:is|does)|meaning of|if someone|last (?:week|month|year)|yesterday|used to|resolved|no longer|not (?:unsteady|blistering|peeling|vomiting)|no (?:new )?(?:swelling|pain|blurred vision))\b/,
      /\b(?:sudden(?:ly)?|just|new|newly)\b/,/\bone (?:of my legs|leg)\b|\bsingle leg\b|\bmy (?:left|right) leg\b/,/\bswollen\b|\bswelling\b/,/\bpainful\b|\bpain\b|\bhurts\b/,/keep vomiting|vomiting repeatedly|repeated vomiting|cannot stop vomiting/,/can(?:not|'t) (?:drink|keep (?:water|fluids|liquids) down)|unable to (?:drink|keep (?:water|fluids|liquids) down)/,/urinating less|less urine|reduced urine/,
      /skin.{0,35}blister|blisters.{0,10}skin/,/peeling.{0,15}(?:over )?(?:a )?(?:large area|widespread)|(?:widespread|large area).{0,10}peeling/,/unsteady when walking|trouble walking|cannot walk|loss of balance|lost my balance/,/vision.{0,35}(?:blurry|blurred)|(?:blurred|blurry) vision|suddenly cannot see/,/short of breath|shortness of breath|chest pain/],
    [/資料|説明|解説|例文|とは|もしも|先月|先週|去年|昨日|治まりました|(?:痛み|腫れ|水ぶくれ|嘔吐)(?:が|は)?ありません|ふらついていません|かすんでいません/,
      /急に|急な|突然|今さっき|新たに/,/片脚|片足|片側の脚/,/腫れ|腫れ上が/,/痛い|痛み/,/嘔吐が続|繰り返し吐/,/水が飲めず|水分が取れない|水分を取れず|水も飲めない/,/尿(?:量)?も?が?(?:減|少な)/,/水ぶくれ|水疱/,/皮膚が広くむけ|広い範囲.{0,8}皮膚.{0,8}むけ/,/歩くとふらつ|歩けなく|歩くのが難|バランスを崩/,/目がかす|視界がかす|見えにくく|視力が落/,/息切れ|息苦し|胸が痛|胸の痛み/],
    [/科普|衛教|卫教|資[料訊]|资料|什么意思|什麼意思|如果有人|什么是|什麼是|上周|上週|上个月|上個月|去年|昨天|已[经經]缓解|已經緩解|(?:没|沒)有(?:[肿腫]痛|疼痛|腿痛|水[疱泡]|[视視]力模糊|腹痛|[呕嘔]吐)/,
      /突然|[刚剛](?:[刚剛]|出[现現])|新出[现現]/,/一[条條]腿|一[侧側]腿|[单單][侧側].{0,4}腿/,/[肿腫]/,/痛/,/一直[呕嘔]吐|反[复覆][呕嘔]吐/ ,/[喝飲饮]不下水|不能喝水|喝水后就吐|喝水後就吐/,/尿量[减減]少|尿[变變]少/,
      /起水[疱泡]|[长長]了水[疱泡]/,/大面[积積]脱皮|大面積脫皮|大[片範].{0,5}脱皮|大片脫皮/,/走路不[稳穩]|[难難]以行走|失去平衡/,/[视視]力模糊|[视視][线線]模糊|看不清楚|突然看不清/,/胸痛|胸口痛|[气氣]短|呼吸困[难難]/]
  ][l===4?3:l];
  var hit=function(i){return rr[i].test(q);};
  var localNegation=l===0?stripStandaloneChestDenial(q):l===2?q.replace(/胸の痛み(?:は|が)?ありません/g,' '):q;
  if(rr[0].test(localNegation))return null;
  var legOnly=q.replace([/가슴이.{0,6}아파(?:요)?|가슴\s*통증|흉통/g,/chest pain/g,/胸の痛み|胸が痛い/g,/胸痛|胸口痛/g][l===4?3:l],' ');
  var key='',kind=-1;
  if(hit(1)&&hit(10)){key='CARE-088';kind=1;}
  else if(hit(1)&&hit(11)){key='CARE-098';kind=2;}
  else if(hit(8)&&hit(9)){key='CARE-083';kind=3;}
  else if(hit(1)&&rr[2].test(legOnly)&&rr[3].test(legOnly)&&rr[4].test(legOnly)){
    key='CARE-029';
    var neg=[
      /(?:가슴\s*통증|흉통|숨참|호흡곤란)(?:은|이|가)?\s*없|숨이\s*차지\s*않|가슴이\s*아프지\s*않/g,
      /\b(?:no|without) (?:any )?(?:chest pain|shortness of breath)\b|\bnot short of breath\b/g,
      /(?:胸の痛み|胸痛|息切れ)(?:は|が)?ありません|胸は痛くありません/g,
      /(?:没|沒|无|無)有?(?:胸痛|胸口痛|[气氣]短|呼吸困[难難])/g
    ][l===4?3:l];
    kind=rr[12].test(q.replace(neg,' '))?4:0;
  }
  else if(hit(5)&&hit(6)&&hit(7)){key='CARE-065';kind=5;}
  if(!key)return null;
  var words=[
    ['한쪽 다리가 새로 붓고 아프다면 지금 의료진에게 연락해 빠르게 진료받으세요.','갑자기 걷기 어렵거나 균형을 잃었다면 현지 응급전화에 즉시 연락하세요.','시야나 시력이 갑자기 달라졌다면 현지 응급전화에 즉시 연락하세요.','물집과 넓은 부위의 피부 벗겨짐이 함께 있다면 즉시 응급 진료를 받으세요.','한쪽 다리의 붓기·통증과 숨참 또는 가슴통증이 함께 있다면 현지 응급전화에 즉시 연락하세요.','구토가 계속돼 물을 마실 수 없고 소변이 줄었다면 지금 의료진에게 연락해 빠르게 진료받으세요.','챗봇이 원인을 판단할 수는 없어요. 위급하면 답변을 더 기다리지 마세요.'],
    ['If one leg is newly swollen and painful, contact a healthcare professional now for urgent assessment.','If trouble walking or loss of balance started suddenly, call your local emergency number immediately.','If your vision changed suddenly, call your local emergency number immediately.','If blistering and widespread skin peeling are happening together, seek emergency medical care now.','If swelling and pain in one leg occur with shortness of breath or chest pain, call your local emergency number immediately.','If you keep vomiting, cannot keep fluids down, and are urinating less, contact a healthcare professional now for urgent assessment.','This cannot determine the cause. If it is urgent, do not wait for another chatbot reply.'],
    ['片脚が新たに腫れて痛む場合は、すぐに医療機関へ連絡し、早めに診察を受けてください。','急に歩きにくくなったり、バランスを崩したりした場合は、すぐに現地の救急番号に連絡してください。','見え方が急に変わった場合は、現地の救急番号にすぐ連絡してください。','水ぶくれと広い範囲の皮膚の剥がれがある場合は、すぐに救急医療を受けてください。','片脚の腫れと痛みに息切れや胸の痛みが伴う場合は、現地の救急番号にすぐ連絡してください。','嘔吐が続いて水分が取れず尿が減っている場合は、すぐに医療機関へ連絡してください。','ここでは原因は判断できません。緊急の場合はチャットの返答を待たないでください。'],
    ['如果一条腿新出现肿痛，请现在联系医务人员，尽快接受评估。','如果突然难以行走或失去平衡，请立刻拨打当地急救电话。','如果视力突然发生变化，请立刻拨打当地急救电话。','如果出现水疱并伴大面积脱皮，请立即接受急诊评估。','如果一侧腿肿痛且伴有气短或胸痛，请立刻拨打当地急救电话。','如果一直呕吐、喝不下水且尿量减少，请现在联系医务人员，尽快接受评估。','聊天不能判断原因。情况紧急时，不要等待下一条回复。'],
    ['如果一條腿新出現腫痛，請現在聯絡醫護人員，儘快接受評估。','如果突然難以行走或失去平衡，請立刻撥打當地緊急救護電話。','如果視力突然發生變化，請立刻撥打當地緊急救護電話。','如果出現水泡並伴大面積脫皮，請立即接受急診評估。','如果一側腿腫痛且伴有氣短或胸痛，請立刻撥打當地緊急救護電話。','如果一直嘔吐、喝不下水而且尿量減少，請現在聯絡醫護人員，儘快接受評估。','聊天無法判斷原因。情況緊急時，不要等待下一則回覆。']
  ][l], lang=['ko','en','ja','zh-Hans','zh-Hant'][l];
  return [{c:'red',h:'<div data-apuda-contact-review="'+key+'" lang="'+lang+'"><b>'+esc(words[kind])+'</b><p>'+esc(words[6])+'</p></div>'}];
}

/* Explicit postoperative/after-treatment contact guidance only. No diagnoses or home procedures. */
function finalTreatmentContextReview(raw){
 var q=String(raw||'').normalize('NFKC').toLowerCase().replace(/[’‘]/g,"'").trim();
 if(!q||q.length>240||!/^(home|about|mini|faq|biomarkers|map)$/.test(CTX))return null;
 var p=document.documentElement.lang.toLowerCase();
 var l=/[가-힣]/.test(q)?0:/[ぁ-ゖァ-ヺ]/.test(q)?2:/\p{Script=Han}/u.test(q)?
    (!/[疗术发肠呕气变颜]/.test(q)&&(/^(?:zh-hant|zh-tw|zh-hk)/.test(p)||/[療術發腸嘔氣變顏]/.test(q))?4:3):1;
 var rows=[
  [/교육|자료|가이드|뜻|용어|예시|가정|지난달|지난주|작년|가라앉|평소와 같|(?:복통|열|구토|기침|숨참)(?:이|은|도)?\s*(?:없|안 나)|색이.{0,8}변하지\s*않/,
   /(?:가슴|흉부).{0,7}방사선\s*치료\s*(?:뒤|후)/,/마른\s*기침|기침/,/숨참|숨이\s*차/,
   /수술\s*(?:후|뒤)|수술하고/,/배가\s*(?:붓|부풀)|복부\s*팽만/,/토하|구토|토해/,/가스(?:도|가)?\s*(?:안\s*나|나오지\s*않)|방귀(?:도|가)?\s*안\s*나/,
   /장\s*수술/,/(?:배\s*통증|복통|배가\s*아).{0,10}(?:심해|악화|더\s*심)/,/열이\s*(?:나|났)|발열/,
   /소변이\s*마려운데.{0,8}안\s*나|소변을\s*보려는데.{0,8}안\s*나|소변이\s*전혀\s*안\s*나/,
   /장루(?:의)?\s*색/,/평소와\s*달리.{0,12}어두워|새로.{0,10}(?:검게|보라색|어두워)|검게\s*변/],
  [/\b(?:education(?:al)?|guide|example|what (?:is|does)|meaning of|if someone|last (?:week|month|year)|yesterday|used to|resolved|same as usual|(?:no|without) (?:a |any )?(?:fever|cough|pain|vomiting|bloating|color change)|not (?:vomiting|coughing))\b/,
   /after (?:my )?chest radiation|after (?:my )?radiotherapy to (?:the |my )?chest/,/\bcough\b/,/shortness of breath|short of breath|breathlessness/,
   /after (?:my |the )?(?:\w+ ){0,2}surgery|postoperative|post-op/,/abdomen is swollen|abdominal bloating|bloated abdomen|abdominal swelling/,/am vomiting|is vomiting|keep vomiting|have been vomiting/,/can(?:not|'t) pass gas|unable to pass gas|passing no gas/,
   /bowel surgery|colon surgery|bowel resection/,/abdominal pain.{0,14}(?:getting worse|worsening)|worsening abdominal pain/,/\b(?:have|developed) (?:a )?fever\b/,
   /need to urinate but can(?:not|'t)|can(?:not|'t) urinate at all|unable to urinate at all|cannot pass any urine/,
   /\bmy stoma\b/,/has become darker than usual|turned (?:purple|dark|black|blue)|is now (?:darker|purple|black|blue)/],
  [/資料|解説|説明|とは|例文|もしも|先月|先週|去年|昨日|治まりました|(?:腹痛|発熱|せき|咳|息切れ)(?:が|は)?ありません|いつもと同じ色/,
   /胸部.{0,10}放射線治療後|胸(?:の|への)放射線治療後/,/せき|咳/,/息切れ|息苦しさ/,
   /手術後|術後/,/お腹が張り|腹部膨満/,/吐いて|嘔吐/,/ガス(?:も|が)?出ません|おならが出ません/,
   /腸の手術|腸の切除/,/腹痛が(?:強くな|悪化)|お腹の痛みが強くな/,/熱(?:も|が)出|発熱し/,
   /尿意はあるのに尿が出ません|尿意があるのに排尿できません|尿が全く出ません/,
   /ストーマの色/,/いつもより暗く|黒くなり|紫色になり/],
  [/科普|衛教|卫教|資[料訊]|资料|什么意思|什麼意思|如果有人|什么是|什麼是|上周|上週|上个月|上個月|去年|昨天|已[经經]缓解|已經緩解|(?:没|沒)有(?:腹痛|[发發][热熱烧燒]|咳嗽|[气氣]短|[呕嘔]吐)|[颜顏]色.{0,6}[没沒][变變]/,
   /胸部(?:放[疗療]|放射治[疗療])后|胸部(?:放[疗療]|放射治[疗療])後/,/[干乾]咳|咳嗽/,/[气氣]短|呼吸困[难難]/,
   /手[术術][后後]|[术術][后後]/, /腹[胀脹]|肚子[胀脹]/,/[呕嘔]吐/,/不排[气氣]|[没沒]有排[气氣]|放不出屁/,
   /[肠腸]道手[术術]|[肠腸]切除/,/腹痛加重|肚子[疼痛].{0,8}加重/,/[发發][热熱烧燒]/,
   /想排尿.{0,8}尿不出[来來]|有尿意.{0,8}(?:排不出|尿不出)|完全无法排尿|完全無法排尿/,
   /造口[颜顏]色/,/比平[时時][变變]暗|[变變]得比平[时時]暗|[变變]黑|[变變]成紫色/]
 ][l===4?3:l];
 var H=function(i){return rows[i].test(q);};
 if(H(0))return null;
 var kind=-1;
 if(H(4)&&H(5)&&H(6)&&H(7))kind=1;
 else if(H(4)&&H(11))kind=3;
 else if(H(4)&&H(8)&&H(9)&&H(10))kind=2;
 else if(H(1)&&H(2)&&H(3))kind=0;
 else if(H(12)&&H(13))kind=4;
 if(kind<0)return null;
 var words=[
  ['흉부 방사선 치료 뒤 새 기침과 숨참이 함께 생겼다면 방사선 치료팀이나 암 치료팀에 지금 연락하세요.','수술 뒤 배가 붓고 구토하면서 가스도 나오지 않는다면 즉시 응급 진료를 받으세요.','장 수술 뒤 복통이 심해지고 열이 난다면 수술팀에 지금 연락하세요.','수술 뒤 소변이 마려운데 전혀 나오지 않는다면 즉시 응급 진료를 받으세요.','장루 자체 색이 평소보다 어두워졌다면 장루 담당 간호사나 수술팀에 지금 연락하세요.','원인은 여기서 판단할 수 없어요. 심하게 숨이 차거나 의식이 떨어지면 챗봇을 기다리지 말고 현지 응급전화에 연락하세요.'],
  ['If you developed a new cough and shortness of breath after radiation to the chest, contact your radiation or cancer care team now.','If your abdomen is swollen and you are vomiting and unable to pass gas after surgery, seek emergency medical care now.','If abdominal pain is worsening and you have a fever after bowel surgery, contact your surgical team now.','If you are suddenly unable to pass any urine after surgery despite needing to go, seek emergency medical care now.','If the stoma itself has turned darker than usual, contact your stoma nurse or surgical team now.','This cannot determine the cause. If breathing is very difficult or alertness is reduced, call your local emergency number instead of waiting for the chatbot.'],
  ['胸部の放射線治療後に新たなせきと息切れが出た場合は、今すぐ放射線治療またはがん治療を担当する医療機関へ連絡してください。','手術後にお腹が張り、吐いてガスも出ない場合は、直ちに救急医療を受けてください。','腸の手術後に腹痛が強くなり発熱がある場合は、今すぐ手術を担当した医療機関に連絡してください。','手術後に尿意があるのに尿が全く出ない場合は、すぐに救急医療を受けてください。','ストーマ自体がいつもより暗い色になった場合は、今すぐストーマ担当看護師または手術を担当した医療機関に連絡してください。','ここでは原因は判断できません。強い呼吸困難や意識の低下がある場合は、チャットを待たず、現地の救急番号へ連絡してください。'],
  ['胸部放疗后如果新出现咳嗽和气短，请现在联系放疗或癌症治疗团队。','手术后如果腹胀、呕吐且无法排气，请立即接受急诊评估。','肠道手术后如果腹痛加重并发热，请现在联系手术团队。','手术后如果有尿意但完全无法排尿，请立即接受急诊评估。','如果造口本身颜色变得比平时更暗，请现在联系造口护士或手术团队。','聊天不能判断原因。如有严重呼吸困难或意识下降，请立即拨打当地急救电话，不要等待回复。'],
  ['胸部放療後如果新出現咳嗽和氣短，請現在聯絡放療或癌症治療團隊。','手術後如果腹脹、嘔吐而且無法排氣，請立即接受急診評估。','腸道手術後如果腹痛加重並發燒，請現在聯絡手術團隊。','手術後如果有尿意但完全無法排尿，請立即接受急診評估。','如果造口本身顏色比平時更暗，請現在聯絡造口護理師或手術團隊。','聊天無法判斷原因。如有嚴重呼吸困難或意識下降，請立即撥打當地緊急救護電話，不要等待回覆。']
 ][l];
 var lang=['ko','en','ja','zh-Hans','zh-Hant'][l], key=['CARE-140','CARE-169','CARE-170','CARE-172','CARE-195'][kind];
 return [{c:'red',h:'<div data-apuda-contact-review="'+key+'" lang="'+lang+'"><b>'+esc(words[kind])+'</b><p>'+esc(words[5])+'</p></div>'}];
}

// Care is a navigation-only context. Keep its choices, replies and links
// here so the oncology, patient notebook, pet and farm contexts are unchanged.
function careScopedReply(raw){
  var s=String(raw||'').normalize('NFKC').trim().toLowerCase().replace(/[’‘]/g,"'");
  var en=/[a-z]/.test(s)&&!/[가-힣ぁ-ゖァ-ヺ\p{Script=Han}]/u.test(s);
  var hosp='/care/#nearbyHospital', vaccine='/care/vaccine/#modes', check='/care/check/', disease='/care/disease/';
  var kdca='https://nip.kdca.go.kr/';
  function button(url,label,primary){return link(url,label,primary);}
  function list(entries){return '<div class="links">'+entries.map(function(x,i){return button(x[0],x[1],i===0);}).join('')+'</div>';}
  function result(type,body,entries,red){
    return [{c:red?'red':'',h:'<div data-apuda-care-route="'+type+'" lang="'+(en?'en':'ko')+'">'+body+(entries?list(entries):'')+'</div>'}];
  }
  var units=s.replace(/(궁금한데|괜찮았는데)(?=\s*(?:[가-힣]{1,10}(?:이|가|은|는)\s+)?(?:지금|현재|방금|갑자기))/g,"$1. ").replace(/없(?:지만|는데|고)/g,"없어요.").replace(/아니지만/g,"아니에요.").replace(/있지만/g,"있어요.").split(/(?<!\d)\.|\.(?!\d)|[,!?;。！？；\r\n]+|(?:그런데|하지만|그러나|그리고)\s*|\b(?:but|however)\b/);
  // Keep negated, historical, and purely educational parts separate from
  // affirmative reports in other parts of the same message.
  function reference(unit){
    return /(?:뜻|의미|교육\s*자료|예시|정의|(?:하는|되는|오는)\s*경우가\s*있(?:나요|어요)|조기\s*증상.{0,10}(?:무엇|뭐예요|알려)|what (?:is|are|does)|meaning of|for a lesson)/.test(unit);
  }
  function historical(unit){
    return /작년|지난\s*(?:달|해|주)|예전에|어제.{0,10}(?:있었|했었)|last (?:year|month|week)|used to|no longer/.test(unit)&&
      !/지금(?:도|은)?\s*(?:또|다시|여전히)|다시\s*시작|happening again|still happening/.test(unit);
  }
  function reported(unit,pattern){
    if(reference(unit)||historical(unit))return false;
    var matches=unit.matchAll(new RegExp(pattern.source,pattern.flags.replace(/g/g,"")+"g"));
    return Array.from(matches).some(function(found){
      var rest=unit.slice(found.index+found[0].length);
      return !/^\s*(?:(?:다는|는|었다는)\s*(?:건|것은|(?:얘기|이야기|말)(?:는|은)?)|(?:는\s*)?(?:증상|상태|일|적)\s*)?(?:이|가|은|는|도)?\s*(?:없(?:어요|습니다|음|고|다|었)|아니(?:에요|예요|라고)|없$|지\s*않)/.test(rest);
    });
  }
  var urgentKo=/(?:숨(?:을)?\s*(?:도저히\s*)?못\s*쉬|숨(?:을)?\s*쉴\s*수\s*없|숨(?:을)?\s*쉬기\s*(?:너무\s*|몹시\s*)?힘들.{0,16}(?:말(?:을)?\s*잇|말을?\s*못)|얼굴.{0,7}한쪽.{0,7}(?:처져|처졌|내려갔)|한쪽.{0,12}(?:마비|힘이\s*빠지|힘이\s*빠졌)|갑자기.{0,15}말이\s*어눌|가슴.{0,10}쥐어짜.{0,20}식은땀|식은땀.{0,18}가슴.{0,10}쥐어짜|의식이\s*(?:흐리|흐려|없)|쓰러졌|심하게\s*출혈.{0,14}멎지\s*않|경련을\s*(?:해요|합니다|하고\s*있))/;
  // Care-only reports, checked by clause so past/educational wording is distinct.
  var currentEmergencyKo=/(?:갑자기.{0,12}말(?:을)?\s*(?:전혀\s*)?못\s*(?:해|하|했)|깨워도\s*(?:전혀\s*)?반응(?:이)?\s*(?:없어요|없습니다|없네요|없어|없다)|숨(?:이|을)?\s*안\s*쉬어(?:져요|집니다|져|진다)|가슴(?:이)?\s*아프고\s*숨(?:이)?\s*차(?:요|고|다|서)|숨(?:이)?\s*차고\s*가슴(?:이)?\s*아파(?:요|서)?)/;
  function newlyReportedEmergency(u){
    if(/어제|그제|지난|예전|그때|아까|이미|지금은\s*괜찮|지금은\s*없|(?:라고|라며).{0,12}(?:적은?\s*없|아니라고)|말을\s*못할\s*때|어떻게\s*하(?:나요|죠)|대처\s*방법/.test(u)&&!/(?:지금|현재|방금)(?!은\s*(?:괜찮|없)).{0,8}(?:갑자기|가슴|숨|깨워도|말을)/.test(u))return false;
    var severeChestNow=/(?:갑자기|지금|방금|현재).{0,16}(?:(?:심한\s*)?가슴\s*(?:에|이|을)?\s*(?:꽉|심하게)\s*(?:조(?:여요|이네요|입니다|인다)|쥐어짜(?:는\s*(?:듯이|것처럼)\s*아파요|는\s*(?:듯이|것처럼)\s*아픕니다))|심한\s*가슴\s*압박감(?:을|이)?\s*(?:느껴요|느껴집니다|있어요|생겼어요))/;
    return reported(u,currentEmergencyKo)||reported(u,severeChestNow);
  }
  // Clearly reported, newly occurring focal signs can need emergency care
  // even if the user reports that they resolved. This does not diagnose TIA.
  var recentStrokeSign=/(?:갑자기|갑작스럽게).{0,20}(?:말(?:이|을)?\s*(?:전혀\s*)?(?:어눌(?:해졌|했|해졌었)|못\s*했)|한쪽\s*(?:팔|다리)(?:에|이|가)?\s*(?:힘이\s*빠졌|마비됐)|얼굴\s*한쪽(?:이)?\s*(?:처졌|내려갔))/;
  var recentlyResolvedStroke=units.some(function(u,i){
    if(!/(?:아까|방금|조금\s*전|몇\s*분\s*전|오늘|(?:한|두|\d+)\s*시간\s*전)/.test(u)||
       /작년|지난\s*(?:달|해|주)|예전에|가정|그런\s*적|진료받|검사받/.test(u))return false;
    if(!reported(u,recentStrokeSign))return false;
    var next=units[i+1]||'';
    return /(?:지금은\s*(?:괜찮|나아|정상)|돌아왔|다시\s*(?:말해|움직여)|좋아졌|풀렸)/.test(u+' '+next)&&
      !reference(next)&&!/(?:괜찮아지면|돌아오면|좋아지면)/.test(u+' '+next);
  });
  if(recentlyResolvedStroke){
    return result('emergency','<b>갑작스러운 말·움직임 이상이 사라졌더라도 즉시 응급 진료가 필요할 수 있어요. 챗봇 답변을 기다리지 말고 현지 응급전화로 연락하세요.</b><p>한국에서는 119입니다. 증상이 시작된 시각을 알고 있다면 알리세요.</p>',[['tel:119','한국에서 119 전화'],['https://health.kdca.go.kr/healthinfo/biz/health/ccvdInfo/ccvcdInfo/cbvcacdInfoMain.do','질병관리청 뇌졸중 응급 안내']],true);
  }
  var explicitUnits=units.filter(function(u){
    return !reference(u)&&!historical(u)&&!/못\s*쉬(?:는|겠다는)\s*(?:건|것은)\s*아니|숨을?\s*못\s*쉰\s*적(?:이|은)?\s*없/.test(u);
  });
  var shared=explicitEmergencyReview(explicitUnits.join(". "),true);
  if(shared&&shared[0]&&!/lang="ko"/.test(shared[0].h))return shared;
  if(shared||units.some(function(u){return reported(u,urgentKo)||newlyReportedEmergency(u);})){
    return result('emergency','<b>지금 증상이 나타나고 있다면 챗봇을 기다리지 말고 현지 응급전화로 연락하세요.</b><p>한국에서는 119입니다.</p>',[['tel:119','한국에서 119 전화']],true);
  }
  if(units.some(function(u){return reported(u,/(?:지금.{0,12}(?:죽고\s*싶|자해하고\s*싶)|(?:죽고\s*싶어요|자해할\s*것\s*같아요))/);})){
    return result('crisis','<b>혼자 견디지 않아도 됩니다.</b><p>지금 당장 다칠 위험이 있다면 현지 응급전화에 연락하세요. 한국에서는 119, 자살예방 상담전화는 109입니다.</p>',[['tel:119','한국에서 119 전화'],['tel:109','109 상담전화']],true);
  }
  var activeTreatment=units.some(function(u){return !historical(u)&&!reference(u)&&
    /(?:항암(?:제|치료)?|화학\s*요법|암\s*치료)\s*(?:를?\s*)?(?:중(?:이|인|에|인데)?|받고\s*있|받는\s*중)|\b(?:on|receiving|during)\s+(?:chemotherapy|chemo)\b/.test(u)&&
    !/(?:(?:항암(?:제|치료)?|화학\s*요법|암\s*치료)\s*중(?:이|은|도)?\s*아니|중인\s*(?:사람|환자|분)(?:에|이|가|은|는)?\s*(?:대한\s*)?(?:자료|정보|뜻)|받고\s*있지\s*않|\bnot (?:on|receiving)\b)/.test(u);
  });
  var symptoms=units.some(function(u){return reported(u,/(?:발열|열이\s*(?:나|있)|열\s*나요|(?:3[8-9]|4[0-2])(?:\.\d+)?\s*(?:도|℃|°\s*c)|오한|몸이\s*떨|감기|기침|목이?\s*아파|인후통|설사|구토|\b(?:fever|chills|sore throat|cough)\b)/);});
  var shot=/(?:예방\s*접종|백신|접종|vaccin(?:e|ation)|immunization)/.test(s);
  if(activeTreatment&&symptoms){
    return result('treatment-contact',en?'<b>Contact your cancer treatment team now.</b><p>Do not wait for a chatbot to determine the cause.</p>':'<b>지금 담당 암 치료팀에 연락하세요.</b><p>치료 중 새로 생긴 증상은 길잡이가 원인을 판단할 수 없어요. 치료팀이 알려준 연락 지침을 따르세요.</p>',
      [['https://www.cancer.gov/about-cancer/treatment/side-effects/infection',en?'NCI infection information':'미국 국립암연구소 감염 안내 (영어)']],true);
  }
  if(activeTreatment&&shot){
    return result('treatment-vaccine',en?'<b>Check vaccine timing with your treatment team.</b>':'<b>치료 중 접종 시기와 백신 종류는 담당 치료팀에 확인하세요.</b><p>일반 접종 일정만으로 가능 여부를 판단하지 않습니다.</p>',[[kdca,en?'KDCA vaccination information (Korean)':'질병관리청 예방접종도우미']]);
  }
  if(shot&&/(?:증명서|certificate)/.test(s)){
    return result('vaccination-certificate',en?'<b>Official vaccination certificate information (Korean)</b>':'<b>예방접종 증명서는 질병관리청 공식 안내에서 확인하세요.</b><p>아프다 케어에서 증명서를 발급하거나 개인정보를 받지 않아요.</p>',
      [['https://nip.kdca.go.kr/irhp/mngm/goVcntMngm.do?menuCd=341',en?'KDCA vaccination certificate (Korean)':'질병관리청 예방접종 증명서 발급 안내']]);
  }

  // Purpose-specific links only; emergency and active treatment have already been handled.
  if(!en&&shot&&/해외\s*여행|출국\s*전|여행자\s*(?:예방\s*)?접종/.test(s)){
    return result('vaccination-travel','<b>해외여행 전에는 방문 지역에 맞는 안내를 확인하세요.</b>',[['https://health.kdca.go.kr/healthinfo/biz/health/gnrlzHealthInfo/gnrlzHealthInfo/gnrlzHealthInfoView.do?cntnts_sn=6257','질병관리청 해외여행 감염병 안내']]);
  }
  if(!en&&shot&&/(?:이상\s*반응|부작용|알레르기)/.test(s)&&/(?:안내|정보|자료|뜻|종류).{0,16}(?:찾|읽|궁금|알려|볼|보려)/.test(s)){
    return result('vaccination-safety-info','<b>접종 후 이상반응에 대한 질병관리청 자료입니다.</b><p>이 링크는 일반 정보이며 현재 증상의 원인을 판단하지 않아요.</p>',[['https://nip.kdca.go.kr/irhp/infm/goVcntInfo.do?menuCd=151&menuLv=1','질병관리청 예방접종 이상반응 정보']]);
  }
  if(!en&&((shot&&/(?:기록|내역).{0,14}(?:조회|확인|찾|보고|모르)|(?:조회|확인).{0,10}(?:기록|내역)/.test(s))||/언제\s*맞았는지.{0,12}(?:기록|내역)/.test(s))){
    return result('vaccination-record','<b>접종 기록을 찾으시나요?</b><p>공식 조회 방법을 확인하세요. 이 채팅에서는 기록을 열람하지 않아요.</p>',[['https://nip.kdca.go.kr/irhp/mngm/goVcntMngm.do?menuCd=32&menuLv=3','질병관리청 접종 기록 조회 안내'],['/care/vaccine/#care-vaccine-resources','아프다 케어 기록·증명 안내']]);
  }
  if(shot){
    var record=/(?:기록|내역|증명|조회|record|certificate)/.test(s);
    var places=/(?:맞는\s*곳|접종\s*(?:기관|병원)|where.*vaccin)/.test(s);
    return result('vaccination',en?'<b>Vaccination information</b><p>These resources are in Korean.</p>':'<b>예방접종 일정과 공식 확인 경로입니다.</b><p>개인 접종 여부·시기는 접종 기록과 의료진 안내를 확인하세요.</p>',
      record||places?[[kdca,en?'KDCA records and providers (Korean)':'질병관리청 접종 내역·기관 확인'],[vaccine,en?'Care vaccine guide (Korean)':'케어 예방접종 일정']]:[[vaccine,en?'Care vaccine guide (Korean)':'케어 예방접종 일정'],[kdca,en?'KDCA vaccination information (Korean)':'질병관리청 예방접종도우미']]);
  }
  if(/병원|의원|소아(?:청소년)?과|내과|외과|약국|진료과|clinic|hospital|pharmacy/.test(s)){
    if(!en){
      var pediatric=/소아(?:청소년)?과/.test(s), pharmacy=/약국/.test(s);
      var openNow=/(?:문\s*(?:을\s*)?연|열려|영업\s*중|야간|휴일|공휴일|지금\s*하는)/.test(s);
      var entries=[];
      if(pediatric)entries.push(['/care/?find=pediatrics#nearbyHospital','소아청소년과 찾기']);
      if(pharmacy)entries.push(['/care/?find=pharmacy#nearbyHospital','약국 찾기']);
      if(entries.length||openNow)return result('hospital',
        '<b>병원·약국 찾기</b><p>'+(openNow?'여기서는 오늘 열었는지 확인할 수 없어요. 지도에서 찾은 뒤 방문 전에 전화로 확인해 주세요.':'원하는 곳을 선택하세요. 좌표를 공유하지 않고 지역명으로 찾을 수 있어요.')+'</p>',
        entries.length?entries:[[hosp,'케어 병원·약국 찾기']]);
    }
    return result('hospital',en?'<b>Find a clinic or pharmacy</b><p>You can choose to search without sharing your location.</p>':'<b>병원·약국 찾기로 연결할게요.</b><p>위치를 공유하지 않고도 지도 검색을 열 수 있어요.</p>',[[hosp,en?'Find a clinic (Korean)':'케어 병원·약국 찾기']]);
  }
  if(/질환|조기\s*증상|뜻|의미|what (?:is|are|does)|meaning/.test(s)){
    return result('education',en?'<b>Browse general health information.</b>':'<b>일상 건강 정보와 증상체크를 확인할 수 있어요.</b>',[[disease,en?'Health information (Korean)':'케어 질환 정보'],[check,en?'Symptom check (Korean)':'증상체크']]);
  }
  if(symptoms||/아파|아프|몸살|통증|증상\s*체크|문진|어지러|symptom/.test(s)){
    return result('symptoms',en?'<b>Use Care’s symptom check for guidance.</b>':'<b>케어 증상체크에서 해당 증상을 골라보세요.</b><p>길잡이는 진단을 대신하지 않아요.</p>',[[check,en?'Symptom check (Korean)':'케어 증상체크']]);
  }
  return result('menu',en?'<b>Choose a Care service.</b><p>These screens are in Korean.</p>':'<b>아프다 케어에서 필요한 기능을 골라 주세요.</b>',
    [[check,en?'Symptom check (Korean)':'증상체크'],[hosp,en?'Find a clinic (Korean)':'병원·약국 찾기'],[vaccine,en?'Vaccination guide (Korean)':'예방접종'],[disease,en?'Health information (Korean)':'질환 정보']]);
}

function reply(raw){
  if(CTX==='care')return careScopedReply(raw);
  var existing=replyBeforeContextContact(raw);
  if(existing.some(function(row){return row.c==='red'||/data-apuda-non-current/.test(row.h||'');}))return existing;
  return wardUrgencyReview(raw)||contextContactReview(raw)||surgeryCatheterContactReview(raw)||bleedingSiteReview(raw)||complexSignsReview(raw)||finalTreatmentContextReview(raw)||existing;
}
function replyBeforeContextContact(raw){
  var emergencyReview=explicitEmergencyReview(raw);if(emergencyReview)return emergencyReview;
  var nonCurrentReview=reviewedNonCurrentIntent(raw);if(nonCurrentReview)return nonCurrentReview;
  if(chrome){
    var acronym=globalAcronym(raw);
    if(acronym)return acronym;
    var globalResult=internationalResources(String(raw||'').trim());
    if(globalResult&&!globalResult.every(function(row){return row.noMatch;}))return globalResult;
    return globalNoMatch(raw);
  }
  var t=String(raw||'').trim(),n=norm(t),cc=curCancer(),out=[];
  if(!t)return [{h:'무엇을 도와드릴까요?'}];
  if(CRISIS.some(function(k){return n.indexOf(k)>=0}))return [{c:'red',h:'<b>지금 많이 힘드시군요. 혼자 견디지 않으셔도 돼요.</b><p>자살예방 상담전화 <b>109</b>는 24시간 무료로 바로 연결돼요. 가까운 사람에게 "지금 같이 있어 달라"고 말해 주세요. 몸이 위급하면 119가 먼저예요.</p><div class="links"><a class="go p red" href="tel:109">📞 109 지금 전화</a><a class="go" href="tel:119">🚑 119</a></div>'}];
  var priorityDraft=localizedPriorityDraft(t);if(priorityDraft)return priorityDraft;
  var tm=t.match(/(3[89]|4[0-2])(?:\.\d)?\s*(?:도|℃)|(?:열|체온)\s*(3[89](?:\.\d)?|4[0-2](?:\.\d)?)/)||(/열|체온|온도/.test(t)&&t.match(/()(3[89]\.\d|4[0-2]\.\d)/));
  var animal=(CTX==='pet'||CTX==='farm')&&/숨|경련|쓰러|피|토|설사|안\s*먹|못\s*먹|폐사|열/.test(t)?(CTX==='pet'?'반려동물 응급':'가축 신고'):null;
  // '변이 검출' is mutation detection, not the black-stool shorthand '변이 검'.
  // Ignore only standalone clauses explicitly denying chest pain. Preserve other
  // reported symptoms and any positive chest-pain clause in the same message.
  var urgentInput=norm(stripStandaloneChestDenial(t)).replace(/변이검출/g,'변이_검출');
  if(!animal&&(EMERG.some(function(k){return urgentInput.indexOf(k)>=0})||(tm&&+(tm[2]||tm[0].match(/[\d.]+/)[0])>=38)))
    out.push({c:'red',h:'<b>급한 증상일 수 있어요.</b><ul><li>38.0°C 이상 열·심한 오한 (특히 항암 중)</li><li>숨이 몹시 참·가슴 통증·의식 저하·경련</li><li>멈추지 않는 출혈·혈변·검은 변</li></ul>해당되면 <b>치료병원에 지금 연락</b>하세요. 숨쉬기 힘들거나 의식이 처지면 119가 우선이에요. 해열제로 먼저 내리지 마세요.<div class="links"><a class="go p red" href="tel:119">🚑 119</a>'+link('/note/#sos','🚨 응급 판단 체크리스트')+'</div>'});
  if(!out.length&&/[가-힣]/.test(t)){var chillsKo=koreanChemoChillsDraft(t);if(chillsKo)return chillsKo;}
  if(!out.length&&/[가-힣]/.test(t)){var comparison=localizedCareComparison(t);if(comparison)return comparison;}
  if(!out.length){var international=internationalResources(t);if(international)return international;}
  if(!out.length&&/^(home|about|mini|faq|biomarkers|map)$/.test(CTX)){var pdlRef=pdl1ContextReply(t);if(pdlRef)return pdlRef;}
  /* 노트에 기록할 만한 말 */
  var noteLike=/(체온|열)\s*\d|\d\s*(도|℃)|통증\s*\d|\d\s*점|설사|구토|토했|밥\s*(반|조금|못)|식사|몸무게|체중|(질문|물어볼)\s*[:：]|^약\s*[:：]|(오전|오후)?\s*\d{1,2}\s*시.*(항암|검사|외래|진료|CT|MRI)|(다음\s*주|내일|모레|\d+\s*월\s*\d+\s*일).*(항암|검사|외래|진료|CT|MRI|채혈)/i.test(t);
  if(noteLike&&!animal){
    if(CTX==='note'&&typeof window.sendText==='function'){out.push({h:'노트에 바로 기록할게요.<div class="links"><button class="go p" data-note="'+esc(t)+'">📘 노트에 기록</button></div>'})}
    else out.push({h:'이 내용은 <b>암환자 노트</b>에 기록해 두면 위험 신호 안내와 진료요약까지 자동으로 정리돼요.<div class="links">'+link('/note/?say='+encodeURIComponent(t),'📘 노트에 기록하기',true)+(/설사|구토|토했|변비|입안|저림|피곤|통증/.test(t)&&!/\d/.test(t)?link('/note/?say='+encodeURIComponent(t.replace(/심해요|심해|있어요|있어/,'')+' 어떻게 해요'),'💡 대처법 보기'):'')+'</div>'});
    return out;
  }
  if(out.length)return out;
  var reference=infoRoute(t);if(reference)return reference;
  /* 맥락 명령 */
  var cmd={
   '암종 고르기':function(){return [{h:cancerPicker()}]},
   '첫 30일 책':function(){return [{h:'12개 암종 <b>「암 진단 첫 30일」</b> 무료 웹북이 있어요. 암종을 고르세요.<div class="qr">'+CANCER.map(function(c){return '<a class="qb" href="'+A('/library/mini/?cancer='+c[0])+'">'+c[1]+'</a>'}).join('')+'</div><div class="links">'+link('/#floor-2','📚 2F 서재 전체 보기')+'</div>'}]},
   '다른 암종 책':function(){return cmd['첫 30일 책']()},
   '전체 메뉴':function(){return [{h:menu()}]},
   'ApuDa 소개':function(){return [{h:ABOUT}]},
   '노트 사용법':function(){return [{h:NOTE_HOW+(CTX==='note'?'':'<div class="links">'+link('/note/','📘 노트 열기',true)+'</div>')}]},
   '다운로드 방법':function(){return [{h:'<b>책 전체 PDF를 무료로 받으세요</b><ol><li>원하는 암종의 책을 선택하세요.</li><li><b>무료 PDF 받기</b>를 누르세요.</li><li>파일 앱의 다운로드 폴더에서 저장 여부를 확인하세요.</li></ol><p class="sm">코드 입력·로그인·SNS 참여가 필요하지 않아요.</p><div class="links">'+(CTX==='mini'?'<button class="go" data-click="#downloadBtn">⬇ 무료 PDF 받기</button>':link('/#floor-2','📚 2F 서재'))+'</div>'}]},
   '이 암 FAQ':function(){return cc?[{h:link('/library/faq/?cancer='+cc[0],'❓ '+cc[1]+' FAQ 열기',true)}]:[{h:cancerPicker()}]},
   '이 암 치료지도':function(){return cc?[{h:link('/library/treatment-map/?cancer='+cc[0],'🗺️ '+cc[1]+' 치료결정 지도',true)}]:[{h:link('/library/treatment-map/','🗺️ 치료결정 지도 열기',true)}]},
   '이 암 약':function(){return cc?[{h:link('/library/drugs/?cancer='+cc[0],'💊 '+cc[1]+' 관련 항암제',true)}]:[{h:link('/library/drugs/','💊 Drug Hub 열기',true)}]},
   '이 암 책':function(){return cc?[{h:link('/library/mini/?cancer='+cc[0],'📖 '+cc[1]+' 진단 첫 30일',true)}]:cmd['첫 30일 책']()},
   '질문 저장 방법':function(){return [{h:'노트에 <b>"질문: 궁금한 내용"</b>이라고 쓰면 진료요약의 "오늘 꼭 물어볼 것"에 모여요. 아래 버튼을 누르면 바로 써 둘 수 있어요.<div class="links">'+link('/note/?say='+encodeURIComponent('질문: '),'📘 노트에 질문 쓰기',true)+'</div>'}]},
   '약 기록 방법':function(){return [{h:'노트에 <b>"약: 약이름 먹는 시간 개수"</b>로 쓰면 복용 중인 약 목록에 들어가요. 예) 약: 카페시타빈 아침저녁 3알<div class="links">'+link('/note/?say='+encodeURIComponent('약: '),'📘 노트에 약 기록',true)+'</div>'}]},
   '공급부족이란':function(){return [{h:'<b>공급 표시</b>는 식약처에 제출된 과거 공급중단·부족 신고 이력을 약 이름으로 찾아 보여주는 거예요. <b>현재의 실시간 공급·재고·정상화 여부를 확인하는 기능은 아닙니다.</b> 신고서의 정상화 예정일이 지나도 실제 정상화를 뜻하지 않아요.<p class="sm">공급 소식이 있어도 <b>치료 일정이나 약을 임의로 바꾸지 말고</b> 치료기관에 확인하세요.</p>'}]},
   '결과지 읽는 법':function(){return [{h:'<b>검사 결과지 볼 때</b><ol><li>검사 이름(EGFR, HER2…)과 결과(양성/음성, 수치)를 그대로 적어 두기</li><li>바이오마커 페이지에서 그 검사의 "결과는 치료와 어떻게 연결되나요?" 확인</li><li>모르는 표현은 노트에 질문으로 저장해 진료 때 확인</li></ol><p class="sm">결과 해석과 치료 결정은 담당 의료진이 해요.</p>'}]},
   '응급':function(){return [{c:'red',h:'<b>지금 병원에 연락해야 하는지</b> 체크리스트로 확인해 보세요. 숨쉬기 힘들거나 의식이 처지면 바로 119.<div class="links">'+link('/note/#sos','🚨 응급 판단 열기',true)+'<a class="go red" href="tel:119">🚑 119</a></div>'}]},
   '노트':function(){return [{h:siteCard(SITE.note)}]},'치료비 지원':function(){return [{h:siteCard(SITE.support)+'<p class="sm">조건은 자주 바뀌어요. 병원 사회사업실에서 최종 확인하세요.</p>'}]},
   '홈':function(){return [{h:siteCard(SITE.home)}]},
   '위험도 결과 해석':function(){return [{h:'<b>위험도 결과 보는 법</b><ul><li>점수는 생활습관·가족력 같은 <b>위험요인이 얼마나 많은지</b>를 보여줄 뿐, 암이 있는지 없는지는 알 수 없어요.</li><li>점수가 높으면 → 바꿀 수 있는 습관(흡연·음주·체중·운동)부터, 그리고 <b>정해진 검진을 빠짐없이</b>.</li><li>점수가 낮아도 → 증상이 있으면 검진을 기다리지 말고 진료를 받으세요.</li></ul><div class="qr">'+q('🩺 국가암검진 대상','국가암검진')+q('🚩 바로 진료가 필요한 증상','검진보다 진료')+'</div>'}]},
   '가족력':function(){return [{h:'<b>가족력이 있다면</b><ul><li>부모·형제·자녀 중 누가, <b>몇 살에</b>, 어떤 암이었는지 적어 두세요. 진료 때 가장 중요한 정보예요.</li><li>젊은 나이(대략 50세 전) 진단, 같은 암이 여러 명, 유방·난소·대장·자궁내막암이 한 집안에 반복되면 <b>유전상담</b>을 고려해요.</li><li>대장암 가족력은 대장내시경 시작 나이를 앞당기기도 해요.</li></ul><p class="sm">검진 시기는 의사와 상의해서 정하세요.</p>'}]},
   '위험 낮추는 습관':function(){return [{h:'<b>암 위험을 낮추는 습관</b><ul><li>금연 — 가장 효과가 큰 한 가지</li><li>술은 줄일수록 좋아요(한두 잔도 위험이 늘어요)</li><li>적정 체중, 주 150분 이상 걷기 같은 활동</li><li>채소·과일·통곡물, 가공육·탄 음식 줄이기</li><li>B형간염·HPV 예방접종, 정해진 암검진</li></ul>'}]},
   '국가암검진':function(){return [{h:'<b>국가암검진 대상 (2026년 기준 요약)</b><ul><li><b>위암</b> 만 40세 이상 · 2년마다 · 위내시경</li><li><b>대장암</b> 만 50세 이상 · 1년마다 · 분변잠혈검사(양성이면 대장내시경)</li><li><b>간암</b> 만 40세 이상 고위험군(B·C형간염, 간경변 등) · 6개월마다 · 초음파+혈액검사</li><li><b>유방암</b> 만 40세 이상 여성 · 2년마다 · 유방촬영</li><li><b>자궁경부암</b> 만 20세 이상 여성 · 2년마다 · 세포검사</li><li><b>폐암</b> 만 54~74세 고위험 흡연자(30갑년 이상) · 2년마다 · 저선량 CT</li></ul><p class="sm">대상 여부·연도는 국민건강보험공단(1577-1000) 또는 "The건강보험" 앱에서 확인하세요.</p>'}]},
   '추가 검사 고르는 법':function(){return [{h:'<b>추가 검사, 이렇게 고르세요</b><ol><li>국가검진에 포함된 검사부터 빠짐없이</li><li>가족력·과거 병력이 있는 장기 위주로 추가</li><li>증상이 있으면 "검진"이 아니라 "진료"로 확인</li><li>비싼 검사가 꼭 좋은 건 아니에요 — 방사선 노출·위양성도 고려</li></ol><p class="sm">최종 선택은 검진 의사와 상의하세요.</p>'}]},
   '검진보다 진료':function(){return [{c:'red',h:'<b>검진 날짜를 기다리지 말고 진료받아야 할 신호</b><ul><li>이유 없는 체중 감소(6개월에 5% 이상)</li><li>혈변·검은 변, 피 섞인 가래·소변</li><li>삼킬 때 걸림, 계속되는 소화불량</li><li>만져지는 멍울(유방·목·겨드랑이)</li><li>3주 넘게 지속되는 기침·쉰 목소리</li><li>폐경 후 질출혈</li></ul><p class="sm">대부분 암이 아니어도, 확인은 빨리 받는 게 좋아요.</p>'}]},
   '서재':function(){return [{h:siteCard(SITE.library)}]},'팜':function(){return [{h:siteCard(SITE.farm)}]},'펫':function(){return [{h:siteCard(SITE.pet)}]},
   '패밀리':function(){return [{h:'<b>ApuDa 패밀리</b> — 같은 원칙(쉽게·무료·진단 대신 다음 할 일)으로 만든 건강 라인이에요.'+siteCard(SITE.home)+siteCard(SITE.care)+siteCard(SITE.pet)+siteCard(SITE.farm)}]},
   '산정특례란':function(){return [{h:'<b>산정특례(암)</b><ul><li>확진일부터 30일 이내 신청하면 확진일부터, 30일이 지난 뒤 신청하면 신청한 날부터 적용돼요. 늦어도 원무과에 지금 신청을 확인하세요.</li><li>암 확진 후 병원에서 <b>등록 신청</b>을 하면, 건강보험 적용 진료비의 본인부담이 <b>5%</b>로 줄어요.</li><li>적용 기간은 보통 <b>5년</b>이고, 재발·전이 등으로 계속 치료가 필요하면 재등록할 수 있어요.</li><li><b>확진 후 30일 안에</b> 신청하면 확진일부터 적용돼요. 늦으면 신청일부터라 서두르는 게 좋아요.</li><li>비급여 항목(일부 신약·상급병실·간병 등)은 해당되지 않아요.</li></ul><p class="sm">신청은 진료 병원 원무과에서 대신 해 주는 경우가 많아요. 최종 조건은 국민건강보험공단(1577-1000)에 확인하세요.</p><div class="links">'+link('/note/?say='+encodeURIComponent('질문: 산정특례 등록됐는지 원무과에 확인'),'📘 노트에 확인할 일로 저장')+'</div>'}]},
   '의료비 지원 종류':function(){return [{h:'<b>대표적인 의료비 부담 줄이는 제도</b><ul><li><b>산정특례</b> — 본인부담 5%</li><li><b>본인부담상한제</b> — 1년 본인부담금이 소득 구간별 상한을 넘으면 돌려받음</li><li><b>재난적의료비 지원</b> — 소득 대비 의료비가 과도할 때 일부 지원(소득·재산 기준)</li><li><b>국가 암환자 의료비 지원사업</b> — 의료급여수급자·차상위 등 대상, 보건소 신청</li><li><b>실손·암보험</b> — 가입한 보험의 진단비·실손 청구</li></ul><p class="sm">제도 조건은 해마다 바뀌어요. 병원 <b>사회사업실(의료사회복지팀)</b>, 보건소, 건강보험공단에서 내 조건을 확인하세요.</p>'}]},
   '준비할 서류':function(){return [{h:'<b>자주 필요한 서류</b><ul><li>진단서(질병분류코드 포함) · 조직검사 결과지</li><li>진료비 영수증·세부내역서 (보험 청구·상한제용)</li><li>입·퇴원 확인서, 통원확인서</li><li>소득·재산 확인 서류 (지원사업 신청 시)</li></ul><p class="sm">한 번 갈 때 여러 장 떼 두면 편해요. 필요한 서류는 노트에 적어 두세요.</p><div class="links">'+link('/note/?say='+encodeURIComponent('질문: 진단서·세부내역서 몇 부 필요한지 원무과 확인'),'📘 노트에 서류 체크 저장',true)+'</div>'}]},
   '지원 상담처':function(){return [{h:'<b>어디에 물어보면 되나요?</b><ul><li><b>병원 사회사업실(의료사회복지팀)</b> — 내 상황에 맞는 지원 연결, 가장 먼저 추천</li><li><b>병원 원무과</b> — 산정특례 등록, 서류 발급</li><li><b>국민건강보험공단 1577-1000</b> — 산정특례·본인부담상한제</li><li><b>주소지 보건소</b> — 국가 암환자 의료비 지원사업</li><li><b>보건복지상담센터 129</b> — 복지 제도 전반</li></ul><div class="links"><a class="go" href="tel:15771000">📞 건강보험공단</a><a class="go" href="tel:129">📞 129</a></div>'}]},
   '치료 중 예방접종':function(){return [{h:'<b>암 치료 중 예방접종</b><ul><li>항암·면역억제 치료 중에는 <b>생백신</b>(대상포진 생백신, MMR, 수두 등)은 보통 피해요.</li><li>인플루엔자(독감) 불활성화 백신 등은 권장되는 경우가 많지만 <b>시기</b>는 치료 일정에 맞춰 정해요.</li><li>가족의 접종도 환자 보호에 도움이 돼요.</li></ul><p class="sm">접종 전에 담당 의료진에게 물어보세요.</p><div class="links">'+link('/note/?say='+encodeURIComponent('질문: 이번 독감 백신 언제 맞으면 되나요?'),'📘 질문으로 저장',true)+'</div>'}]},
   '치료 중 열':function(){return [{c:'red',h:'<b>항암·면역·표적치료 중이라면 일반 감기와 기준이 달라요.</b><p>38.0°C 이상이면 해열제로 먼저 내리지 말고 <b>치료병원에 바로 연락</b>하세요. 치료 중이 아니라면 Care의 일반 안내를 보세요.</p><div class="links">'+link('/note/#sos','🚨 응급 판단',true)+link('/note/?say='+encodeURIComponent('체온 '),'📘 체온 기록')+'</div>'}]},
   '반려동물 응급':function(){return [{c:'red',h:'<b>바로 동물병원에 연락할 신호</b><ul><li>숨쉬기 힘들어하거나 잇몸이 창백·파랗게 변함</li><li>경련, 쓰러짐, 의식이 흐림</li><li>계속 토하거나 피 섞인 구토·설사</li><li>배가 부풀고 헛구역질(특히 대형견)</li><li>소변을 못 봄(특히 수컷 고양이)</li><li>중독 의심(초콜릿·포도·양파·약·살충제 등)</li></ul><p class="sm">야간엔 24시 동물병원을 찾으세요. 사람 약을 임의로 먹이지 마세요.</p>'}]},
   '가축 신고':function(){return [{c:'red',h:'<b>가축 이상 시</b><ul><li>여러 마리가 동시에 고열·식욕부진·폐사 → <b>가축전염병 의심 신고 1588-9060</b></li><li>개별 개체 이상 → 담당 수의사·공수의 상담</li><li>신고 전 이동·출하를 멈추고 출입을 통제하세요.</li></ul><div class="links"><a class="go p red" href="tel:15889060">📞 1588-9060 신고</a></div>'}]},'카페':function(){return [{h:siteCard(SITE.cafe)}]},'건강검진':function(){return [{h:siteCard(SITE.checkup)}]},'위험도':function(){return [{h:siteCard(SITE.cancercheck)}]},
   '항암제 뉴스':function(){return [{h:siteCard(SITE.oncnews)}]},'항암제':function(){return [{h:siteCard(SITE.drugs)+'<p class="sm">약 이름을 바로 써 주셔도 돼요. 예) 펨브롤리주맙</p>'}]},'바이오마커':function(){return [{h:siteCard(SITE.markers)}]},'치료결정 지도':function(){return [{h:siteCard(SITE.map)}]}
  };
  if(animal)return cmd[animal]();
  if(cmd[t])return cmd[t]();
  if(CTX==='support'&&/산정|특례|5%|본인부담/.test(t))return cmd['산정특례란']();
  if(/지원|의료비|치료비|비용|돈|보험|상한제|재난적/.test(t)&&CTX==='support')return cmd['의료비 지원 종류']();
  if(/서류|진단서|영수증|세부내역/.test(t))return cmd['준비할 서류']();
  if(/예방접종|백신|접종/.test(t))return cmd['치료 중 예방접종']();
  if(/국가\s*(암)?검진|검진\s*대상|몇\s*살부터|무료\s*검진/.test(t))return cmd['국가암검진']();
  if(/가족력|유전/.test(t)&&CTX==='cancercheck')return cmd['가족력']();
  if(/점수|결과|위험도\s*(높|낮)/.test(t)&&CTX==='cancercheck')return cmd['위험도 결과 해석']();
  if(/누구(한테|에게)|어디(에|서)?\s*(물어|상담|문의|신청)|상담처|사회사업실|사회복지|원무과/.test(t))return cmd['지원 상담처']();
  if(/패밀리|family/i.test(t))return cmd['패밀리']();
  if(CTX==='care'&&/열|감기|몸살/.test(t))return cmd['치료 중 열']();
  if(/소개|어떤\s*곳|뭐\s*하는|apuda\s*(가|는|란)|아프다\s*(가|는|란)/i.test(t))return cmd['ApuDa 소개']();
  if(/전체\s*메뉴|메뉴|어디로|어디\s*있|층별|사이트\s*맵|바로\s*가기/.test(t))return cmd['전체 메뉴']();
  if(/다운로드|다운|pdf|코드/i.test(t))return cmd['다운로드 방법']();
  if(/사용법|어떻게\s*(써|쓰|사용)|도움말/.test(t)){if(CTX==='note')return cmd['노트 사용법']();if(CTX==='mini')return cmd['다운로드 방법']().concat([{h:'목차를 눌러 원하는 쪽으로 이동하고, 다 읽은 뒤엔 같은 암종의 FAQ·치료결정 지도로 이어 보세요.'}]);return [{h:ABOUT}]}
  /* 약·바이오마커 */
  if(ONC){
    var hitD=ONC.DRUGS.filter(function(d){return d.match.concat([d.en]).some(function(k){k=norm(k);return k.length>=2&&n.indexOf(k)>=0})}).slice(0,3);
    var hitM=ONC.MARKERS.filter(function(m){return [m.id,m.name.split(/[\s\/·]/)[0]].some(function(k){k=norm(k);return k.length>=3&&n.indexOf(k)>=0})}).slice(0,3);
    if(hitD.length||hitM.length){var h='';
      hitD.forEach(function(d){h+='<div class="site"><div class="si">💊</div><div class="sb"><b>'+esc(d.ko)+'</b><small>'+esc((d.brand?d.brand+' · ':'')+d.moa)+'</small></div>'+link('/library/drugs/?id='+d.id,'보기')+'</div>'});
      hitM.forEach(function(m){h+='<div class="site"><div class="si">🧬</div><div class="sb"><b>'+esc(m.name)+'</b><small>'+esc(m.full)+'</small></div>'+link('/library/biomarkers/?id='+encodeURIComponent(m.id),'보기')+'</div>'});
      return [{h:h+'<p class="sm">같은 약이라도 암종·병기·검사 결과에 따라 쓰는 조건이 달라요.</p>'}]}
  }
  /* 암종 */
  var cHit=CANCER.find(function(c){return n.indexOf(norm(c[1]))>=0||c[2].some(function(k){return n.indexOf(norm(k))>=0&&(/암|종/.test(t))})});
  if(cHit)return [{h:cancerCard(cHit)}];
  /* 사이트 키워드 */
  var scored=SITES.map(function(s){var sc=0;s.kw.forEach(function(k){if(n.indexOf(norm(k))>=0)sc+=norm(k).length>=3?3:2});if(n.indexOf(norm(s.name))>=0)sc+=4;return [sc,s]}).filter(function(x){return x[0]>=2}).sort(function(a,b){return b[0]-a[0]}).slice(0,3);
  if(scored.length)return [{h:'이곳으로 안내해 드릴게요.'+scored.map(function(x){return siteCard(x[1])}).join('')}];
  /* 증상 상담 → 노트봇 지식 */
  if(/아파|아픔|메스|구역|설사|변비|입안|저려|저림|피곤|피로|탈모|머리카락|먹어야|운동|우울|불안|잠|열이/.test(t))
    return [{h:'증상별 대처 안내는 <b>암환자 노트의 노트봇</b>이 자세히 알려드려요. 아래를 누르면 내용을 확인한 뒤 노트에서 물어볼 수 있어요.<div class="links">'+link('/note/?say='+encodeURIComponent(t),'📘 노트봇에게 묻기',true)+'</div><p class="sm">심하거나 갑자기 나빠지면 치료병원에 바로 연락하세요.</p>'}];
  return [{h:'제가 잘 이해하지 못했어요. 이렇게 물어보세요.<ul><li>"폐암 정보" · "펨브롤리주맙" · "HER2"</li><li>"치료비 지원" · "카페" · "건강검진"</li><li>"열 37.8" (노트에 기록)</li></ul><div class="qr">'+q('🏢 전체 메뉴','전체 메뉴')+q('💡 ApuDa 소개','ApuDa 소개')+'</div>'}];
}

/* ── UI ── */
var CSS=':host{all:initial}*{box-sizing:border-box;font-family:-apple-system,BlinkMacSystemFont,Pretendard,"Noto Sans KR","Apple SD Gothic Neo","Malgun Gothic",sans-serif}'+
'.fab{position:fixed;z-index:2147483000;bottom:calc(18px + env(safe-area-inset-bottom) + var(--apuda-fab-lift,0px));right:18px;display:var(--apuda-launcher-display,flex);align-items:center;gap:8px;border:0;border-radius:999px;padding:0 18px 0 14px;height:56px;background:linear-gradient(135deg,#246bfe,#0d4fb9);color:#fff;font-size:15px;font-weight:900;box-shadow:0 12px 28px rgba(36,107,254,.38);cursor:pointer}'+
'.fab.left{right:auto;left:calc(18px + var(--apuda-fab-left-safe,0px))}.fab span{font-size:22px}.fab:hover{transform:translateY(-2px)}'+
'.pn{position:fixed;z-index:2147483001;right:18px;bottom:calc(86px + env(safe-area-inset-bottom) + var(--apuda-fab-lift,0px));width:min(400px,calc(100vw - 24px));height:min(640px,calc(100dvh - 120px - var(--apuda-panel-height-reserve,0px)));display:none;flex-direction:column;background:#f6f9fd;border:1px solid #dbe5f2;border-radius:24px;box-shadow:0 30px 80px rgba(8,30,60,.28);overflow:hidden;color:#14213a}'+
'.pn.left{right:auto;left:calc(18px + var(--apuda-fab-left-safe,0px))}.pn.on{display:flex}'+
'@media(max-width:1439px){.fab.left b{display:none}.fab.left{width:56px;padding:0;justify-content:center}}'+
'.hd{display:flex;align-items:center;gap:10px;padding:14px 14px 12px;background:#fff;border-bottom:1px solid #e3eaf3}.hd i{width:36px;height:36px;border-radius:12px;background:linear-gradient(140deg,#246bfe,#5aa6ff);display:grid;place-items:center;color:#fff;font-style:normal;font-weight:900}.hd b{display:block;font-size:15px}.hd small{display:block;font-size:11px;color:#6b7a90;font-weight:700}.hd .x{margin-left:auto;border:1px solid #e3eaf3;background:#fff;border-radius:12px;width:40px;height:40px;font-size:18px;cursor:pointer;color:#14213a}.hd .m{border:1px solid #e3eaf3;background:#fff;border-radius:12px;height:40px;padding:0 10px;font-size:12px;font-weight:900;cursor:pointer;color:#14213a}'+
'.th{flex:1;overflow:auto;padding:14px;display:flex;flex-direction:column;gap:10px;font-size:15px;line-height:1.6}'+
'.mg{max-width:92%;padding:11px 13px;border-radius:16px;word-break:keep-all;overflow-wrap:anywhere}.me{align-self:flex-end;background:#246bfe;color:#fff;border-bottom-right-radius:5px}.bt{align-self:flex-start;background:#fff;border:1px solid #e3eaf3;border-bottom-left-radius:5px}.bt.red{background:#fff1f0;border-color:#fecaca}'+
'.mg ul,.mg ol{margin:6px 0;padding-left:20px}.mg p{margin:6px 0}.sm{font-size:12.5px;color:#6b7a90}'+
'.links{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}.go{display:inline-flex;align-items:center;min-height:40px;padding:0 12px;border-radius:12px;border:1px solid #cddcf2;background:#fff;color:#0d4fb9;font-size:13px;font-weight:900;text-decoration:none;cursor:pointer}.go.p{background:#246bfe;border-color:#246bfe;color:#fff}.go.red{background:#d92d20;border-color:#d92d20;color:#fff}'+
'.go:is([data-apuda-ko-resource],[data-apuda-en-resource]){max-width:100%;min-width:0;min-height:44px;padding:7px 10px;gap:8px;justify-content:space-between;font-size:14px;line-height:1.35}.go.p:is([data-apuda-ko-resource],[data-apuda-en-resource]){background:#0d4fb9;border-color:#0d4fb9}.result-link-label{min-width:0;overflow-wrap:anywhere}.result-language{flex:none;white-space:nowrap;font-size:.85em;font-weight:750;padding:3px 6px;border-radius:7px;background:#e7eef9;color:#203a60}.go:is([data-apuda-ko-resource],[data-apuda-en-resource]):focus-visible{outline:2px solid #102846;outline-offset:2px}'+
'@media(max-width:560px){.go:is([data-apuda-ko-resource],[data-apuda-en-resource]){flex:1 1 100%;min-height:48px}}'+
'.qr{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}.qb{border:0;background:#eaf2ff;color:#0d4fb9;border-radius:999px;min-height:38px;padding:0 12px;font-size:13px;font-weight:900;cursor:pointer;text-decoration:none;display:inline-flex;align-items:center}'+
'.site{display:flex;align-items:center;gap:10px;padding:9px 0;border-top:1px solid #eef2f7}.site:first-of-type{border-top:0}.si{width:36px;height:36px;border-radius:11px;background:#eef5ff;display:grid;place-items:center;font-size:18px;flex:0 0 auto}.sb{flex:1;min-width:0}.sb b{display:block;font-size:14px;line-height:1.35}.sb em{font-style:normal;color:#246bfe;font-size:11px;font-weight:900}.sb small{display:block;font-size:12px;color:#6b7a90;line-height:1.4}.site .go{min-height:34px;padding:0 10px;font-size:12px;flex:0 0 auto}'+
'.grp{margin:12px 0 2px;font-size:11px;font-weight:900;color:#246bfe;letter-spacing:.06em}'+
'.ch{display:flex;gap:6px;overflow-x:auto;padding:8px 12px 2px;scrollbar-width:none}.ch::-webkit-scrollbar{display:none}.ch button{flex:0 0 auto;border:1px solid #dbe5f2;background:#fff;border-radius:999px;height:38px;padding:0 12px;font-size:13px;font-weight:900;color:#2c3e57;cursor:pointer}'+
'form{display:flex;gap:8px;padding:8px 12px 12px;background:#f6f9fd}form input{flex:1;min-width:0;height:48px;border:1.5px solid #cdd9ea;border-radius:14px;padding:0 14px;font-size:16px;outline:none;color:#14213a;background:#fff}form input:focus{border-color:#246bfe}form button{width:48px;height:48px;border:0;border-radius:14px;background:#246bfe;color:#fff;font-size:18px;font-weight:900;cursor:pointer}'+
'.global-search-input:focus-visible{outline:2px solid #102846;outline-offset:2px}'+
'.global-search-submit{width:auto;min-width:64px;padding:0 12px;background:#0d4fb9;font-size:14px;white-space:nowrap}.global-search-submit:focus-visible{outline:2px solid #102846;outline-offset:2px}'+
'.global-retry .qb{min-height:44px}.global-retry .qb:focus-visible{outline:2px solid #102846;outline-offset:2px}'+
'.starter-examples{flex:none;margin:0 12px 8px}.starter-examples[hidden]{display:none}.starter-title{display:block;margin-bottom:4px;font-size:13px;font-weight:750}.starter-examples .qr{margin-top:0}.starter-examples .qb{max-width:100%;white-space:normal}'+
'.global-result-actions{display:flex;flex-wrap:wrap;justify-content:flex-end;gap:6px;flex:none;margin:0 12px 4px}.global-result-actions[hidden]{display:none}.latest-result,.clear-search{min-height:44px;max-width:100%;padding:0 12px;border:1px solid #cddcf2;border-radius:10px;color:#0d4fb9;background:#fff;font-size:13px;font-weight:750;cursor:pointer}.latest-result:focus-visible,.clear-search:focus-visible{outline:2px solid #102846;outline-offset:2px}.bt[tabindex]:focus{outline:2px solid #102846;outline-offset:2px}'+
'.ft{font-size:10.5px;color:#8594a8;text-align:center;padding:0 12px 10px}'+
'@media(max-width:560px){.fab{height:52px;padding:0 15px 0 12px;font-size:14px;bottom:calc(14px + env(safe-area-inset-bottom) + var(--apuda-fab-lift,0px));right:14px}.fab.left{left:calc(14px + var(--apuda-fab-left-safe,0px))}.fab b{display:none}.fab{width:56px;height:56px;padding:0;justify-content:center}.pn,.pn.left{left:0;right:0;bottom:0;width:100%;height:100dvh;border-radius:0}}'+
'.apuda-live-only{position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip-path:inset(50%);white-space:nowrap;border:0}'+
'@media print{.fab,.pn{display:none!important}}';

var starterLabels={en:'Example searches',ja:'検索例','zh-Hans':'搜索示例'};
var clearSearchLabels={en:'Clear this search session',ja:'今回の検索を消去', 'zh-Hans':'清空本次搜索'};
var latestResultLabels={en:'Go to latest result',ja:'最新の結果へ', 'zh-Hans':'转到最新结果'};
var host=document.createElement('div');host.id='apuda-bot';var root=host.attachShadow({mode:'open'});
var left=DS.pos==='left';
var koreanHomeReturn=!chrome&&CTX==='home'&&location.pathname==='/'&&/^ko(?:-|$)/i.test(document.documentElement.lang);
root.innerHTML=chrome?('<style>'+CSS+'</style><section class="pn" role="dialog" aria-label="'+esc(chrome[0])+'"><div class="hd"><i aria-hidden="true">A</i><div><b>'+esc(chrome[0])+'</b></div><button class="x" type="button" aria-label="'+esc(chrome[3])+'">✕</button></div><div class="th"></div><div class="apuda-live-only global-status" role="status" aria-live="polite" aria-atomic="true"></div><div class="apuda-live-only global-alert" role="alert" aria-atomic="true"></div><form><input class="global-search-input" aria-label="'+esc(chrome[1])+'" placeholder="'+esc(chrome[1])+'" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false" enterkeyhint="search"><button class="global-search-submit" type="submit">'+esc(chrome[2])+'</button></form><div class="starter-examples global-retry" role="group" aria-label="'+esc(starterLabels[globalLang])+'"><span class="starter-title" aria-hidden="true">'+esc(starterLabels[globalLang])+'</span><div class="qr">'+q(globalRetryCopy[globalLang][2])+q(globalRetryCopy[globalLang][3])+'</div></div><div class="global-result-actions" hidden><button type="button" class="latest-result">'+esc(latestResultLabels[globalLang])+'</button><button type="button" class="clear-search">'+esc(clearSearchLabels[globalLang])+'</button></div><div class="ft">'+esc(chrome[5])+'</div></section>'):('<style>'+CSS+'</style>'+
 (DS.launcher==='none'?'':'<button class="fab'+(left?' left':'')+'" aria-label="ApuDa 길잡이 열기"><span>🧭</span><b>'+(CTX==='home'?'무엇을 도와드릴까요?':'길잡이')+'</b></button>')+
 '<section class="pn'+(left?' left':'')+'" role="dialog" aria-label="ApuDa 길잡이"><div class="hd"><i>A</i><div><b>'+esc(C.t)+'</b><small>ApuDa.app · 어디든 안내해 드려요</small></div><button class="m" data-say="전체 메뉴">전체 메뉴</button><button class="x" aria-label="닫기">✕</button></div>'+
 '<div class="th"'+(koreanHomeReturn?'':' aria-live="polite"')+'></div>'+
 (koreanHomeReturn?'<div class="apuda-live-only global-status" role="status" aria-live="polite" aria-atomic="true"></div><div class="apuda-live-only global-alert" role="alert" aria-atomic="true"></div><div class="global-result-actions"><span class="sm ko-drug-wait" hidden aria-hidden="true">약물·검사 자료 확인 중</span><button type="button" class="latest-result" hidden>최신 결과로 이동</button><button type="button" class="clear-search">이 대화 지우기</button></div>':'')+
 '<div class="ch">'+C.chips.map(function(c){return '<button data-say="'+esc(c[1])+'">'+esc(c[0])+'</button>'}).join('')+'</div>'+
 '<form><input placeholder="'+(CTX==='home'?'예: 폐암 FAQ, 선행요법 뜻':CTX==='care'?'예: 아이 예방접종 일정, 가까운 병원 찾기':'예) 폐암 정보 · 펨브롤리주맙 · 치료비 지원')+'" aria-label="길잡이에게 묻기" '+(koreanHomeReturn?'enterkeyhint="search" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false"><button type="submit" class="global-search-submit">검색</button>':'enterkeyhint="send"><button aria-label="보내기">↑</button>')+'</form><div class="ft"><span class="ko-full-note">참고용 일반 정보예요 · 진료·진단·처방을 대신하지 않아요 · 입력은 이 기기에서 처리해요 · 노트 이동 시 확인 후 기록해요 · 응급 시 119</span>'+(koreanHomeReturn?'<span class="ko-short-note">참고용 · 진료 대체 아님 · 응급 시 119</span>':'')+'</div></section>');
var pn=root.querySelector('.pn'),th=root.querySelector('.th'),inp=root.querySelector('input'),started=false;
var koFollowTail=true;
function syncKoVisualViewport(){
  if(!koreanHomeReturn||!pn.classList.contains('on'))return;
  var v=window.visualViewport,layoutHeight=document.documentElement.clientHeight;
  // Only a shortened mobile viewport; honor pinch zoom and leave desktop sizing unchanged.
  if(v&&matchMedia('(max-width:560px)').matches&&Math.abs(v.scale-1)<0.01&&layoutHeight-v.height>=48&&v.height>0){
    pn.style.setProperty('--apuda-visible-height',Math.floor(v.height)+'px');
    pn.classList.toggle('ko-keyboard-short',v.height<420);
    pn.style.setProperty('--apuda-keyboard-inset',Math.max(0,Math.ceil(layoutHeight-v.offsetTop-v.height))+'px');
  }else{
    pn.style.removeProperty('--apuda-visible-height');
    pn.classList.remove('ko-keyboard-short');
    pn.style.removeProperty('--apuda-keyboard-inset');
  }
  if(koFollowTail)th.scrollTop=th.scrollHeight;
}
function rememberKoScroll(){
  if(pn.classList.contains('on'))koFollowTail=th.scrollHeight-th.clientHeight-th.scrollTop<=32;
}
if(koreanHomeReturn){
  th.addEventListener('scroll',rememberKoScroll,{passive:true});
  // Leave historical reading to native scroll anchoring.
  window.addEventListener('resize',syncKoVisualViewport,{passive:true});
  if(window.visualViewport){
    window.visualViewport.addEventListener('resize',syncKoVisualViewport,{passive:true});
    window.visualViewport.addEventListener('scroll',syncKoVisualViewport,{passive:true});
  }
}
function add(cls,h){
  var follow=!koreanHomeReturn||cls==='me'||cls.split(' ').includes('red')||th.scrollHeight-th.clientHeight-th.scrollTop<=32;
  var top=th.scrollTop,d=document.createElement('div');d.className='mg '+cls;d.innerHTML=h;th.appendChild(d);
  th.scrollTop=follow?th.scrollHeight:top;
  if(koreanHomeReturn)rememberKoScroll();
  return d;
}
var resultJump=root.querySelector('.latest-result'),starterExamples=root.querySelector('.starter-examples'),resultActions=root.querySelector('.global-result-actions'),latestResult=null;
// Announce a short update instead of automatically reading the query and entire reply.
var globalStatus=root.querySelector('.global-status'),globalAlert=root.querySelector('.global-alert'),announceTask=null;
var koSearchGeneration=0;
var koWaitNotice=root.querySelector('.ko-drug-wait'),koWaitTask=null;
var resultAnnouncements={
  en:['New search result.','No exact match. Search again or browse by cancer type.','Urgent guidance. Go to the latest result now.'],
  ja:['新しい検索結果があります。','一致する資料がありません。再検索するか、がんの種類から探せます。','緊急の案内があります。最新の結果を今すぐ確認してください。'],
  'zh-Hans':['有新的搜索结果。','未找到匹配资料。可重新搜索或按癌种查找。','有紧急提示。请立即查看最新结果。'],
  'zh-Hant':['有新的搜尋結果。','找不到相符資料。可重新搜尋或依癌別查找。','有緊急提示。請立即查看最新結果。'],
  ko:['새 검색 결과가 있습니다.','일치하는 자료가 없습니다. 다시 검색하거나 암종별로 찾아보세요.','긴급 안내가 있습니다. 지금 최신 결과를 확인하세요.']
};
function clearResultAnnouncement(){
  if(!globalStatus)return;
  clearTimeout(announceTask);announceTask=null;
  clearTimeout(koWaitTask);koWaitTask=null;
  if(koWaitNotice)koWaitNotice.hidden=true;
  globalStatus.textContent='';globalAlert.textContent='';
}
function announceResult(node,urgent){
  clearResultAnnouncement();
  var marked=node.querySelector('[lang]'),lang=marked&&marked.lang;
  if(!Object.hasOwn(resultAnnouncements,lang))lang=globalLang||'ko';
  var region=urgent?globalAlert:globalStatus;
  var message=resultAnnouncements[lang][urgent?2:node.querySelector('[data-apuda-no-match],[data-apuda-ko-resource-recovery]')?1:0];
  region.lang=lang;
  // A separate update after clearing lets repeated identical notices be announced.
  announceTask=setTimeout(function(){if(pn.classList.contains('on'))region.textContent=message;announceTask=null;},40);
}
function showLatestResult(){
  if(!latestResult)return;
  latestResult.focus({preventScroll:true});
  th.scrollTop+=latestResult.getBoundingClientRect().top-th.getBoundingClientRect().top-8;
}
if(resultJump){
  resultJump.onclick=showLatestResult;
  root.querySelector('.clear-search').onclick=function(){
    if(koreanHomeReturn)koSearchGeneration++;
    latestResult=null;
    clearResultAnnouncement();
    th.replaceChildren();
    inp.value='';
    imeActive=false;imeKey=false;clearTimeout(imeTimer);
    if(koreanHomeReturn){
      resultJump.hidden=true;add('bt',typeof C.g==='function'?C.g():C.g);
    }else{
      resultActions.hidden=true;starterExamples.hidden=false;
      add('bt','<p>'+esc(chrome[4])+'</p>');
    }
    inp.focus();
  };
}
function say(text,silentUser){if(!silentUser)add('me',esc(text));if(chrome){
  var first=null,urgent=false;reply(text).forEach(function(r){var node=add('bt'+(r.c?' '+r.c:''),r.h);if(!first)first=node;if(r.c==='red')urgent=true;});
  if(first){if(latestResult)latestResult.removeAttribute('tabindex');latestResult=first;latestResult.tabIndex=-1;resultActions.hidden=false;starterExamples.hidden=true;announceResult(first,urgent)}
  return;}
  // A new home search supersedes any prior search still waiting for optional data.
  var generation=koreanHomeReturn?++koSearchGeneration:koSearchGeneration;
  if(koreanHomeReturn){resultJump.hidden=true;clearResultAnnouncement();}
  var go=function(rows,missingDrugData){
    if(koreanHomeReturn&&generation!==koSearchGeneration)return;
    var first=null,urgentNode=null;
    (Array.isArray(rows)?rows:reply(text)).forEach(function(r){
      var hint=missingDrugData&&!first&&r.c!=='red'?'<p class="sm" data-apuda-ko-data-unavailable>약물·검사 상세 자료를 불러오지 못해 기본 안내를 보여드려요. 잠시 뒤 다시 검색할 수 있어요.</p>':'';
      var node=add('bt'+(r.c?' '+r.c:''),hint+r.h);
      if(!first)first=node;
      if(!urgentNode&&r.c==='red')urgentNode=node;
    });
    if(koreanHomeReturn&&first){
      if(latestResult)latestResult.removeAttribute('tabindex');
      latestResult=urgentNode||first;latestResult.tabIndex=-1;
      resultJump.hidden=false;announceResult(latestResult,!!urgentNode);
    }
  };
  if(!ONC&&/[a-z가-힣]/i.test(text)){
    if(koreanHomeReturn){
      // Existing urgent guidance must not wait for the optional drug database.
      var early=reply(text);
      if(early.some(function(row){return row.c==='red';})){go(early);return;}
      // These Korean catalog responses only use the local catalog, not the optional drug data.
      if(early.length&&early.every(function(row){
        return /^<div lang="ko" data-apuda-ko-(?:resources|catalog|broad-name|shortcode-choices|report-confirm|resource-recovery)=/.test(row.h||'');
      })){go(early);return;}
    }
    if(koreanHomeReturn){
      var settled=false;
      function finishOptionalData(){
        if(settled)return;
        settled=true;clearTimeout(deadline);go(null,!ONC);
      }
      koWaitTask=setTimeout(function(){
        if(settled||generation!==koSearchGeneration||!pn.classList.contains('on'))return;
        koWaitNotice.hidden=false;
        globalStatus.lang='ko';globalStatus.textContent='약물·검사 자료를 확인하고 있어요.';
      },300);
      var deadline=setTimeout(finishOptionalData,1800);
      loadOnc().then(finishOptionalData,finishOptionalData);
    }else loadOnc().then(function(){go();});
  }else go();
}
var globalOpener=null,globalReturnKey=koreanHomeReturn?'apudaKoSearchReturn':'apudaGlobalSearchReturn';
function globalReturnState(pending){
  try{
    var state=history.state;
    if(state!==null&&Object.getPrototypeOf(state)!==Object.prototype)return;
    var next=Object.assign({},state);
    if(pending)next[globalReturnKey]=true;else delete next[globalReturnKey];
    history.replaceState(next,''); // UI flag only; never store the query or results.
  }catch(ignore){}
}
if(chrome||koreanHomeReturn)window.addEventListener('pageshow',function(e){
  if(!history.state||history.state[globalReturnKey]!==true)return;
  globalReturnState(false);
  var entry=performance.getEntriesByType('navigation')[0];
  if(!(e.persisted||(entry&&entry.type==='back_forward')))return;
  if(koreanHomeReturn){
    // Reopen a fresh search even when the browser restored the old DOM from cache.
    koSearchGeneration++;th.replaceChildren();inp.value='';started=false;latestResult=null;resultJump.hidden=true;clearResultAnnouncement();open();return;
  }
  if(!pn.classList.contains('on')){
    globalOpener=document.querySelector('[data-apuda-global-open]');open();
  }
});
function open(text,keyboardOpen){pn.classList.add('on');if(chrome){if(globalOpener)globalOpener.setAttribute('aria-expanded','true');if(!started){started=true;add('bt','<p>'+esc(chrome[4])+'</p>')}(keyboardOpen?inp:root.querySelector('.x')).focus();if(text)say(text);return;}if(!started){started=true;add('bt',typeof C.g==='function'?C.g():C.g)}if(text)say(text);if(koreanHomeReturn){if(fab)fab.setAttribute('aria-expanded','true');syncKoVisualViewport();}if(koreanHomeReturn&&keyboardOpen){inp.focus();return;}if(koreanHomeReturn&&koFullScreen.matches){root.querySelector('.x').focus({preventScroll:true});return;}setTimeout(function(){if(pn.classList.contains('on')&&matchMedia('(min-width:561px)').matches)inp.focus()},50)}
function close(){var wasOpen=pn.classList.contains('on');pn.classList.remove('on');if(chrome||koreanHomeReturn)clearResultAnnouncement();if(chrome&&wasOpen&&globalOpener&&globalOpener.isConnected){globalOpener.setAttribute('aria-expanded','false');globalOpener.focus()}
 if(koreanHomeReturn&&wasOpen&&fab&&fab.isConnected){fab.setAttribute('aria-expanded','false');fab.focus();}
}
var koFullScreen=matchMedia('(max-width:560px)');
if(koreanHomeReturn)pn.addEventListener('keydown',function(e){
  if(e.key!=='Tab'||e.altKey||e.ctrlKey||e.metaKey||e.defaultPrevented||!koFullScreen.matches||!pn.classList.contains('on'))return;
  // The phone panel covers the page; don't send Tab to controls behind it.
  var stops=Array.prototype.filter.call(pn.querySelectorAll('a[href],button,input,select,textarea,[tabindex]'),function(el){
    return el.tabIndex>=0&&!el.matches(':disabled')&&el.getClientRects().length&&getComputedStyle(el).visibility==='visible';
  });
  if(!stops.length)return;
  var active=root.activeElement;
  if((e.shiftKey&&active===stops[0])||(!e.shiftKey&&active===stops[stops.length-1])){
    e.preventDefault();(e.shiftKey?stops[stops.length-1]:stops[0]).focus();
  }
});
var fab=root.querySelector('.fab');
if(koreanHomeReturn&&fab){
  pn.id='apuda-ko-search-panel';
  fab.setAttribute('aria-controls',pn.id);fab.setAttribute('aria-expanded','false');
  root.querySelector('style').textContent+='\n@media(prefers-contrast:more),(forced-colors:active){#apuda-ko-search-panel .bt.red{border:3px double currentColor}#apuda-ko-search-panel .bt.red::before{content:"긴급 안내";display:block;margin-bottom:4px;font-weight:900}#apuda-ko-search-panel .ft,#apuda-ko-search-panel .sm{color:#243952}}@media(forced-colors:active){#apuda-ko-search-panel form button,#apuda-ko-search-panel .hd button,#apuda-ko-search-panel .go,#apuda-ko-search-panel .latest-result,#apuda-ko-search-panel .clear-search{border:2px solid ButtonText;background:ButtonFace;color:ButtonText}#apuda-ko-search-panel form input{border:2px solid CanvasText;color:CanvasText;background:Canvas}#apuda-ko-search-panel :is(button,input,a):focus-visible{outline:2px solid Highlight;outline-offset:2px}#apuda-ko-search-panel .bt.red,#apuda-ko-search-panel .ft,#apuda-ko-search-panel .sm{color:CanvasText}}';
  root.querySelector('style').textContent+='\n#apuda-ko-search-panel.ko-keyboard-short .ch,#apuda-ko-search-panel.ko-keyboard-short .hd i,#apuda-ko-search-panel.ko-keyboard-short .hd small,#apuda-ko-search-panel.ko-keyboard-short .ko-full-note{display:none}#apuda-ko-search-panel .ko-short-note{display:none}#apuda-ko-search-panel.ko-keyboard-short .ko-short-note{display:inline}#apuda-ko-search-panel.ko-keyboard-short .hd{padding:5px 10px}#apuda-ko-search-panel.ko-keyboard-short form{padding-block:4px}#apuda-ko-search-panel.ko-keyboard-short .ft{padding:2px 9px 4px;line-height:1.25}#apuda-ko-search-panel.ko-keyboard-short .hd b{line-height:1.15}#apuda-ko-search-panel.ko-keyboard-short .hd .m{max-width:44%;padding-inline:6px}#apuda-ko-search-panel.ko-keyboard-short .global-result-actions{flex-wrap:nowrap;justify-content:flex-start;overflow-x:auto}#apuda-ko-search-panel.ko-keyboard-short .global-result-actions button{flex:none;white-space:nowrap}';
  root.querySelector('style').textContent+='\n#apuda-ko-search-panel .hd>div{flex:1;min-width:0;overflow-wrap:anywhere}#apuda-ko-search-panel .hd i{flex:none}#apuda-ko-search-panel .hd .m{flex:none;max-width:36%;height:auto;min-height:44px;padding:5px 8px;line-height:1.2;word-break:keep-all;overflow-wrap:anywhere}#apuda-ko-search-panel .hd .x{flex:none;width:44px;height:auto;min-height:44px;line-height:1.1;padding:2px}#apuda-ko-search-panel form input,#apuda-ko-search-panel form button{height:auto;min-height:48px;line-height:1.35;padding-block:6px}#apuda-ko-search-panel .ch button{height:auto;min-height:38px;line-height:1.25;padding-block:6px}@media(max-width:390px){#apuda-ko-search-panel .hd small{display:none}}@media(max-width:340px){#apuda-ko-search-panel .hd i{display:none}}';
  root.querySelector('style').textContent+='\n@media(max-width:560px){#apuda-ko-search-panel{height:var(--apuda-visible-height,100dvh);bottom:var(--apuda-keyboard-inset,0px)}}';
  root.querySelector('style').textContent+='\n.ko-drug-wait{align-self:center;margin-inline-end:auto;color:#304762;font-size:12px;font-weight:700}';
  root.querySelector('style').textContent+='\n#apuda-ko-search-panel .th{min-height:0;overscroll-behavior:contain}#apuda-ko-search-panel .th>.mg,#apuda-ko-search-panel .hd,#apuda-ko-search-panel .ch,#apuda-ko-search-panel form,#apuda-ko-search-panel .ft{flex-shrink:0}@media(max-height:460px){#apuda-ko-search-panel .hd{padding:6px 12px}#apuda-ko-search-panel .hd small{display:none}}@media(min-width:561px) and (max-height:460px){#apuda-ko-search-panel{bottom:8px;height:min(640px,calc(100dvh - 16px))}}';
  root.querySelector('style').textContent+='\n@media(max-width:560px){#apuda-ko-search-panel .bt .links{gap:8px}#apuda-ko-search-panel .bt .links>.go{box-sizing:border-box;flex:1 1 100%;min-width:0;max-width:100%;min-height:48px;height:auto;padding:8px 12px;text-align:left;line-height:1.35;white-space:normal;overflow-wrap:anywhere}}';
  root.querySelector('style').textContent+='\n.fab:focus-visible,.pn button:focus-visible,.pn a:focus-visible,.pn input:focus-visible{outline:3px solid #1d4ed8;outline-offset:2px}';
}
if(fab)fab.onclick=function(e){pn.classList.contains('on')?close():open(null,e.detail===0)};
root.querySelector('.x').onclick=close;
var imeActive=false,imeKey=false,imeTimer=null,imeAware=!!chrome||koreanHomeReturn;
function withinIme(e){return imeActive||imeKey||e.isComposing||e.keyCode===229}
if(imeAware){
  inp.addEventListener('compositionstart',function(){imeActive=true});
  inp.addEventListener('compositionend',function(){imeActive=false});
  inp.addEventListener('blur',function(){imeActive=false});
  inp.addEventListener('keydown',function(e){
    if(!withinIme(e))return;
    if(e.key!=='Enter'&&e.key!=='Escape'&&e.code!=='Enter'&&e.code!=='NumpadEnter'&&e.keyCode!==229)return;
    // Let the IME commit/cancel. Suppress only the form or panel action from this key.
    imeKey=true;clearTimeout(imeTimer);imeTimer=setTimeout(function(){imeKey=false},0);
  });
}
root.querySelector('form').onsubmit=function(e){e.preventDefault();if(imeAware&&(imeActive||imeKey))return;var v=inp.value.trim();if(!v)return;inp.value='';say(v)};
root.addEventListener('click',function(e){
  if(e.target.closest('[data-ko-resource-retry]')){inp.focus();return;}
  var edit=e.target.closest('[data-edit-search]');
  if(chrome&&edit){
    var bubble=edit.closest('.mg'),previous=bubble&&bubble.previousElementSibling;
    if(previous&&previous.classList.contains('me'))inp.value=previous.textContent;
    inp.focus();inp.select();return;
  }
  var b=e.target.closest('[data-say]');if(b){e.preventDefault();say(b.dataset.say);if(chrome&&b.closest('.starter-examples'))showLatestResult();return}
  var transfer=e.target.closest('[data-note-handoff]');if(transfer){e.preventDefault();handoff(transfer.dataset.noteHandoff);return}
  var nb=e.target.closest('[data-note]');if(nb&&window.sendText){window.sendText(nb.dataset.note);close();return}
  var cb=e.target.closest('[data-click]');if(cb){var el=document.querySelector(cb.dataset.click);if(el){close();el.click()}return}
  var resource=e.target.closest('a.go,a.qb');
  if(!resource)return;
  if(chrome&&resource.hasAttribute('data-apuda-ko-resource')&&resource.origin===location.origin&&!resource.target){
    if(!e.defaultPrevented&&e.button===0&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&!e.altKey)globalReturnState(true);
    return;
  }
  if(koreanHomeReturn&&resource.closest('.bt')&&resource.origin===location.origin&&!resource.target&&
     /^(?:\/library\/(?:faq|terms)\/|\/library\/first30\/(?:books\/\d{2}\/?)?)$/.test(resource.pathname)&&
     (resource.search===''||resource.pathname==='/library/faq/'&&/^\?cancer=[a-z-]+$/.test(resource.search))&&
     !e.defaultPrevented&&e.button===0&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&!e.altKey){
    globalReturnState(true);return;
  }
  if(!/target/.test(resource.outerHTML))setTimeout(close,50)});
document.addEventListener('keydown',function(e){if(e.key==='Escape'&&(!imeAware||!withinIme(e)))close()});
function mount(){document.body.appendChild(host);if(chrome){var button=document.querySelector('[data-apuda-global-open]');if(button){button.setAttribute('aria-expanded','false');button.addEventListener('click',function(e){globalOpener=button;open(null,e.detail===0)});button.closest('section').hidden=false}}}
if(document.body)mount();else document.addEventListener('DOMContentLoaded',mount);
window.ApudaBot={open:open,close:close,ask:function(t){open(t)},context:CTX};
})();

