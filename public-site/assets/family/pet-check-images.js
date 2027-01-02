/* ApuDa.pet 증상 문진(/pet/check/)에 참고 이미지를 더한다.
   원본 사이트(apuda-pet)와 판정 로직은 그대로 두고, 질문 화면에 그림만 얹는다. 실패하면 아무것도 바꾸지 않는다. */
(function () {
  'use strict';
  var BASE = '/assets/family/pet-check/';
  // 증상 → 동물 → [붙일 질문(정규식, 없으면 맨 위), [[파일, 설명], ...]]
  var both = {
    vomit: [[/무엇을 토/, [['vomit-foam', '흰 거품'], ['vomit-yellow', '노란 물'], ['vomit-blood', '피가 섞인 것'], ['vomit-coffee', '커피 찌꺼기 같은 것']]]],
    skin: [[/피부 상태/, [['skin-red', '털이 빠지고 붉고 각질이 있는 피부']]]]
  };
  var MAP = {
    '개': {
      vomit: both.vomit,
      noeat: [[null, [['dog-noeat', '밥그릇 앞에서 돌아서요']]]],
      lethargy: [[null, [['dog-lethargy', '불러도 누워만 있어요']]]],
      limp: [[null, [['dog-limp', '한 발을 들고 있어요'], ['paw-cracked', '발바닥이 갈라졌는지 살펴보세요']]]],
      skin: [[/피부 상태/, [['skin-part', '털을 벌려 살펴보세요'], both.skin[0][1][0]]]],
      lick: [[null, [['dog-lick', '발을 자꾸 핥아요']]], [/발 상태/, [['paw-red', '붉고, 털이 침에 물든 발']]], [/발가락 사이/, [['paw-thorn', '발가락 사이에 가시가 박힌 모습']]]],
      drink: [[null, [['dog-drink', '물그릇을 자주 비워요']]]],
      diarrhea: [[null, [['dog-upset', '속이 불편해 엎드려 있어요']]]],
      eye: [[/어떤 상태/, [['dog-eye', '눈이 붉고 눈곱이 끼어요']]]],
      ear: [[/귀 안이/, [['dog-ear', '귀 안이 붉고 갈색 귀지가 있어요']]]],
      mouth: [[/잇몸 상태/, [['dog-gum', '잇몸이 붉고 치석이 끼었어요']]]],
      sneeze: [[/콧물은/, [['dog-nose', '맑은 콧물']]]],
      bloat: [[null, [['dog-belly', '옆에서 배를 살펴보세요']]]]
    },
    '고양이': {
      vomit: both.vomit,
      noeat: [[null, [['cat-noeat', '밥그릇 앞에서 먹지 않아요']]], [/다른 증상/, [['cat-face', '평소 귀와 코 색'], ['cat-yellow', '귀와 코가 노랗게 보여요. 병원에 바로 연락하세요']]]],
      lethargy: [[null, [['cat-lethargy', '몸을 웅크리고 움직이지 않아요']]]],
      breath: [[/어떻게 숨/, [['cat-breath', '목을 빼고 입을 벌려 숨 쉬어요']]]],
      pee: [[null, [['cat-litter', '화장실에서 힘만 줘요']]]],
      constip: [[null, [['cat-litter', '화장실에서 힘만 줘요. 소변은 나오는지 꼭 확인하세요']]]],
      eye: [[/어떤 상태/, [['cat-eye', '평소의 맑은 눈. 양쪽을 견주어 보세요']]]],
      skin: both.skin
    }
  };
  var CSS = '.pcx{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:12px;margin:0 0 14px;padding:0;max-width:640px}' +
    '.pcx[data-n="1"]{max-width:300px}.pcx figure{margin:0}' +
    '.pcx img{display:block;width:100%;height:auto;aspect-ratio:4/3;object-fit:cover;border-radius:8px;border:1px solid #d9d2c8;background:#fff}' +
    '.pcx figcaption{margin-top:6px;font-size:.94em;line-height:1.5;color:#1c1a17;word-break:keep-all}' +
    '.pcx-note{margin:0 0 18px;font-size:.88em;line-height:1.6;color:#57504a;word-break:keep-all}';

  function box(items) {
    var d = document.createElement('div');
    d.className = 'pcx'; d.setAttribute('data-n', items.length);
    items.forEach(function (it) {
      var f = document.createElement('figure'), i = document.createElement('img'), c = document.createElement('figcaption');
      i.src = BASE + it[0] + '.webp'; i.alt = ''; i.width = 640; i.height = 480; i.loading = 'lazy'; i.decoding = 'async';
      i.onerror = function () { f.remove(); if (!d.children.length) d.remove(); };
      c.textContent = it[1]; f.appendChild(i); f.appendChild(c); d.appendChild(f);
    });
    return d;
  }

  function draw() {
    var list = document.getElementById('qList');
    if (!list || !list.querySelector('.qblock') || list.querySelector('.pcx-note')) return;
    var sp = document.querySelector('#pickSp button[aria-pressed="true"]'), sym = document.querySelector('#symList .symbtn[aria-pressed="true"]');
    var rows = sp && sym && MAP[sp.getAttribute('data-s')] && MAP[sp.getAttribute('data-s')][sym.getAttribute('data-k')];
    if (!rows) return;
    var qs = [].slice.call(list.querySelectorAll('.qblock')), put = 0;
    rows.forEach(function (r) {
      if (!r[0]) { list.insertBefore(box(r[1]), list.firstChild); put++; return; }
      var q = qs.filter(function (b) { var h = b.querySelector('h3'); return h && r[0].test(h.textContent); })[0];
      if (q) { q.insertBefore(box(r[1]), q.querySelector('.opts')); put++; }
    });
    if (!put) return;
    var n = document.createElement('p');
    n.className = 'pcx-note';
    n.textContent = '그림은 이해를 돕기 위해 AI로 만든 것이라 우리 아이의 모습과 다를 수 있어요. 그림과 달라도 걱정되면 동물병원에 연락하세요.';
    list.appendChild(n);
  }

  function start() {
    var list = document.getElementById('qList');
    if (!list || !window.MutationObserver) return;
    var s = document.createElement('style'); s.textContent = CSS; document.head.appendChild(s);
    new MutationObserver(function () { try { draw(); } catch (e) { /* 문진은 그대로 쓸 수 있게 둔다 */ } }).observe(list, { childList: true });
    try { draw(); } catch (e) { /* 위와 같음 */ }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
