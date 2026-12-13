/* Local help chatbot. Only the explicit feedback form sends to FormSubmit. */
(()=>{'use strict';
const mail='apuda.co.kr@gmail.com',endpoint='https://formsubmit.co/ajax/'+mail;
const menus={review:['🔁 오답·질문 모음','study.html#review'],dates:['🧩 시험·수행평가 준비','study.html#dates'],focus:['🌱 과목별 공부 시작','study.html#focus'],study:['📚 나의 공부방','study.html'],hub:['🔗 학습 사이트 모음','hub.html'],quiz:['✨ 나 알아보기','know-me.html'],explore:['🧭 기존 관심 탐색기','./#career-lab'],future:['🔮 미래 예측','future.html'],life:['🏠 달라지는 생활','./#shiro-life'],career:['🎓 직업과 대학','./#shiro-career'],plan:['📚 나의 준비계획','./#shiro-plan'],news:['📰 AI·학습·서초고 소식','./#shiro-news'],research:['📖 설명과 근거','./#shiro-research'],install:['📱 앱으로 사용','./#shiro-install'],home:['🏡 탐험 홈','./']};
const S=window.SHIRO_STUDY||null;if(S)Object.assign(menus,S.menus);
const faqs=[
{keys:['시작','사용법','사용방법','어떻게','도움','처음'],text:'🐶 처음이면 이 순서로 해봐!\n① 나 알아보기: 24가지 질문으로 좋아하는 활동 찾기\n② 기존 관심 탐색기: 과목·활동을 고르고 직업 비교하기\n③ 준비계획: 작은 체험을 해보고 체크하기\n정답은 없어. 오늘 마음에 드는 것부터 시작하자!',links:['quiz','explore','plan']},
{keys:['백업','파일저장','기기에저장','불러오기','복원'],text:'💾 공부방 위쪽의 내 기기에 백업 저장을 누르면 학습 기록을 파일로 받을 수 있어. 다른 기기에서는 불러오기로 가져와! 진로 탐색 답변은 이 파일에 포함되지 않아. 잘못 불러왔다면 저장 도움말의 직전 복원 취소를 눌러줘.',links:['study']},
{keys:['문제풀이','문제질문','ai질문','질문정리'],text:'🧠 복습 화면 아래 막힌 문제, 질문부터 정리하기를 열어봐. 문제와 내 풀이를 적으면 AI에 물어볼 질문으로 정리해줘. 질문 복사 후 ChatGPT에 직접 붙여넣을 수 있어. 지금은 이 홈페이지 안에서 AI 답변을 생성하지 않아.',links:['review']},
{keys:['오답','재도전','틀린','선생님께','질문모음'],text:'🔁 복습에 메모를 넣으면 틀린 이유와 다음 복습일을 정할 수 있어. 답을 가리고 다시 풀어본 뒤 혼자 해결·힌트로 해결·아직 어려움을 골라줘. 선생님께 물어볼 질문도 아래에서 모을 수 있어!',links:['review']},
{keys:['수행평가','시험준비','시험범위'],text:'🧩 시험·과제를 등록하고 아래의 준비 나누기를 열어봐. 단원·페이지를 한 줄씩 넣거나 기본 단계를 쓸 수 있어. 수행평가는 학교의 채점 기준과 제출 형식도 적어줘!',links:['dates']},
{keys:['공부시작','과목별','10분','공부하기싫'],text:'🌱 집중 화면에서 오늘 목표 한 가지를 정해봐. 10·40·80분 학습 구성 중 고르고, 아래 과목별 공부 시작법을 열면 설명→연습→확인 순서가 보여. 타이머 시간은 따로 선택해줘!',links:['focus']},
{keys:['학습사이트','사이트','기출','모의고사','교과서','에듀넷','족보','지오지브라','phet','kmooc'],text:'🔗 학습 사이트 모음에 교과서·인강·기출·모의고사부터 고2 과목 선택, 독서·코딩 사이트까지 21곳을 모아놨어. 용도를 누르면 맞는 곳만 보여. 도움 된 링크는 내 자료 모음에 저장해 둬!',links:['hub','study']},
{keys:['시간표','공부방','시험','과제','수행평가','집중','복습','수업'],text:'📚 공부방에서 우리 반 시간표와 준비물을 입력하고, 시험·과제 날짜를 챙겨봐. 오늘 할 일, 10·25·40분 집중 타이머와 복습 메모도 있어! 입력 기록은 지금 브라우저에 저장돼. 다른 기기로 자동 동기화되지는 않아.',links:['study']},
{keys:['흰둥이','챗봇','ai챗','인공지능'],text:'🐾 나는 이 홈페이지 사용법과 메뉴를 안내하는 흰둥이야. 미리 준비한 안내로 답하고, 대화는 외부 AI로 보내지 않아. 자유로운 진로 상담이 필요하면 질문 보내기로 운영자에게 남겨줘!',links:['quiz','explore']},
{keys:['질문검사','mbti','성향','취향','나알아','24','검사','적성'],text:'✨ 나 알아보기는 24개 질문으로 지금 끌리는 활동을 살펴봐. 약 5–7분 예상이고, 경험이 없으면 모르겠어를 골라도 돼. 정식 적성검사는 아니야. 결과는 직접 체험하면서 다시 살펴보자!',links:['quiz']},
{keys:['진로','탐색','비교','직업','학과','대학','과목'],text:'🧭 기존 관심 탐색기에서 관심 → 과목·활동 → 일하는 방식 → 비교·체험 순서로 골라봐. 30개 직업의 공부·학과·30분 체험을 보고 직업 2개를 비교할 수 있어. 합격 가능성을 판정하는 기능은 아니야.',links:['explore','career']},
{keys:['미래','10년','20년','30년','변화'],text:'🔮 미래의 변화에서 AI·로봇·건강·환경 등 여러 흐름과 10·20·30년 뒤의 가능성을 살펴봐. 먼 미래의 설명은 확정된 예측이 아니라 조건에 따라 달라지는 시나리오야.',links:['future','life']},
{keys:['뉴스','소식','서초','학교','급식','학습'],text:'📰 오늘의 AI 소식에서 AI·학습·학교 관련 공식 안내를 확인해봐. 뉴스에는 갱신 시각과 원문 링크가 있어. 서초고 공지는 공식 학교 링크도 확인해줘. 자동 수집이 모든 학교 공지를 포함하지는 않아.',links:['news']},
{keys:['공부','계획','준비','체험','실천'],text:'📚 한 번에 크게 하지 않아도 괜찮아! 준비계획에서 주 2시간부터 작은 활동을 해봐. 직업의 30분 체험을 하고 재미·어려움·다시 해보고 싶은 마음을 기록하면 좋아.',links:['plan','explore']},
{keys:['저장','기록','동기화','기기','삭제','초기화'],text:'💾 선택·답변·체험은 지금 브라우저에 저장돼. 다른 기기로 자동 이동하지 않아. 기존 탐색기의 내 탐색 기록 지우기와 나 알아보기의 질문 기록 지우기는 각각의 기록을 지워. 브라우저 데이터를 지우면 기록이 사라질 수 있어.',links:['quiz','explore']},
{keys:['설치','앱','홈화면'],text:'📱 홈 화면에서 앱처럼 열 수 있어. 홈페이지의 앱으로 사용 버튼을 눌러 안내를 봐줘. 휴대폰 브라우저 메뉴의 홈 화면에 추가 또는 앱 설치를 사용하면 돼.',links:['install']},
{keys:['설명과근거','감수','규칙','출처','운영','추천이유'],text:'📖 자세한 추천 방식·참고 자료·검토 기준은 설명과 근거에서 볼 수 있어. 질문이나 개선 제안은 의견 보내기로 알려줘!',links:['research']},
{keys:['응원','힘들','실패','못하','모르겠','불안'],text:'💌 아직 모르는 건 앞으로 발견할 게 있다는 뜻이야. 오늘은 10분만 해봐도 좋아. 네 속도로 하나씩 경험해보자, 승준아!',links:['quiz','plan']}
];
// V219: only fixed, non-private question strings may use diary shortcuts.
function diaryQuestion(q){return ['오늘 뭐부터 해야 해?','시험일정','학원은?','오늘 할 일','복습 추천','최근 7일 공부시간','취약 개념','시험 직전 복습','오답 원인','과목별 성장 분석','주간 학습 전략','개인 맞춤 학습 코치','시험 연습 결과 분석','과목별 학습시간 배분','겨울방학 학습계획','10분 학습 루틴','15분 학습 루틴','25분 학습 루틴','오늘 공부 마무리'].includes(q)}
// V238: fail closed for recognizably personal study-record requests, not general subject questions.
function privateStudyQuestion(q){
  if(diaryQuestion(q))return true;
  const n=String(q||'').normalize('NFKC').replace(/\s/g,'').replace(/[?!~.]/g,'');
  return /^(?:10|15|25)분(?:학습루틴|공부루틴)(?:추천|알려줘|확인)?$/.test(n)||
    /^(?:오늘공부마무리|오늘학습마무리|하루학습정리|오늘뭐부터해|시험까지뭐부터해)(?:알려줘|추천|확인)?$/.test(n)||
    /(?:나의|내가|내|승준이|승준의|공부방에등록된)(?:공부시간|학습시간|집중시간|학습기록|공부기록|시험일정|시험범위|성적|오답|복습기록|과제|시간표)/.test(n)||
    /^(?:과목별학습시간배분|겨울방학학습계획|개인맞춤학습코치|시험연습결과분석|과목별성장분석|주간학습전략)(?:추천|알려줘|확인)?$/.test(n);
}
function answer(text){if(S&&S.dynamic){try{const dy=S.dynamic(text);if(dy)return Object.assign({dyn:true},dy,privateStudyQuestion(text)?{localOnly:true}:{})}catch{}}if(privateStudyQuestion(text))return {dyn:true,localOnly:true,text:'공부방 기록을 확인하지 못했어. 잠금 해제 후 해당 메뉴에서 확인해 줘.',links:[]};const n=text.toLowerCase().replace(/\s/g,''),list=S?S.faqs:faqs;let best=null,score=0;list.forEach((f,ix)=>{let sc=0;f.keys.forEach(k=>{if(n.includes(k.toLowerCase().replace(/\s/g,'')))sc+=k.length});if(ix===0&&sc)sc=Math.min(sc,1.5);if(sc>score){score=sc;best=f}});if(best)return Object.assign({},best,{weak:score<3});return (S?{weak:true,text:'🐶 그건 아직 준비한 안내에 없어. 아래 버튼을 누르거나 "시간표", "할 일", "기록"처럼 짧게 물어봐. 개선사항 보내기로 남겨줘도 돼!',links:['s_today','s_set']}:0)||{text:'🐶 그 질문은 내가 준비한 사용법 안내에서 찾지 못했어. 아래 메뉴를 골라보거나, 질문·개선사항 보내기로 운영자에게 남겨줘. 원하는 기능은 “직업 비교”, “뉴스”, “저장”처럼 말해줘!',links:['quiz','explore','news']}}
function route(){const match=location.hash.match(/^#shiro-(future|life|career|plan|news|research|install)$/);if(match){if(match[1]==='install'){document.querySelector('[data-install]')?.click();return}const b=document.querySelector('[data-page="'+match[1]+'"]');if(b)b.click()}}
window.addEventListener('hashchange',route);route();
const css=document.createElement('link');css.rel='stylesheet';css.href='shiro-help.css';document.head.append(css);
const launch=document.createElement('button');launch.className='shiro-launch';launch.type='button';launch.setAttribute('aria-label','흰둥이 도움말 열기');launch.setAttribute('aria-expanded','false');launch.setAttribute('aria-controls','shiro-panel');launch.innerHTML='<img src="shiro-letter.jpg" alt="흰둥이"><span class="shiro-question" aria-hidden="true">?</span>';document.body.append(launch);
const hint=document.createElement('div');hint.className='shiro-hint';hint.textContent='궁금한 건 나에게 물어봐! 🐾';hint.hidden=true;document.body.append(hint);let hintTimer;try{const hc=Number(localStorage.getItem('shiro-hint-count')||0);if(hc<3&&!sessionStorage.getItem('shiro-hint-seen')){hintTimer=setTimeout(()=>{if(panel.hidden){hint.hidden=false;setTimeout(()=>{hint.hidden=true},3500)}sessionStorage.setItem('shiro-hint-seen','1');localStorage.setItem('shiro-hint-count',String(hc+1))},2600)}}catch{}
const panel=document.createElement('section');panel.id='shiro-panel';panel.className='shiro-panel';panel.hidden=true;panel.setAttribute('role','dialog');panel.setAttribute('aria-label','흰둥이 도움말');panel.innerHTML='<div class="shiro-head"><img src="shiro-letter.jpg" alt="편지를 물고 온 흰둥이"><div><strong>🐶 흰둥이 도우미</strong><small>사용법 · 메뉴 안내 · 의견 보내기</small></div><button type="button" aria-label="흰둥이 도움말 닫기">×</button></div><div class="shiro-quick" aria-label="빠른 도움말"></div><div class="shiro-scroll"><div class="shiro-messages" role="log" aria-live="polite" aria-label="흰둥이 대화"></div><div class="shiro-feedback" hidden></div></div><form class="shiro-compose"><input aria-label="흰둥이에게 물어볼 사용법" maxlength="200" placeholder="'+(S?S.placeholder:'직업 비교는 어떻게 해?')+'"><button type="submit">묻기</button></form>';document.body.append(panel);
const quick=panel.querySelector('.shiro-quick'),messages=panel.querySelector('.shiro-messages'),feedback=panel.querySelector('.shiro-feedback'),scroll=panel.querySelector('.shiro-scroll'),compose=panel.querySelector('.shiro-compose');
let welcomeBubble=null,conversationStarted=false;
const recentTalk=[];let chatEpoch=0;
function beginChat(){
  if(conversationStarted)return;
  conversationStarted=true;panel.classList.add('shiro-chatting');
  if(welcomeBubble){welcomeBubble.remove();welcomeBubble=null}
  scroll.scrollTop=scroll.scrollHeight;
}
function rememberTalk(question,response){
  recentTalk.push({r:'u',t:String(question).slice(0,350)},{r:'a',t:String(response).slice(0,500)});
  if(recentTalk.length>12)recentTalk.splice(0,recentTalk.length-12);
}

function formatShiroReply(value){
  const raw=String(value||'').trim().replace(/\*\*([^*]+)\*\*/g,'$1');
  if(!raw||raw.includes('\n'))return raw.replace(/\n{3,}/g,'\n\n');
  const parts=(raw.match(/[^.!?。！？]+(?:[.!?。！？]+(?=\s|$)|$)/g)||[raw]).map(x=>x.trim()).filter(Boolean);
  if(raw.length<125||parts.length<3)return raw;
  const paragraphs=[];
  for(let i=0;i<parts.length;i+=2)paragraphs.push(parts.slice(i,i+2).join(' '));
  return paragraphs.join('\n\n');
}

function add(text,user=false,links=[]){const box=document.createElement('div');box.className='shiro-bubble'+(user?' shiro-user':'');const copy=document.createElement('div');copy.textContent=user?text:formatShiroReply(text);box.append(copy);if(links.length){const wrap=document.createElement('div');wrap.className='shiro-links';links.forEach(k=>{const a=document.createElement('a');a.className='shiro-link';a.href=menus[k][1];a.textContent=menus[k][0]+' →';wrap.append(a)});box.append(wrap)}messages.append(box);while(messages.children.length>60)messages.firstElementChild.remove();scroll.scrollTop=scroll.scrollHeight;return box}
function isComplexQuestion(text){
  const q=String(text||'');
  return q.length>110||/풀어\s*줘|풀어줘|풀이|해설|정답|증명|유도|검산|서술형|논술|기출|모의고사|수능|문제\s*(?:[0-9０-９]+|풀이)|예상\s*문제|연습\s*문제|단계별|차근차근|심화|자세히|장문|긴\s*글|보고서|발표문|수행평가\s*(?:작성|만들|도와)|비교\s*분석|분석해/.test(q);
}
function studyCodes(q){
  if(/한국사|역사|고려|무신|조선|삼국|발해|신라|고구려|백제|광복|정중부|민주화|일제|왕권/.test(q))
    return [['/TIMELINEVIEW','원인·전개·결과'],['/QUESTIONPREDICTOR','고1 내신 예상문제']];
  if(/수학|계산|방정식|함수|부등식|풀어|풀이|증명|인수분해|x[²^=]/.test(q))
    return [['SOCRATES','한 단계씩 풀이'],['/QUIZME','비슷한 문제 연습']];
  if(/차이|비교|공통점|반면|vs/.test(q))
    return [['CONTRASTMODE','차이 비교'],['/QUESTIONPREDICTOR','시험 예상문제']];
  return [['ELI10','쉽고 자세히'],['/QUESTIONPREDICTOR','시험 예상문제']];
}
function studySubject(q){
  if(/한국사|역사|고려|무신|조선|삼국|광복|신라|왕권/.test(q))return '한국사';
  if(/수학|방정식|함수|수식|부등식/.test(q))return '공통수학';
  if(/영어|문법|영작|관계대명사/.test(q))return '공통영어';
  if(/과학|산화|환원|세포|생물|광합성/.test(q))return '통합과학';
  if(/사회|경제|인권|헌법|시장/.test(q))return '통합사회';
  return '교과';
}
function studyPrompt(q,code){
  const extras={
    '/TIMELINEVIEW':'사건의 배경·원인·전개·결과·영향을 연표와 짧은 설명으로 정리하고, 고1 내신 오답 포인트 3개를 제시해 줘.',
    '/QUESTIONPREDICTOR':'고1 학교 시험 수준의 객관식 3문항과 서술형 2문항을 출제해 줘. 먼저 문제만 내고 내가 답하면 해설과 채점 기준을 알려 줘.',
    'SOCRATES':'정답을 먼저 말하지 말고 한 번에 질문 하나로 생각하도록 도와줘. 막히면 첫 단계 힌트만 알려줘.',
    '/QUIZME':'내 답을 기다리며 한 문제씩 퀴즈를 내 줘. 풀이를 제출하면 오답 원인을 설명해 줘.',
    'CONTRASTMODE':'헷갈리기 쉬운 개념의 공통점과 차이점을 표로 비교하고 예시를 제시해 줘.',
    'ELI10':'아주 쉽게 이해하도록 비유와 예시로 먼저 설명한 다음, 고1 교과서 용어와 시험 포인트를 알려 줘.'
  };
  return code+'\n[고등학교 1학년 · 2022 개정 교육과정 · '+studySubject(q)+']\n'
    +(extras[code]||extras.ELI10)
    +'\n핵심 개념, 쉬운 예시, 교과서 핵심 용어, 시험 포인트를 포함해 줘. 확인되지 않은 사실은 지어내지 마. 이 학습 코드는 ChatGPT의 공식 명령어가 아니라 답변 방식에 대한 지시야.\n\n질문: '+String(q).slice(0,450);
}
function addStudyActions(b,q){
  if(!b||b.querySelector('.shiro-study-tools'))return;
  const AI=window.SHIRO_AI,choices=studyCodes(q);
  const box=document.createElement('div');box.className='shiro-study-tools';
  const title=document.createElement('div');title.className='shiro-study-title';title.textContent='더 깊게 공부하기 · ChatGPT';
  const explain=document.createElement('div');explain.className='shiro-study-caption';
  explain.textContent='학습 코드를 누르면 질문을 준비하고 ChatGPT 앱을 열어.';
  const options=document.createElement('div');options.className='shiro-study-options';
  for(const [code,label] of choices){
    const prompt=studyPrompt(q,code);
    const a=document.createElement('a');a.className='shiro-study-link';
    a.textContent=code+' · '+label;a.href=AI&&AI.rawHref?AI.rawHref(prompt):'https://chatgpt.com/?q='+encodeURIComponent(prompt);
    a.target='_blank';a.rel='noopener noreferrer';
    if(AI&&AI.rawCopy)a.addEventListener('click',()=>AI.rawCopy(prompt));
    options.append(a);
  }
  const prompt=studyPrompt(q,choices[0][0]),foot=document.createElement('div');foot.className='shiro-study-foot';
  const copy=document.createElement('button');copy.type='button';copy.className='shiro-study-copy';copy.textContent='질문 복사';
  copy.onclick=()=>{if(AI&&AI.rawCopy)AI.rawCopy(prompt,'학습 질문을 복사했어. ChatGPT에 붙여넣어 줘.');else if(navigator.clipboard)navigator.clipboard.writeText(prompt)};
  const chrome=document.createElement('a');chrome.className='shiro-study-browser';chrome.textContent='Chrome으로 열기';
  const web='https://chatgpt.com/?q='+encodeURIComponent(prompt);
  chrome.href=/Android/i.test(navigator.userAgent||'')?'intent://'+web.slice(8)+'#Intent;scheme=https;package=com.android.chrome;S.browser_fallback_url='+encodeURIComponent(web)+';end':web;
  chrome.target='_blank';chrome.rel='noopener noreferrer';
  if(AI&&AI.rawCopy)chrome.addEventListener('click',()=>AI.rawCopy(prompt));
  foot.append(copy,chrome);box.append(title,explain,options,foot);b.append(box);
  scroll.scrollTop=scroll.scrollHeight;
}
function chatGPTLinks(b,text){addStudyActions(b,text)}

function ask(text,fromQuick=false){
  if(document.documentElement.classList.contains('pin-locked'))return;
  beginChat();
  feedback.hidden=true;compose.hidden=false;
  const userBubble=add(text,true);
  if(!privateStudyQuestion(text)&&/개선사항|건의|오류|버그|이메일|운영자|문의/.test(text)&&!/엄마|아빠|부탁/.test(text)){showFeedback();return}
  const parent=window.PinGate&&PinGate.who&&PinGate.who()==='parent';
  const result=parent&&privateStudyQuestion(text)?{dyn:true,localOnly:true,text:'개인 학습 기록은 학생 화면에서 확인해 줘.',links:[]}:answer(text),AI=window.SHIRO_AI;
  const act=fromQuick&&S&&S.actions&&S.actions[text];
  if(act&&!result.localOnly){const epoch=chatEpoch;add(result.text.split('\n')[0]);setTimeout(()=>{if(epoch!==chatEpoch||document.documentElement.classList.contains('pin-locked'))return;close(false);try{act()}catch(e){}},500);return}
  if(result.dyn){const bubble=add(result.text,false,result.links||[]);if(result.localOnly){bubble.dataset.localCoach='true';userBubble.dataset.localCoach='true';return}if(AI&&AI.study&&AI.study(text))addStudyActions(bubble,text);return}
  if(/^(안녕|안녕하세요|하이|ㅎㅇ)[!?.~\s]*$/.test(text)){add('안녕! 궁금한 것을 짧게 물어봐. 어려운 문제는 ChatGPT로 이어서 풀 수 있어.');return}
  if(/^(고마워|감사해|감사합니다)[!?.~\s]*$/.test(text)){add('천만에! 더 궁금한 것도 물어봐.');return}
  const kb=AI&&AI.kb&&AI.kb(text);
  if(kb){const bubble=add(kb);if(AI&&AI.study&&AI.study(text))addStudyActions(bubble,text);return}
  if(isComplexQuestion(text)){
    const b=add('이 질문은 풀이 과정과 긴 설명이 필요해. 아래에서 ChatGPT로 이어서 질문해 줘. 고1 수준의 개념과 힌트부터 설명하도록 질문이 준비돼 있어.');
    chatGPTLinks(b,text);return;
  }
  if(!result.weak&&(!AI||!AI.prefer||!AI.prefer(text))){
    const bubble=add(result.text,false,result.links||[]);if(AI&&AI.study&&AI.study(text))addStudyActions(bubble,text);return;
  }
  const b=add('🐾 짧게 답을 정리하는 중…');
  b.classList.add('shiro-think');
  const F=window.FamilySync;
  if(!F||!F.joined||!F.joined()){
    b.firstChild.textContent='지금은 가족 공유에 연결되지 않아 AI 질문을 보낼 수 없어. ChatGPT로 이어서 물어볼 수 있어.';
    b.classList.remove('shiro-think');chatGPTLinks(b,text);return;
  }
  const requestEpoch=chatEpoch;let timer;
  const deadline=new Promise((_,reject)=>{timer=setTimeout(()=>reject(new Error('timeout')),8500)});
  Promise.race([
    F.call({action:'chat-fast',q:text,history:recentTalk.slice(-6),role:typeof PinGate!=='undefined'&&PinGate.who()==='parent'?'parent':'child'}),
    deadline
  ]).then(j=>{
    if(requestEpoch!==chatEpoch||document.documentElement.classList.contains('pin-locked')){b.remove();return}
    if(!j||!j._ok||!j.text)throw new Error(j&&j.error||'unavailable');
    b.firstChild.textContent=formatShiroReply(j.text);
    rememberTalk(text,j.text);
    if(AI&&AI.study&&AI.study(text))addStudyActions(b,text);
  }).catch(e=>{
    if(requestEpoch!==chatEpoch||document.documentElement.classList.contains('pin-locked')){b.remove();return}
    b.firstChild.textContent=e.message==='no_ai'
      ?'빠른 AI 답변이 아직 연결되지 않았어. 운영자가 서버에 Gemini API 키를 설정하면 사용할 수 있어. 지금은 ChatGPT에서 물어봐.'
      :e.message==='rate'?'잠깐 질문이 많아 제한됐어. ChatGPT에서 이어서 물어봐.'
      :'지금 빠른 AI 답변을 가져오지 못했어. ChatGPT에서 이어서 물어봐.';
    chatGPTLinks(b,text);
  }).finally(()=>{clearTimeout(timer);b.classList.remove('shiro-think');scroll.scrollTop=scroll.scrollHeight});
}
(S?S.chips:['처음 사용법','나 알아보기','직업 비교','미래의 변화','뉴스·학교 소식','공부방·시간표','백업 저장','AI 질문 정리','오답 재도전','수행평가','과목별 공부 시작','공부 준비','저장·기록','설명과 근거','앱 설치']).forEach(text=>{const b=document.createElement('button');b.type='button';b.className='shiro-chip';b.textContent=text;b.onclick=()=>ask(text,true);quick.append(b)});const fb=document.createElement('button');fb.type='button';fb.className='shiro-chip';fb.textContent='💌 질문·개선사항 보내기';fb.onclick=showFeedback;quick.append(fb);
if(S){let w='';try{w=localStorage.getItem('fc-who-v1')||''}catch{}welcomeBubble=add(S.intro(w),false,['s_today','s_set'])};if(S&&S.examples){let pi=0;setInterval(()=>{const inp=compose.querySelector('input');if(inp&&!inp.value&&!panel.hidden){pi=(pi+1)%S.examples.length;inp.placeholder='예: '+S.examples[pi]}},3000)}else welcomeBubble=add('안녕, 승준아! 🐾\n어디부터 볼지 고민이면 내가 도와줄게. 아래 버튼을 고르거나 사용법을 물어봐!',false,['quiz','explore']);
compose.querySelector('input').addEventListener('input',e=>{if(e.target.value.trim())beginChat()});
const toast=document.createElement('div');toast.className='shiro-toast';toast.setAttribute('role','status');toast.setAttribute('aria-live','polite');toast.hidden=true;document.body.append(toast);let toastTimer;
function notifySuccess(text){clearTimeout(toastTimer);toast.textContent=text;toast.hidden=false;toastTimer=setTimeout(()=>{toast.hidden=true},4500)}
function updateViewport(){const viewport=window.visualViewport;panel.style.setProperty('--shiro-view-height',(viewport?viewport.height:window.innerHeight)+'px');panel.style.setProperty('--shiro-view-top',(viewport?viewport.offsetTop:0)+'px')}
window.addEventListener('resize',updateViewport);if(window.visualViewport){window.visualViewport.addEventListener('resize',updateViewport);window.visualViewport.addEventListener('scroll',updateViewport)}updateViewport();
let viewportProbeTimer=null;
function probeViewport(){clearInterval(viewportProbeTimer);updateViewport();let ticks=0;viewportProbeTimer=setInterval(()=>{updateViewport();if(++ticks>=13){clearInterval(viewportProbeTimer);viewportProbeTimer=null}},100)}
function shiroTouchLayout(){return window.matchMedia('(max-width:600px)').matches||document.documentElement.classList.contains('tb-desk')&&((navigator.maxTouchPoints||0)>1||window.matchMedia('(any-pointer:coarse)').matches)}
function isEditingShiro(){const el=document.activeElement;return panel.contains(el)&&el.matches('input,textarea,select')}
panel.addEventListener('focusin',e=>{if(shiroTouchLayout()&&e.target.matches('input,textarea,select')){panel.classList.add('shiro-typing');probeViewport()}});
panel.addEventListener('focusout',()=>{if(shiroTouchLayout()){probeViewport();setTimeout(()=>{if(!isEditingShiro())panel.classList.remove('shiro-typing')},100)}});
window.addEventListener('orientationchange',probeViewport);

function open(){if(document.documentElement.classList.contains('pin-locked'))return;clearTimeout(hintTimer);hint.hidden=true;panel.hidden=false;document.documentElement.classList.add('shiro-open');launch.setAttribute('aria-expanded','true');updateViewport();if(!shiroTouchLayout())compose.querySelector('input').focus();else panel.querySelector('.shiro-head button').focus({preventScroll:true})}
function close(restoreFocus=true){const active=document.activeElement;if(panel.contains(active))active.blur();panel.hidden=true;panel.classList.remove('shiro-typing');document.documentElement.classList.remove('shiro-open');launch.setAttribute('aria-expanded','false');if(restoreFocus)launch.focus({preventScroll:true})}
panel.addEventListener('click',event=>{if(event.target.closest('a.shiro-link'))close(false)});
// Diary shortcuts submit only fixed public question text, never inject private records.
window.addEventListener('fc-desk-ask',e=>{
  if(document.documentElement.classList.contains('pin-locked')||
     (window.PinGate&&PinGate.who&&PinGate.who()==='parent'))return;
  const q=e.detail&&e.detail.question;
  if(!diaryQuestion(q))return;
  if(panel.hidden)open();
  ask(q);
});
// Remove local private coach output on role transition or PIN lock.
function clearLocalCoach(){chatEpoch++;messages.replaceChildren();welcomeBubble=null;recentTalk.length=0;conversationStarted=false;panel.classList.remove('shiro-chatting');compose.querySelector('input').value='';feedback.replaceChildren();feedback.hidden=true;compose.hidden=false;try{if(S&&S.resetConversation)S.resetConversation()}catch(e){}close(false);}
window.addEventListener('pin-who',clearLocalCoach);
let wasLocked=document.documentElement.classList.contains('pin-locked');
if(window.MutationObserver)new MutationObserver(()=>{const locked=document.documentElement.classList.contains('pin-locked');if(locked&&!wasLocked){wasLocked=true;clearLocalCoach()}else wasLocked=locked}).observe(document.documentElement,{attributes:true,attributeFilter:['class']});
launch.onclick=()=>panel.hidden?open():close();panel.querySelector('.shiro-head button').onclick=close;document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!panel.hidden)close()});compose.onsubmit=e=>{e.preventDefault();const input=compose.querySelector('input'),text=input.value.trim();if(text){input.value='';if(shiroTouchLayout()){input.blur();probeViewport()}ask(text)}};
function showFeedback(){if(document.documentElement.classList.contains('pin-locked'))return;feedback.hidden=false;compose.hidden=true;if(!feedback.children.length){feedback.innerHTML=`<h3>💌 질문·개선사항 보내기</h3><form id="shiro-feedback-form"><label for="shiro-kind">어떤 이야기야?</label><select id="shiro-kind" name="category"><option>사용 질문</option><option>개선 제안</option><option>오류 신고</option><option>기타 의견</option></select><label for="shiro-message">전하고 싶은 이야기</label><textarea id="shiro-message" name="message" minlength="5" maxlength="2000" required placeholder="어떤 화면에서 무엇이 궁금했는지 알려줘. (5~2,000자)"></textarea><label for="shiro-email">답장 받을 이메일 (선택)</label><input class="shiro-email" id="shiro-email" name="email" type="email" maxlength="254" placeholder="답장이 필요할 때만 입력"><div class="shiro-honey" aria-hidden="true"><label>Leave blank<input name="website" tabindex="-1" autocomplete="off"></label></div><label class="shiro-consent"><input type="checkbox" required><span>입력한 내용과 선택 이메일을 FormSubmit 전송 서비스로 보내 ${mail}에 전달하는 데 동의해요. 서비스는 제출 내용을 30일 보관합니다. 학교명·실명·성적·연락처는 적지 않아도 돼요.</span></label><p class="shiro-small">흰둥이 대화와 검사 답변은 함께 보내지 않아요. 비밀번호·인증번호는 입력하지 마세요.</p><button class="shiro-send" type="submit">💌 의견 보내기</button><div class="shiro-status" role="status" hidden></div><p class="shiro-small">메일 앱으로 직접 보내기: <a href="mailto:${mail}">${mail}</a></p></form>`;feedback.querySelector('form').onsubmit=sendFeedback}scroll.scrollTop=scroll.scrollHeight;if(window.matchMedia('(min-width:601px)').matches)feedback.querySelector('textarea').focus()}
let sending=false;
async function sendFeedback(e){e.preventDefault();const form=e.currentTarget;if(sending||form.isConnected===false||!form.reportValidity())return;const data=new FormData(form),message=String(data.get('message')||'').trim();if(message.length<5)return;const status=form.querySelector('.shiro-status'),button=form.querySelector('.shiro-send');if(data.get('website'))return;sending=true;button.disabled=true;status.hidden=false;status.textContent='편지를 전달하는 중이에요…';const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),20000);try{const payload={_subject:'[미래 나침반] '+String(data.get('category')),category:String(data.get('category')),message,source:'Future Compass / Shiro Help',_template:'table',_url:location.origin+location.pathname};const email=String(data.get('email')||'').trim();if(email)payload.email=email;const response=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json','Accept':'application/json'},body:JSON.stringify(payload),signal:controller.signal});const result=await response.json();if(form.isConnected===false)return;if(!response.ok)throw Error('request');if(/activat|confirm.*email/i.test(result.message||'')){status.textContent='수신 주소 인증이 아직 필요해요. 운영자가 FormSubmit 인증 메일을 확인하면 홈페이지 전송을 사용할 수 있어요. 지금은 아래 이메일 링크로 직접 보내주세요.';return}if(result.success!==true&&result.success!=='true')throw Error('service');status.textContent='전송 서비스가 요청을 접수했어요. 💌\n메일 도착 여부는 운영자 수신함에서 확인해야 해요. 수신 주소의 최초 인증이 필요한 경우 전달이 지연될 수 있어요.';form.querySelector('textarea').value='';form.querySelector('.shiro-email').value='';form.querySelector('input[type=checkbox]').checked=false;status.hidden=true;feedback.hidden=true;compose.hidden=false;close();notifySuccess('의견 전송 요청이 접수됐어요 💌')}catch{if(form.isConnected===false)return;status.textContent='전송 결과를 확인하지 못했어요. 내용은 그대로 남겨뒀어요. 아래 이메일 링크로 직접 보내거나 잠시 후 다시 시도해주세요.'}finally{clearTimeout(timeout);sending=false;button.disabled=false}}
})();


