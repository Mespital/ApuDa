/* ApuDa.pet 증상 문진(/pet/check/) 사용 흐름 개선 (2027-01-02)
   원본 사이트(apuda-pet)의 질문과 판정 규칙은 그대로 두고 화면만 바꾼다.
   - 질문을 한 번에 하나씩, 진행 막대와 이전·건너뛰기
   - 증상 찾기(말로 찾기, 부위별), 먹었을 때 길
   - 응급 항목별 이동 전 처치, 답하지 않은 질문 알림
   - 숨 세기, 병원에 전할 메모, 건강기록 저장, 관련 글
   원본 구조가 바뀌어 필요한 요소가 없으면 아무것도 하지 않는다. */
(function () {
  'use strict';
  var VET_TEL_NOTE = '이 화면은 진단이 아니에요. 걱정되면 결과와 상관없이 병원에 전화하세요.';

  // 응급 확인 항목(원본 FLAGS 순서가 아니라 글자로 찾는다) → 출발 전·이동 중에 할 일
  var FIRST = [
    [/숨쉬기/, '숨쉬기 힘들 때', '편한 자세 그대로 두고, 목과 가슴을 누르지 않게 옮기세요. 억지로 눕히거나 붙잡지 마세요.'],
    [/경련/, '경련할 때', '부딪힐 물건을 치우고 시작한 시각을 재세요. 몸을 붙잡거나 입에 손을 넣지 마세요.'],
    [/일어서지/, '일어서지 못할 때', '판자나 담요처럼 평평한 것으로 몸 전체를 받쳐 옮기세요.'],
    [/헛구역질/, '배가 부풀고 헛구역질할 때', '물과 밥을 주지 말고 배를 누르지 마세요. 집에서 기다리지 말고 바로 출발하세요.'],
    [/소변/, '수컷 고양이가 소변을 못 볼 때', '화장실에 더 가 보게 하며 기다리지 마세요. 배를 누르지 말고 바로 출발하세요.'],
    [/피를/, '피가 많이 날 때', '깨끗한 천으로 상처를 세게 누르고 3분 동안은 떼어 보지 마세요. 피가 배어 나오면 떼지 말고 위에 더 덧대세요.'],
    [/사고/, '사고를 당했을 때', '걸어도 괜찮아 보여도 진료가 필요해요. 평평한 것으로 몸을 받쳐 옮기고, 아파서 물 수 있으니 얼굴을 가까이 대지 마세요.'],
    [/체온/, '너무 뜨겁거나 차가울 때', '더위라면 출발 전에 먼저 그늘로 옮기고, 시원한 물(얼음물 말고)을 몸에 부으면서 바람을 쐬어 주세요. 추위라면 젖은 몸을 말리고 담요로 감싸세요. 뜨거운 것을 몸에 바로 대지 마세요.']
  ];

  // 보호자가 실제로 쓰는 말 → 증상
  var WORDS = {
    vomit: '구토 토 게워 노란물 거품 헤어볼', diarrhea: '설사 묽은변 물똥 혈변 피똥 무른변', noeat: '식욕 안먹 사료거부 단식 밥',
    lethargy: '무기력 축처 처짐 잠만 누워 힘없 피곤', breath: '호흡 헐떡 숨 개구호흡 가쁜', cough: '기침 켁켁 컥컥 거위',
    pee: '소변 오줌 혈뇨 쉬 방광', limp: '절뚝 다리 슬개골 못걸 깽깽이 관절', skin: '가려움 긁 탈모 각질 피부 비듬 발진',
    eye: '눈 눈곱 충혈 눈물 결막', ear: '귀 귓병 귀냄새 머리털 머리를 턴 귀지', seizure: '경련 발작 거품 간질', bloat: '배빵빵 복부팽만 헛구역질 배가',
    hide: '숨 숨어 구석 은신', constip: '변비 똥 변을 힘주', drink: '물많이 음수량 다음다뇨 물', weight: '체중 살빠 마름 말랐',
    lump: '혹 멍울 덩어리 종기', mouth: '입냄새 이빨 잇몸 구내염 침 치석', scoot: '엉덩이 똥꼬 항문낭 항문', lick: '발 핥 발사탕 습진 발바닥',
    tremor: '떨림 덜덜 떤다 오한', sneeze: '재채기 콧물 감기 코', trauma: '상처 물림 교통사고 추락 피 출혈 다침 화상', swell: '부음 붓 두드러기 알레르기 벌 쏘'
  };
  // 고르기 쉬운 그림이 있는 증상. 그림이 생기면 여기에 더한다.
  var THUMB = {
    '개': { vomit: 'vomit-yellow', diarrhea: 'dog-upset', noeat: 'dog-noeat', lethargy: 'dog-lethargy', limp: 'dog-limp', skin: 'skin-red', eye: 'dog-eye', ear: 'dog-ear', lick: 'dog-lick', drink: 'dog-drink', mouth: 'dog-gum', sneeze: 'dog-nose', weight: 'dog-weight', bloat: 'dog-belly', trauma: 'dog-pawexam' },
    '고양이': { vomit: 'vomit-foam', noeat: 'cat-noeat', lethargy: 'cat-lethargy', breath: 'cat-breath', pee: 'cat-litter', eye: 'cat-eye', skin: 'skin-red' }
  };
  var D = window.PetDisease;
  var POISON = /초콜|포도|양파|마늘|자일리톨|껌|먹었|삼켰|삼킴|약|백합|중독/;

  // 펫 블로그에서 공개된 글만. [동물(빈칸=모두), 주소, 제목]
  var B = 'https://petblog.apuda.app/';
  var POSTS = {
    vomit: [['개', 'interest-20261230-dog-vomiting/', '강아지가 토한 날, 병원 가야 하는 신호']],
    noeat: [['고양이', 'interest-20261230-cat-not-eating/', '고양이가 밥을 안 먹을 때 24시간 기준']],
    lick: [['개', 'interest-20261230-dog-paw-licking/', '겨울 산책 뒤 발을 핥는다면, 현관에서 볼 것'], ['개', 'news-20261223-winter-paw-respiratory/', '눈길 산책 뒤 발이 따갑다면']],
    ear: [['개', 'interest-20261231-dog-ear-scratching-smell-home-care/', '귀를 자꾸 긁고 냄새가 난다면']],
    hide: [['', 'news-20261229-pet-noise-stress-yearend/', '소음에 불안해한다면, 집에서 먼저 바꿀 것']]
  };

  // 원본 질환 24가지의 대표 모습(질환 화면과 같은 내용)
  var BASESIGN = {
    '개': { '치주질환': '심한 입냄새, 붉은 잇몸, 한쪽으로만 씹기', '슬개골 탈구': '한쪽 뒷다리를 들고 깡충 뛰기, 계단 피하기', '아토피 피부염': '발·귀·배를 긁기, 발이 갈색으로 물듦', '외이염': '귀 냄새, 머리 털기, 갈색 분비물', '위장염': '구토와 설사, 기운 없음', '췌장염': '심한 구토, 배 통증, 처짐', '심장병 (이첨판 폐쇄부전)': '밤 마른기침, 산책을 힘들어함, 쉴 때 빠른 호흡', '기관 허탈': '거위 울음 같은 기침, 흥분할 때 심해짐', '추간판 질환 (디스크)': '등과 목 통증, 안으면 비명, 뒷다리 힘 빠짐', '심장사상충': '기침, 운동을 힘들어함, 체중 감소', '비만': '갈비뼈가 안 만져짐, 허리 굴곡 없음', '파보바이러스 장염': '심한 구토, 피 섞인 설사, 급격한 처짐' },
    '고양이': { '하부요로기계 질환 (FLUTD)': '화장실에 자주 감, 힘주기, 혈뇨', '만성 신장병': '물과 소변이 늘어남, 체중 감소, 구토', '갑상선 기능 항진증': '잘 먹는데 살이 빠짐, 밤에 울기', '치주질환·구내염': '입냄새, 침 흘림, 먹다가 비명', '상부 호흡기 감염 (허피스·칼리시)': '재채기, 콧물과 눈곱, 식욕 저하', '비대성 심근증 (HCM)': '쉴 때 빠른 호흡, 입 벌린 호흡, 갑작스러운 뒷다리 마비', '헤어볼과 구토': '털뭉치 구토, 헛구역질', '당뇨병': '물과 소변이 늘어남, 잘 먹는데 살이 빠짐', '스트레스성 방광염': '혈뇨, 화장실 밖 실수, 숨기', '비만': '갈비뼈가 안 만져짐, 점프 피하기', '기생충 (내부·외부)': '무른 변, 가려움, 항문 주변의 흰 조각', '이물 섭취 (실·끈)': '반복되는 구토, 식욕 저하, 처짐' }
  };

  function $(i) { return document.getElementById(i); }
  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; }
  function btn(cls, text, fn) { var b = el('button', cls, text); b.type = 'button'; b.addEventListener('click', fn); return b; }
  function link(cls, text, href) { var a = el('a', cls, text); a.href = href; return a; }
  function each(list, fn) { [].slice.call(list).forEach(fn); }
  function calm() { return window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches; }
  function go(node) { node.scrollIntoView({ block: 'start', behavior: calm() ? 'auto' : 'smooth' }); }
  function pad(n) { return (n < 10 ? '0' : '') + n; }

  function start() {
    var ids = ['stepGate', 'gateList', 'pickSp', 'stepSym', 'symList', 'stepQ', 'qList', 'qGo', 'qProg', 'qTitle', 'stepRes', 'resBox'];
    if (!window.MutationObserver || !ids.every($)) return;
    // 원본은 일반 스크립트라 S(증상)와 st(고른 값)가 전역에 있다.
    var S = window.S, st = window.st;
    if (!S || !st || !st.ans) return;
    document.documentElement.classList.add('pcu');

    /* 1. 단계 이름을 차례대로 (원본은 첫째 다음이 셋째) */
    var spStep = $('pickSp').closest('.step');
    [[$('stepGate'), '1단계 · 응급 확인'], [spStep, '2단계 · 우리 아이'], [$('stepSym'), '3단계 · 증상 고르기'], [$('stepQ'), '4단계 · 질문']].forEach(function (x) {
      var n = x[0] && x[0].querySelector('.step-no'); if (n) n.textContent = x[1];
    });

    /* 2. 응급 확인: 해당 없음 단추 */
    var none = btn('pcu-next', '해당하는 것이 없어요', function () {
      var t = $('stepSym').hidden ? spStep : $('stepSym');
      go(t); var h = t.querySelector('h2'); h.tabIndex = -1; h.focus({ preventScroll: true });
    });
    var gnote = $('stepGate').querySelector('.snote');
    if (gnote) gnote.replaceWith(none); else $('stepGate').appendChild(none);
    $('gateList').addEventListener('change', function () { none.hidden = !!this.querySelector('input:checked'); });

    /* 3. 증상 찾기 */
    var tools = el('div', 'pcu-find'), lab = el('label', null, '증상을 말로 찾기'), inp = el('input'), chips = el('div', 'pcu-chips'), msg = el('p', 'pcu-msg');
    inp.type = 'search'; inp.id = 'pcuFind'; inp.placeholder = '예: 노란 토, 절뚝, 귀 냄새'; inp.autocomplete = 'off'; lab.htmlFor = inp.id;
    chips.setAttribute('role', 'group'); chips.setAttribute('aria-label', '부위로 좁히기');
    msg.setAttribute('role', 'status');
    [lab, inp, chips, msg].forEach(function (n) { tools.appendChild(n); });
    $('symList').before(tools);
    var poison = link('pcu-poison', '먹으면 안 되는 것을 먹었어요', '../poison/');
    $('symList').after(poison);
    var group = '';

    // 그림이 있는 증상은 그림 칸으로 앞에 모으고, 나머지는 글 단추로 뒤에 둔다.
    function picture() {
      var list = $('symList'), T = THUMB[st.sp] || {}, last = null;
      each(list.children, function (b) {
        var f = T[b.getAttribute('data-k')]; if (!f || b.querySelector('img')) return;
        var m = el('img'); m.src = '/assets/family/pet-check/' + f + '.webp'; m.alt = ''; m.width = 640; m.height = 480; m.loading = 'lazy'; m.decoding = 'async';
        m.onerror = function () { m.remove(); b.classList.remove('pcu-tile'); };
        b.insertBefore(m, b.firstChild); b.classList.add('pcu-tile');
        if (last) last.after(b); else list.insertBefore(b, list.firstChild);
        last = b;
      });
    }
    function named(q) {
      if (!D || q.length < 2) return [];
      return D.all(st.sp).filter(function (d) { return d.name.replace(/\s/g, '').indexOf(q) >= 0; });
    }
    function filter() {
      var q = inp.value.replace(/\s/g, ''), shown = 0, ill = named(q);
      each($('symList').children, function (b) {
        var k = b.getAttribute('data-k'), s = S[k]; if (!s) return;
        var hay = (s.name + s.group).replace(/\s/g, ''), ws = (WORDS[k] || '').split(' ');
        var hit = !q || ill.some(function (d) { return d.sym.indexOf(k) >= 0; }) || hay.indexOf(q) >= 0 || ws.some(function (w) { return w && (q.indexOf(w) >= 0 || (q.length > 1 && w.indexOf(q) >= 0)); });
        var ok = hit && (q || !group || s.group === group);
        b.hidden = !ok; if (ok) shown++;
      });
      var first = $('symList').querySelector('.pcu-first'); if (first) first.classList.remove('pcu-first');
      first = $('symList').querySelector('.symbtn:not(.pcu-tile):not([hidden])'); if (first) first.classList.add('pcu-first');
      chips.hidden = !!q;
      poison.classList.toggle('on', POISON.test(q));
      msg.textContent = !q ? '' : ill.length && shown && !POISON.test(q) ? ill[0].name + '에서 흔히 보이는 증상이에요. 지금 보이는 것을 고르세요.' : POISON.test(q) ? '먹은 것이 있다면 아래 먹으면 안 되는 것을 먹었어요를 먼저 누르세요.' :
        shown ? shown + '개를 찾았어요.' : '딱 맞는 증상이 없어요. 검색어를 지우고 목록에서 가장 가까운 것을 고르거나, 병원에 전화하세요.';
    }
    function drawChips() {
      var seen = []; each($('symList').children, function (b) { var s = S[b.getAttribute('data-k')]; if (s && seen.indexOf(s.group) < 0) seen.push(s.group); });
      picture();
      if (seen.indexOf(group) < 0) group = '';
      chips.textContent = '';
      [''].concat(seen).forEach(function (g) {
        var c = btn('pcu-chip', g || '전체', function () { group = g; each(chips.children, function (x) { x.setAttribute('aria-pressed', String(x === c)); }); filter(); });
        c.setAttribute('aria-pressed', String(g === group)); chips.appendChild(c);
      });
      filter();
    }
    inp.addEventListener('input', filter);
    var mo = new MutationObserver(function () { drawChips(); mo.takeRecords(); });
    mo.observe($('symList'), { childList: true });
    if ($('symList').children.length) drawChips();

    /* 4. 질문을 한 번에 하나씩 */
    var bar = el('div', 'pcu-bar'), fill = el('i'), navi = el('div', 'pcu-nav'), alertBox = el('div', 'pcu-now'), at = 0, timer = 0;
    bar.setAttribute('aria-hidden', 'true'); bar.appendChild(fill);
    $('qProg').after(bar);
    alertBox.setAttribute('role', 'status');
    var prev = btn('pcu-prev', '이전', function () { if (at) show(at - 1, true); else { go($('stepSym')); } });
    var next = btn('pcu-next', '다음', function () { if (at < blocks().length - 1) show(at + 1, true); else $('qGo').click(); });
    $('qList').after(alertBox, navi); navi.appendChild(prev); navi.appendChild(next);
    $('qGo').classList.add('pcu-hide');
    function blocks() { return [].slice.call($('qList').querySelectorAll('.qblock')); }
    function level(i) { var o = st.ans[i], q = S[st.sym] && S[st.sym].q[i]; return o === undefined || !q ? '' : q[1][o][1]; }
    function paint() {
      var n = blocks().length, done = st.ans[at] !== undefined, any = Object.keys(st.ans).length;
      $('qProg').textContent = '질문 ' + (at + 1) + ' / ' + n;
      fill.style.width = Math.round((at + 1) / n * 100) + '%';
      prev.textContent = at ? '이전' : '증상 다시 고르기';
      next.textContent = at === n - 1 ? '결과 보기' : done ? '다음' : '잘 모르겠어요';
      next.disabled = at === n - 1 && !any;
      next.classList.toggle('on', !next.disabled && (done || at === n - 1));
      alertBox.textContent = '';
      if (level(at) === 'now') {
        alertBox.appendChild(el('p', null, '이 답은 바로 병원에 가야 하는 신호예요.'));
        alertBox.appendChild(btn('', '지금 결과 보기', function () { $('qGo').click(); }));
        alertBox.scrollIntoView({ block: 'nearest', behavior: calm() ? 'auto' : 'smooth' });
      } else if (next.disabled) alertBox.appendChild(el('p', null, '하나 이상 답해야 결과를 볼 수 있어요.'));
    }
    function show(i, focus) {
      clearTimeout(timer); at = i;
      blocks().forEach(function (b, j) { b.hidden = j !== i; });
      paint();
      if (focus) {
        var h = blocks()[i].querySelector('h3'); h.tabIndex = -1; h.focus({ preventScroll: true });
        if ($('stepQ').getBoundingClientRect().top < 0) go($('stepQ'));
      }
    }
    function decorate() {
      var bs = blocks(); if (!bs.length) return;
      // 참고 그림은 맨 위가 아니라 첫 질문 안에 둔다. 안내 문장은 그림이 있는 질문마다.
      each($('qList').children, function (n) { if (n.classList.contains('pcx')) bs[0].insertBefore(n, bs[0].querySelector('.opts')); });
      var note = $('qList').querySelector(':scope > .pcx-note');
      if (note) { bs.forEach(function (b) { if (b.querySelector('.pcx') && !b.querySelector('.pcx-note')) b.appendChild(note.cloneNode(true)); }); note.remove(); }
      if (bs[0].hasAttribute('data-pcu')) return;
      bs[0].setAttribute('data-pcu', '');
      // 다른 동물에게만 맞는 답은 숨긴다.
      var other = st.sp === '개' ? /^수컷 고양이$/ : /^수컷 개$/;
      each($('qList').querySelectorAll('.opt'), function (o) { if (other.test(o.textContent.trim())) o.hidden = true; });
      $('qTitle').textContent = S[st.sym].name;
      show(0);
    }
    new MutationObserver(decorate).observe($('qList'), { childList: true });
    decorate();
    $('qList').addEventListener('change', function () { paint(); });
    // 손가락·마우스로 고르면 다음 질문으로 넘어간다. 키보드는 화살표로 답을 바꾸므로 넘기지 않는다.
    $('qList').addEventListener('click', function (e) {
      if (!e.target.closest('.opt') || e.target.tagName === 'INPUT' && e.detail === 0) return;
      clearTimeout(timer);
      timer = setTimeout(function () { if (level(at) && level(at) !== 'now' && at < blocks().length - 1) show(at + 1, true); }, 380);
    });

    // 질문을 푸는 동안 떠 있는 단추가 답을 가리지 않게 한다.
    if (window.IntersectionObserver) new IntersectionObserver(function (x) { document.documentElement.classList.toggle('pcu-asking', x[x.length - 1].isIntersecting); }, { rootMargin: '0px 0px -40% 0px' }).observe($('stepQ'));

    /* 5. 결과 */
    var extra = { since: '', memo: '', breath: '' };
    $('symList').addEventListener('click', function () { extra = { since: '', memo: '', breath: '' }; }, true);
    function section(title) { var d = el('div', 'vsec'); d.appendChild(el('h3', null, title)); return d; }

    function gateResult(vb) {
      var picked = $('gateList').querySelectorAll('input:checked'), d = section('출발 전과 이동 중에'), ul = el('ul'), n = 0;
      each(picked, function (x) {
        var t = x.parentNode.textContent;
        FIRST.forEach(function (f) { if (f[0].test(t) && !(f[1].indexOf('피가') === 0 && /소변/.test(t))) { var li = el('li'); li.appendChild(el('strong', null, f[1])); li.appendChild(document.createTextNode(' ' + f[2])); ul.appendChild(li); n++; } });
      });
      if (!n) return;
      d.appendChild(ul);
      d.appendChild(el('p', 'pcu-src', '참고: 미국수의사회(AVMA) 반려동물 응급처치, 영국 왕립수의대(RVC) 열사병 안내, MSD 수의 매뉴얼 보호자용'));
      var first = vb.querySelector('.vsec'); if (first) first.before(d); else vb.appendChild(d);
    }

    function breathTool(update) {
      var d = el('details', 'pcu-breath'), count = 0, left = 0, tick = 0;
      d.appendChild(el('summary', null, '숨 쉬는 횟수 세어 보기 (30초)'));
      d.appendChild(el('p', null, '자거나 가만히 쉴 때 재세요. 가슴이 올라갔다 내려가면 한 번이에요. 시작을 누르고, 한 번 숨 쉴 때마다 큰 단추를 누르세요. 숨쉬기 힘들어하면 재지 말고 바로 병원에 가세요.'));
      var big = btn('pcu-tap', '시작', function () {
        if (left > 0) { count++; big.textContent = count + '번 · ' + left + '초 남음'; return; }
        count = 0; left = 30; out.textContent = ''; big.textContent = '0번 · 30초 남음';
        tick = setInterval(function () {
          if (!big.isConnected) { clearInterval(tick); return; }
          left--;
          if (left > 0) { big.textContent = count + '번 · ' + left + '초 남음'; return; }
          clearInterval(tick); big.textContent = '다시 재기';
          // 끝나는 순간의 누름이 새로 시작되지 않게 잠깐 막는다.
          big.disabled = true; setTimeout(function () { big.disabled = false; }, 1500);
          if (!count) { out.textContent = '누른 횟수가 없어요. 다시 재 주세요.'; return; }
          var m = count * 2; extra.breath = '1분에 ' + m + '회 (쉴 때, 30초 측정)';
          out.textContent = '1분에 ' + m + '회예요. ' + (m > 30 ? '쉴 때 30회를 넘으면 보통보다 빠른 편이에요. 한 번 더 재 보고, 계속 넘으면 위 결과와 상관없이 오늘 병원에 전화하세요.' :
            '개와 고양이는 쉴 때 보통 1분에 15~30회예요. 횟수가 이 안이어도 힘들어 보이면 병원에 전화하세요.');
          update();
        }, 1000);
      });
      var out = el('p', 'pcu-out'); out.setAttribute('role', 'status');
      d.appendChild(big); d.appendChild(out);
      d.appendChild(el('p', 'pcu-src', '참고: VCA 동물병원, 텍사스 A&M 수의대 가정 호흡수 안내'));
      return d;
    }

    // 증상과 이어지는 흔한 질환. 진단이 아니라 병원에서 물어볼 거리로 보여 준다.
    function illness(vb) {
      var list = D ? D.forSymptom(st.sp, st.sym) : []; if (!list.length) return null;
      var d = section('이 증상에 흔한 질환 ' + list.length + '가지'), ul = el('ul', 'pcu-ill');
      d.appendChild(el('p', 'pcu-illnote', '이 중 하나라는 뜻이 아니에요. 함께 보이는 모습을 견주어 보고 병원에서 물어볼 때 쓰세요.'));
      list.forEach(function (x, i) {
        var li = el('li'), a = link('', '', D.url(st.sp, x.name)), full = D.more[st.sp].filter(function (m) { return m[0] === x.name; })[0];
        if (x.img) { var m = el('img'); m.src = '/assets/family/pet-check/' + x.img + '.webp'; m.alt = ''; m.width = 640; m.height = 480; m.loading = 'lazy'; m.onerror = function () { m.remove(); }; a.appendChild(m); }
        var t = el('span', 'pcu-illt'); t.appendChild(el('strong', null, x.name));
        if (x.urgent) t.appendChild(el('small', 'pcu-urgent', '급할 수 있어요'));
        if (full) t.appendChild(el('span', null, full[2].slice(0, 3).join(', ')));
        else if (BASESIGN[st.sp][x.name]) t.appendChild(el('span', null, BASESIGN[st.sp][x.name]));
        a.appendChild(t); li.appendChild(a); li.hidden = i >= 5; ul.appendChild(li);
      });
      d.appendChild(ul);
      if (list.length > 5) {
        var more = btn('pcu-more', '나머지 ' + (list.length - 5) + '가지 더 보기', function () { var f = ul.children[5].querySelector('a'); each(ul.children, function (li) { li.hidden = false; }); more.remove(); f.focus({ preventScroll: true }); });
        d.appendChild(more);
      }
      return d;
    }

    function fullResult(vb) {
      var s = S[st.sym], pre = $('sumText'), old = $('copyBtn'); if (!s || !pre || !old) return;
      var v = vb.closest('.verdict'), worst = v.classList.contains('now') ? 'now' : v.classList.contains('today') ? 'today' : 'watch';
      // 다른 동물에게만 맞는 줄은 뺀다.
      var skip = st.sp === '개' ? /^(수컷 )?고양이[는가]/ : /^개[는가] /;
      each(vb.querySelectorAll('.vsec li'), function (li) {
        if (skip.test(li.textContent)) li.remove();
        else if (st.sp === '개') li.textContent = li.textContent.replace('다른 고양이와', '다른 개와');
      });
      // 답하지 않은 질문
      var miss = s.q.filter(function (q, i) { return st.ans[i] === undefined; });
      if (miss.length && worst !== 'now') {
        var w = el('div', 'pcu-miss');
        w.appendChild(el('p', null, '답하지 않은 질문이 ' + miss.length + '개 있어요. 그 답에 따라 결과가 더 급해질 수 있어요.'));
        w.appendChild(btn('', '마저 답하기', function () {
          for (var i = 0; i < s.q.length; i++) if (st.ans[i] === undefined) break;
          $('stepRes').hidden = true; show(i, false); go($('stepQ')); blocks()[i].querySelector('h3').focus({ preventScroll: true });
        }));
        vb.insertBefore(w, vb.firstChild);
      }
      // 병원 찾기를 결과 바로 아래로
      var calls = vb.querySelector('.callbtns');
      if (calls && worst !== 'watch') {
        if (worst === 'now') { var a = calls.querySelector('.prim'); a.href = 'https://map.naver.com/p/search/' + encodeURIComponent('24시동물병원'); a.textContent = '24시 동물병원 찾기'; }
        vb.insertBefore(calls, vb.firstChild);
      }
      // 병원에 전할 메모
      var sum = pre.closest('.summary'), ill = illness(vb), base = pre.textContent, form = el('div', 'pcu-form');
      form.appendChild(el('h3', null, '병원에 더 알릴 것'));
      var f1 = el('label', null, '언제부터 그랬나요'), i1 = el('input'); i1.type = 'text'; i1.maxLength = 40; i1.placeholder = '예: 오늘 아침 8시쯤'; i1.value = extra.since; f1.appendChild(i1);
      var f2 = el('label', null, '먹은 것, 먹는 약, 앓던 병'), i2 = el('textarea'); i2.rows = 3; i2.maxLength = 200; i2.placeholder = '예: 어제 새 간식을 먹었어요. 심장약을 먹고 있어요.'; i2.value = extra.memo; f2.appendChild(i2);
      form.appendChild(f1); form.appendChild(f2);
      function text() {
        var add = [];
        if (extra.since.trim()) add.push('· 시작: ' + extra.since.trim());
        if (extra.breath) add.push('· 숨 쉬는 횟수: ' + extra.breath);
        if (extra.memo.trim()) add.push('· 참고: ' + extra.memo.trim());
        if (miss.length) add.push('· 답하지 않음: ' + miss.map(function (q) { return q[0]; }).join(', '));
        return add.length ? base.replace('\n· 자가 판단', '\n' + add.join('\n') + '\n· 자가 판단') : base;
      }
      function update() { pre.textContent = text(); saved.textContent = ''; save.disabled = false; }
      i1.addEventListener('input', function () { extra.since = i1.value; update(); });
      i2.addEventListener('input', function () { extra.memo = i2.value; update(); });
      form.appendChild(breathTool(update));
      sum.before(form);
      if (ill && worst !== 'now') form.before(ill);
      // 복사 단추는 원본이 처음 글만 복사하므로 새로 단다.
      var copy = btn('copybtn', '이 내용 복사하기', function () {
        function ok() { copy.textContent = '복사했어요'; setTimeout(function () { copy.textContent = '이 내용 복사하기'; }, 1800); }
        function pick() { var r = document.createRange(); r.selectNodeContents(pre); var g = getSelection(); g.removeAllRanges(); g.addRange(r); var done = false; try { done = document.execCommand('copy'); } catch (e) { /* 아래 안내 */ } if (done) ok(); else saved.textContent = '자동으로 복사되지 않았어요. 선택된 글을 길게 눌러 복사하세요.'; }
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(pre.textContent).then(ok, pick); else pick();
      });
      copy.id = 'copyBtn'; old.replaceWith(copy);
      var row = el('div', 'pcu-row'), saved = el('p', 'pcu-out'); saved.setAttribute('role', 'status');
      if (navigator.share) row.appendChild(btn('', '보내기', function () { navigator.share({ text: pre.textContent }).catch(function () { }); }));
      var P = window.PetStore, pet = P && st.petId && P.all().filter(function (p) { return p.id === st.petId && p.sp === st.sp; })[0];
      var save = btn('', '건강기록에 저장', function () {
        var now = new Date(), cur = P.all().filter(function (p) { return p.id === pet.id; })[0]; if (!cur) return;
        var r = Object.assign({}, cur.records), list = (r.observe || []).slice();
        list.push({ id: 'r' + Date.now() + Math.floor(Math.random() * 1000), title: ('증상 문진: ' + s.name).slice(0, 60), date: now.getFullYear() + '-' + pad(now.getMonth() + 1) + '-' + pad(now.getDate()), memo: ('결과: ' + v.querySelector('.verdict-title').textContent + '\n' + pre.textContent.replace(/^\[.*\]\n/, '').replace(/\n· 자가 판단:.*/, '').replace(/\n{2,}/g, '\n')).slice(0, 400) });
        r.observe = list;
        if (!P.update(pet.id, { records: r })) { saved.textContent = P.writeMessage('저장하지 못했어요. 내용을 복사해 두세요.'); return; }
        save.disabled = true; saved.textContent = (pet.name || '아이') + ' 건강기록의 생활 관찰에 저장했어요. 이 기기에만 저장돼요.';
      });
      if (pet) row.appendChild(save);
      else if (P) row.appendChild(link('', '아이 등록하고 기록 남기기', '../my/'));
      row.appendChild(btn('', '다른 증상도 확인', function () { go($('stepSym')); var h = $('stepSym').querySelector('h2'); h.tabIndex = -1; h.focus({ preventScroll: true }); }));
      sum.after(row, saved);
      if (ill && worst === 'now') saved.after(ill);
      if (miss.length) pre.textContent = text();
      // 급하지 않을 때만 읽을거리
      var posts = worst === 'now' ? [] : (POSTS[st.sym] || []).filter(function (p) { return !p[0] || p[0] === st.sp; });
      if (posts.length) {
        var d = section('함께 읽을 글'), ul = el('ul', 'pcu-posts');
        posts.forEach(function (p) { var li = el('li'); li.appendChild(link('', p[2], B + p[1])); ul.appendChild(li); });
        d.appendChild(ul); saved.after(d);
      }
      vb.appendChild(el('p', 'pcu-src', VET_TEL_NOTE));
    }

    function result() {
      var vb = $('resBox').querySelector('.vb'); if (!vb || vb.hasAttribute('data-pcu')) return;
      vb.setAttribute('data-pcu', '');
      if (st.gate) gateResult(vb); else fullResult(vb);
    }
    new MutationObserver(function () { try { result(); } catch (e) { /* 원본 결과는 그대로 보인다 */ } }).observe($('resBox'), { childList: true });
    result();
  }
  function safe() { try { start(); } catch (e) { document.documentElement.classList.remove('pcu'); each(document.querySelectorAll('#qList .qblock'), function (b) { b.hidden = false; }); } }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', safe); else safe();
})();
