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
if(!window.ApudaTransit&&!document.querySelector('script[src*="apuda-transit.js"]')){var tsc=document.createElement('script');tsc.src=A('/assets/apuda-transit.js');tsc.defer=true;(document.head||document.documentElement).appendChild(tsc)}

/* ── 사이트 지도 ── */
var SITES=[
 {id:'home',fl:'',ico:'🏢',name:'ApuDa 홈 (5층 빌딩)',url:'/',desc:'층을 눌러 필요한 서비스로 이동',kw:['홈','처음','메인','빌딩','첫화면']},
 {id:'about',fl:'',ico:'💡',name:'ApuDa 소개·사용법',url:'/about/',desc:'ApuDa.app이 무엇인지, 층별로 무엇을 하는지',kw:['소개','사용법','어떤곳','뭐하는','apuda가','아프다가','이용방법','도움말']},
 {id:'cancercheck',fl:'1F',ico:'🧭',name:'암 위험도 체크',url:'/risk/',desc:'생활습관과 주요 위험요인을 3분 만에 확인',kw:['위험도','위험요인','가능성','자가진단','암일까','걸릴','예방']},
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
 {id:'cafe',fl:'5F',ico:'💬',name:'ApuDa 카페 (커뮤니티)',url:'https://cafe.naver.com/2ndpart',ext:1,desc:'환자·보호자 경험 나누기',kw:['카페','커뮤니티','후기','경험','모임','소통','다른환자','이야기']},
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
 home:{t:'ApuDa 길잡이',g:'안녕하세요, <b>ApuDa 길잡이</b>예요. 지금 필요한 것을 말씀하시면 맞는 층으로 바로 안내해 드려요.',chips:[['🎗️ 내 암종 정보','암종 고르기'],['🔎 암 용어 찾기','암 용어 찾기'],['📖 진단 첫 30일 책','첫 30일 책'],['📘 체온·증상 기록','노트'],['💰 치료비 지원','치료비 지원'],['🚨 응급 증상','응급'],['💡 ApuDa 소개','ApuDa 소개']]},
 about:{t:'ApuDa 길잡이',g:'궁금한 서비스를 말씀하시면 사용법을 알려드리고 바로 데려다 드려요.',chips:[['🏢 층별 안내','전체 메뉴'],['🎗️ 내 암종 정보','암종 고르기'],['📘 노트 사용법','노트 사용법'],['💊 약 찾기','항암제']]},
 mini:{t:'무료 웹북 도우미',g:function(){var c=curCancer();return '<b>'+(c?c[1]+' ':'')+'첫 30일 웹북</b>을 보고 계세요. 웹에서 앞부분을 읽고, <b>책 전체 PDF도 코드 없이 무료</b>로 받을 수 있어요. 위쪽 PDF 받기를 눌러 주세요.'},chips:[['⬇ 다운로드 방법','다운로드 방법'],['❓ 이 암 FAQ','이 암 FAQ'],['🗺️ 이 암 치료결정 지도','이 암 치료지도'],['💊 관련 항암제','이 암 약'],['📚 다른 암종 책','다른 암종 책']]},
 faq:{t:'FAQ 도우미',g:'질문을 눌러 펼쳐 보세요. 진료 때 물어볼 질문은 <b>노트에 저장</b>해 두면 진료요약에 모여요.',chips:[['📖 첫 30일 책 읽기','이 암 책'],['🗺️ 치료결정 지도','이 암 치료지도'],['📘 질문 노트에 저장','질문 저장 방법']]},
 drugs:{t:'Drug Hub 도우미',g:'<b>약 이름을 그대로</b> 써 주세요(상품명·성분명 모두 OK). 기전·부작용·공급상태·뉴스를 바로 보여드려요.',chips:[['🔎 예: 펨브롤리주맙','펨브롤리주맙'],['📦 공급부족 표시란?','공급부족이란'],['🧬 바이오마커 보기','바이오마커'],['📘 내 약 노트에 기록','약 기록 방법']]},
 biomarkers:{t:'바이오마커 도우미',g:'검사 이름(EGFR, HER2, PD-L1, MSI…)을 쓰시면 그 검사가 왜 필요한지와 관련 약으로 연결해 드려요.',chips:[['🔎 예: HER2','HER2'],['📄 결과지 읽는 법','결과지 읽는 법'],['🗺️ 치료결정 지도','치료결정 지도']]},
 map:{t:'치료결정 지도 도우미',g:'위쪽 표지를 눌러 암종을 바꿀 수 있어요. 오른쪽 <b>진료실 질문 3가지</b>는 노트에 저장해 진료 때 꺼내 보세요.',chips:[['🎗️ 암종 바꾸기','암종 고르기'],['💊 이 암 관련 약','이 암 약'],['📘 질문 노트에 저장','질문 저장 방법']]},
 note:{t:'ApuDa 길잡이',g:'노트 기록은 아래 입력창(노트봇)에 쓰시면 돼요. 저는 <b>다른 층·서비스로 이동</b>과 사용법을 도와드려요.',chips:[['📘 노트 사용법','노트 사용법'],['🚨 응급 판단','응급'],['🎗️ 내 암종 정보','암종 고르기'],['🏢 다른 층으로','전체 메뉴']]},
 news:{t:'뉴스 도우미',g:'뉴스에 나온 약이나 검사가 궁금하면 이름을 써 주세요. Drug Hub·바이오마커로 연결해 드려요.',chips:[['🎗️ 항암제 뉴스','항암제 뉴스'],['💊 약 찾아보기','항암제'],['🧬 검사 찾아보기','바이오마커']]},
 cancercheck:{t:'1F 위험도 도우미',g:'<b>1F 암 위험도 체크</b>예요. 결과는 <b>진단이 아니라</b> 생활습관·가족력을 돌아보는 참고용이에요. 걱정되는 결과가 나오면 검진으로 확인하세요.',chips:[['📊 결과 어떻게 봐요?','위험도 결과 해석'],['🧬 가족력이 있어요','가족력'],['🥗 위험 낮추는 습관','위험 낮추는 습관'],['🩺 나라 암검진 대상','국가암검진'],['🩺 추가 검진 항목','건강검진'],['🏢 ApuDa 홈','홈']]},
 checkup:{t:'1F 건강검진 도우미',g:'<b>1F 건강검진 선택 항목</b>이에요. 먼저 <b>국가암검진 대상</b>인지 확인하고, 나이·가족력·증상에 따라 추가 검사를 의사와 상의하세요.',chips:[['🩺 국가암검진 대상','국가암검진'],['➕ 추가 검사 고르는 법','추가 검사 고르는 법'],['🚩 검진 기다리면 안 되는 증상','검진보다 진료'],['🧭 암 위험도 체크','위험도'],['🏢 ApuDa 홈','홈']]},
 support:{t:'3F 지원 도우미',g:'<b>3F 나에게 맞는 지원</b>이에요. 암 진단 후 받을 수 있는 대표 제도를 쉽게 알려드리고, 필요한 서류는 노트에 적어 두게 도와드려요.',chips:[['🧾 산정특례란?','산정특례란'],['💰 의료비 지원 종류','의료비 지원 종류'],['📝 준비할 서류','준비할 서류'],['🏥 누구에게 물어보나','지원 상담처'],['💬 다른 환자 경험','카페'],['🏢 ApuDa 홈','홈']]},
 care:{t:'Care 도우미',g:'<b>ApuDa Care</b>는 일상 건강·예방 정보예요. 암 치료 중이라면 같은 증상도 기준이 달라요 — 치료 기록과 위험 신호는 <b>암환자 노트</b>에서 확인하세요.',chips:[['💉 치료 중 예방접종','치료 중 예방접종'],['🤒 감기·열이 나요','치료 중 열'],['📘 암환자 노트','노트'],['📚 암 정보 서재','서재'],['🏢 ApuDa 홈','홈']]},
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
loadOnc();

/* ── 응답 만들기 ── */
function esc(v){return String(v==null?'':v).replace(/[&<>"']/g,function(m){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]})}
function norm(s){return String(s||'').toLowerCase().replace(/\s+/g,'')}
function noteHandoff(text,label,primary){return '<button type="button" class="'+(primary?'go p':'go')+'" data-note-handoff="'+esc(text)+'">'+esc(label)+' →</button>'}
function link(url,label,primary){if(url.indexOf('/note/?say=')===0){var text='';try{text=decodeURIComponent(url.slice('/note/?say='.length));}catch(ignore){}return noteHandoff(text,label,primary);}var ext=/^https?:/.test(url)&&url.indexOf(location.origin)!==0&&!(BASE&&url.indexOf(BASE)===0);return '<a class="'+(primary?'go p':'go')+'" href="'+esc(/^\//.test(url)?A(url):url)+'"'+(ext?' target="_blank" rel="noopener"':'')+'>'+esc(label)+(ext?' ↗':' →')+'</a>'}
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
var ABOUT='<b>ApuDa.app — 아프지만, 다행이다.</b><p>암 진단 전 위험도 확인부터 진단 첫 30일, 치료 중 기록, 비용 지원, 커뮤니티까지 <b>환자와 보호자가 다음에 할 일</b>을 한 건물 안에서 찾도록 만든 무료 서비스예요.</p><ul><li><b>1F</b> 암 위험도·건강검진</li><li><b>2F</b> 암종별 첫 30일 책(미리보기·전체 PDF)·FAQ·치료결정 지도·Drug Hub·바이오마커</li><li><b>3F</b> 산정특례·의료비 지원</li><li><b>4F</b> 암환자 노트(기록·진료요약)</li><li><b>5F</b> 환자·보호자 카페</li></ul><p class="sm">모든 정보는 환자교육용이며 진단·처방을 대신하지 않아요.</p><div class="links">'+link('/about/','자세한 소개·사용법',true)+'</div>';
var NOTE_HOW='<b>암환자 노트 사용법</b><ol><li>아래 입력창에 말하듯 쓰기 — "열 37.8 통증 3점", "다음주 화 10시 항암 3차", "약: 카페시타빈 아침저녁 3알", "질문: 운동해도 되나요?"</li><li>잘못 저장되면 <b>↩ 마지막 기록 취소</b> (새 기록을 저장하기 전까지)</li><li>위험 신호(38℃·혈변·통증 7점↑)는 바로 연락 안내가 떠요</li><li>진료 갈 땐 <b>진료요약</b> 탭을 의료진에게 보여주기</li><li>⚙︎에서 병원 번호를 넣어두면 🚨 응급 화면에서 바로 전화</li></ol><p class="sm">기록은 이 기기 안에만 저장돼요. 폰을 바꾸기 전엔 ⚙︎ → 백업 파일 받기.</p>';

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
var glossaryTermLinks={"Ki-67 증식지수":"ki67","EGFR":"egfr","KRAS":"kras","PC":"pc","ADC":"adc","pCR/PCR":"pcr","eGFR 수치":"egfr-kidney","선행요법":"neoadjuvant","수술 후 보조요법":"adjuvant","지지요법":"supportive-care","어떤 자료를 찾으시나요?":"adjunct","케모포트":"chemoport","유도요법":"induction","공고요법":"consolidation","유지요법":"maintenance","구제요법":"salvage","치료 주기":"cycle","1차 치료":"first-line","2차 치료":"second-line","완전반응":"complete-response","관해":"remission","장루":"ostomy","절제면":"margin","감시림프절 생검":"slnb","구강점막염":"mucositis","말초신경병증":"neuropathy","림프부종":"lymphedema","탈모":"alopecia","방사선 피부염":"radiation-dermatitis","미각 변화":"dysgeusia","구강건조증":"xerostomia","CINV":"cinv","CTCAE":"ctcae","G-CSF":"g-csf","급성골수성백혈병(AML)":"aml","급성림프모구백혈병(ALL)":"all","만성골수성백혈병(CML)":"cml","만성림프구성백혈병(CLL)":"cll","비소세포폐암(NSCLC)":"nsclc","소세포폐암(SCLC)":"sclc","삼중음성유방암(TNBC)":"tnbc","교모세포종(GBM)":"gbm","미만성 거대 B세포 림프종(DLBCL)":"dlbcl","원발성 중추신경계 림프종(PCNSL)":"pcnsl","폐암":"lung","유방암":"breast","LC":"lc","BC":"bc","LC·BC":"lcbc","암 성장에 관여하는 드라이버 변이":"lung-driver","EGFR 엑손 19 결실":"egfr-exon19-deletion","EGFR L858R":"egfr-l858r","EGFR 엑손 20 삽입":"egfr-exon20-insertion","EGFR T790M":"egfr-t790m","ROS1 유전자 융합":"ros1-fusion","RET 유전자 융합":"ret-fusion","MET 엑손 14 건너뛰기":"met-exon14-skipping","KRAS G12C":"kras-g12c","BRAF V600E":"braf-v600e","NTRK 유전자 융합":"ntrk-fusion","EML4–ALK 유전자 융합":"eml4-alk","불일치 복구 기능 보존(pMMR)":"pmmr","현미부수체 안정형(MSS)":"mss","저빈도 현미부수체 불안정성(MSI-L)":"msi-low","불일치 복구 단백질 면역조직화학검사(MMR IHC)":"mmr-ihc","현미부수체 불안정성 PCR 검사(MSI-PCR)":"msi-pcr","MLH1·PMS2 단백질 소실":"mlh1-pms2-loss","MSH2·MSH6 단백질 소실":"msh2-msh6-loss","PMS2 단독 소실":"pms2-only-loss","MSH6 단독 소실":"msh6-only-loss","MLH1 프로모터 메틸화":"mlh1-methylation","린치 증후군(Lynch syndrome)":"lynch-syndrome","RAS 야생형":"ras-wild-type","세포유리 DNA(cfDNA)":"cfdna","변이 대립유전자 비율(VAF)":"vaf","혈장 종양 DNA 분율":"plasma-tumor-fraction","조직 내 종양세포 비율":"tumor-cellularity","검출 한계(LoD)":"lod","염기서열 읽기 깊이":"read-depth","분석 범위 충족률":"coverage-breadth","검체량 부족(QNS)":"qns","유전자검사 판정 불가":"genomic-indeterminate","의미 불확실 클론성 조혈(CHIP)":"chip","종양·정상 검체 쌍 검사":"paired-tumor-normal","RNA 기반 차세대염기서열분석":"rna-based-ngs","위식도접합부(GEJ)":"gej","위식도접합부 선암(GEJ 선암)":"gej-adenocarcinoma","위암 HER2 단백질 염색":"gastric-her2-ihc","위암 HER2 IHC 2+":"gastric-her2-2plus","위암 HER2 유전자 증폭 검사":"gastric-her2-ish","위암 HER2 발현의 부위별 차이":"gastric-her2-heterogeneity","클라우딘 18.2(CLDN18.2)":"cldn18-2","CLDN18.2 단백질 염색":"cldn18-2-ihc","CLDN18.2 양성":"cldn18-2-positive","위암 PD-L1 종합 양성 점수(PD-L1 CPS)":"gastric-pdl1-cps","엡스타인–바 바이러스 관련 위암(EBV 관련 위암)":"ebv-gastric","EBER 제자리부합검사(EBER ISH)":"eber-ish","췌관선암(PDAC)":"pdac","절제 가능 췌장암":"pancreas-resectable","경계성 절제 가능 췌장암":"pancreas-borderline","국소 진행 췌장암":"pancreas-locally-advanced","췌장 전용 CT":"pancreas-protocol-ct","내시경초음파(EUS)":"pancreas-eus","내시경초음파 유도 조직생검(EUS-FNB)":"pancreas-eus-fnb","내시경 역행 담췌관 조영술(ERCP)":"pancreas-ercp","담도 스텐트":"biliary-stent","당항원 19-9(CA19-9)":"ca19-9","췌십이지장절제술(휘플 수술)":"whipple","원위부 췌장절제술":"distal-pancreatectomy","담도계 암(BTC)":"biliary-tract-cancer","담관암(CCA)":"cholangiocarcinoma","간내 담관암(iCCA)":"intrahepatic-cca","간문부 담관암(pCCA)":"perihilar-cca","원위부 담관암(dCCA)":"distal-cca","담낭암":"gallbladder-cancer","FGFR2 융합·재배열":"fgfr2-fusion","담관암 IDH1 R132 변이":"idh1-r132","담도암 HER2 단백질 염색":"biliary-her2-ihc","자기공명 담췌관조영술(MRCP)":"mrcp","경피경간 담도 배액술(PTBD)":"ptbd","담관 막힘":"biliary-obstruction","PSA 밀도(PSAD)":"psa-density","PSA 변화 속도(PSAV)":"psa-velocity","유리 PSA 비율(percent free PSA)":"percent-free-psa","전립선 MRI 판독 분류(PI-RADS)":"pi-rads","다중매개변수 전립선 MRI(mpMRI)":"prostate-mpmri","글리슨 점수(Gleason score)":"gleason-score","전립선암 병리 등급군(Grade Group)":"prostate-grade-group","글리슨 3+4=7":"gleason-3-plus-4","글리슨 4+3=7":"gleason-4-plus-3","전립선 MRI 표적 조직검사":"mri-targeted-prostate-biopsy","전립선 체계적 조직검사":"systematic-prostate-biopsy","PSMA PET 영상검사":"psma-pet","한국 갑상선 초음파 분류(K-TIRADS)":"k-tirads","K-TIRADS 3: 낮은 의심 소견":"k-tirads-3","K-TIRADS 4: 중간 의심 소견":"k-tirads-4","K-TIRADS 5: 높은 의심 소견":"k-tirads-5","갑상선 베데스다 세포검사 분류":"thyroid-bethesda","베데스다 I: 비진단":"bethesda-thyroid-1","베데스다 II: 양성":"bethesda-thyroid-2","베데스다 III: 의미 불확실 비정형":"bethesda-thyroid-3","베데스다 IV: 여포성 종양":"bethesda-thyroid-4","베데스다 V: 악성 의심":"bethesda-thyroid-5","베데스다 VI: 악성":"bethesda-thyroid-6","항갑상선글로불린 항체(TgAb)":"thyroglobulin-antibody"};
function glossaryTermLink(label){
 if(!Object.prototype.hasOwnProperty.call(glossaryTermLinks,label))return '';
 return link('/library/terms/#'+glossaryTermLinks[label],label==='EGFR'?'EGFR·eGFR 뜻 구분 보기':'ApuDa에서 뜻풀이 보기',true);
}
function glossaryQuestionKey(t){
 var key=norm(t.normalize('NFKC')).replace(/[?？!.。]+$/g,'');
 return key.replace(/(?:무슨뜻(?:이에요|인가요)?|어떤뜻(?:이에요|인가요)?|뭐(?:예요|에요|죠)|뭔가요|뜻)$/,'').replace(/(?:은|는|이|가|의)$/,'');
}
var reportTermLabels={"driveralteration":"암 성장에 관여하는 드라이버 변이","드라이버변이":"암 성장에 관여하는 드라이버 변이","드라이버돌연변이":"암 성장에 관여하는 드라이버 변이","암드라이버변이":"암 성장에 관여하는 드라이버 변이","암유발변이":"암 성장에 관여하는 드라이버 변이","drivermutation":"암 성장에 관여하는 드라이버 변이","epidermalgrowthfactorreceptorexon19deletion":"EGFR 엑손 19 결실","egfr엑손19결실":"EGFR 엑손 19 결실","egfr엑손19결손":"EGFR 엑손 19 결실","egfr엑손19삭제":"EGFR 엑손 19 결실","egfrexon19deletion":"EGFR 엑손 19 결실","egfrex19del":"EGFR 엑손 19 결실","exon19del":"EGFR 엑손 19 결실","ex19del":"EGFR 엑손 19 결실","epidermalgrowthfactorreceptorp.leu858argsubstitution":"EGFR L858R","egfrl858r":"EGFR L858R","l858r":"EGFR L858R","egfr엑손21l858r":"EGFR L858R","egfrexon21l858r":"EGFR L858R","p.leu858arg":"EGFR L858R","epidermalgrowthfactorreceptorexon20insertion":"EGFR 엑손 20 삽입","egfr엑손20삽입":"EGFR 엑손 20 삽입","egfr엑손20삽입변이":"EGFR 엑손 20 삽입","egfrexon20insertion":"EGFR 엑손 20 삽입","egfrex20ins":"EGFR 엑손 20 삽입","ex20ins":"EGFR 엑손 20 삽입","exon20ins":"EGFR 엑손 20 삽입","epidermalgrowthfactorreceptorp.thr790metsubstitution":"EGFR T790M","egfrt790m":"EGFR T790M","t790m":"EGFR T790M","egfr엑손20t790m":"EGFR T790M","p.thr790met":"EGFR T790M","rosprotooncogene1receptortyrosinekinasegenefusion":"ROS1 유전자 융합","ros1융합":"ROS1 유전자 융합","ros1유전자융합":"ROS1 유전자 융합","ros1재배열":"ROS1 유전자 융합","로스원융합":"ROS1 유전자 융합","ros1fusion":"ROS1 유전자 융합","ros1genefusion":"ROS1 유전자 융합","retprotooncogenegenefusion":"RET 유전자 융합","ret융합":"RET 유전자 융합","ret유전자융합":"RET 유전자 융합","ret재배열":"RET 유전자 융합","렛융합":"RET 유전자 융합","retfusion":"RET 유전자 융합","retgenefusion":"RET 유전자 융합","metprotooncogeneexon14skipping":"MET 엑손 14 건너뛰기","met엑손14건너뛰기":"MET 엑손 14 건너뛰기","met14번엑손스키핑":"MET 엑손 14 건너뛰기","met엑손14스키핑":"MET 엑손 14 건너뛰기","metexon14skipping":"MET 엑손 14 건너뛰기","metex14":"MET 엑손 14 건너뛰기","met14skipping":"MET 엑손 14 건너뛰기","krasprotooncogenep.gly12cyssubstitution":"KRAS G12C","krasg12c":"KRAS G12C","k라스g12c":"KRAS G12C","케이라스g12c":"KRAS G12C","g12c":"KRAS G12C","p.gly12cys":"KRAS G12C","brafprotooncogenep.val600glusubstitution":"BRAF V600E","brafv600e":"BRAF V600E","브라프v600e":"BRAF V600E","v600e":"BRAF V600E","p.val600glu":"BRAF V600E","neurotrophictyrosinereceptorkinasegenefusion":"NTRK 유전자 융합","ntrk융합":"NTRK 유전자 융합","ntrk유전자융합":"NTRK 유전자 융합","엔티알케이융합":"NTRK 유전자 융합","ntrkfusion":"NTRK 유전자 융합","ntrkgenefusion":"NTRK 유전자 융합","echinodermmicrotubuleassociatedproteinlike4anaplasticlymphomakinasefusion":"EML4–ALK 유전자 융합","eml4alk유전자융합":"EML4–ALK 유전자 융합","eml4alk":"EML4–ALK 유전자 융합","eml4::alk":"EML4–ALK 유전자 융합","eml4/alk":"EML4–ALK 유전자 융합","eml4alkfusion":"EML4–ALK 유전자 융합","proficientmismatchrepair":"불일치 복구 기능 보존(pMMR)","pmmr":"불일치 복구 기능 보존(pMMR)","mmrproficient":"불일치 복구 기능 보존(pMMR)","mmr기능보존":"불일치 복구 기능 보존(pMMR)","불일치복구기능보존":"불일치 복구 기능 보존(pMMR)","pmmr보존":"불일치 복구 기능 보존(pMMR)","microsatellitestable":"현미부수체 안정형(MSS)","mss":"현미부수체 안정형(MSS)","mss대장암":"현미부수체 안정형(MSS)","현미부수체안정형":"현미부수체 안정형(MSS)","미세부수체안정형":"현미부수체 안정형(MSS)","microsatellitestability":"현미부수체 안정형(MSS)","microsatelliteinstabilitylow":"저빈도 현미부수체 불안정성(MSI-L)","msil":"저빈도 현미부수체 불안정성(MSI-L)","msilow":"저빈도 현미부수체 불안정성(MSI-L)","미세부수체저불안정성":"저빈도 현미부수체 불안정성(MSI-L)","저빈도미세부수체불안정성":"저빈도 현미부수체 불안정성(MSI-L)","저빈도현미부수체불안정성":"저빈도 현미부수체 불안정성(MSI-L)","mismatchrepairimmunohistochemistry":"불일치 복구 단백질 면역조직화학검사(MMR IHC)","mmrihc":"불일치 복구 단백질 면역조직화학검사(MMR IHC)","mmrihc검사":"불일치 복구 단백질 면역조직화학검사(MMR IHC)","mmr면역조직화학":"불일치 복구 단백질 면역조직화학검사(MMR IHC)","mmr염색":"불일치 복구 단백질 면역조직화학검사(MMR IHC)","불일치복구단백질염색":"불일치 복구 단백질 면역조직화학검사(MMR IHC)","microsatelliteinstabilitypolymerasechainreactiontest":"현미부수체 불안정성 PCR 검사(MSI-PCR)","msipcr":"현미부수체 불안정성 PCR 검사(MSI-PCR)","msipcr검사":"현미부수체 불안정성 PCR 검사(MSI-PCR)","msipcr테스트":"현미부수체 불안정성 PCR 검사(MSI-PCR)","현미부수체불안정성pcr":"현미부수체 불안정성 PCR 검사(MSI-PCR)","미세부수체불안정성pcr":"현미부수체 불안정성 PCR 검사(MSI-PCR)","mlh1andpms2proteinloss":"MLH1·PMS2 단백질 소실","mlh1pms2소실":"MLH1·PMS2 단백질 소실","mlh1·pms2단백질소실":"MLH1·PMS2 단백질 소실","mlh1/pms2loss":"MLH1·PMS2 단백질 소실","mlh1pms2loss":"MLH1·PMS2 단백질 소실","mlh1pms2발현소실":"MLH1·PMS2 단백질 소실","msh2andmsh6proteinloss":"MSH2·MSH6 단백질 소실","msh2msh6소실":"MSH2·MSH6 단백질 소실","msh2·msh6단백질소실":"MSH2·MSH6 단백질 소실","msh2/msh6loss":"MSH2·MSH6 단백질 소실","msh2msh6loss":"MSH2·MSH6 단백질 소실","msh2msh6발현소실":"MSH2·MSH6 단백질 소실","isolatedpms2proteinloss":"PMS2 단독 소실","pms2단독소실":"PMS2 단독 소실","pms2단독발현소실":"PMS2 단독 소실","isolatedpms2loss":"PMS2 단독 소실","pms2onlyloss":"PMS2 단독 소실","isolatedmsh6proteinloss":"MSH6 단독 소실","msh6단독소실":"MSH6 단독 소실","msh6단독발현소실":"MSH6 단독 소실","isolatedmsh6loss":"MSH6 단독 소실","msh6onlyloss":"MSH6 단독 소실","mlh1promotermethylation":"MLH1 프로모터 메틸화","mlh1프로모터메틸화":"MLH1 프로모터 메틸화","mlh1메틸화":"MLH1 프로모터 메틸화","mlh1과메틸화":"MLH1 프로모터 메틸화","mlh1hypermethylation":"MLH1 프로모터 메틸화","mlh1promoterhypermethylation":"MLH1 프로모터 메틸화","lynchsyndrome":"린치 증후군(Lynch syndrome)","린치증후군":"린치 증후군(Lynch syndrome)","린치신드롬":"린치 증후군(Lynch syndrome)","린치증후군검사":"린치 증후군(Lynch syndrome)","유전성비용종증대장암":"린치 증후군(Lynch syndrome)","hnpcc":"린치 증후군(Lynch syndrome)","raswildtype":"RAS 야생형","ras야생형":"RAS 야생형","ras정상형":"RAS 야생형","krasnras야생형":"RAS 야생형","raswildtypecolorectalcancer":"RAS 야생형","라스야생형":"RAS 야생형","cellfreedeoxyribonucleicacid":"세포유리 DNA(cfDNA)","cfdna":"세포유리 DNA(cfDNA)","세포유리dna":"세포유리 DNA(cfDNA)","유리dna":"세포유리 DNA(cfDNA)","무세포dna":"세포유리 DNA(cfDNA)","세포유리디엔에이":"세포유리 DNA(cfDNA)","cellfreedna":"세포유리 DNA(cfDNA)","variantallelefrequency":"변이 대립유전자 비율(VAF)","vaf":"변이 대립유전자 비율(VAF)","variantallelefraction":"변이 대립유전자 비율(VAF)","변이대립유전자비율":"변이 대립유전자 비율(VAF)","변이대립유전자빈도":"변이 대립유전자 비율(VAF)","변이대립유전자분율":"변이 대립유전자 비율(VAF)","변이분율":"변이 대립유전자 비율(VAF)","plasmatumorfraction":"혈장 종양 DNA 분율","혈장종양dna분율":"혈장 종양 DNA 분율","혈장종양분율":"혈장 종양 DNA 분율","액체생검종양분율":"혈장 종양 DNA 분율","ctdna분율":"혈장 종양 DNA 분율","circulatingtumordnafraction":"혈장 종양 DNA 분율","tumorcellularity":"조직 내 종양세포 비율","조직내종양세포비율":"조직 내 종양세포 비율","검체종양세포비율":"조직 내 종양세포 비율","종양세포함량":"조직 내 종양세포 비율","조직종양세포함량":"조직 내 종양세포 비율","tumorcellpercentage":"조직 내 종양세포 비율","limitofdetection":"검출 한계(LoD)","lod":"검출 한계(LoD)","검출한계":"검출 한계(LoD)","검출한계치":"검출 한계(LoD)","분석검출한계":"검출 한계(LoD)","analyticallimitofdetection":"검출 한계(LoD)","readdepth":"염기서열 읽기 깊이","읽기깊이":"염기서열 읽기 깊이","염기서열깊이":"염기서열 읽기 깊이","시퀀싱깊이":"염기서열 읽기 깊이","ngs읽기깊이":"염기서열 읽기 깊이","sequencingdepth":"염기서열 읽기 깊이","coveragebreadth":"분석 범위 충족률","분석범위충족률":"분석 범위 충족률","ngs커버리지범위":"분석 범위 충족률","ngs커버리지":"분석 범위 충족률","시퀀싱커버리지범위":"분석 범위 충족률","breadthofcoverage":"분석 범위 충족률","quantitynotsufficient":"검체량 부족(QNS)","qns":"검체량 부족(QNS)","검체량부족":"검체량 부족(QNS)","ngs검체부족":"검체량 부족(QNS)","유전자검사검체부족":"검체량 부족(QNS)","검체량불충분":"검체량 부족(QNS)","indeterminategenomictestresult":"유전자검사 판정 불가","유전자검사판정불가":"유전자검사 판정 불가","ngs판독불가":"유전자검사 판정 불가","ngs판정불가":"유전자검사 판정 불가","유전자검사판단불가":"유전자검사 판정 불가","indeterminategenomicresult":"유전자검사 판정 불가","clonalhematopoiesisofindeterminatepotential":"의미 불확실 클론성 조혈(CHIP)","chip":"의미 불확실 클론성 조혈(CHIP)","칩클론성조혈":"의미 불확실 클론성 조혈(CHIP)","임상적의미가불확실한클론성조혈":"의미 불확실 클론성 조혈(CHIP)","chip클론성조혈":"의미 불확실 클론성 조혈(CHIP)","클론성조혈chip":"의미 불확실 클론성 조혈(CHIP)","pairedtumornormalsequencing":"종양·정상 검체 쌍 검사","종양정상검체쌍검사":"종양·정상 검체 쌍 검사","종양정상쌍시퀀싱":"종양·정상 검체 쌍 검사","종양정상비교검사":"종양·정상 검체 쌍 검사","tumornormalpairedsequencing":"종양·정상 검체 쌍 검사","rnabasednextgenerationsequencing":"RNA 기반 차세대염기서열분석","rna기반ngs":"RNA 기반 차세대염기서열분석","rnangs":"RNA 기반 차세대염기서열분석","rna기반차세대염기서열분석":"RNA 기반 차세대염기서열분석","rna융합검사":"RNA 기반 차세대염기서열분석","rnafusionsequencing":"RNA 기반 차세대염기서열분석","gastroesophagealjunction":"위식도접합부(GEJ)","gej":"위식도접합부(GEJ)","위식도접합부":"위식도접합부(GEJ)","식도위접합부":"위식도접합부(GEJ)","식도위경계":"위식도접합부(GEJ)","esophagogastricjunction":"위식도접합부(GEJ)","gastroesophagealjunctionadenocarcinoma":"위식도접합부 선암(GEJ 선암)","gej선암":"위식도접합부 선암(GEJ 선암)","gejadenocarcinoma":"위식도접합부 선암(GEJ 선암)","위식도접합부선암":"위식도접합부 선암(GEJ 선암)","식도위접합부선암":"위식도접합부 선암(GEJ 선암)","위식도접합부샘암":"위식도접합부 선암(GEJ 선암)","gastriccancerher2immunohistochemistry":"위암 HER2 단백질 염색","위암her2ihc":"위암 HER2 단백질 염색","위암her2단백질염색":"위암 HER2 단백질 염색","위암허투면역조직화학":"위암 HER2 단백질 염색","위암허투염색":"위암 HER2 단백질 염색","gastricher2ihc":"위암 HER2 단백질 염색","gastriccancerher2immunohistochemistryscore2+":"위암 HER2 IHC 2+","위암her22+":"위암 HER2 IHC 2+","위암her2ihc2+":"위암 HER2 IHC 2+","위암허투2플러스":"위암 HER2 IHC 2+","위암허투2+":"위암 HER2 IHC 2+","gastricher22+":"위암 HER2 IHC 2+","gastriccancerher2insituhybridization":"위암 HER2 유전자 증폭 검사","위암her2ish":"위암 HER2 유전자 증폭 검사","위암her2fish":"위암 HER2 유전자 증폭 검사","위암허투유전자증폭검사":"위암 HER2 유전자 증폭 검사","위암her2유전자증폭검사":"위암 HER2 유전자 증폭 검사","gastricher2ish":"위암 HER2 유전자 증폭 검사","gastriccancerher2expressionheterogeneity":"위암 HER2 발현의 부위별 차이","위암her2이질성":"위암 HER2 발현의 부위별 차이","위암her2발현차이":"위암 HER2 발현의 부위별 차이","위암허투조직이질성":"위암 HER2 발현의 부위별 차이","위암her2발현의부위별차이":"위암 HER2 발현의 부위별 차이","gastricher2heterogeneity":"위암 HER2 발현의 부위별 차이","claudin18isoform2":"클라우딘 18.2(CLDN18.2)","cldn18.2":"클라우딘 18.2(CLDN18.2)","클라우딘18.2":"클라우딘 18.2(CLDN18.2)","클라우딘18점2":"클라우딘 18.2(CLDN18.2)","클라우딘182":"클라우딘 18.2(CLDN18.2)","claudin18.2":"클라우딘 18.2(CLDN18.2)","claudin18isoform2immunohistochemistry":"CLDN18.2 단백질 염색","cldn18.2ihc":"CLDN18.2 단백질 염색","cldn18ihc":"CLDN18.2 단백질 염색","cldn18.2검사":"CLDN18.2 단백질 염색","클라우딘18.2염색":"CLDN18.2 단백질 염색","클라우딘18.2면역조직화학":"CLDN18.2 단백질 염색","claudin18isoform2positive":"CLDN18.2 양성","cldn18.2양성":"CLDN18.2 양성","cldn18.2positive":"CLDN18.2 양성","클라우딘18.2양성":"CLDN18.2 양성","위암cldn18.2양성":"CLDN18.2 양성","gastriccancerprogrammeddeathligand1combinedpositivescore":"위암 PD-L1 종합 양성 점수(PD-L1 CPS)","위암pdl1cps":"위암 PD-L1 종합 양성 점수(PD-L1 CPS)","위암cps":"위암 PD-L1 종합 양성 점수(PD-L1 CPS)","위암피디엘원cps":"위암 PD-L1 종합 양성 점수(PD-L1 CPS)","위암종합양성점수":"위암 PD-L1 종합 양성 점수(PD-L1 CPS)","gastricpdl1cps":"위암 PD-L1 종합 양성 점수(PD-L1 CPS)","epsteinbarrvirusassociatedgastriccarcinoma":"엡스타인–바 바이러스 관련 위암(EBV 관련 위암)","ebv관련위암":"엡스타인–바 바이러스 관련 위암(EBV 관련 위암)","ebv양성위암":"엡스타인–바 바이러스 관련 위암(EBV 관련 위암)","엡스타인바바이러스관련위암":"엡스타인–바 바이러스 관련 위암(EBV 관련 위암)","ebvpositivegastriccancer":"엡스타인–바 바이러스 관련 위암(EBV 관련 위암)","ebvassociatedgastriccancer":"엡스타인–바 바이러스 관련 위암(EBV 관련 위암)","epsteinbarrvirusencodedsmallrnainsituhybridization":"EBER 제자리부합검사(EBER ISH)","eberish":"EBER 제자리부합검사(EBER ISH)","eber검사":"EBER 제자리부합검사(EBER ISH)","eber염색":"EBER 제자리부합검사(EBER ISH)","이비이알검사":"EBER 제자리부합검사(EBER ISH)","위암eber":"EBER 제자리부합검사(EBER ISH)","eberinsituhybridization":"EBER 제자리부합검사(EBER ISH)","pancreaticductaladenocarcinoma":"췌관선암(PDAC)","pdac":"췌관선암(PDAC)","췌관선암":"췌관선암(PDAC)","췌관샘암":"췌관선암(PDAC)","췌장관선암":"췌관선암(PDAC)","피디에이씨":"췌관선암(PDAC)","resectablepancreaticcancer":"절제 가능 췌장암","절제가능췌장암":"절제 가능 췌장암","절제가능한췌장암":"절제 가능 췌장암","췌장암절제가능":"절제 가능 췌장암","췌장암수술가능":"절제 가능 췌장암","resectablepdac":"절제 가능 췌장암","borderlineresectablepancreaticcancer":"경계성 절제 가능 췌장암","경계성절제가능췌장암":"경계성 절제 가능 췌장암","경계성절제가능":"경계성 절제 가능 췌장암","경계선절제가능":"경계성 절제 가능 췌장암","췌장암경계성절제":"경계성 절제 가능 췌장암","borderlineresectablepdac":"경계성 절제 가능 췌장암","췌장암borderline":"경계성 절제 가능 췌장암","locallyadvancedpancreaticcancer":"국소 진행 췌장암","국소진행췌장암":"국소 진행 췌장암","국소진행성췌장암":"국소 진행 췌장암","췌장암국소진행":"국소 진행 췌장암","lapc":"국소 진행 췌장암","locallyadvancedpdac":"국소 진행 췌장암","pancreaticprotocolcomputedtomography":"췌장 전용 CT","췌장전용ct":"췌장 전용 CT","췌장프로토콜ct":"췌장 전용 CT","췌장암전용ct":"췌장 전용 CT","pancreasprotocolct":"췌장 전용 CT","pancreaticprotocolct":"췌장 전용 CT","endoscopicultrasound":"내시경초음파(EUS)","eus":"내시경초음파(EUS)","내시경초음파":"내시경초음파(EUS)","초음파내시경":"내시경초음파(EUS)","췌장초음파내시경":"내시경초음파(EUS)","내시경초음파검사":"내시경초음파(EUS)","endoscopicultrasoundguidedfineneedlebiopsy":"내시경초음파 유도 조직생검(EUS-FNB)","eusfnb":"내시경초음파 유도 조직생검(EUS-FNB)","내시경초음파조직생검":"내시경초음파 유도 조직생검(EUS-FNB)","췌장eusfnb":"내시경초음파 유도 조직생검(EUS-FNB)","내시경초음파유도조직생검":"내시경초음파 유도 조직생검(EUS-FNB)","초음파내시경바늘조직검사":"내시경초음파 유도 조직생검(EUS-FNB)","endoscopicretrogradecholangiopancreatography":"내시경 역행 담췌관 조영술(ERCP)","ercp":"내시경 역행 담췌관 조영술(ERCP)","내시경역행담췌관조영술":"내시경 역행 담췌관 조영술(ERCP)","내시경역행성담췌관조영술":"내시경 역행 담췌관 조영술(ERCP)","담췌관조영술":"내시경 역행 담췌관 조영술(ERCP)","이알씨피":"내시경 역행 담췌관 조영술(ERCP)","biliarystent":"담도 스텐트","담도스텐트":"담도 스텐트","담관스텐트":"담도 스텐트","담즙배액스텐트":"담도 스텐트","췌장암담도스텐트":"담도 스텐트","bileductstent":"담도 스텐트","carbohydrateantigen199":"당항원 19-9(CA19-9)","ca199":"당항원 19-9(CA19-9)","당항원199":"당항원 19-9(CA19-9)","당류항원199":"당항원 19-9(CA19-9)","췌장암ca199":"당항원 19-9(CA19-9)","씨에이199":"당항원 19-9(CA19-9)","cancerantigen199":"당항원 19-9(CA19-9)","pancreaticoduodenectomy":"췌십이지장절제술(휘플 수술)","휘플수술":"췌십이지장절제술(휘플 수술)","휩플수술":"췌십이지장절제술(휘플 수술)","췌십이지장절제술":"췌십이지장절제술(휘플 수술)","췌장십이지장절제술":"췌십이지장절제술(휘플 수술)","whippleprocedure":"췌십이지장절제술(휘플 수술)","whipplesurgery":"췌십이지장절제술(휘플 수술)","distalpancreatectomy":"원위부 췌장절제술","원위부췌장절제술":"원위부 췌장절제술","원위부췌장절제":"원위부 췌장절제술","췌장원위부절제":"원위부 췌장절제술","췌장꼬리절제술":"원위부 췌장절제술","췌장미부절제술":"원위부 췌장절제술","biliarytractcancer":"담도계 암(BTC)","btc":"담도계 암(BTC)","담도계암":"담도계 암(BTC)","담도계종양":"담도계 암(BTC)","담도암":"담도계 암(BTC)","biliarytractcarcinoma":"담도계 암(BTC)","cholangiocarcinoma":"담관암(CCA)","cca":"담관암(CCA)","담관암":"담관암(CCA)","담관선암":"담관암(CCA)","bileductcancer":"담관암(CCA)","쓸개관암":"담관암(CCA)","intrahepaticcholangiocarcinoma":"간내 담관암(iCCA)","icca":"간내 담관암(iCCA)","icc담관암":"간내 담관암(iCCA)","간내담관암":"간내 담관암(iCCA)","간내담도암":"간내 담관암(iCCA)","간속담관암":"간내 담관암(iCCA)","intrahepaticbileductcancer":"간내 담관암(iCCA)","perihilarcholangiocarcinoma":"간문부 담관암(pCCA)","pcca":"간문부 담관암(pCCA)","간문부담관암":"간문부 담관암(pCCA)","간문부담도암":"간문부 담관암(pCCA)","간문담관암":"간문부 담관암(pCCA)","klatskintumor":"간문부 담관암(pCCA)","클라츠킨종양":"간문부 담관암(pCCA)","클라스킨종양":"간문부 담관암(pCCA)","distalcholangiocarcinoma":"원위부 담관암(dCCA)","dcca":"원위부 담관암(dCCA)","원위부담관암":"원위부 담관암(dCCA)","원위부담도암":"원위부 담관암(dCCA)","하부담관암":"원위부 담관암(dCCA)","distalbileductcancer":"원위부 담관암(dCCA)","gallbladdercancer":"담낭암","담낭암":"담낭암","쓸개암":"담낭암","gallbladdercarcinoma":"담낭암","담낭선암":"담낭암","fibroblastgrowthfactorreceptor2fusionorrearrangement":"FGFR2 융합·재배열","fgfr2융합":"FGFR2 융합·재배열","fgfr2재배열":"FGFR2 융합·재배열","fgfr2유전자융합":"FGFR2 융합·재배열","fgfr2fusion":"FGFR2 융합·재배열","fgfr2rearrangement":"FGFR2 융합·재배열","담관암fgfr2":"FGFR2 융합·재배열","isocitratedehydrogenase1codon132variant":"담관암 IDH1 R132 변이","idh1r132":"담관암 IDH1 R132 변이","idh1r132변이":"담관암 IDH1 R132 변이","담관암idh1":"담관암 IDH1 R132 변이","idh1코돈132":"담관암 IDH1 R132 변이","아이디에이치원r132":"담관암 IDH1 R132 변이","biliarytractcancerher2immunohistochemistry":"담도암 HER2 단백질 염색","담도암her2ihc":"담도암 HER2 단백질 염색","담도암her2단백질염색":"담도암 HER2 단백질 염색","담관암her2ihc":"담도암 HER2 단백질 염색","담낭암허투염색":"담도암 HER2 단백질 염색","biliaryher2ihc":"담도암 HER2 단백질 염색","magneticresonancecholangiopancreatography":"자기공명 담췌관조영술(MRCP)","mrcp":"자기공명 담췌관조영술(MRCP)","자기공명담췌관조영술":"자기공명 담췌관조영술(MRCP)","자기공명담관췌관검사":"자기공명 담췌관조영술(MRCP)","엠알씨피":"자기공명 담췌관조영술(MRCP)","percutaneoustranshepaticbiliarydrainage":"경피경간 담도 배액술(PTBD)","ptbd":"경피경간 담도 배액술(PTBD)","경피경간담도배액술":"경피경간 담도 배액술(PTBD)","경피적간경유담도배액술":"경피경간 담도 배액술(PTBD)","피부경유담도배액":"경피경간 담도 배액술(PTBD)","경피경간담즙배액술":"경피경간 담도 배액술(PTBD)","bileductobstruction":"담관 막힘","담관막힘":"담관 막힘","담관폐쇄":"담관 막힘","담도폐쇄":"담관 막힘","담도막힘":"담관 막힘","biliaryobstruction":"담관 막힘","bileductblockage":"담관 막힘","prostatespecificantigendensity":"PSA 밀도(PSAD)","psad":"PSA 밀도(PSAD)","psa밀도":"PSA 밀도(PSAD)","psadensity":"PSA 밀도(PSAD)","전립선특이항원밀도":"PSA 밀도(PSAD)","피에스에이밀도":"PSA 밀도(PSAD)","prostatespecificantigenvelocity":"PSA 변화 속도(PSAV)","psav":"PSA 변화 속도(PSAV)","psa상승속도":"PSA 변화 속도(PSAV)","psa변화속도":"PSA 변화 속도(PSAV)","psavelocity":"PSA 변화 속도(PSAV)","전립선특이항원변화속도":"PSA 변화 속도(PSAV)","percentfreeprostatespecificantigen":"유리 PSA 비율(percent free PSA)","유리psa비율":"유리 PSA 비율(percent free PSA)","유리psa백분율":"유리 PSA 비율(percent free PSA)","%freepsa":"유리 PSA 비율(percent free PSA)","percentfreepsa":"유리 PSA 비율(percent free PSA)","freepsaratio":"유리 PSA 비율(percent free PSA)","freetototalpsaratio":"유리 PSA 비율(percent free PSA)","prostateimagingreportinganddatasystem":"전립선 MRI 판독 분류(PI-RADS)","pirads":"전립선 MRI 판독 분류(PI-RADS)","피아이래즈":"전립선 MRI 판독 분류(PI-RADS)","피라즈":"전립선 MRI 판독 분류(PI-RADS)","전립선mri판독분류":"전립선 MRI 판독 분류(PI-RADS)","전립선pirads":"전립선 MRI 판독 분류(PI-RADS)","전립선mripirads":"전립선 MRI 판독 분류(PI-RADS)","multiparametricmagneticresonanceimagingoftheprostate":"다중매개변수 전립선 MRI(mpMRI)","mpmri":"다중매개변수 전립선 MRI(mpMRI)","전립선mpmri":"다중매개변수 전립선 MRI(mpMRI)","다중매개변수mri":"다중매개변수 전립선 MRI(mpMRI)","다중매개변수전립선mri":"다중매개변수 전립선 MRI(mpMRI)","multiparametricprostatemri":"다중매개변수 전립선 MRI(mpMRI)","gleasonscore":"글리슨 점수(Gleason score)","글리슨점수":"글리슨 점수(Gleason score)","글리슨스코어":"글리슨 점수(Gleason score)","글리슨등급점수":"글리슨 점수(Gleason score)","전립선gleason":"글리슨 점수(Gleason score)","글리슨":"글리슨 점수(Gleason score)","prostatecancergradegroup":"전립선암 병리 등급군(Grade Group)","gradegroup":"전립선암 병리 등급군(Grade Group)","isup등급군":"전립선암 병리 등급군(Grade Group)","전립선암등급군":"전립선암 병리 등급군(Grade Group)","전립선암병리등급군":"전립선암 병리 등급군(Grade Group)","isupgradegroup":"전립선암 병리 등급군(Grade Group)","gleasonscore3plus4withpredominantpattern3":"글리슨 3+4=7","gleason3+4":"글리슨 3+4=7","글리슨3+4":"글리슨 3+4=7","글리슨3+4=7":"글리슨 3+4=7","gleason3+4=7":"글리슨 3+4=7","전립선암3+4":"글리슨 3+4=7","gleasonscore4plus3withpredominantpattern4":"글리슨 4+3=7","gleason4+3":"글리슨 4+3=7","글리슨4+3":"글리슨 4+3=7","글리슨4+3=7":"글리슨 4+3=7","gleason4+3=7":"글리슨 4+3=7","전립선암4+3":"글리슨 4+3=7","mritargetedprostatebiopsy":"전립선 MRI 표적 조직검사","전립선mri표적조직검사":"전립선 MRI 표적 조직검사","전립선표적생검":"전립선 MRI 표적 조직검사","mri표적전립선생검":"전립선 MRI 표적 조직검사","전립선표적조직검사":"전립선 MRI 표적 조직검사","targetedprostatebiopsy":"전립선 MRI 표적 조직검사","systematicprostatebiopsy":"전립선 체계적 조직검사","전립선체계적조직검사":"전립선 체계적 조직검사","체계적전립선생검":"전립선 체계적 조직검사","전립선체계적생검":"전립선 체계적 조직검사","전립선여러구역조직검사":"전립선 체계적 조직검사","prostatespecificmembraneantigenpositronemissiontomography":"PSMA PET 영상검사","psmapet":"PSMA PET 영상검사","psmapetct":"PSMA PET 영상검사","psmapet/ct":"PSMA PET 영상검사","피에스엠에이펫":"PSMA PET 영상검사","전립선psmapet":"PSMA PET 영상검사","psma양전자방출단층촬영":"PSMA PET 영상검사","ktirads":"한국 갑상선 초음파 분류(K-TIRADS)","케이티라즈":"한국 갑상선 초음파 분류(K-TIRADS)","한국갑상선초음파분류":"한국 갑상선 초음파 분류(K-TIRADS)","갑상선결절초음파분류":"한국 갑상선 초음파 분류(K-TIRADS)","koreanthyroidimagingreportinganddatasystem":"한국 갑상선 초음파 분류(K-TIRADS)","ktirads3":"K-TIRADS 3: 낮은 의심 소견","ktirads3등급":"K-TIRADS 3: 낮은 의심 소견","케이티라즈3":"K-TIRADS 3: 낮은 의심 소견","갑상선초음파낮은의심":"K-TIRADS 3: 낮은 의심 소견","ktiradscategory3":"K-TIRADS 3: 낮은 의심 소견","lowsuspicionktiradscategory3":"K-TIRADS 3: 낮은 의심 소견","ktirads4":"K-TIRADS 4: 중간 의심 소견","ktirads4등급":"K-TIRADS 4: 중간 의심 소견","케이티라즈4":"K-TIRADS 4: 중간 의심 소견","갑상선초음파중간의심":"K-TIRADS 4: 중간 의심 소견","ktiradscategory4":"K-TIRADS 4: 중간 의심 소견","intermediatesuspicionktiradscategory4":"K-TIRADS 4: 중간 의심 소견","ktirads5":"K-TIRADS 5: 높은 의심 소견","ktirads5등급":"K-TIRADS 5: 높은 의심 소견","케이티라즈5":"K-TIRADS 5: 높은 의심 소견","갑상선초음파높은의심":"K-TIRADS 5: 높은 의심 소견","ktiradscategory5":"K-TIRADS 5: 높은 의심 소견","highsuspicionktiradscategory5":"K-TIRADS 5: 높은 의심 소견","갑상선베데스다":"갑상선 베데스다 세포검사 분류","베데스다분류":"갑상선 베데스다 세포검사 분류","베데스다분류갑상선":"갑상선 베데스다 세포검사 분류","bethesdathyroid":"갑상선 베데스다 세포검사 분류","tbsrtc":"갑상선 베데스다 세포검사 분류","갑상선세포병리베데스다":"갑상선 베데스다 세포검사 분류","thebethesdasystemforreportingthyroidcytopathology":"갑상선 베데스다 세포검사 분류","베데스다i":"베데스다 I: 비진단","베데스다1":"베데스다 I: 비진단","bethesda1":"베데스다 I: 비진단","bethesdai":"베데스다 I: 비진단","갑상선세포검사비진단":"베데스다 I: 비진단","갑상선세포검사검체불충분":"베데스다 I: 비진단","bethesdacategoryinondiagnostic":"베데스다 I: 비진단","베데스다ii":"베데스다 II: 양성","베데스다2":"베데스다 II: 양성","bethesda2":"베데스다 II: 양성","bethesdaii":"베데스다 II: 양성","갑상선베데스다양성":"베데스다 II: 양성","bethesdacategoryiibenign":"베데스다 II: 양성","베데스다iii":"베데스다 III: 의미 불확실 비정형","베데스다3":"베데스다 III: 의미 불확실 비정형","bethesda3":"베데스다 III: 의미 불확실 비정형","bethesdaiii":"베데스다 III: 의미 불확실 비정형","aus갑상선":"베데스다 III: 의미 불확실 비정형","갑상선aus":"베데스다 III: 의미 불확실 비정형","의미불확실비정형":"베데스다 III: 의미 불확실 비정형","bethesdacategoryiiiatypiaofundeterminedsignificance":"베데스다 III: 의미 불확실 비정형","베데스다iv":"베데스다 IV: 여포성 종양","베데스다4":"베데스다 IV: 여포성 종양","bethesda4":"베데스다 IV: 여포성 종양","bethesdaiv":"베데스다 IV: 여포성 종양","갑상선여포성종양":"베데스다 IV: 여포성 종양","갑상선여포성신생물":"베데스다 IV: 여포성 종양","bethesdacategoryivfollicularneoplasm":"베데스다 IV: 여포성 종양","베데스다v":"베데스다 V: 악성 의심","베데스다5":"베데스다 V: 악성 의심","bethesda5":"베데스다 V: 악성 의심","bethesdav":"베데스다 V: 악성 의심","갑상선베데스다악성의심":"베데스다 V: 악성 의심","bethesdacategoryvsuspiciousformalignancy":"베데스다 V: 악성 의심","베데스다vi":"베데스다 VI: 악성","베데스다6":"베데스다 VI: 악성","bethesda6":"베데스다 VI: 악성","bethesdavi":"베데스다 VI: 악성","갑상선베데스다악성":"베데스다 VI: 악성","bethesdacategoryvimalignant":"베데스다 VI: 악성","tgab":"항갑상선글로불린 항체(TgAb)","항갑상선글로불린항체":"항갑상선글로불린 항체(TgAb)","갑상선글로불린항체":"항갑상선글로불린 항체(TgAb)","antitg":"항갑상선글로불린 항체(TgAb)","thyroglobulinantibody":"항갑상선글로불린 항체(TgAb)","티지에이비":"항갑상선글로불린 항체(TgAb)","antithyroglobulinantibody":"항갑상선글로불린 항체(TgAb)"};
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
function infoRoute(t){
  if(!/^(home|about|mini|faq|biomarkers|map)$/.test(CTX))return null;
  var key=infoKey(t);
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

function reply(raw){
  var t=String(raw||'').trim(),n=norm(t),cc=curCancer(),out=[];
  if(!t)return [{h:'무엇을 도와드릴까요?'}];
  if(CRISIS.some(function(k){return n.indexOf(k)>=0}))return [{c:'red',h:'<b>지금 많이 힘드시군요. 혼자 견디지 않으셔도 돼요.</b><p>자살예방 상담전화 <b>109</b>는 24시간 무료로 바로 연결돼요. 가까운 사람에게 "지금 같이 있어 달라"고 말해 주세요. 몸이 위급하면 119가 먼저예요.</p><div class="links"><a class="go p red" href="tel:109">📞 109 지금 전화</a><a class="go" href="tel:119">🚑 119</a></div>'}];
  var tm=t.match(/(3[89]|4[0-2])(?:\.\d)?\s*(?:도|℃)|(?:열|체온)\s*(3[89](?:\.\d)?|4[0-2](?:\.\d)?)/)||(/열|체온|온도/.test(t)&&t.match(/()(3[89]\.\d|4[0-2]\.\d)/));
  var animal=(CTX==='pet'||CTX==='farm')&&/숨|경련|쓰러|피|토|설사|안\s*먹|못\s*먹|폐사|열/.test(t)?(CTX==='pet'?'반려동물 응급':'가축 신고'):null;
  if(!animal&&(EMERG.some(function(k){return n.indexOf(k)>=0})||(tm&&+(tm[2]||tm[0].match(/[\d.]+/)[0])>=38)))
    out.push({c:'red',h:'<b>급한 증상일 수 있어요.</b><ul><li>38.0℃ 이상 열·심한 오한 (특히 항암 중)</li><li>숨이 몹시 참·가슴 통증·의식 저하·경련</li><li>멈추지 않는 출혈·혈변·검은 변</li></ul>해당되면 <b>치료병원에 지금 연락</b>하세요. 숨쉬기 힘들거나 의식이 처지면 119가 우선이에요. 해열제로 먼저 내리지 마세요.<div class="links"><a class="go p red" href="tel:119">🚑 119</a>'+link('/note/#sos','🚨 응급 판단 체크리스트')+'</div>'});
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
   '공급부족이란':function(){return [{h:'<b>공급 표시</b>는 식약처에 신고된 공급중단·부족 보고를 약 이름으로 찾아 보여주는 거예요. 빨강은 정상화 예정일이 아직 안 지난 신고, 주황은 최근 3년 내 이력이에요.<p class="sm">공급 소식이 있어도 <b>치료 일정이나 약을 임의로 바꾸지 말고</b> 치료기관에 확인하세요.</p>'}]},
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
   '치료 중 예방접종':function(){return [{h:'<b>암 치료 중 예방접종</b><ul><li>항암·면역억제 치료 중에는 <b>생백신</b>(대상포진 생백신, MMR, 수두 등)은 보통 피해요.</li><li>인플루엔자(독감) 불활성화 백신 등은 권장되는 경우가 많지만 <b>시기</b>는 치료 일정에 맞춰 정해요.</li><li>가족의 접종도 환자 보호에 도움이 돼요.</li></ul><p class="sm">접종 전 반드시 담당 의료진에게 물어보세요.</p><div class="links">'+link('/note/?say='+encodeURIComponent('질문: 이번 독감 백신 언제 맞으면 되나요?'),'📘 질문으로 저장',true)+'</div>'}]},
   '치료 중 열':function(){return [{c:'red',h:'<b>항암·면역·표적치료 중이라면 일반 감기와 기준이 달라요.</b><p>38.0℃ 이상이면 해열제로 먼저 내리지 말고 <b>치료병원에 바로 연락</b>하세요. 치료 중이 아니라면 Care의 일반 안내를 보세요.</p><div class="links">'+link('/note/#sos','🚨 응급 판단',true)+link('/note/?say='+encodeURIComponent('체온 '),'📘 체온 기록')+'</div>'}]},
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
'.fab.left{right:auto;left:18px}.fab span{font-size:22px}.fab:hover{transform:translateY(-2px)}'+
'.pn{position:fixed;z-index:2147483001;right:18px;bottom:calc(86px + env(safe-area-inset-bottom) + var(--apuda-fab-lift,0px));width:min(400px,calc(100vw - 24px));height:min(640px,calc(100dvh - 120px));display:none;flex-direction:column;background:#f6f9fd;border:1px solid #dbe5f2;border-radius:24px;box-shadow:0 30px 80px rgba(8,30,60,.28);overflow:hidden;color:#14213a}'+
'.pn.left{right:auto;left:18px}.pn.on{display:flex}'+
'.hd{display:flex;align-items:center;gap:10px;padding:14px 14px 12px;background:#fff;border-bottom:1px solid #e3eaf3}.hd i{width:36px;height:36px;border-radius:12px;background:linear-gradient(140deg,#246bfe,#5aa6ff);display:grid;place-items:center;color:#fff;font-style:normal;font-weight:900}.hd b{display:block;font-size:15px}.hd small{display:block;font-size:11px;color:#6b7a90;font-weight:700}.hd .x{margin-left:auto;border:1px solid #e3eaf3;background:#fff;border-radius:12px;width:40px;height:40px;font-size:18px;cursor:pointer;color:#14213a}.hd .m{border:1px solid #e3eaf3;background:#fff;border-radius:12px;height:40px;padding:0 10px;font-size:12px;font-weight:900;cursor:pointer;color:#14213a}'+
'.th{flex:1;overflow:auto;padding:14px;display:flex;flex-direction:column;gap:10px;font-size:15px;line-height:1.6}'+
'.mg{max-width:92%;padding:11px 13px;border-radius:16px;word-break:keep-all;overflow-wrap:anywhere}.me{align-self:flex-end;background:#246bfe;color:#fff;border-bottom-right-radius:5px}.bt{align-self:flex-start;background:#fff;border:1px solid #e3eaf3;border-bottom-left-radius:5px}.bt.red{background:#fff1f0;border-color:#fecaca}'+
'.mg ul,.mg ol{margin:6px 0;padding-left:20px}.mg p{margin:6px 0}.sm{font-size:12.5px;color:#6b7a90}'+
'.links{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}.go{display:inline-flex;align-items:center;min-height:40px;padding:0 12px;border-radius:12px;border:1px solid #cddcf2;background:#fff;color:#0d4fb9;font-size:13px;font-weight:900;text-decoration:none;cursor:pointer}.go.p{background:#246bfe;border-color:#246bfe;color:#fff}.go.red{background:#d92d20;border-color:#d92d20;color:#fff}'+
'.qr{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}.qb{border:0;background:#eaf2ff;color:#0d4fb9;border-radius:999px;min-height:38px;padding:0 12px;font-size:13px;font-weight:900;cursor:pointer;text-decoration:none;display:inline-flex;align-items:center}'+
'.site{display:flex;align-items:center;gap:10px;padding:9px 0;border-top:1px solid #eef2f7}.site:first-of-type{border-top:0}.si{width:36px;height:36px;border-radius:11px;background:#eef5ff;display:grid;place-items:center;font-size:18px;flex:0 0 auto}.sb{flex:1;min-width:0}.sb b{display:block;font-size:14px;line-height:1.35}.sb em{font-style:normal;color:#246bfe;font-size:11px;font-weight:900}.sb small{display:block;font-size:12px;color:#6b7a90;line-height:1.4}.site .go{min-height:34px;padding:0 10px;font-size:12px;flex:0 0 auto}'+
'.grp{margin:12px 0 2px;font-size:11px;font-weight:900;color:#246bfe;letter-spacing:.06em}'+
'.ch{display:flex;gap:6px;overflow-x:auto;padding:8px 12px 2px;scrollbar-width:none}.ch::-webkit-scrollbar{display:none}.ch button{flex:0 0 auto;border:1px solid #dbe5f2;background:#fff;border-radius:999px;height:38px;padding:0 12px;font-size:13px;font-weight:900;color:#2c3e57;cursor:pointer}'+
'form{display:flex;gap:8px;padding:8px 12px 12px;background:#f6f9fd}form input{flex:1;min-width:0;height:48px;border:1.5px solid #cdd9ea;border-radius:14px;padding:0 14px;font-size:16px;outline:none;color:#14213a;background:#fff}form input:focus{border-color:#246bfe}form button{width:48px;height:48px;border:0;border-radius:14px;background:#246bfe;color:#fff;font-size:18px;font-weight:900;cursor:pointer}'+
'.ft{font-size:10.5px;color:#8594a8;text-align:center;padding:0 12px 10px}'+
'@media(max-width:560px){.fab{height:52px;padding:0 15px 0 12px;font-size:14px;bottom:calc(14px + env(safe-area-inset-bottom));right:14px}.fab.left{left:14px}.fab b{display:none}.fab{width:56px;height:56px;padding:0;justify-content:center}.pn,.pn.left{left:0;right:0;bottom:0;width:100%;height:100dvh;border-radius:0}}'+
'@media print{.fab,.pn{display:none!important}}';

var host=document.createElement('div');host.id='apuda-bot';var root=host.attachShadow({mode:'open'});
var left=DS.pos==='left';
root.innerHTML='<style>'+CSS+'</style>'+
 (DS.launcher==='none'?'':'<button class="fab'+(left?' left':'')+'" aria-label="ApuDa 길잡이 열기"><span>🧭</span><b>'+(CTX==='home'?'무엇을 도와드릴까요?':'길잡이')+'</b></button>')+
 '<section class="pn'+(left?' left':'')+'" role="dialog" aria-label="ApuDa 길잡이"><div class="hd"><i>A</i><div><b>'+esc(C.t)+'</b><small>ApuDa.app · 어디든 안내해 드려요</small></div><button class="m" data-say="전체 메뉴">전체 메뉴</button><button class="x" aria-label="닫기">✕</button></div>'+
 '<div class="th" aria-live="polite"></div><div class="ch">'+C.chips.map(function(c){return '<button data-say="'+esc(c[1])+'">'+esc(c[0])+'</button>'}).join('')+'</div>'+
 '<form><input placeholder="예) 폐암 정보 · 펨브롤리주맙 · 치료비 지원" aria-label="길잡이에게 묻기" enterkeyhint="send"><button aria-label="보내기">↑</button></form><div class="ft">참고용 일반 정보예요 · 진료·진단·처방을 대신하지 않아요 · 입력은 이 기기에서 처리해요 · 노트 이동 시 확인 후 기록해요 · 응급 시 119</div></section>';
var pn=root.querySelector('.pn'),th=root.querySelector('.th'),inp=root.querySelector('input'),started=false;
function add(cls,h){var d=document.createElement('div');d.className='mg '+cls;d.innerHTML=h;th.appendChild(d);th.scrollTop=th.scrollHeight;return d}
function say(text,silentUser){if(!silentUser)add('me',esc(text));var go=function(){reply(text).forEach(function(r){add('bt'+(r.c?' '+r.c:''),r.h)})};if(!ONC&&/[a-z가-힣]/i.test(text))loadOnc().then(go);else go()}
function open(text){pn.classList.add('on');if(!started){started=true;add('bt',typeof C.g==='function'?C.g():C.g)}if(text)say(text);setTimeout(function(){if(matchMedia('(min-width:561px)').matches)inp.focus()},50)}
function close(){pn.classList.remove('on')}
var fab=root.querySelector('.fab');if(fab)fab.onclick=function(){pn.classList.contains('on')?close():open()};
root.querySelector('.x').onclick=close;
root.querySelector('form').onsubmit=function(e){e.preventDefault();var v=inp.value.trim();if(!v)return;inp.value='';say(v)};
root.addEventListener('click',function(e){var b=e.target.closest('[data-say]');if(b){e.preventDefault();say(b.dataset.say);return}
  var transfer=e.target.closest('[data-note-handoff]');if(transfer){e.preventDefault();handoff(transfer.dataset.noteHandoff);return}
  var nb=e.target.closest('[data-note]');if(nb&&window.sendText){window.sendText(nb.dataset.note);close();return}
  var cb=e.target.closest('[data-click]');if(cb){var el=document.querySelector(cb.dataset.click);if(el){close();el.click()}return}
  if(e.target.closest('a.go,a.qb')&&!/target/.test(e.target.closest('a').outerHTML))setTimeout(close,50)});
document.addEventListener('keydown',function(e){if(e.key==='Escape')close()});
function mount(){document.body.appendChild(host)}
if(document.body)mount();else document.addEventListener('DOMContentLoaded',mount);
window.ApudaBot={open:open,close:close,ask:function(t){open(t)},context:CTX};
})();

