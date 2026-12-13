/* 흰둥이 도우미 — 승준 공부관리 방 사용법 안내 (미리 준비한 답. 여기서 못 찾는 질문은 똑똑 모드(shiro-ai.js)가 켜져 있을 때만 AI로)
   shiro-help.js보다 먼저 불러오면 공부방 전용 안내로 바뀐다. */
window.SHIRO_STUDY = (function () {
  var menus = {
    s_today: ['☀️ 오늘', 'study.html#today'], s_week: ['📅 주간', 'study.html#week'], s_table: ['🗓️ 시간표', 'study.html#table'],
    s_dates: ['📝 시험·과제', 'study.html#dates'], s_review: ['💡 복습', 'study.html#review'], s_stats: ['📈 기록', 'study.html#stats'],
    s_focus: ['⏱ 집중', 'study.html#focus'], s_set: ['⚙️ 설정', 'study.html#settings'], s_glance: ['📋 오늘 한눈에', 'today.html']
  };
  var faqs = [
    { keys: ['기억 확인', '기억확인', '복습 간격', '잘 앎', '헷갈림', '다시 보기'], links: ['s_today'],
      text: '🧠 기억 확인 (복습)\n오늘 할 일 아래 "다시" 항목을 누르면 열려.\n① 노트 덮고 질문에 답해보기 (말로 해도 돼)\n② "정리 보고 맞춰보기"로 확인\n③ 😀 잘 앎 → 다음 확인이 더 나중(7~60일) / 🤔 헷갈림 → 2일 뒤 / 😵 모름 → 내일 다시\n노트를 🧠 정리해두면 그 안의 확인 질문이 나와.' },
    { keys: ['공부 명령어', '공부명령어', '명령어', '프롬프트', 'handwritten', 'socrates', 'quizme', 'eli10', '예상 문제', '예상문제', '챗gpt로 공부', '마인드맵'], links: ['s_review'],
      text: '⚡ 공부 명령어는 💡 복습 탭 위쪽에 있어.\n① 오늘 공부할 주제 적기\n② 명령어 고르기 — 쉬운 설명(/handwritten), 그림(/visualizelearning), 예상 문제(/QUESTIONPREDICTOR), 질문식 수업(SOCRATES)\n③ 💬 ChatGPT에서 열기 → 입력창이 비었으면 붙여넣고 보내기\n처음이면 "처음이면 이 순서로" 버튼부터 눌러봐. 답이 맞는지는 교과서로 꼭 확인!' },
    { keys: ['더 보기', '카드', '홈', '어디 갔', '사라졌'], links: ['s_today'],
      text: '📂 오늘 화면은 핵심만 위에 있어: 오늘의 핵심 · 시험 D-day · 오늘 할 일 · 오늘 배운 것 남기기.\n시간표·급식·일정·공부 기록·엄마·아빠에게는 아래 "📂 더 보기"를 누르면 다 있어. 한 번 펼치면 다음에도 펼쳐져 있어.' },
    { keys: ['엄마 확인 번호', '확인 번호', '내 자료', '개인정보', '어디 저장', '삭제'], links: ['s_set'],
      text: '🔒 ⚙️ 설정 → "내 자료는 어디에?"에 저장 위치·AI로 보내는 것·지우는 법이 정리돼 있어.\n엄마 확인 번호는 엄마 화면 설정에서 켜는 거야. 켜면 승준 폰에서 "엄마로 들어가기"를 누를 때 번호를 한 번 더 물어봐.' },
    { keys: ['처음', '시작', '사용법', '어떻게', '도움', '순서'], links: ['s_set', 's_today'],
      text: '🐶 처음이면 이 순서로 해봐!\n① ⚙️ 설정 → 시간표: 시간표 사진을 올리거나 붙여넣기(나이스로 가져오기도 돼)\n② ⚙️ 설정 → 교과서: 과목별 교과서·지금 단원 고르기 → 내일 예습이 정확해져\n③ ⚙️ 설정 → 학원: 요일·시간·숙제 넣기\n④ ⚙️ 설정 → 플래너: 나의 다짐 한 줄, 학기 목표 3개\n⑤ 그다음부터는 매일 ☀️ 오늘 탭만 보면 돼. 할 일 → ▶ 집중 → 하루 마무리!' },
    { keys: ['하루', '매일', '루틴', '오늘탭', '오늘화면'], links: ['s_today'],
      text: '☀️ 하루 쓰는 법 (1분이면 충분해)\n• 아침/쉬는 시간: 오늘 할 일 확인, 제일 중요한 걸 A로\n• 공부할 때: 할 일 옆 ▶ 누르면 집중 타이머가 그 일에 연결돼\n• 끝나면 체크 ✓\n• 밤: 맨 아래 하루 마무리 — 잘한 것 하나 고르고, 내일 A1 정하기\n예습 목록은 다음 등교일 수업 기준으로 자동으로 나와.' },
    { keys: ['abc', 'a/b/c', '우선순위', 'a1', '중요', '칩'], links: ['s_today'],
      text: '🥇 할 일 앞 칩(A1·B1·C1)을 누르면 A→B→C로 바뀌어.\n• A 오늘 반드시 — 하루 3개까지만\n• B 가능하면 오늘\n• C 시간 남으면\n번호는 자동으로 붙어. 프랭클린 플래너처럼 "중요한 것 먼저"가 핵심이야. 새 할 일은 A가 없으면 A, 있으면 B로 들어가.' },
    { keys: ['미루', '내일로', '안함', '취소', '지우', '⋯', '더보기', '가져오기', '못한'], links: ['s_today'],
      text: '⋯ 버튼을 누르면 [내일로 →] [안 함 ✕] [지우기]가 나와.\n어제 못 한 일이 있으면 오늘 할 일 위에 "오늘로 가져올까?"가 떠 — [가져오기]나 [괜찮아]만 누르면 돼.' },
    { keys: ['집중', '타이머', '▶', '뽀모도로', '시간재'], links: ['s_focus', 's_today'],
      text: '⏱ 할 일 옆 ▶를 누르면 집중 화면으로 가서 타이머가 바로 시작돼. 끝나면 "얼마나 집중했어?" 1~5를 고르고, 그 할 일에 "25분 집중"처럼 쌓이고, 📈 기록 탭 과목별 집중에도 들어가. 시간은 집중 탭 동그란 타이머를 손가락으로 돌려서 1분 단위로 정해(최대 60분, +5로 2시간까지). 10·25·40분 버튼도 있고, 🌿 쉬기로 바꾸면 쉬는 시간 타이머야. 빨간 부분이 줄어드는 게 남은 시간! 오늘 할 일 위 ⏱ 집중 버튼으로도 들어갈 수 있어.\n📱 시작하면 큰 타이머 화면이 떠. [작게]를 누르면 왼쪽 아래 작은 타이머로 바뀌고, 누르면 다시 커져.\n🌙 화면을 꺼도 시간은 계속 가. ⚙️ 설정에서 폰 알림을 켜두면 끝날 때 알림이 와(1분 안쪽 차이). 화면을 다시 켜면 타이머 화면이 바로 보여.\n💡 책상에 세워둘 땐 [화면 켜두기]를 체크해.' },
    { keys: ['마무리', '반성', '잘한것', '내일a1', '일기'], links: ['s_today'],
      text: '🌙 하루 마무리는 오늘 탭 맨 아래에 있어 (밤 8시 이후엔 테두리로 알려줘).\n• 오늘 잘한 것: 끝낸 일 중 하나를 탭\n• 내일 바꿀 한 가지: 안 써도 돼\n• 내일 제일 먼저(A1): 고르면 내일 할 일 A로 자동 등록!\n이건 너를 위한 기록이야.' },
    { keys: ['1분', '말하기', '녹음', '노트사진', '요약노트', '수업노트', '사진', '옵시디언', '내보내기'], links: ['s_today', 's_review'],
      text: '📒 오늘 탭 "오늘 배운 것 남기기"에서\n• 🎙️ 1분 말하기: 과목 고르고 ● 누르면 1분 동안 말한 게 글자로 적혀 (오늘 배운 핵심 → 헷갈린 것 → 시험 나올 것). 소리는 저장 안 해.\n• 📷 노트 사진: 요약 노트를 찍고, 원하면 🔤 글자 읽기로 글자를 뽑아.\n저장하면 복습에 들어가고 내일·3일·7일 뒤 다시 보기가 잡혀. 복습 탭 📒 수업 노트에서 모아 보고, 📤 옵시디언용 내보내기로 zip(마크다운+사진)을 받을 수 있어.' },
    { keys: ['알림', '푸시', '노티', '알려줘'], links: ['s_set'],
      text: '🔔 ⚙️ 설정 → 알림에서 [🔔 알림 켜기]. 07:30 오늘의 핵심, 15:30 수업 끝 1분 남기기, 학원 1시간 전, 시험 전날 밤, 21:00 하루 마무리, 엄마 응원이 폰으로 와. 종류별로 끌 수 있고, 밤 10시 30분~아침 7시엔 안 보내. 아이폰은 Safari 공유 → "홈 화면에 추가"한 앱에서 켜야 돼. 가족 공유가 연결돼 있어야 해.' },
    { keys: ['기록', '일지', '공부한거', '공부시간', '얼마나했'], links: ['s_today'],
      text: '📒 타이머가 끝나면 과목·집중도·한 줄 메모를 고르면 기록돼. 중간에 [처음부터]를 눌러도 3분 넘게 했으면 그만큼 남아. 학원·독서실에서 한 건 오늘 탭 "📒 오늘 공부 기록"에서 [+ 공부한 거 기록하기]로 직접 넣어. 날짜별 전체는 📈 기록 탭 "공부 일지"에 있어.' },
    { keys: ['일정', '스케줄', '운동', '약속', '기상', '독서실'], links: ['s_today'],
      text: '🗓 오늘 탭 "오늘 일정"에서 [+ 일정]으로 기상·저녁·운동·독서실·약속 같은 걸 넣어. 오늘만/매일/평일/요일 반복을 고를 수 있어. 끝나는 시간을 넣으면 오늘 공부할 수 있는 시간에서 빼줘. 반복 일정 정리는 ⚙️ 설정 → 일상 일정.' },
    { keys: ['컨디션', '지침', '피곤', '힘든날', '쉬어'], links: ['s_today'],
      text: '😮‍💨 오늘 탭 맨 위 "오늘 컨디션"에서 😊 좋음 · 🙂 보통 · 😮‍💨 지침을 눌러. 지침을 누르면 "A 하나만" 모드가 되고 [B·C는 내일로 옮기기]가 떠. 엄마에게는 "쉬어가는 날"이라고만 알려줘서 공부 얘기를 쉬어가게 해.' },
    { keys: ['부탁', '엄마에게', '아빠', '보내기', '불편', '답장', '응원'], links: ['s_today'],
      text: '💌 위쪽 💌 버튼(또는 오늘 탭 "엄마·아빠에게")에서 부탁이든 불편한 거든 누르거나 직접 써서 보내. 바로 엄마 폰으로 가고, 엄마가 보면 "엄마가 봤어 💜"로 바뀌어. 엄마 응원 한 줄에는 😊 고마워 · 👍 같은 답장을 바로 보낼 수 있어.' },
    { keys: ['부담', '여유', '예상', '쓸수있는', '시간계산'], links: ['s_today'],
      text: '📊 오늘 탭 맨 위에 "오늘 공부 예상 ○분 · 쓸 수 있는 시간 약 ○분"과 부담도 ●●○○○가 나와. 할 일 예상 시간(⋯에서 15·25·40·60분) + 다시 보기·시험 분량으로 계산하고, 쓸 수 있는 시간은 학교 끝·학원(이동 30분 포함)·저녁을 빼고 22:30까지로 추정해. 빠듯하면 C는 내일로!' },
    { keys: ['엄마에게', '공개', '공유범위', '보이기', '감시'], links: ['s_set'],
      text: '🤝 엄마랑 뭘 같이 볼지는 승준이가 정해. ⚙️ 설정 → 플래너 → "엄마랑 같이 볼 것"에서 골라. 엄마는 도와줄 게 있는지 보는 거야. 부탁이나 불편한 건 위쪽 💌로 바로 보내.' },
    { keys: ['처음설정', '설정순서', '마법사'], links: ['s_today'],
      text: '🧭 처음엔 오늘 탭 맨 위에 "처음 설정 1/4"가 떠. 시간표 → 교과서 → 학원(없으면 건너뛰기) → 학기 목표 순서로 [하러 가기]만 누르면 돼.' },
    { keys: ['큰돌', '주간', '이번주', '주간계획', '일요일', '점검'], links: ['s_week'],
      text: '🪨 주간 탭 맨 위가 "이번 주 큰 돌"이야. 이번 주에 꼭 해낼 큰 일 3개만 정해. 다가오는 시험·수행평가와 학기 목표가 후보 칩으로 나오니까 탭만 해도 돼. ○를 누르면 ✓(했음)→✕(못 했음)로 바뀌어. 월요일엔 지난주 큰 돌 점검이 먼저 떠.' },
    { keys: ['기록', '통계', '공부한날', '그래프', '얼마나'], links: ['s_stats'],
      text: '📈 기록 탭에서 볼 수 있는 것\n• 이번 주 공부한 날 (●가 칠해진 날)\n• 계획한 일 중 해낸 것 (예: 9/12)\n• 집중 횟수·분·집중도 평균\n• 확인한 복습, 오답 다시 도전\n• 과목별 집중, 4주 흐름, 학기 목표\n점수 매기기 없이 진행 상황만 보여줘. 엄마는 승준이가 공개한 것만 요약으로 봐.' },
    { keys: ['다짐', '목표', '학기목표', '플래너설정', '사명'], links: ['s_set', 's_stats'],
      text: '🧭 ⚙️ 설정 → 플래너에서\n• 나의 다짐 한 줄 (오늘 화면 맨 위에 보여)\n• 이번 학기 목표 3개: 과정(예: 수행 기한 지키기)·습관(예: 영단어 매일 20개)·성적 중 골라. 과정·습관 목표가 더 잘 지켜져.\n• 엄마랑 같이 볼 것: 내가 골라\n목표 달성하면 기록 탭에서 ○를 눌러 ✓!' },
    { keys: ['시간표', '사진', '붙여넣기', '나이스', '교시'], links: ['s_set', 's_table'],
      text: '🗓️ 시간표 바꾸기는 ⚙️ 설정 → 시간표에서.\n• 사진 올리기: 시간표 사진을 찍어 올리면 글자를 읽어서 표로 만들어 (확인 후 적용)\n• 붙여넣기: 엑셀·카톡 시간표를 복사해서 붙여넣기\n• 나이스: 학교에 공개된 이번 주 시간표 가져오기\n• 직접 고치기: 요일 눌러서 칸별로 수정\n🗓️ 시간표 탭은 보기 전용이야 (오늘 칸이 강조돼).' },
    { keys: ['교과서', '교재', '단원', '예습', '출판사', '진도'], links: ['s_set', 's_today'],
      text: '📖 ⚙️ 설정 → 교과서에서 과목별 교과서와 지금 배우는 단원을 골라줘. 그러면 오늘 탭 예습 목록에 "다음 단원"까지 나와. 출판사는 학교에서 쓸 가능성이 높은 순서로 정렬돼 있고, 목록에 없으면 직접 적기도 돼.' },
    { keys: ['학원', '학원숙제', '학원시간'], links: ['s_set', 's_today'],
      text: '🏫 ⚙️ 설정 → 학원에서 학원 이름·과목·요일·시간·주소·교재·진도·숙제를 넣어. 요일을 고르면 오늘·주간·오늘 한눈에 화면에 같이 나오고, 숙제는 체크할 수 있어. 진도가 바뀌면 [고치기]로 수정해.' },
    { keys: ['이동', '지도', '길찾기', '버스', '지하철', '네이버'], links: ['s_set', 's_today'],
      text: '🧭 ⚙️ 설정 → 이동에서 집 주소를 넣고, 학원에도 주소를 넣으면 오늘 탭 맨 아래 "오늘 이동"에 집→학교→학원→집 구간이 생겨. [네이버 지도]를 누르면 네이버 지도가 열리고, 버스·지하철 실시간 도착은 거기서 확인해.' },
    { keys: ['쉬는날', '휴일', '공휴일', '재량', '방학', '휴업'], links: ['s_set', 's_week'],
      text: '🌿 공휴일·학교 휴업일은 자동으로 반영돼. 개인적으로 쉬는 날(가족 여행 등)은 ⚙️ 설정 → 쉬는 날에서 추가해. 쉬는 날엔 수업·예습이 빠지고 "다음 등교일" 기준으로 바뀌어.' },
    { keys: ['시험', '수행', '과제', 'd-day', '디데이', '범위'], links: ['s_dates'],
      text: '📝 시험·과제 탭 위에서 종류를 먼저 골라.\n• 시험: 시험일·범위 쪽수(예: 32~78) → 하루 분량을 나눠서 오늘 탭에 "시험" 줄로 나와. 체크하면 다음 날 이어서.\n• 수행평가: 마감일·제출물 → 자료 조사·초안·수정·제출 확인 4단계가 할 일로 들어가.\n• 과제: 마감 전날 할 일로 들어가.\n중요도·예상 시간도 넣으면 오늘 부담도 계산에 써. 시험 4주 전부터는 주간 큰 돌 후보로도 나와.' },
    { keys: ['복습', '오답', '재도전', '틀린', '설명하기', '질문'], links: ['s_review'],
      text: '💡 복습 탭\n• 내가 진짜 이해했는지 확인하기: 답을 안 보고 2~3문장으로 설명해봐. 저장하면 내일·3일 뒤·7일 뒤 "다시 보기"가 자동으로 잡혀서 오늘 탭에 떠 (시험 전날도 고를 수 있어)\n• 오답 재도전: 틀린 이유를 고르고, 정해진 날에 다시 풀어서 혼자/힌트/아직 어려움 중 골라. 혼자 맞힌 개수가 기록 탭에 쌓여!\n• 선생님께 물어볼 것: 적어두면 📋 질문카드 복사·🔍 크게 보여주기로 바로 보여줄 수 있어.' },
    { keys: ['한눈에', '엄마화면', '인쇄', '오늘한눈'], links: ['s_glance'],
      text: '📋 위쪽 📋 버튼이 "오늘 한눈에"야. 학교·급식·학원·저녁 공부(숙제·복습·예습·할 일)를 한 장으로 보여주고 인쇄도 돼. 엄마도 같은 화면을 볼 수 있어. 메모·복습 노트 내용은 보내지 않아.' },
    { keys: ['캐릭터', '프로필', '그림', '사진', 'gif', '움직'], links: ['s_set'],
      text: '🎨 ⚙️ 설정 → 프로필에서 승준·엄마 그림을 각각 고를 수 있어. 그림을 고르면 전체/왼쪽/오른쪽 중 쓸 부분을 고르고, 여백은 자동으로 잘라. 고른 그림은 들어가기 화면·상단·오늘 한눈에에서 콩콩 움직이는 캐릭터로 바뀌어. 작은 GIF(120KB 이하)는 원래 움직임 그대로 써. [기본으로]를 누르면 처음 캐릭터로 돌아가.' },
    { keys: ['엄마', '승준으로', '바꾸기', '사용자', '누가'], links: ['s_set'],
      text: '👤 들어갈 때 [승준으로 들어가기] / [엄마로 들어가기]를 골라. 쓰는 중에 바꾸려면 왼쪽 위 캐릭터를 누르거나 ⚙️ 설정 → 가족·잠금 → 지금 쓰는 사람.' },
    { keys: ['가족', '공유', '같이', '동기화', '엄마폰', '다른기기'], links: ['s_set'],
      text: '👨‍👩‍👧 가족 공유를 켜면 승준·엄마 폰이 같은 기록을 써. 새 폰은 잠금 화면에서 "가족 비밀번호로 들어가기"를 누르고 가족 비밀번호를 넣으면 돼. 이미 쓰던 폰은 ⚙️ 설정 → 가족·잠금 → 가족 공유. 바뀐 내용은 몇 초~1분 안에 서로 반영돼.' },
    { keys: ['비밀번호', '비번', '잊', '분실', '복구', '키보드', '숫자'], links: ['s_set'],
      text: '🔑 비밀번호는 화면 숫자판으로만 눌러 (폰 키보드는 안 떠). 우리 가족은 어느 폰에서든 같은 가족 비밀번호 하나로 들어와(새 폰도 그 번호만 넣으면 기록·캐릭터가 다 맞춰져). 한 폰에서 바꾸면 모든 폰에 같이 바뀌어. 잊었으면 잠금 화면 "비밀번호를 잊었어요" → 내가 정한 질문으로 찾기 또는 보호자 메일로 코드 받기. 기록은 그대로 남아. 바꾸기는 ⚙️ 설정 → 가족·잠금.' },
    { keys: ['잠그', '잠금', '로그아웃'], links: ['s_set'],
      text: '🔒 ⚙️ 설정 → 가족·잠금 → 지금 잠그기. 브라우저를 새로 열 때도 비밀번호를 다시 물어봐.' },
    { keys: ['백업', '저장', '불러오기', '복원', '폰바꾸'], links: ['s_set'],
      text: '💾 ⚙️ 설정 → 가족·잠금 → 백업 파일로 저장하면 모든 공부 기록이 파일 하나로 받아져. 새 폰에서는 [백업 불러오기]. 가족 공유를 쓰면 기록이 서버에도 있어서 새 폰에서 가족 비밀번호로 들어오면 그대로 받아와.' },
    { keys: ['설치', '앱', '홈화면', '바로가기'], links: [],
      text: '📱 폰 브라우저 메뉴(⋮ 또는 공유 버튼)에서 "홈 화면에 추가" 또는 "앱 설치"를 누르면 앱처럼 열려. 열면 바로 승준 공부관리 방으로 들어와.' },
    { keys: ['급식', '학사일정', '학교소식', '나이스'], links: ['s_today'],
      text: '🍚 오늘 탭 맨 위 카드에 급식과 다가오는 학사일정이 나와 (나이스 공개 자료, 2시간마다 갱신). 시험 날짜는 학교 공지가 우선이야.' },
    { keys: ['흰둥이', '챗봇', '너누구', 'ai'], links: [],
      text: '🐾 나는 이 공부방 사용법을 알려주는 흰둥이야. 미리 준비한 안내로 답하고, 대화는 밖으로 보내지 않아. 원하는 답이 없으면 "개선사항 보내기"로 남겨줘!' },
    { keys: ['힘들', '하기싫', '귀찮', '지쳐', '못하', '불안', '스트레스'], links: ['s_today'],
      text: '💌 오늘은 A 하나만 해도 충분해. ▶ 눌러서 10분만 해보자. 끝나면 하루 마무리에 "잘한 것"으로 남겨두면 돼. 쉬는 것도 계획이야, 승준아!' }
  ];
  /* 지금 상황을 보고 답하기 (오늘 할 일·시험·시간표·남은 시간) */
  var DN = ['일', '월', '화', '수', '목', '금', '토'];
  function has() { return typeof state !== 'undefined' && window.FC_PLANNER; }
  function top3() { return FC_PLANNER.todays().filter(function (x) { return !x.t.done; }).slice(0, 3); }
  function addD(d, n) { return new Date(Date.parse(d + 'T12:00:00Z') + n * 86400000).toISOString().slice(0, 10); }
  function dayLine(d) {
    var w = new Date(d + 'T12:00:00Z').getUTCDay(), off = window.FC_CAL ? FC_CAL.offDay(d) : (w === 0 || w === 6);
    if (off) return Number(d.slice(5, 7)) + '/' + Number(d.slice(8)) + '(' + DN[w] + ')은 ' + (off.name || '쉬는 날') + '이야.';
    var r = (state.table[w - 1] || []).filter(Boolean);
    return Number(d.slice(5, 7)) + '/' + Number(d.slice(8)) + '(' + DN[w] + ') 수업: ' + (r.length ? r.map(function (x, i) { return (i + 1) + ' ' + x; }).join(', ') : '시간표가 아직 없어');
  }
  // 공부방 질문은 학원 용어 설명이 아니라 실제 등록된 일정을 우선 조회한다.
  function academyAnswer(text) {
    var q = String(text || '').replace(/\s/g, '');
    if (!/학원/.test(q) || /학원(?:이란|뜻|정의|의미|개념)|학원이라는(?:말|단어)/.test(q)) return null;
    var A = window.FC_ACADEMY;
    if (!A || typeof A.forDay !== 'function' || typeof A.list !== 'function')
      return { text: '학원 일정을 아직 불러오지 못했어.\n공부방을 다시 연 뒤 확인해 줘.', links: ['s_set'] };
    var t = typeof today === 'function' ? today() : new Date(Date.now() + 9 * 3600000).toISOString().slice(0, 10);
    var all = A.list();
    if (!all.length) return { text: '아직 등록된 학원 일정이 없어.\n⚙️ 설정 → 학원에서 요일과 시간을 입력해 줘.', links: ['s_set'] };
    var fmt = function (a) {
      return '• ' + (a.start || '시간 미정') + (a.end ? '~' + a.end : '') + ' ' +
        (a.name || a.subject || '학원') +
        (a.homework && !a.hwDone ? '\n  숙제: ' + a.homework : '');
    };
    var label = function (iso) {
      var w = new Date(iso + 'T12:00:00Z').getUTCDay();
      return Number(iso.slice(5, 7)) + '/' + Number(iso.slice(8)) + '(' + DN[w] + ')';
    };
    var tomorrow = /내일/.test(q), nextDay = /모레/.test(q),
        week = /이번주|다음주|주간|일주일|한주|이번주간/.test(q),
        homeworkOnly = /숙제|과제/.test(q) && !/일정|시간|언제|몇시/.test(q);
    var d = addD(t, tomorrow ? 1 : nextDay ? 2 : 0);
    var specific = q.match(/[일월화수목금토]요일/);
    if(specific && !week){var want=DN.indexOf(specific[0][0]),w=new Date(t+'T12:00:00Z').getUTCDay();d=addD(t,(want-w+7)%7);}
    var items = A.forDay(d);
    if (week) {
      var days = [], due = [];
      for (var i = 0; i < 7; i++) {
        var weekDay = new Date(t + 'T12:00:00Z').getUTCDay(), monday = addD(t, (weekDay === 0 ? -6 : 1 - weekDay) + (/다음주/.test(q) ? 7 : 0));
        var iso = addD(monday, i), events = A.forDay(iso);
        if (events.length) {
          days.push(label(iso) + '\n' + events.map(fmt).join('\n'));
          due.push.apply(due, events.filter(function (x) { return x.homework && !x.hwDone; }));
        }
      }
      return { text: days.length ? '🏫 ' + (/다음주/.test(q) ? '다음 주' : '이번 주') + ' 학원 일정\n\n' + days.join('\n\n') : (/다음주/.test(q) ? '다음 주' : '이번 주') + '에 등록된 학원 수업이 없어.', links: ['s_set', 's_today'] };
    }
    if (homeworkOnly) {
      var upcoming = [], seen = {};
      for (var j = 0; j < 7; j++) {
        A.forDay(addD(t, j)).forEach(function (a) {
          if (!a.homework || a.hwDone) return;
          var key = (a.id || a.name) + ':' + a.homework;
          if (seen[key]) return;
          seen[key] = true;
          upcoming.push(label(addD(t, j)) + ' ' + (a.name || a.subject || '학원') + '\n  • ' + a.homework);
        });
      }
      return { text: upcoming.length ? '📝 등록된 학원 숙제\n\n' + upcoming.slice(0, 8).join('\n\n') : '앞으로 7일 일정에 미완료로 표시된 학원 숙제가 없어.\n숙제 등록 여부도 확인해 줘.', links: ['s_today', 's_set'] };
    }
    if (items.length) return { text: '🏫 ' + label(d) + ' 학원 일정\n\n' + items.map(fmt).join('\n\n'), links: ['s_today', 's_set'] };
    for (var k = 1; k <= 7; k++) {
      var nd = addD(d, k), upcomingItems = A.forDay(nd);
      if (upcomingItems.length) return { text: '🏫 ' + label(d) + '에는 등록된 학원 수업이 없어.\n\n다음 학원: ' + label(nd) + '\n' + upcomingItems.map(fmt).join('\n'), links: ['s_today', 's_set'] };
    }
    return { text: '🏫 ' + label(d) + '에는 학원 수업이 등록되어 있지 않아.\n설정에서 반복 일정이나 휴강 여부를 확인해 줘.', links: ['s_set'] };
  }
  // 날짜가 있는 학교 시험 질문은 중간고사 문서의 유사도 검색보다 학사일정 우선.
  function upcomingExamAnswer(text) {
    var n = String(text || '').replace(/\s/g, '');
    if (!/(?:시험|기말|중간고사|정기고사|지필)/.test(n)) return null;
    if (!/(?:기말|중간고사|시험일정|시험시간표|시험날짜|시험기간|시험언제|시험며칠|시험범위|시험준비|시험공부|시험은|시험까지|다음시험|다가오는시험|정기고사|지필고사|고사일정|고사언제|고사기간)/.test(n)) return null;
    if (!/기말|다음/.test(n) && /지난|옛날|10월|중간고사|1학기/.test(n))
      return { text: '지난 시험 기록을 찾고 있어?\n현재 날짜 기준으로는 2학기 기말고사가 다음 정기시험이야. 중간고사 자료는 지난 시험 자료로 분리해서 봐 줘.', links: ['s_dates'] };
    var t = typeof today === 'function' ? today() : new Date(Date.now() + 9 * 3600000).toISOString().slice(0, 10);
    var days = [], i, d, ev;
    if (window.FC_CAL && typeof FC_CAL.schoolEvents === 'function') {
      for (i = 0; i <= 65; i++) {
        d = addD(t, i);
        ev = FC_CAL.schoolEvents(d);
        if (ev.some(function (x) { return /기말고사/.test(x) && /(1학년|1·2학년|1,2학년)/.test(x); }))
          days.push(d);
      }
    }
    // 나이스 school.json(2026-11-26 검증) 기반 초기 대체값. 해당 기간 이후 재사용하지 않음.
    if (!days.length && t >= '2026-11-01' && t <= '2026-12-15')
      days = ['2026-12-09','2026-12-10','2026-12-11','2026-12-12','2026-12-13','2026-12-14','2026-12-15'].filter(function (x) { return x >= t; });
    if (!days.length) return { text: '현재 등록된 학교 학사일정에서 앞으로 예정된 1학년 기말고사를 찾지 못했어.\n학교 공지와 시험·과제 탭을 확인해 줘. 지난 중간고사 시간표를 대신 보여주지는 않을게.', links: ['s_dates','s_set'] };
    var first = days[0], last = days[days.length - 1];
    var start = first;
    // 이미 시험 기간이 시작한 경우 첫날 보존.
    if (first >= '2026-12-09' && first <= '2026-12-15' && t >= '2026-12-09' && t <= '2026-12-15') start = '2026-12-09';
    var dd = Math.round((Date.parse(start + 'T12:00:00Z') - Date.parse(t + 'T12:00:00Z')) / 86400000);
    var when = function (iso) { return Number(iso.slice(5,7)) + '/' + Number(iso.slice(8)) + '(' + DN[new Date(iso+'T12:00:00Z').getUTCDay()] + ')'; };
    var heading = dd > 0 ? '기말고사 시작 D-' + dd : '기말고사 기간';
    var msg = '📝 서초고 1학년 2학기 ' + heading + '\n\n' +
      '• 학교 학사일정: ' + when(start) + ' ~ ' + when(last) + '\n' +
      '• 10월 중간고사는 이미 종료됐어.\n\n' +
      '과목별 시험 순서와 확정 시험 범위는 학교 최신 가정통신문·담당 선생님 안내로 확인해야 해. ' +
      '학사일정의 기간에는 주말이 포함될 수 있어. 실제 시험 과목을 주말에 치른다는 뜻은 아니야.\n\n' +
      '지금은 기말고사에 대비해 과목별 범위를 확인하고 매일 복습·문제풀이 시간을 정해 보자.\n📎 출처: 서초고 학사일정(나이스)';
    if (/시험준비|시험공부|어떻게준비|시험까지뭐/.test(n)) msg+='\n\n오늘의 준비: ① 과목별 확정 범위 확인 ② 헷갈리는 단원 25분 복습 ③ 기출·교과서 문제 20분 풀기. 이는 추천 공부법이지 학교 공지나 개인 할 일은 아니야.';
    return { text: msg, links: ['s_dates','s_today'] };
  }
  // 짧은 후속 질문은 같은 세션에서 직전 주제를 최대 3분만 유지.
  var lastTopic='',lastTopicAt=0;
  function saveTopic(s){lastTopic=s;lastTopicAt=Date.now();}
  function resetConversation(){lastTopic='';lastTopicAt=0;}
  function followup(q){
    var s=String(q||'').replace(/\s/g,'').replace(/[?!~.]/g,'');
    if(!lastTopic||Date.now()-lastTopicAt>180000||s.length>13||
       !/^(?:그럼|그러면|근데)?(?:내일|모레|오늘|이번주|다음주|숙제|범위|준비|언제|몇시|그다음)(?:은|는|요|어때|알려줘)?$/.test(s))return q;
    if(lastTopic==='exam'&&/준비|범위/.test(s))return '시험'+(s.includes('범위')?'범위':'준비')+' 알려줘';
    var noun={academy:' 학원',exam:' 시험',timetable:' 시간표',tasks:' 할 일',life:' 일정'}[lastTopic];
    return noun?q+noun:q;
  }
  function smartSchedule(q){
    var s=String(q||'').replace(/\s/g,''),t=typeof today==='function'?today():new Date(Date.now()+9*3600000).toISOString().slice(0,10);
    if(/시간표|교시|오늘수업|내일수업/.test(s)&&!/바꾸|설정|수정|등록|입력|편집|어떻게/.test(s)){
      if(!has()||!state.table)return {topic:'timetable',text:'등록된 학교 시간표를 아직 불러오지 못했어. 설정 → 시간표를 확인해 줘.',links:['s_set','s_table']};
      var d=/모레/.test(s)?addD(t,2):/내일/.test(s)?addD(t,1):t;
      var m=s.match(/[월화수목금토일]요일/);
      if(m){var target=DN.indexOf(m[0][0]),w=new Date(t+'T12:00:00Z').getUTCDay();d=addD(t,(target-w+7)%7);}
      if(/이번주|다음주|주간|일주일/.test(s)){
        var lines=[],w0=new Date(t+'T12:00:00Z').getUTCDay(),mon=addD(t,(w0===0?-6:1-w0)+(/다음주/.test(s)?7:0));
        for(var i=0;i<5;i++)lines.push('• '+dayLine(addD(mon,i)));
        return {topic:'timetable',text:'🗓️ '+(/다음주/.test(s)?'다음 주':'이번 주')+' 학교 시간표\n\n'+lines.join('\n')+'\n\n📎 출처: 공부방 등록 시간표',links:['s_table']};
      }
      var line=dayLine(d),extra='';
      if(/내일/.test(s)&&/(?:쉬는 날|토요일|일요일|휴업일)/.test(line)&&window.FC_CAL&&FC_CAL.nextSchoolDay){
        var nd=FC_CAL.nextSchoolDay(d);extra='\n\n다음 등교일: '+dayLine(nd);
      }
      return {topic:'timetable',text:'🗓️ 학교 시간표\n\n'+line+extra+'\n\n📎 출처: 공부방 등록 시간표·학교 학사일정',links:['s_table']};
    }
    if(/오늘(?:할일|해야할|공부|숙제)|할일은|할일뭐|뭐부터|뭘해야|해야할거|공부계획|오늘계획/.test(s)&&!/설정|등록|바꾸|추가방법|어떻게/.test(s)){
      if(!has())return {topic:'tasks',text:'플래너 자료가 아직 준비되지 않았어. 오늘 탭에서 확인해 줘.',links:['s_today']};
      var todo=FC_PLANNER.todays().filter(function(x){return !x.t.done;}).slice(0,5);
      return {topic:'tasks',text:todo.length?
        '☀️ 오늘 남은 할 일\n\n'+todo.map(function(x){return '• '+x.label+' '+x.t.title+' ('+FC_PLANNER.est(x.t.id)+'분)';}).join('\n')+
          '\n\n우선순위가 높은 것부터 시작해 보자.\n📎 출처: 공부방 플래너':
        '☀️ 오늘 등록된 미완료 할 일이 없어.\n\n시험이 다가오면 과목별 범위를 확인한 뒤 복습할 일 한 가지를 등록해 봐.\n📎 출처: 공부방 플래너',
        links:['s_today','s_dates']};
    }
    if(/오늘일정|내일일정|오늘약속|내일약속/.test(s)&&!/설정|등록|수정/.test(s)){
      if(!window.FC_LIFE||typeof FC_LIFE.forDay!=='function')return {topic:'life',text:'생활 일정 자료가 아직 준비되지 않았어. 오늘 탭에서 확인해 줘.',links:['s_today']};
      var d=/내일/.test(s)?addD(t,1):t,items=FC_LIFE.forDay(d);
      return {topic:'life',text:'📅 '+(/내일/.test(s)?'내일':'오늘')+' 일정\n\n'+(items.length?items.map(function(x){return '• '+(x.start||'시간 미정')+(x.end?'~'+x.end:'')+' '+x.title;}).join('\n'):'등록된 생활 일정이 없어.')+'\n📎 출처: 공부방 등록 일정',links:['s_today']};
    }
    return null;
  }

  /* V158/V159: local study insights, only recorded reviews and focus sessions. */
  function summarizeLearning(p,reviews,day,from){
    var start=from||addD(day,-6), pending=[], byId=new Map(), subjectMinutes=Object.create(null), minutes=0, active=Object.create(null), daily=Object.create(null);
    for(var di=0;di<32;di++){var dt=addD(start,di);if(dt>day)break;daily[dt]=0;}
    (Array.isArray(reviews)?reviews:[]).forEach(function(r){
      if(!r||r.done||!r.id)return;
      var dates=(p.again||{})[r.id];
      if(!Array.isArray(dates))return;
      var due=dates.filter(function(d){return typeof d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&d<=day&&!(p.againDone||{})[r.id+'@'+d]&&Number.isFinite(Date.parse(d+'T12:00:00Z'))&&new Date(d+'T12:00:00Z').toISOString().slice(0,10)===d}).sort()[0];
      if(due){var row={id:r.id,title:String(r.title||'복습').slice(0,100),subject:String(r.subject||'기타').slice(0,40),date:due},old=byId.get(r.id);if(!old||row.date<old.date)byId.set(r.id,row);}
    });
    pending=Array.from(byId.values());pending.sort(function(a,b){return a.date.localeCompare(b.date)||a.title.localeCompare(b.title)});
    (Array.isArray(p.focus)?p.focus:[]).forEach(function(f){
      var min=Number(f&&f.min);
      if(!f||typeof f.date!=='string'||!Object.prototype.hasOwnProperty.call(daily,f.date)||!Number.isFinite(min)||min<=0||min>600)return;
      var subject=String(f.subject||'기타').slice(0,40);minutes+=min;active[f.date]=true;daily[f.date]+=min;
      subjectMinutes[subject]=(Object.prototype.hasOwnProperty.call(subjectMinutes,subject)?subjectMinutes[subject]:0)+min;
    });
    return {start:start,end:day,minutes:Math.round(minutes),activeDays:Object.keys(active).length,daily:Object.keys(daily).map(function(d){return {date:d,min:Math.round(daily[d])}}),pending:pending,subjects:Object.keys(subjectMinutes).map(function(s){return {subject:s,min:Math.round(subjectMinutes[s])}}).sort(function(a,b){return b.min-a.min})};
  }
  function learningPeriod(day,n){
    if(/^이번주/.test(n))return {start:addD(day,-((new Date(day+'T12:00:00Z').getUTCDay()+6)%7)),end:day,label:'이번 주'};
    if(/^이번달|^이번월/.test(n))return {start:day.slice(0,7)+'-01',end:day,label:'이번 달'};
    if(/^지난달|^저번달/.test(n)){var last=addD(day.slice(0,7)+'-01',-1);return {start:last.slice(0,7)+'-01',end:last,label:'지난달'};}
    return {start:addD(day,-6),end:day,label:'최근 7일'};
  }
  function learningInsights(period){
    if(document.documentElement.classList.contains('pin-locked')||(window.PinGate&&window.PinGate.who&&window.PinGate.who()==='parent')||!has()||!FC_PLANNER.get)return null;
    return summarizeLearning(FC_PLANNER.get()||{},state.reviews,period?period.end:today(),period?period.start:undefined);
  }
  // V178: compare equal seven-day windows; only recorded evidence, no inferred scores.
  function subjectGrowth(day,tasks,reviews,p,concepts){
    p=p||{};
    var start=addD(day,-6),previousStart=addD(day,-13),previousEnd=addD(day,-7),map=new Map(),seenTasks=new Set(),seenReviews=new Set();
    function period(d){if(typeof d!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(d)||!Number.isFinite(Date.parse(d+'T12:00:00Z'))||new Date(d+'T12:00:00Z').toISOString().slice(0,10)!==d)return '';return d>=start&&d<=day?'current':d>=previousStart&&d<=previousEnd?'previous':''}
    function bucket(){return {minutes:0,focusRecords:0,tasks:0,done:0,ratings:{good:0,meh:0,bad:0},improved:0}}
    function group(subject){var name=String(subject||'').trim().slice(0,40)||'과목 미지정';if(!map.has(name))map.set(name,{subject:name,current:bucket(),previous:bucket(),needs30:0,causes:{concept:0,confusion:0,calculation:0,interpretation:0,time:0,other:0,unknown:0}});return map.get(name)}
    (Array.isArray(p.focus)?p.focus:[]).forEach(function(f){var k=f&&period(f.date),m=Number(f&&f.min);if(!k||!Number.isFinite(m)||m<=0||m>600)return;var b=group(f.subject)[k];b.minutes+=m;b.focusRecords++});
    (Array.isArray(tasks)?tasks:[]).forEach(function(x){if(!x||!x.id||seenTasks.has(x.id)||((p.pri||{})[x.id]||{}).st==='no')return;var k=period(x.date);if(!k)return;seenTasks.add(x.id);var b=group(x.subject)[k];b.tasks++;if(x.done)b.done++});
    (Array.isArray(reviews)?reviews:[]).forEach(function(x){
      if(!x||!x.id||seenReviews.has(x.id))return;seenReviews.add(x.id);
      var raw=(p.recall||{})[x.id],history=(Array.isArray(raw)?raw:[]).slice(-12).filter(function(h){return h&&period(h.d)&&['good','meh','bad'].includes(h.r)}).sort(function(a,b){return a.d.localeCompare(b.d)});
      if(!history.length)return;
      var g=group(x.subject);
      ['current','previous'].forEach(function(k){var h=history.filter(function(y){return period(y.d)===k}),b=g[k];h.forEach(function(y){b.ratings[y.r]++});if(h.length>1&&h[h.length-1].r==='good'&&h.slice(0,-1).some(function(y){return y.r!=='good'}))b.improved++});
    });
    var counted=new Set();
    (concepts&&Array.isArray(concepts.items)?concepts.items:[]).forEach(function(x){if(!x||!x.id||counted.has(x.id))return;counted.add(x.id);var g=group(x.subject);g.needs30++;var k=Object.prototype.hasOwnProperty.call(g.causes,x.cause)?x.cause:'unknown';g.causes[k]++});
    var rows=Array.from(map.values());
    rows.forEach(function(g){g.current.minutes=Math.round(g.current.minutes);g.previous.minutes=Math.round(g.previous.minutes);g.minuteDelta=g.current.focusRecords&&g.previous.focusRecords?g.current.minutes-g.previous.minutes:null;g.current.completion=g.current.tasks?Math.round(g.current.done/g.current.tasks*100):null;g.previous.completion=g.previous.tasks?Math.round(g.previous.done/g.previous.tasks*100):null});
    rows.sort(function(a,b){return b.needs30-a.needs30||b.current.minutes-a.current.minutes||a.subject.localeCompare(b.subject,'ko')});
    return {start:start,end:day,previousStart:previousStart,previousEnd:previousEnd,rows:rows};
  }
  function subjectGrowthInsights(){
    if(document.documentElement.classList.contains('pin-locked')||(window.PinGate&&PinGate.who&&PinGate.who()==='parent')||!has()||!FC_PLANNER.get)return null;
    return subjectGrowth(today(),state.tasks,state.reviews,FC_PLANNER.get()||{},conceptInsights());
  }
  function subjectGrowthAnswer(q){
    var n=String(q||'').replace(/\s/g,'').replace(/[?!~.]/g,'');
    if(!/^(?:내|나의)?(?:과목별성장|과목별학습분석|과목별성장분석)(?:알려줘|확인)?$/.test(n))return null;
    var v=subjectGrowthInsights();if(!v)return {text:'과목별 학습 기록은 학생 화면에서 확인할 수 있어.',links:[]};
    var lines=['최근 7일 과목별 기록 ('+v.start+' ~ '+v.end+')'];
    v.rows.slice(0,8).forEach(function(x){var c=x.current;lines.push(x.subject+' · 집중 '+(c.focusRecords?c.minutes+'분':'기록 없음')+' · 계획 '+(c.tasks?c.done+'/'+c.tasks:'미등록')+' · 현재 보완 '+x.needs30+'개'+(x.minuteDelta===null?' · 비교 기록 부족':' · 직전 7일 대비 '+(x.minuteDelta>0?'+':'')+x.minuteDelta+'분'))});
    if(!v.rows.length)lines.push('등록된 과목별 기록이 아직 없어.');
    lines.push('계획은 현재 저장 상태, 보완은 최근 30일 자기평가 기준이야. 기록량은 실제 전체 공부시간이나 성적이 아니야.');
    return {text:lines.join('\n\n'),links:['s_stats','s_today']};
  }
  // V179: rolling seven-day proposals, never write schedules or infer available time.
  // V212: optional undated winter template from recorded self-assessment only.
  function winterTemplate(concepts,coursePlan){
    var groups=new Map(),seen=new Set();
    (concepts&&Array.isArray(concepts.items)?concepts.items:[]).forEach(function(x){
      if(!x||typeof x.id!=='string'||!x.id||seen.has(x.id)||typeof x.subject!=='string'||!x.subject.trim()||x.subject==='과목 미지정'||!['bad','meh'].includes(x.rating))return;
      seen.add(x.id);var name=x.subject.trim(),g=groups.get(name)||{subject:name,needs:0,bad:0};
      g.needs++;if(x.rating==='bad')g.bad++;groups.set(name,g);
    });
    var subjects=Array.from(groups.values()).sort(function(a,b){return b.bad-a.bad||b.needs-a.needs||a.subject.localeCompare(b.subject,'ko')}).slice(0,3);
    var selected=[],courseSeen=new Set();
    (coursePlan&&Array.isArray(coursePlan.s1)?coursePlan.s1:[]).forEach(function(x){if(typeof x!=='string')return;var name=x.trim();if(!name||name.length>80||courseSeen.has(name))return;courseSeen.add(name);selected.push(name)});
    var preview=selected.filter(function(s){return !subjects.some(function(x){return x.subject===s})}).slice(0,2);
    var days=Array.from({length:7},function(_,i){
      if(i===3||i===6)return {day:i+1,minutes:0,subject:null,action:'휴식 또는 밀린 일정 확인'};
      if(i===4&&preview.length)return {day:i+1,minutes:25,subject:preview[0],action:'선택과목 준비 · 공식 교과서 또는 실제 수업 안내 확인 10분 · 기초 개념 15분',kind:'preview'};
      var j=i>3?i-1:i,s=subjects.length?subjects[j%subjects.length].subject:null;
      return {day:i+1,minutes:25,subject:s,action:i===5?'핵심 개념을 가리고 다시 설명하고 다음 주 복습 정리':s?'개념 5분 · 기존 문제 15분 · 오답 정리 5분':'직접 선택한 과목: 개념 5분 · 문제 15분 · 정리 5분'};
    });
    return {subjects:subjects,days:days,minutes:days.reduce(function(n,d){return n+d.minutes},0),selected:selected,preview:preview.slice(0,1)};
  }
  function savedWinterCourses(){try{return window.FC_PATH&&FC_PATH.load?(FC_PATH.load()||{}).plan||null:null}catch(e){return null}}
  function weeklyStrategy(day,tasks,dates,reviews,p,concepts,sprint,recent,coursePlan){
    p=p||{};
    var end=addD(day,6),rows=[],seen=new Set(),groups=new Map(),weak=new Map();
    function valid(d){return typeof d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&Number.isFinite(Date.parse(d+'T12:00:00Z'))&&new Date(d+'T12:00:00Z').toISOString().slice(0,10)===d}
    function subject(x){return String(x||'').trim().slice(0,40)||'과목 미지정'}
    function add(x){if(seen.has(x.key))return;seen.add(x.key);x.subject=subject(x.subject);rows.push(x)}
    (concepts&&Array.isArray(concepts.items)?concepts.items:[]).forEach(function(x){if(x&&x.id&&!weak.has(x.id))weak.set(x.id,x)});
    (Array.isArray(dates)?dates:[]).forEach(function(x){if(!x||!x.id||x.done||x.kind==='시험'||!valid(x.date)||x.date>end)return;add({key:'date:'+x.id,type:'deadline',subject:x.subject,title:String(x.title||'제출 일정'),date:x.date,rank:0,min:null,reason:x.date<day?'밀린 제출 확인':'제출 일정 확인',target:'daily-plan'})});
    (sprint&&Array.isArray(sprint.rows)?sprint.rows:[]).forEach(function(x){if(!x||!x.id||!valid(x.date)||x.date<day||x.date>end)return;add({key:'exam:'+x.id,type:'exam',subject:x.subject,title:String(x.title||'시험'),date:x.date,rank:x.date<=addD(day,3)?1:3,min:x.date===day?null:25,reason:String(x.stage||'등록 시험')+' · '+(x.date===day?'시간·준비물 확인':'범위 확인 및 오답 복습 제안'),target:'exam-sprint'})});
    (Array.isArray(tasks)?tasks:[]).forEach(function(x){if(!x||!x.id||x.done)return;var q=(p.pri||{})[x.id]||{};if(q.st==='no')return;var planned=valid(x.date)?x.date:null,due=valid(q.due)?q.due:null;if((!planned||planned>end)&&(!due||due>end))return;var d=planned&&due?(planned<due?planned:due):planned||due;var urgent=due&&due<=end;var min=Number(q.est),custom=Number.isFinite(min)&&min>0&&min<=600;add({key:'task:'+x.id,type:'task',subject:x.subject,title:String(x.title||'할 일'),date:d,rank:urgent?0:q.p==='A'?2:4,min:custom?Math.round(min):25,reason:urgent?'등록 마감 '+due:q.p==='A'?'우선순위 A':'미완료 계획',target:'daily-plan'})});
    (Array.isArray(reviews)?reviews:[]).forEach(function(x){
      if(!x||!x.id||x.done)return;var raw=(p.again||{})[x.id],due=(Array.isArray(raw)?raw:[]).filter(function(d){return valid(d)&&d<=end&&!(p.againDone||{})[x.id+'@'+d]}).sort()[0],w=weak.get(x.id);
      if(!due&&!w)return;
      add({key:'review:'+x.id,type:'review',subject:x.subject,title:String(x.title||'복습'),date:due||day,rank:due&&due<=day?2:w?3:5,min:10,reason:(due?due<day?'밀린 복습':due===day?'오늘 복습':'예정 복습':'최근 보완 개념')+(w?' · 자기평가 어려움':''),target:'review'});
    });
    rows.sort(function(a,b){return a.rank-b.rank||a.date.localeCompare(b.date)||a.key.localeCompare(b.key)});
    var reference=recent&&recent.start===addD(day,-6)&&recent.end===day&&Number.isFinite(recent.minutes)&&recent.minutes>0?Math.round(recent.minutes):null;
    var remaining=reference,allocated=0,estimated=0,manual=0;
    rows.forEach(function(x){
      if(x.min===null){x.proposed=null;manual++}else{estimated+=x.min;x.proposed=remaining===null?null:Math.min(x.min,Math.max(0,remaining));if(x.proposed!==null){remaining-=x.proposed;allocated+=x.proposed}}
      var g=groups.get(x.subject)||{subject:x.subject,count:0,minutes:0,proposed:reference===null?null:0,manual:0};g.count++;if(x.min===null)g.manual++;else g.minutes+=x.min;if(g.proposed!==null&&x.proposed!==null)g.proposed+=x.proposed;groups.set(x.subject,g);
    });
    return {start:day,end:end,reference:reference,estimated:estimated,allocated:reference===null?null:allocated,manual:manual,remaining:remaining,rows:rows,groups:Array.from(groups.values()),first:rows.slice(0,3),winter:winterTemplate(concepts,coursePlan)};
  }
  function weeklyStrategyInsights(){
    if(document.documentElement.classList.contains('pin-locked')||(window.PinGate&&PinGate.who&&PinGate.who()==='parent')||!has()||!FC_PLANNER.get)return null;
    var c=conceptInsights(),e=examSprintInsights(),l=learningInsights();if(!c||!e||!l)return null;
    return weeklyStrategy(today(),state.tasks,state.dates,state.reviews,FC_PLANNER.get()||{},c,e,l,savedWinterCourses());
  }
  function winterAnswer(q){
    var n=String(q||'').replace(/\s/g,'').replace(/[?!~.]/g,'');
    if(!/^(?:겨울방학|방학)(?:맞춤)?(?:학습계획|공부계획|복습계획)(?:추천|알려줘|해줘|확인)?$/.test(n))return null;
    if(document.documentElement.classList.contains('pin-locked')||(window.PinGate&&PinGate.who&&PinGate.who()==='parent'))return {text:'개인 방학 계획은 잠금 해제된 학생 화면에서 확인할 수 있어.',links:[],localOnly:true};
    var c=conceptInsights(),v=winterTemplate(c,savedWinterCourses()),lines=['겨울방학 7일 복습 예시 · 방학 일정 확인 후 시작','5일 × 25분 = '+v.minutes+'분, 휴식 2일. 실제 가용 시간은 미확인이야.'];
    if(!v.subjects.length)lines.push('보완할 과목 기록이 없어 직접 과목을 선택해 줘.');
    v.days.forEach(function(d){lines.push(d.day+'일차 · '+(d.subject?d.subject+' · ':'')+(d.minutes?d.minutes+'분 · ':'')+d.action)});
    if(v.selected.length)lines.push('저장된 고2 1학기 선택과목 '+v.selected.join(', ')+' · 실제 개설 및 수강 확정 여부는 확인 필요.');
    lines.push('최근 복습 자기평가와 저장된 선택과목 기준이며 실제 방학 날짜는 추정하지 않아. 계획은 자동 등록하지 않아.');
    return {text:lines.join('\n'),links:['s_today','s_week','s_review'],localOnly:true};
  }
  function weeklyStrategyAnswer(q){
    var n=String(q||'').replace(/\s/g,'').replace(/[?!~.]/g,'');
    if(!/^(?:내|나의|이번주|향후7일)?(?:주간학습전략|주간공부전략|주간공부시간배분|공부시간배분)(?:추천|알려줘|확인)?$/.test(n))return null;
    var v=weeklyStrategyInsights();if(!v)return {text:'주간 전략은 학생 화면에서 확인할 수 있어.',links:[]};
    var lines=['향후 7일 학습 전략 ('+v.start+' ~ '+v.end+')','등록된 추천 대상 '+v.rows.length+'개 · 예상 분량 '+v.estimated+'분 · 일정 확인 '+v.manual+'개'];
    if(v.reference===null)lines.push('최근 집중 기록이 없어 시간 배분 합계는 제안하지 않아. 먼저 실제 가용 시간을 확인해 줘.');
    else lines.push('최근 7일 등록 집중 '+v.reference+'분을 참고한 배분 예시 '+v.allocated+'분. 실제 가용 시간은 아니야.');
    v.first.forEach(function(x){lines.push('• '+x.subject+' · '+x.title+' — '+x.reason+(x.proposed===null?'':x.proposed?' · '+x.proposed+'분 제안':' · 추가 시간 확인'))});
    lines.push('일정·숙제·휴식과 수면을 먼저 확인해. 계획은 자동으로 저장하거나 변경하지 않아.');
    return {text:lines.join('\n\n'),links:['s_today','s_week','s_review']};
  }
  // V180: compute shared evidence once per dashboard refresh, not a persistent data cache.
  function dashboardSnapshot(day,tasks,dates,reviews,p,portions,free,coursePlan){
    p=p||{};tasks=tasks||[];dates=dates||[];reviews=reviews||[];portions=portions||[];
    var current=summarizeLearning(p,reviews,day),concepts=conceptEvidence(day,reviews,p);
    var daily=buildDailyPlan(day,tasks,p.pri,dates,portions,current.pending,free,concepts.items);
    var sprint=examSprint(day,dates,p,portions,concepts.items,current.pending);
    var subject=subjectGrowth(day,tasks,reviews,p,concepts);
    var weekly=weeklyStrategy(day,tasks,dates,reviews,p,concepts,sprint,current,coursePlan);
    return {day:day,current:current,concepts:concepts,daily:daily,sprint:sprint,subject:subject,weekly:weekly};
  }
  function dashboardInsights(sharedPortions,sharedCoursePlan){
    if(document.documentElement.classList.contains('pin-locked')||(window.PinGate&&PinGate.who&&PinGate.who()==='parent')||!has()||!FC_PLANNER.get)return null;
    var p=FC_PLANNER.get()||{},free=null,portions=[];
    try{if(FC_PLANNER.free)free=FC_PLANNER.free()}catch(e){}
    if(Array.isArray(sharedPortions))portions=sharedPortions;else if(FC_PLANNER.portions)portions=FC_PLANNER.portions();
    return dashboardSnapshot(today(),state.tasks,state.dates,state.reviews,p,portions,free,sharedCoursePlan===undefined?savedWinterCourses():sharedCoursePlan);
  }
  function learningAnswer(n){
    var review=/^(?:오늘|지금|밀린|남은)?복습(?:추천|할거|할것|목록|뭐해|뭐부터|은|는|알려줘)?[?!~.]*$/.test(n);
    var stats=/^(?:최근7일|최근일주일|이번주|이번달|이번월|지난달|저번달)?(?:공부기록|공부시간|학습시간|학습분석|학습현황)(?:알려줘|은|는)?[?!~.]*$/.test(n);
    if(!review&&!stats)return null;
    var period=stats&&has()?learningPeriod(today(),n):null;
    var v=learningInsights(period);
    if(!v)return {text:'학습 기록을 확인할 수 없어. 학생 화면에서 공부방 기록을 먼저 확인해 줘.',links:['s_review']};
    if(review)return {text:v.pending.length?'복습 예정 '+v.pending.length+'개 (오늘까지 미완료)\n\n'+v.pending.slice(0,4).map(function(r){return '• '+r.subject+' · '+r.title+' ('+r.date.slice(5)+')'}).join('\n')+'\n\n가장 오래 밀린 항목부터 노트를 덮고 기억을 확인해 봐.\n출처: 등록된 복습일':'오늘까지 등록된 미완료 복습이 없어. 필요한 개념은 복습 탭에 등록해 봐.',links:['s_review']};
    return {text:(period?period.label:'최근 7일')+' 등록된 집중 시간 ('+v.start.slice(5)+'~'+v.end.slice(5)+')\n\n'+Math.floor(v.minutes/60)+'시간 '+v.minutes%60+'분 · 기록된 날 '+v.activeDays+'일\n'+(v.subjects.length?v.subjects.slice(0,6).map(function(x){return '• '+x.subject+' '+x.min+'분'}).join('\n'):'등록된 집중 시간 없음')+'\n\n집중 타이머와 직접 입력 기록 기준이야. 기록하지 않은 공부 시간은 포함하지 않아.',links:['s_stats']};
  }

  // V158: study coaching uses registered records only; no external AI or invented weaknesses.
  // V171: one read-only plan shared by the diary and the local coach.
  function buildDailyPlan(day,tasks,pri,dates,portions,pending,free,concepts){
    var rows=[],seen=new Set(),valid=function(d){return typeof d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&Number.isFinite(Date.parse(d+'T12:00:00Z'))&&new Date(d+'T12:00:00Z').toISOString().slice(0,10)===d};
    function add(row){if(seen.has(row.key))return;seen.add(row.key);rows.push(row)}
    (tasks||[]).forEach(function(t){
      if(!t||!t.id||t.done)return;var q=(pri||{})[t.id]||{};
      if(q.st==='no')return;
      var due=valid(q.due)?q.due:'',planned=valid(t.date)?t.date:'',urgent=!!due&&due<=day;
      if(!urgent&&(!planned||planned>day))return;
      var minutes=Number(q.est),custom=Number.isFinite(minutes)&&minutes>0&&minutes<=600;
      add({key:'task:'+t.id,type:'task',title:String(t.title||'할 일'),subject:String(t.subject||''),date:urgent?due:planned,rank:urgent?0:q.p==='A'?2:planned<day?4:q.p==='C'?6:5,min:custom?Math.round(minutes):25,reason:urgent?(due<day?'마감 지남':'오늘 마감'):planned<day?'밀린 계획':q.p==='A'?'우선순위 A':'등록된 오늘 할 일',estimated:!custom});
    });
    (dates||[]).forEach(function(x){
      if(!x||!x.id||x.done||x.kind==='시험'||!valid(x.date)||x.date>day)return;
      add({key:'date:'+x.id,type:'deadline',title:String(x.title||'제출 일정'),subject:String(x.subject||''),date:x.date,rank:0,min:null,reason:x.date<day?'제출일 지남 · 상태 확인':'오늘 제출 · 상태 확인',estimated:true});
    });
    (portions||[]).forEach(function(x){
      if(!x||!x.id||x.done||!Number.isFinite(x.dday)||x.dday<1)return;
      add({key:'exam:'+x.id,type:'exam',title:String(x.subject||x.title||'시험')+' '+x.from+'~'+x.to+' '+String(x.unit||'p.'),subject:String(x.subject||''),date:addD(day,x.dday),rank:x.dday<=2?1:3,min:30,reason:'D-'+x.dday+' · 등록 범위 기준',estimated:true});
    });
    // V235: explicit recall evidence is a tie-breaker only, never overrides deadline/date.
    var evidence=new Map();
    (Array.isArray(concepts)?concepts:[]).forEach(function(x){if(x&&x.id&&['bad','meh'].includes(x.rating)&&!evidence.has(x.id))evidence.set(x.id,x)});
    (pending||[]).forEach(function(x){
      if(!x||!x.id||!valid(x.date)||x.date>day)return;
      var e=evidence.get(x.id),rating=e&&String(e.subject||'').trim()===String(x.subject||'').trim()?e.rating:null;
      add({key:'review:'+x.id,type:'review',title:String(x.title||'복습'),subject:String(x.subject||''),date:x.date,rank:x.date<day?3:4,min:10,reason:(x.date<day?'밀린 기억 확인':'오늘 기억 확인')+(rating?' · 최근 '+(rating==='bad'?'모름':'헷갈림'):''),estimated:true,recallPriority:rating==='bad'?0:rating==='meh'?1:2});
    });
    rows.sort(function(a,b){return a.rank-b.rank||a.date.localeCompare(b.date)||(a.recallPriority??2)-(b.recallPriority??2)||a.key.localeCompare(b.key)});
    var budget=typeof free==='number'&&Number.isFinite(free)&&free>=0?Math.round(free):null;
    var minutes=rows.reduce(function(n,x){return n+(x.min||0)},0),unknown=rows.filter(function(x){return x.min===null}).length;
    // V204: allocate known work by existing priority, not automatic scheduling.
    var groups=new Map(),remaining=budget;
    rows.forEach(function(x){
      if(x.min===null||!Number.isFinite(x.min)||x.min<=0)return;
      var name=String(x.subject||'').trim()||'과목 미지정',g=groups.get(name)||{subject:name,requested:0,allocated:budget===null?null:0};
      g.requested+=x.min;
      if(remaining!==null){var n=Math.min(x.min,remaining);g.allocated+=n;remaining-=n}
      groups.set(name,g);
    });
    var allocation={budget:budget,remaining:remaining,assigned:budget===null?null:budget-remaining,subjects:Array.from(groups.values()),unknown:unknown};
    return {day:day,rows:rows,minutes:minutes,unknown:unknown,free:budget,over:budget!==null&&minutes>budget,first:rows.slice(0,3),allocation:allocation};
  }
  function dailyPlan(){
    if(document.documentElement.classList.contains('pin-locked')||(window.PinGate&&PinGate.who&&PinGate.who()==='parent')||!has()||!FC_PLANNER.get)return null;
    var p=FC_PLANNER.get()||{},insights=learningInsights(),free=null;
    if(!insights)return null;
    try{if(FC_PLANNER.free)free=FC_PLANNER.free()}catch(e){}
    var concepts=conceptEvidence(today(),state.reviews,p);return buildDailyPlan(today(),state.tasks,p.pri,state.dates,FC_PLANNER.portions(),insights.pending,free,concepts.items);
  }
  // V172: self-assessment evidence, not inferred weakness or a test score.
  function conceptEvidence(day,reviews,p){
    var from=addD(day,-29),subjects=new Map(),items=[],seen=new Set(),total=0,unrated=0,improved=0,causes={concept:0,confusion:0,calculation:0,interpretation:0,time:0,other:0,unknown:0};
    var valid=function(d){return typeof d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&Number.isFinite(Date.parse(d+'T12:00:00Z'))&&new Date(d+'T12:00:00Z').toISOString().slice(0,10)===d};
    (Array.isArray(reviews)?reviews:[]).forEach(function(r){
      if(!r||!r.id||r.done||seen.has(r.id))return;seen.add(r.id);
      var raw=(p.recall||{})[r.id],history=(Array.isArray(raw)?raw:[]).filter(function(h){return h&&valid(h.d)&&h.d>=from&&h.d<=day&&['good','meh','bad'].includes(h.r)}).sort(function(a,b){return a.d.localeCompare(b.d)}).slice(-12);
      var subject=String(r.subject||'과목 미지정').trim()||'과목 미지정';
      var group=subjects.get(subject)||{subject:subject,unrated:0,rated:0,needs:0,improved:0,checks:0};
      subjects.set(subject,group);
      if(!history.length){unrated++;group.unrated++;return}
      total+=history.length;group.rated++;group.checks+=history.length;
      var last=history[history.length-1],priorDifficulty=history.slice(0,-1).some(function(h){return h.r==='meh'||h.r==='bad'});
      if(last.r==='good'){if(priorDifficulty){improved++;group.improved++}return}
      group.needs++;
      var cause=['concept','confusion','calculation','interpretation','time','other'].includes(last.cause)?last.cause:'unknown';
      causes[cause]++;
      items.push({id:String(r.id),subject:subject,title:String(r.title||'복습'),rating:last.r,date:last.d,cause:cause,checks:history.length,difficult:history.filter(function(h){return h.r!=='good'}).length});
    });
    items.sort(function(a,b){return (a.rating==='bad'?0:1)-(b.rating==='bad'?0:1)||b.difficult-a.difficult||a.date.localeCompare(b.date)||a.id.localeCompare(b.id)});
    return {from:from,end:day,checks:total,unrated:unrated,improved:improved,items:items,causes:causes,subjects:Array.from(subjects.values()).sort(function(a,b){return b.needs-a.needs||a.subject.localeCompare(b.subject,'ko')})};
  }
  function conceptInsights(){
    if(document.documentElement.classList.contains('pin-locked')||(window.PinGate&&PinGate.who&&PinGate.who()==='parent')||!has()||!FC_PLANNER.get)return null;
    return conceptEvidence(today(),state.reviews,FC_PLANNER.get()||{});
  }
  function conceptAnswer(q){
    var n=String(q||'').replace(/\s/g,'').replace(/[?!~.]/g,'');
    if(!/^(?:내|나의|최근|과목별)?(?:취약개념|취약과목|어려운개념|헷갈리는개념|보완할개념|오답원인)(?:분석|추천|목록|알려줘|뭐야|확인)?$/.test(n))return null;
    var v=conceptInsights();
    if(!v)return {text:'개인 복습 분석은 승준이 화면에서 확인할 수 있어.',links:[]};
    var lines=['최근 30일 복습 자기평가 기준 · 보완할 개념 '+v.items.length+'개'];
    v.items.slice(0,5).forEach(function(x){var cause=window.FC_RECALL&&FC_RECALL.reasonDetails?FC_RECALL.reasonDetails(x.cause):null;lines.push('• '+x.subject+' · '+x.title+' — '+(x.rating==='bad'?'모름':'헷갈림')+' ('+x.date.slice(5)+' 마지막 확인) · '+(cause?'직접 선택: '+cause.label+' / '+cause.advice:'원인 미선택'))});
    if(!v.items.length)lines.push(v.checks?'최근 평가에서 보완할 개념으로 표시된 항목이 없어.':'최근 자기평가가 아직 없어. 기억 확인을 먼저 해 봐.');
    lines.push('최근 평가 미기록 '+v.unrated+'개 · 어려웠다가 최근 잘 앎으로 평가한 항목 '+v.improved+'개');
    lines.push('항목별 최대 최근 12회 저장 기록만 사용해. 공부시간·성적 추정이 아니라 자기평가야. 평가 없는 과목은 취약하다고 판단하지 않아.');
    return {text:lines.join('\n\n'),links:['s_review','s_today']};
  }
  // V174: actual registered exams within seven days, exact subject matching only.
  function examSprint(day,dates,planner,portions,concepts,pending){
    var rows=[],seen=new Set(),registered=new Set(),portionMap=new Map(),p=planner||{};
    var valid=function(d){return typeof d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&Number.isFinite(Date.parse(d+'T12:00:00Z'))&&new Date(d+'T12:00:00Z').toISOString().slice(0,10)===d&&d>=day&&d<=addD(day,7)};
    var subj=function(x){return String(x||'').trim()};
    (portions||[]).forEach(function(x){if(x&&x.id)portionMap.set(x.id,x)});
    function add(id,date,subject,title,source,meta,portion){
      var key=date+'|'+subject;
      if(seen.has(id))return;seen.add(id);
      var dday=Math.round((Date.parse(date)-Date.parse(day))/86400000),stage=dday===0?'시험 당일':dday===1?'D-1 마무리':dday<=3?'D-3 오답 보완':'D-7 범위 점검';
      var hasRange=meta&&Number.isInteger(meta.p1)&&Number.isInteger(meta.p2)&&meta.p1>0&&meta.p2>=meta.p1;
      var range=hasRange?{from:meta.p1,to:meta.p2,unit:String(meta.unit||'p.'),remaining:Math.max(0,meta.p2-Math.max(meta.p1-1,Number.isFinite(meta.prog)?meta.prog:meta.p1-1))}:null;
      var preparation=null;
      if(range){
        var total=range.to-range.from+1,recorded=Number.isInteger(meta.prog)&&meta.prog>=range.from-1&&meta.prog<=range.to;
        var covered=recorded?Math.max(0,meta.prog-range.from+1):null;
        preparation={total:total,covered:covered,percent:covered===null?null:Math.round(covered/total*100)};
      }
      var match=new Map();
      if(subject){
        (concepts||[]).forEach(function(x){if(x&&x.id&&subj(x.subject)===subject&&!match.has(x.id))match.set(x.id,{id:String(x.id),title:String(x.title||'복습'),reason:x.rating==='bad'?'모름':'헷갈림'})});
        (pending||[]).forEach(function(x){if(x&&x.id&&subj(x.subject)===subject&&!match.has(x.id))match.set(x.id,{id:String(x.id),title:String(x.title||'복습'),reason:'예정 복습'})});
      }
      var todayPortion=dday>0&&portion&&portion.dday===dday&&Number.isFinite(portion.from)&&Number.isFinite(portion.to)&&portion.to>=portion.from?{from:portion.from,to:portion.to,unit:String(portion.unit||'p.'),done:!!portion.done}:null;
      var advice=dday===0?'시험 시간과 준비물 확인 · 시험 전 핵심 개념만 짧게 확인':dday===1?'기존 오답과 핵심 요약 우선 · 충분한 수면':dday<=3?'어려운 개념부터 다시 풀고 등록 범위 빈틈 확인':'등록 범위와 남은 분량 확인 · 매일 나눠 복습';
      // V203: optional short review; no invented exam time or questions.
      var quick=dday===0?{minutes:5,steps:[{minutes:2,text:'시험 시각과 준비물 확인'},{minutes:3,text:'이미 아는 핵심만 짧게 회상'}]}:dday===1?{minutes:10,steps:[{minutes:2,text:'실제 시험 범위 확인'},{minutes:5,text:match.size?'등록된 같은 과목 복습 중 핵심 1개 다시 풀기':'교과서 핵심 정의를 가리고 회상'},{minutes:3,text:'헷갈린 내용만 확인하고 마무리'}]}:dday<=3?{minutes:15,steps:[{minutes:3,text:'등록 범위와 남은 분량 확인'},{minutes:8,text:match.size?'같은 과목의 등록 오답 우선 복습':'교과서 범위에서 핵심 개념 복습'},{minutes:4,text:'스스로 설명하고 다시 볼 부분 표시'}]}:null;
      rows.push({id:id,date:date,subject:subject,title:title,source:source,dday:dday,stage:stage,range:range,preparation:preparation,portion:todayPortion,reviews:Array.from(match.values()),advice:advice,quick:quick});
    }
    (dates||[]).forEach(function(x){
      if(!x||x.kind!=='시험'||!x.id||!valid(x.date))return;
      var subject=subj(x.subject);if(subject)registered.add(x.date+'|'+subject);
      if(x.done)return;
      add('exam:'+x.id,x.date,subject,String(x.title||subject||'시험'),'등록 시험',(p.dmeta||{})[x.id],portionMap.get(x.id));
    });
    Object.keys(p.examDays||{}).filter(valid).forEach(function(d){
      var list=p.examDays[d];if(!Array.isArray(list))return;
      list.forEach(function(x){var subject=typeof x==='string'?subj(x):'';if(!subject||registered.has(d+'|'+subject))return;add('table:'+d+'|'+subject,d,subject,subject,'등록 시험 시간표',null,null)});
    });
    rows.sort(function(a,b){return a.date.localeCompare(b.date)||a.title.localeCompare(b.title,'ko')||a.id.localeCompare(b.id)});
    // V256: only registered past exams, distinguish marked completion from a passed date.
    var recent=[],pastSeen=new Set();
    (Array.isArray(dates)?dates:[]).forEach(function(x){
      if(!x||x.kind!=='시험'||!x.id||pastSeen.has(x.id)||typeof x.date!=='string'||x.date<addD(day,-7)||x.date>=day||!/^\d{4}-\d{2}-\d{2}$/.test(x.date)||!Number.isFinite(Date.parse(x.date+'T12:00:00Z'))||new Date(x.date+'T12:00:00Z').toISOString().slice(0,10)!==x.date)return;
      pastSeen.add(x.id);recent.push({id:String(x.id),date:x.date,subject:subj(x.subject),title:String(x.title||x.subject||'시험'),done:x.done===true});
    });
    recent.sort(function(a,b){return b.date.localeCompare(a.date)||a.id.localeCompare(b.id)});
    return {day:day,rows:rows,recent:recent};
  }
  function examSprintInsights(){
    if(document.documentElement.classList.contains('pin-locked')||(window.PinGate&&PinGate.who&&PinGate.who()==='parent')||!has()||!FC_PLANNER.get)return null;
    var c=conceptInsights(),l=learningInsights();if(!c||!l)return null;
    return examSprint(today(),state.dates,FC_PLANNER.get()||{},FC_PLANNER.portions(),c.items,l.pending);
  }
  function examSprintAnswer(q){
    var n=String(q||'').replace(/\s/g,'').replace(/[?!~.]/g,'');
    if(!/^(?:시험직전복습|시험집중복습|시험마무리|시험대비계획)(?:추천|알려줘|해줘)?$/.test(n))return null;
    var v=examSprintInsights();
    if(!v)return {text:'시험 집중 복습은 승준이 화면에서 확인할 수 있어.',links:[]};
    var lines=['오늘부터 7일 이내 등록 시험 집중 복습'];
    v.rows.slice(0,5).forEach(function(x){lines.push(x.date+' · '+x.title+' · '+x.stage+'\n'+x.advice+'\n'+(x.quick?'여유가 있을 때 '+x.quick.minutes+'분 압축 복습: '+x.quick.steps.map(function(s){return s.minutes+'분 '+s.text}).join(' → ')+'\n':'')+(x.portion?'오늘 등록 분량 '+x.portion.from+'~'+x.portion.to+' '+x.portion.unit+(x.portion.done?' (완료 기록)':''):x.range?'등록 범위 남은 분량 '+x.range.remaining+' '+x.range.unit:'범위 미등록 또는 계산할 분량 없음')+'\n'+(x.reviews.length?'같은 과목 추천 복습: '+x.reviews.slice(0,3).map(function(r){return r.title}).join(', '):'같은 과목의 보완·예정 복습 기록 없음'))});
    if(!v.rows.length)lines.push('7일 이내 직접 등록된 미완료 시험 또는 시험 과목이 없어. 학교 시험 일정과 실제 시험 범위를 확인해서 등록해 줘.');
    if(v.recent&&v.recent.length){lines.push('최근 7일 지난 등록 시험');v.recent.slice(0,5).forEach(function(x){lines.push(x.date+' · '+x.title+' · '+(x.done?'완료 기록':'날짜 경과 · 완료 미확인'))});lines.push('시험이 끝난 과목은 실제 시험지와 오답을 확인하고 기록해 줘. 아직 남은 시험은 계속 우선해.');}
    lines.push('등록 자료에 기반한 추천이야. 과목명이 정확히 같은 복습만 연결하며 실제 시험 범위 포함 여부는 직접 확인해 줘.');
    return {text:lines.join('\n\n'),links:['s_dates','s_review','s_today']};
  }
  // V208: answer using the same local daily allocation as the diary.
  function allocationText(daily){
    if(!daily||!daily.allocation)return '등록된 계획이나 가용 시간을 확인하지 못했어. 오늘 탭에서 일정을 확인해 줘.';
    var a=daily.allocation,lines=['오늘 과목별 학습시간 배분'];
    lines.push(a.budget===null?'가용 시간 미확인 · 시간을 임의로 배정하지 않아.':'가용 시간 추정 '+a.budget+'분 · 배정 제안 '+a.assigned+'분 · 남은 '+a.remaining+'분');
    a.subjects.slice(0,12).forEach(function(g){lines.push('• '+g.subject+' · 예상 '+g.requested+'분 / '+(g.allocated===null?'배정 미확인':'추천 '+g.allocated+'분'))});
    if(a.subjects.length>12)lines.push('다른 과목은 오늘의 맞춤 공부 순서에서 확인해 줘.');
    if(!a.subjects.length)lines.push('시간을 배정할 등록 학습 항목이 없어.');
    if(a.unknown)lines.push('소요 시간 미등록 일정 '+a.unknown+'개는 별도 확인해 줘.');
    lines.push('마감과 등록 우선순위를 먼저 고려해. 휴식과 실제 일정을 확인하고, 추천은 기록을 자동 변경하지 않아.');
    return lines.join('\n');
  }
  function allocationAnswer(q){
    var n=String(q||'').replace(/\s/g,'').replace(/[?!~.]/g,'');
    if(!/^(?:오늘|내)?(?:과목별(?:공부|학습)?시간배분|공부시간배분|학습시간배분)(?:추천|알려줘|해줘|확인)?$/.test(n))return null;
    if(document.documentElement.classList.contains('pin-locked')||(window.PinGate&&PinGate.who&&PinGate.who()==='parent'))return {text:'개인 시간 배분은 잠금 해제된 학생 화면에서 확인할 수 있어.',links:[],localOnly:true};
    return {text:allocationText(dailyPlan()),links:['s_today','s_dates','s_focus'],localOnly:true};
  }
  function coachAnswer(q){
    var n=String(q||'').replace(/\s/g,'').replace(/[?!~.]/g,'');
    var review=/^(?:오늘|지금|내|나의|밀린|남은)?(?:복습(?:추천|할것|할거|목록|우선순위|뭐부터|뭐해|계획|은|은뭐야)?|오답(?:추천|복습|다시보기|은)?)(?:좀|해줘|알려줘|해볼까|뭐야|있어|할까|는)?$/.test(n);
    var plan=/^(?:오늘|지금)?(?:맞춤공부계획|학습추천|공부추천|공부우선순위|학습우선순위|공부뭐부터|뭐부터공부|오늘뭐부터해야해|뭐부터해야해)(?:좀|해줘|알려줘|할까)?$/.test(n);
    if(!review&&!plan)return null;
    if(document.documentElement.classList.contains('pin-locked')||(window.PinGate&&PinGate.who&&PinGate.who()==='parent'))return {text:'개인 학습 추천은 승준이 화면에서 확인할 수 있어.',links:[]};
    if(!has())return {text:'공부방 기록을 아직 불러오지 못했어. 오늘 또는 복습 탭에서 확인해 줘.',links:['s_today','s_review']};
    var t=today(),insights=learningInsights();
    if(!insights)return {text:'학습 기록을 확인할 수 없어. 공부방 기록을 먼저 확인해 줘.',links:['s_review','s_today']};
    var ranked=insights.pending,late=ranked.filter(function(x){return x.date<t}).length;
    var lines=[];
    if(review){
      if(!ranked.length)return {text:'오늘까지 예정된 미완료 복습이 없어.\n새 노트를 만들거나 전에 어려웠던 개념을 스스로 설명해 봐.\n\n출처: 등록된 복습 날짜·완료 기록',links:['s_review']};
      lines.push('복습 추천 · '+ranked.length+'개 (밀린 복습 '+late+'개)');
      ranked.slice(0,5).forEach(function(x){lines.push('• '+String(x.subject||'과목 미지정')+' · '+String(x.title||'복습')+' — '+(x.date<t?x.date.slice(5)+' 예정이었던 복습':'오늘 예정'))});
      lines.push('먼저 가장 오래 밀린 항목 1~2개를 노트 없이 떠올리고, 정리와 대조해 봐. 완료 여부는 복습 탭에서 직접 기록해 줘.');
    }else{
      var daily=dailyPlan();
      if(!daily)return {text:'공부 계획을 확인하지 못했어.',links:['s_today']};
      lines.push('오늘의 맞춤 공부 순서');
      daily.first.forEach(function(x,i){lines.push((i+1)+'. '+x.title+' · '+x.reason+(x.min===null?' · 소요 시간 미등록':' · '+x.min+'분 예상'))});
      if(!daily.rows.length)lines.push('등록된 미완료 할 일·시험 분량·예정 복습이 없어. 필요한 공부 한 가지를 등록해 봐.');
      else{
        lines.push('전체 '+daily.rows.length+'개 · 예상 '+daily.minutes+'분'+(daily.unknown?' + 시간 미등록 '+daily.unknown+'개':'')+(daily.free===null?'':' / 남은 가용 시간 추정 '+daily.free+'분'));
        if(daily.over)lines.push('예상 분량이 가용 시간보다 많아. 마감부터 확인하고 긴 공부는 나눠서 진행해. 자동으로 일정을 변경하지 않아.');
      }
    }
    return {text:lines.join('\n\n')+'\n\n출처: 공부방 플래너·복습 기록. 추천 순서는 학습 제안이며 성적이나 실력을 판정한 결과가 아니야.',links:review?['s_review']:['s_today','s_review','s_dates','s_focus']};
  }
  // V187: local evidence synthesis. No raw practice answers or external inference.
  function personalCoachModel(snapshot,practice){
    if(!snapshot)return null;
    var daily=snapshot.daily||{},sprint=snapshot.sprint||{},current=snapshot.current||{},concepts=snapshot.concepts||{},next=[],seen=new Set();
    var items=Array.isArray(daily.rows)?daily.rows:[],exams=Array.isArray(sprint.rows)?sprint.rows:[],weak=Array.isArray(concepts.items)?concepts.items:[],p=practice&&Array.isArray(practice.subjects)?practice.subjects:[],available=!!(practice&&practice.available);
    function add(key,title,reason){if(seen.has(key)||next.length>=5)return;seen.add(key);next.push({title:title,reason:reason})}
    items.filter(function(x){return x.rank===0}).slice(0,2).forEach(function(x){add(x.key,x.title,x.reason)});
    exams.filter(function(x){return x.dday>=0&&x.dday<=3}).slice(0,2).forEach(function(x){add(x.id,x.title,x.dday===0?'시험 당일 · 준비물 및 일정 확인':'D-'+x.dday+' · 등록 범위 및 기존 오답 확인')});
    items.filter(function(x){return x.rank!==0}).slice(0,2).forEach(function(x){add(x.key,x.title,x.reason+(x.min===null?'':' · 예상 '+x.min+'분'))});
    weak.slice(0,2).forEach(function(x){add('review:'+x.id,x.subject+' · '+x.title,'최근 자기평가 '+(x.rating==='bad'?'모름':'헷갈림')+' · 기존 복습 확인')});
    if(available)p.filter(function(x){return x.incorrect+x.blank+x.manual>0}).slice(0,2).forEach(function(x){add('practice:'+x.subject,x.subject+' 시험 연습 재확인','불일치 '+x.incorrect+' · 미응답 '+x.blank+' · 직접 채점 '+x.manual+'문항')});
    return {day:snapshot.day,minutes:current.minutes||0,activeDays:current.activeDays||0,weakCount:weak.length,pending:Array.isArray(current.pending)?current.pending.length:0,budget:typeof daily.free==='number'?daily.free:null,next:next,practiceAvailable:available,attempts:available?p.reduce(function(n,x){return n+x.count},0):null,practice:available?p:[],session:coachSessionPlan(snapshot,practice)};
  }
  // V195: a bounded, optional study block, not an automatic schedule.
  function coachSessionPlan(snapshot,practice,requestedLimit){
    var daily=snapshot.daily||{},sprint=snapshot.sprint||{},concepts=snapshot.concepts||{},p=practice&&practice.available&&Array.isArray(practice.subjects)?practice.subjects:[];
    var budget=typeof daily.free==='number'&&Number.isFinite(daily.free)&&daily.free>=0?Math.floor(daily.free):null,cap=[10,15,25].includes(requestedLimit)?requestedLimit:25,limit=budget===null?cap:Math.min(cap,budget),remaining=limit,candidates=[],seen=new Set(),checks=[];
    function add(x){if(!x.key||seen.has(x.key))return;seen.add(x.key);candidates.push(x)}
    (Array.isArray(daily.rows)?daily.rows:[]).filter(function(x){return x&&x.rank===0}).forEach(function(x){add({key:x.key,title:x.title,subject:x.subject||'',minutes:x.min,rank:0,target:'daily-plan',reason:x.reason,estimated:x.estimated!==false})});
    (Array.isArray(sprint.rows)?sprint.rows:[]).filter(function(x){return x&&x.dday>=0&&x.dday<=3}).forEach(function(x){var key=x.id; if(!key)return;add({key:key,title:x.title,subject:x.subject||'',minutes:x.dday===0?null:15,rank:1,target:'exam-sprint',reason:x.dday===0?'시험 시간과 준비물 확인':'D-'+x.dday+' · 등록된 시험 범위와 오답 확인',estimated:true})});
    (Array.isArray(daily.rows)?daily.rows:[]).filter(function(x){return x&&x.rank!==0}).forEach(function(x){add({key:x.key,title:x.title,subject:x.subject||'',minutes:x.min,rank:x.rank,target:x.type==='review'?'review':x.type==='exam'?'exam-sprint':'daily-plan',reason:x.reason,estimated:x.estimated!==false})});
    (Array.isArray(concepts.items)?concepts.items:[]).forEach(function(x){if(!x||!x.id)return;add({key:'review:'+x.id,title:x.title,subject:x.subject||'',minutes:10,rank:3,target:'concepts',reason:x.rating==='bad'?'모름으로 평가한 개념':'헷갈림으로 평가한 개념',estimated:true})});
    p.forEach(function(x){if(!x||!x.subject||!(x.incorrect+x.blank+x.manual>0))return;add({key:'practice:'+x.subject,title:x.subject+' 시험 연습 재확인',subject:x.subject,minutes:10,rank:4,target:'subject-home',reason:'불일치·미응답·직접 채점 문항 확인',estimated:true})});
    candidates.sort(function(a,b){return a.rank-b.rank});
    var blocks=[];candidates.forEach(function(x){if(x.minutes===null){if(checks.length<3)checks.push({title:x.title,reason:x.reason,target:x.target});return}if(!Number.isFinite(x.minutes)||x.minutes<=0||remaining<=0||blocks.length>=3)return;var requested=Math.max(1,Math.round(x.minutes)),n=Math.min(requested,remaining);remaining-=n;blocks.push({title:x.title,subject:x.subject,minutes:n,requested:requested,partial:n<requested,estimated:x.estimated,target:x.target,reason:x.reason})});
    return {budget:budget,limit:limit,allocated:limit-remaining,remaining:remaining,blocks:blocks,checks:checks};
  }
  function personalCoachInsights(snapshot,sharedPractice,requestedLimit){
    if(document.documentElement.classList.contains('pin-locked')||(window.PinGate&&PinGate.who&&PinGate.who()==='parent'))return null;
    var v=snapshot&&snapshot.day===today()?snapshot:dashboardInsights();if(!v)return null;
    var p=null;try{if(snapshot===v&&sharedPractice&&Array.isArray(sharedPractice.subjects))p=sharedPractice;else if(window.FC_PRACTICE_COACH)p=FC_PRACTICE_COACH.summary(v.day)}catch(e){}
    var model=personalCoachModel(v,p);if([10,15,25].includes(requestedLimit))model.session=coachSessionPlan(v,p,requestedLimit);return model;
  }
  // V229: a short reflection using only today's registered evidence, not a judgment of effort.
  function closingReview(snapshot){
    if(!snapshot)return null;
    var d=snapshot.daily||{},c=snapshot.current||{},rows=Array.isArray(d.rows)?d.rows:[],todayRows=Array.isArray(c.daily)?c.daily.filter(function(x){return x.date===snapshot.day}):[],f=todayRows.length&&Number.isFinite(todayRows[0].min)?todayRows[0].min:null;
    var urgent=rows.filter(function(x){return x.rank===0}),pending=Array.isArray(c.pending)?c.pending:[];
    return {day:snapshot.day,minutes:f,urgent:urgent.length,pending:pending.length,next:rows.slice(0,3).map(function(x){return {title:String(x.title||'할 일'),reason:String(x.reason||'등록 항목')}})};
  }
  function closingAnswer(q){
    var n=String(q||'').replace(/\s/g,'').replace(/[?!~.]/g,'');
    if(!/^(?:오늘공부마무리|오늘학습마무리|하루학습정리)(?:알려줘|추천|확인)?$/.test(n))return null;
    if(document.documentElement.classList.contains('pin-locked')||(window.PinGate&&PinGate.who&&PinGate.who()==='parent'))return {text:'학생 화면에서 잠금을 해제하고 하루 학습을 정리해 줘.',links:[],localOnly:true};
    var v=closingReview(dashboardInsights());if(!v)return {text:'오늘의 등록 기록을 확인할 수 없어. 하루 기록을 직접 확인해 줘.',links:[],localOnly:true};
    var lines=['오늘 공부 마무리 · '+v.day,'등록 집중 시간 '+(v.minutes===null||v.minutes===0?'기록 없음':v.minutes+'분')+' · 오늘까지 미완료 복습 '+v.pending+'개 · 마감 확인 '+v.urgent+'개'];
    if(v.next.length){lines.push('아직 확인할 등록 항목:');v.next.forEach(function(x){lines.push('• '+x.title+' — '+x.reason)})}else lines.push('현재 추천할 미완료 항목이 없어.');
    lines.push('오늘 잘한 것 한 가지, 내일 바꿀 것 한 가지, 내일 첫 할 일을 기록해 봐. 미기록은 공부하지 않았다는 뜻이 아니야. 일정을 확인하고 휴식과 수면을 챙겨 줘.');
    return {text:lines.join('\n\n'),links:['s_today','s_week','s_review'],localOnly:true};
  }
  function routineAnswer(q){
    var n=String(q||'').replace(/\s/g,'').replace(/[?!~.]/g,''),m=/^(10|15|25)분(?:학습루틴|공부루틴)(?:추천|알려줘|확인)?$/.exec(n);
    if(!m)return null;
    var minutes=Number(m[1]),v=personalCoachInsights(null,null,minutes);
    if(!v)return {text:'잠금 해제된 학생 화면에서 학습 루틴을 확인해 줘.',links:[],localOnly:true};
    var b=v.session,lines=[minutes+'분 학습 루틴 · 등록된 학습 기록 기준',b.budget===null?'실제 여유 시간이 있을 때만 시작해 줘.': '가용 시간 추정 '+b.budget+'분 · 배정 '+b.allocated+'분'];
    if(b.checks.length)lines.push('먼저 확인: '+b.checks.map(function(x){return x.title}).join(' · '));
    if(b.blocks.length)b.blocks.forEach(function(x,i){lines.push((i+1)+'. '+x.title+' · '+x.minutes+'분'+(x.partial?' (일부만 시작)':'')+' — '+x.reason)});
    else lines.push('현재 배정할 수 있는 등록 항목이 없어. 실제 일정을 확인해 줘.');
    lines.push('휴식과 준비 시간을 먼저 확인하고, 타이머와 학습 기록은 자동 변경하지 않아.');
    return {text:lines.join('\n\n'),links:['s_today','s_week','s_review'],localOnly:true};
  }
  function personalCoachAnswer(q){
    var n=String(q||'').replace(/\s/g,'').replace(/[?!~.]/g,''),practice=/^(?:내|나의)?(?:시험연습결과분석|시험연습분석|연습성장분석)(?:알려줘|확인)?$/.test(n);
    if(!practice&&!/^(?:내|나의)?(?:개인맞춤학습코치|맞춤학습전략|개인학습분석)(?:알려줘|추천|확인)?$/.test(n))return null;
    var v=personalCoachInsights();if(!v)return {text:'개인 학습 분석은 잠금 해제된 학생 화면에서 확인할 수 있어.',links:[],localOnly:true};
    var lines=[practice?'시험 연습 결과 분석 · 최근 30일':'개인 맞춤 학습 코치 · '+v.day];
    if(!practice){
      lines.push('최근 7일 등록 집중 '+(v.activeDays?v.minutes+'분':'기록 없음')+' · 보완할 복습 '+v.weakCount+'개 · 예정/밀린 복습 '+v.pending+'개');
      lines.push(v.budget===null?'오늘 가용 시간은 확인되지 않았어.':'오늘 일정 기반 가용 시간 추정 '+v.budget+'분. 휴식과 실제 일정도 확인해 줘.');
      if(v.next.length)v.next.forEach(function(x,i){lines.push((i+1)+'. '+x.title+' — '+x.reason)});else lines.push('추천할 등록 기록이 없어. 할 일과 시험 일정을 먼저 등록해 줘.');
      var block=v.session;if(block){if(block.checks.length)lines.push('시간을 따로 확인할 항목: '+block.checks.map(function(x){return x.title}).join(' · '));lines.push(block.budget===null?'가용 시간이 미확인이므로 실제 여유가 있을 때만 최대 25분 연습해 줘.':'일정 기반 가용 시간 내 최대 '+block.limit+'분 학습 블록 제안.');if(block.blocks.length)block.blocks.forEach(function(x,i){lines.push((i+1)+'. '+x.title+' · '+x.minutes+'분'+(x.partial?' (일부만 시작)':'')+' — '+x.reason)});else lines.push('시간을 배정할 수 있는 등록 항목이 없어. 무리해서 공부 시간을 추가하지 마.');}
    }
    if(!v.practiceAvailable)lines.push('이 기기의 시험 연습 이력을 확인할 수 없어.');
    else if(!v.practice.length)lines.push('최근 30일 저장한 시험 연습 기록이 없어.');
    else v.practice.slice(0,8).forEach(function(x){lines.push(x.subject+' · '+x.count+'회 · 최근 '+x.date+' · 응답한 단답형 표기 일치율 '+(x.rate===null?'비교 없음':x.rate+'%')+' · 재확인 '+(x.incorrect+x.blank+x.manual)+'문항'+(x.delta===null?' · 비교 기록 부족':' · 비교 가능한 직전 대비 '+(x.delta>0?'+':'')+x.delta+'%p'))});
    lines.push('저장된 자료 기반이며 실제 학교 시험 성적이 아니야. 서술형은 직접 확인해 줘. 기록과 계획을 자동 변경하지 않아.');
    return {text:lines.join('\n\n'),links:['s_today','s_week','s_review'],localOnly:true};
  }
  function dynamic(text) {
    text=followup(text);
    // 다른 주제로 바뀌면 오래된 대화 맥락을 다음 질문에 오용하지 않는다.
    lastTopic='';lastTopicAt=0;
    var n0=String(text||'').replace(/\s/g,'');
    var closing=closingAnswer(text);if(closing)return closing;
    var routine=routineAnswer(text);if(routine)return routine;
    var winter=winterAnswer(text);if(winter)return winter;
    var allocation=allocationAnswer(text);if(allocation)return allocation;
    var personal=personalCoachAnswer(text);if(personal)return personal;
    var sprint=examSprintAnswer(text);if(sprint)return Object.assign({},sprint,{localOnly:true});
    var concept=conceptAnswer(text);if(concept)return Object.assign({},concept,{localOnly:true});
    var coach=coachAnswer(text);if(coach)return Object.assign({},coach,{localOnly:true});
    var subjectGrowthResult=subjectGrowthAnswer(text);if(subjectGrowthResult)return Object.assign({},subjectGrowthResult,{localOnly:true});
    var weekly=weeklyStrategyAnswer(text);if(weekly)return Object.assign({},weekly,{localOnly:true});
    var insight=learningAnswer(n0);if(insight)return Object.assign({},insight,{localOnly:true});
    if (/급식|점심|중식|밥뭐/.test(n0) && !/뜻|의미|개념/.test(n0)) {
      var lunch=window.SHIRO_AI&&typeof window.SHIRO_AI.kb==='function' ? window.SHIRO_AI.kb(text):null;
      return {text:lunch||'급식 자료를 불러오는 중이거나 해당 날짜 급식표가 아직 수집되지 않았어.\n잠시 뒤 다시 확인하거나 학교 급식표에서 확인해 줘.',links:['s_today']};
    }
    if (/학사일정|학교일정|학교행사|재량휴업|휴업일|방학언제|개학언제/.test(n0) && !/설정|등록|바꾸/.test(n0)) {
      var start=typeof today==='function'?today():new Date(Date.now()+9*3600000).toISOString().slice(0,10),events=[];
      if(window.FC_CAL&&typeof FC_CAL.schoolEvents==='function')for(var i=0;i<31;i++){
        var d=addD(start,i),titles=FC_CAL.schoolEvents(d).filter(function(x){return !!x;});
        if(titles.some(function(x){return /기말고사\(1학년\)/.test(x);})){
          var already=events.some(function(x){return /기말고사 기간 시작/.test(x);});
          titles=titles.filter(function(x){return !/기말고사\(1학년\)/.test(x);});
          if(!already)titles.unshift('기말고사 기간 시작(1학년)');
        }
        if(titles.length)events.push('• '+Number(d.slice(5,7))+'/'+Number(d.slice(8))+'('+DN[new Date(d+'T12:00:00Z').getUTCDay()]+') '+titles.join(' · '));
      }
      return {text:events.length?'🗓️ 앞으로 30일 학교 학사일정\n\n'+events.slice(0,10).join('\n')+'\n\n📎 출처: 나이스 학교 학사일정':
        '앞으로 30일의 학교 행사 자료를 찾지 못했어.\n일정 자료가 아직 로딩 중이거나 등록되지 않았을 수 있어. 학교 공지를 확인해 줘.',
        links:['s_dates','s_today']};
    }
    if (/수행평가/.test(n0) && /이번주|다음|남은|예정|언제|일정|마감/.test(n0) &&
        !/채점기준|만점기준|평가방법|어떻게/.test(n0)) {
      var day=typeof today==='function'?today():new Date(Date.now()+9*3600000).toISOString().slice(0,10);
      var future=(typeof state!=='undefined'&&Array.isArray(state.dates)?state.dates:[]).filter(function(x){
        return x&&!x.done&&x.date>=day&&(/수행/.test(x.kind||'')||/수행/.test(x.title||''));
      }).sort(function(x,y){return x.date.localeCompare(y.date);}).slice(0,5);
      return {text:future.length?'📝 등록된 수행평가 예정\n\n'+future.map(function(x){return '• '+x.date.slice(5)+' '+x.title;}).join('\n')+'\n\n📎 출처: 공부방 등록 시험·과제':
        '공부방에 등록된 앞으로의 수행평가 마감 일정이 없어.\n학교 평가계획에 적힌 월별 시기는 실제 제출일과 다를 수 있으니 담당 선생님 공지를 확인해 줘.',
        links:['s_dates']};
    }
    var smart=smartSchedule(text);
    if(smart){saveTopic(smart.topic);return smart;}
    // 학교가 기말고사 확정 범위를 새로 올리면 최신 자료를 우선한다.
    var question = String(text || '').replace(/\s/g, '');
    if (/시험|기말|고사/.test(question) && /범위|배점|서술형/.test(question) &&
        !/중간고사|지난시험/.test(question) && window.SHIRO_AI && typeof window.SHIRO_AI.kb === 'function') {
      var currentScope = window.SHIRO_AI.kb(text);
      if (currentScope) return { text: currentScope, links: ['s_dates'] };
    }
    var exam = upcomingExamAnswer(text);
    if (exam) {saveTopic('exam');return exam;}
    var academy = academyAnswer(text);
    if (academy) {saveTopic('academy');return academy;}
    if (!has()) return null;
    var n = text.replace(/\s/g, ''), t = today();
    if (/시험/.test(n) && /뭐부터|어떻게|며칠|일남|일인데|준비|까지/.test(n)) {
      var ex = FC_PLANNER.exams()[0];
      if (!ex) return { text: '📝 등록된 시험이 없어. 시험·과제 탭에서 시험일과 범위 쪽수를 넣으면 하루 분량을 나눠줄게.', links: ['s_dates'] };
      var p = FC_PLANNER.portions().find(function (e) { return e.id === ex.id; }), dd = gap(ex.date);
      return { text: '📝 ' + ex.title + '까지 D-' + dd + '.\n' + (p ? '• 매일 ' + p.unit + p.from + '~' + p.to + '처럼 하루 ' + p.per + '쪽씩 (오늘 탭에 자동으로 나와)\n' : '• 범위 쪽수를 넣으면 하루 분량을 나눠줄게\n') + (dd <= 3 ? '• 지금은 새 내용보다 오답·자주 틀린 개념 다시 보기가 먼저\n• 전날엔 일찍 자기!' : '• 처음엔 교과서 1회독 → 문제 풀이 → 틀린 것 다시 보기 순서\n• 복습 탭 다시 보기에 "시험 전날"을 눌러둬'), links: ['s_dates', 's_today'] };
    }
    if (/뭐부터|뭘해|뭐해|정리해|오늘할일|해야할/.test(n)) {
      var L = top3(), ag = FC_PLANNER.again(), ep = FC_PLANNER.portions();
      if (!L.length && !ag.length && !ep.length) return { text: '🐶 오늘은 정해둔 할 일이 없어. 오늘 탭에서 할 일 하나만 적어볼까? 숙제나 학원 숙제부터 넣으면 좋아.', links: ['s_today'] };
      return { text: '🐶 오늘은 이 순서로 해보자!\n' + L.map(function (x) { return '• ' + x.label + ' ' + x.t.title + ' (' + FC_PLANNER.est(x.t.id) + '분)'; }).join('\n') + (ep.length ? '\n• 시험 대비 ' + ep[0].unit + ep[0].from + '~' + ep[0].to : '') + (ag.length ? '\n• 다시 보기 ' + ag.length + '개 (10분씩)' : '') + '\n첫 번째 옆 ▶ 누르면 바로 시작이야.', links: ['s_today'] };
    }
    var mm = n.match(/(\d{1,3})분/);
    if (mm && /밖에|만|없|있/.test(n)) {
      var min = Number(mm[1]), L2 = top3(), pick = [], used = 0;
      L2.forEach(function (x) { var e = FC_PLANNER.est(x.t.id); if (used + e <= min) { pick.push(x); used += e; } });
      if (!pick.length && L2.length) return { text: '⏱ ' + min + '분이면 ' + L2[0].label + ' ' + L2[0].t.title + '을 ' + min + '분만 해보자. 다 못 끝내도 시작한 게 반이야. 나머지는 ⋯ → 내일로.', links: ['s_today'] };
      return { text: '⏱ ' + min + '분 플랜\n' + (pick.length ? pick.map(function (x) { return '• ' + x.label + ' ' + x.t.title + ' (' + FC_PLANNER.est(x.t.id) + '분)'; }).join('\n') : '• 오늘 배운 과목 필기 다시 보기 15분\n• 내일 예습 10분') + (min - used >= 10 && pick.length ? '\n• 남는 ' + (min - used) + '분은 다시 보기나 예습' : '') + '\n안 되는 건 ⋯ → 내일로 옮겨도 돼.', links: ['s_today'] };
    }
    if (/밀렸|밀려|뒤처|못따라|많이남/.test(n)) {
      var sub = FC_PLANNER.subjOf(text) || '그 과목';
      return { text: '🐾 ' + sub + ' 밀렸으면 한 번에 다 하려고 하지 말자.\n① 오늘: ' + sub + ' 할 일 하나를 A로, 25분만\n② 이번 주 큰 돌에 "' + sub + ' 밀린 부분 따라잡기" 넣기\n③ 수업 시간에 모르는 건 선생님께 물어볼 것에 적어두기\n매일 조금씩이 한 번에 몰아서보다 훨씬 남아.', links: ['s_today', 's_week'] };
    }
    if (/내일/.test(n) && /시간표|수업|뭐있/.test(n)) { var nd = window.FC_CAL ? FC_CAL.nextSchoolDay(t) : addD(t, 1); return { text: '🗓️ ' + dayLine(addD(t, 1)) + (nd !== addD(t, 1) ? '\n다음 등교일 ' + dayLine(nd) : ''), links: ['s_table'] }; }
    if (/오늘/.test(n) && /시간표|수업/.test(n)) return { text: '🗓️ ' + dayLine(t), links: ['s_table'] };
    return null;
  }
  function intro(who) {
    var first = false; try { first = !localStorage.getItem('fc-shiro-seen'); localStorage.setItem('fc-shiro-seen', '1'); } catch (e) {}
    var name = who === 'parent' ? '엄마' : '승준아';
    if (first || !has()) return (who === 'parent' ? '안녕하세요, 엄마! 🐾\n승준이 공부방 사용법을 알려드릴게요.' : '안녕, 승준아! 🐾\n나는 공부방 사용법을 알려주는 흰둥이야.') + '\n아래 버튼을 누르거나 "시간표 어떻게 바꿔?"처럼 물어봐.';
    var L = FC_PLANNER.todays().filter(function (x) { return !x.t.done; }), ex = FC_PLANNER.exams()[0];
    return '🐾 ' + name + '! ' + (L.length ? '오늘 할 일 ' + L.length + '개 남았어' : '오늘 할 일은 다 했어 👏') + (ex ? ' · ' + ex.title + ' D-' + gap(ex.date) : '') + '\n오늘 뭐부터 할지 모르겠어?';
  }
  var examples = ['오늘 뭐부터 해?', '시험까지 뭐부터 해?', '오늘 40분밖에 없어', '수학이 너무 밀렸어', '내일 시간표 알려줘', '시간표 어떻게 바꿔?'];
  var chips = ['개인 맞춤 학습 코치','시험 연습 결과 분석','엄마·아빠에게 보내기', '공부 기록', '일정 넣기', '컨디션', '오늘 뭐부터 해?', '시험까지 뭐부터 해?', '오늘 40분밖에 없어', '내일 시간표 알려줘', '1분 말하기', '처음 사용법', '하루 쓰는 법', 'A/B/C 우선순위', '집중 타이머', '하루 마무리', '이번 주 큰 돌', '기록 보기', '다짐·학기 목표', '시간표 바꾸기', '교과서·예습', '학원', '이동·길찾기', '시험·수행평가', '복습·오답', '공부 명령어', '캐릭터 바꾸기', '가족 공유', '비밀번호', '백업'];
  /* 버튼을 누르면 설명만 하지 않고 그 화면으로 바로 이동·실행 */
  function go(t, sel, click) {
    if (typeof tab !== 'undefined' && tab !== t) location.hash = t;
    setTimeout(function () {
      var el = sel && document.querySelector(sel); if (el && window.FC_REVEAL) FC_REVEAL(el);
      var to = function (b) { var e = sel && document.querySelector(sel); if (e) window.scrollTo({ top: Math.max(0, e.getBoundingClientRect().top + window.scrollY - 72), behavior: b }); return e; };
      if (el) { to('smooth'); el.classList.add('kp-flash'); setTimeout(function () { el.classList.remove('kp-flash'); }, 1600); setTimeout(function () { var e = document.querySelector(sel); if (e) { var r = e.getBoundingClientRect(); if (r.top < 0 || r.top > innerHeight - 80) to('auto'); } }, 700); }
      if (click) setTimeout(function () { var c = document.querySelector(click); if (c) c.click(); }, 250);
    }, 380);
  }
  var actions = {
    '엄마·아빠에게 보내기': function () { var b = document.querySelector('[data-kp-open-ask]'); if (b) b.click(); else go('today', '#kp-ask'); },
    '공부 기록': function () { go('today', '#sl-today', '#sl-today [data-sl-open]'); },
    '일정 넣기': function () { go('today', '#lg-today', '[data-lg-add="today"]'); },
    '컨디션': function () { go('today', '.kp-mood'); },
    '1분 말하기': function () { go('today', '.tn-card'); },
    '집중 타이머': function () { go('focus', '.fm-card'); },
    '하루 마무리': function () { go('today', '.pl-close'); },
    '이번 주 큰 돌': function () { go('week', '#content .card'); },
    '기록 보기': function () { go('stats', '#sl-journal'); },
    '다짐·학기 목표': function () { go('settings', '#set-planner'); },
    '시간표 바꾸기': function () { go('settings', '.wk-upload'); },
    '교과서·예습': function () { go('settings', '#course-panel'); },
    '학원': function () { go('settings', '#academy-panel'); },
    '이동·길찾기': function () { go('settings', '#route-settings'); },
    '시험·수행평가': function () { go('dates', '#content .card'); },
    '복습·오답': function () { go('review', '#content .card'); },
    '공부 명령어': function () { go('review', '#study-commands'); setTimeout(function () { if (window.FC_STUDY_CMD) FC_STUDY_CMD.open(); }, 450); },
    '캐릭터 바꾸기': function () { go('settings', '#set-profile'); },
    '가족 공유': function () { go('settings', '#set-family'); },
    '비밀번호': function () { go('settings', '#set-family'); },
    '백업': function () { go('settings', '#set-family'); },
    '처음 사용법': null, '하루 쓰는 법': null, 'A/B/C 우선순위': null
  };
  return { actions: actions, menus: menus, faqs: faqs, chips: chips, intro: intro, dynamic: dynamic, resetConversation:resetConversation, learningInsights: learningInsights, subjectGrowthInsights: subjectGrowthInsights, weeklyStrategyInsights: weeklyStrategyInsights, dashboardInsights: dashboardInsights, personalCoachInsights: personalCoachInsights, learningPeriod: learningPeriod, dailyPlan: dailyPlan, conceptInsights: conceptInsights, examSprintInsights: examSprintInsights, examples: examples, placeholder: '예: 오늘 뭐부터 해?' };
})();
