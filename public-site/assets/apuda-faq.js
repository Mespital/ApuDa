(function (global) {
  'use strict';
  var catalog = global.ApuDaFirst30Catalog;
  var books = catalog ? catalog.books.filter(function (book) { return book.hasFaq; }) : [];
  var params = new URLSearchParams(location.search);
  var entrySources = params.getAll('from');
  var fromFamily = entrySources.length === 1 && entrySources[0] === 'family';
  var familyNav = document.getElementById('faq-family-return');
  if (familyNav && fromFamily) familyNav.hidden = false;
  var cancerParams = params.getAll('cancer');
  var ambiguousCancer = cancerParams.length > 1;
  var requested = cancerParams.length === 1 ? cancerParams[0] : null;
  var hasQuestionLink = /^#q\d+$/.test(location.hash);
  var missingSharedCancer = hasQuestionLink && cancerParams.length === 0;
  var chooseCancer = ambiguousCancer || (requested === null && (fromFamily || missingSharedCancer));
  var book = chooseCancer ? null : (catalog && catalog.get(requested == null ? 'breast' : requested));
  function cancerQuery(slug) {
    return '?cancer=' + encodeURIComponent(slug) + (fromFamily ? '&from=family' : '');
  }
  var items = [], sources = {}, groups = [], group = -1, term = '', timer;
  var root = document.getElementById('faq');
  var groupRoot = document.getElementById('groups');
  var query = document.getElementById('q');
  var count = document.getElementById('count');
  var categories = [['diagnosis', '진단·검사'], ['treatment', '치료 선택'], ['care', '치료 중 관리'], ['followup', '생활·추적']];
  var legacyGroups = [[1, 20, '증상·검사·치료'], [21, 40, '치료 후 생활'], [41, 60, '검진·위험요인·장기 관리'], [61, 80, '병기·치료 결정·결과지'], [81, 100, '부작용·비용·돌봄']];

  function esc(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (character) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[character];
    });
  }
  function https(value) {
    try { return new URL(value).protocol === 'https:'; } catch (ignore) { return false; }
  }
  function faqSearchText(value) {
    // Only normalize spacing in a small set of unambiguous test/treatment terms.
    return String(value).toLocaleLowerCase('ko').replace(
      /(?:조직|혈액|유전자|ct|mri)\s+검사|(?:항암|방사선)\s+치료/g,
      function (term) { return term.replace(/\s+/g, ''); }
    );
  }
  function faqSearchWords(value) {
    return faqSearchText(value).split(/\s+/).filter(Boolean);
  }
  function faqHighlightWord(word) {
    if (/^(?:(?:조직|혈액|유전자|ct|mri)검사|(?:항암|방사선)치료)$/.test(word)) {
      return word.replace(/(검사|치료)$/, '\\s*$1');
    }
    return word.replace(/[.*+?^$(){}|[\]\\]/g, function (character) { return '\\' + character; });
  }
  function highlight(value) {
    var text = String(value), words = faqSearchWords(term);
    if (!words.length) return esc(text);
    var pattern = words.map(faqHighlightWord).join('|');
    return text.split(new RegExp('(' + pattern + ')', 'gi')).map(function (part, index) {
      return index % 2 ? '<mark>' + esc(part) + '</mark>' : esc(part);
    }).join('');
  }
  function selectedGroup(item) {
    if (group < 0) return true;
    var selected = groups[group];
    return selected.key ? item.category === selected.key : item.n >= selected.start && item.n <= selected.end;
  }
  function reviewInfo(item) {
    var review = item.review || {};
    var refs = (review.sourceRefs || []).filter(function (id) { return sources[id] && https(sources[id].url); });
    var publicScope = /AI\s*초안|검토\s*대기|실제 전문의|승인\s*대기/.test(review.scope || '') ? '' : (review.scope || '');
    var badge = review.clinicalApproval === 'approved' ? '전문의 검토 완료' :
      review.aiCheck === 'legacy-text-not-rechecked' ? '이전 원고 · 출처 보강 예정 · 전문의 검토 전' :
      (review.aiCheck === 'ai-editorial-draft-not-independently-reviewed' || review.aiCheck === 'ai-medical-safety-prechecked-20261108') ? 'AI 정리 초안 · 전문의 검토 전' :
      '';
    return (badge ? '<p class="rv-badge" style="display:inline-block;margin:12px 0 4px;padding:3px 10px;border-radius:999px;font-size:14px;font-weight:650;background:#eef3f8;color:#24506e">검토 상태: ' + esc(badge) + '</p>' : '') +
      '<details class="src"><summary>근거·출처</summary>' +
      (publicScope ? '<p>' + esc(publicScope) + '</p>' : '') +
      '<p>개정 버전 ' + esc(review.version || '') + '</p>' +
      (refs.length ? '<ul>' + refs.map(function (id) {
        var source = sources[id];
        return '<li><a href="' + esc(source.url) + '" target="_blank" rel="noopener noreferrer">' + esc(source.title) + ' <span class="faq-new-tab">(새 탭)</span></a><br>' + esc(source.scope) + ' · 확인 ' + esc(source.checkedAt) + '</li>';
      }).join('') + '</ul>' : '<p>이 문항에는 개별 출처 링크가 없습니다. 중요한 진료 판단은 담당 의료진과 확인하세요.</p>') + '</details>';
  }
  function questionLink(slug, number) {
    if (!/^[a-z][a-z0-9-]*$/.test(slug) || !Number.isSafeInteger(number) || number < 1) return '';
    var url = new URL('/library/faq/', 'https://apuda.app');
    url.searchParams.set('cancer', slug);
    url.hash = 'q' + number;
    return url.href;
  }
  function copyQuestionLink(button) {
    var article = button.closest('.q');
    var url = questionLink(book.slug, Number(article.id.slice(1)));
    if (!url) return;
    var status = article.querySelector('.faq-share-status');
    var manual = article.querySelector('.faq-share-manual');
    var field = manual.querySelector('input');
    function showManual() {
      if (!article.isConnected || !article.classList.contains('on')) return;
      field.value = url;
      manual.hidden = false;
      status.textContent = '자동 복사가 안 됐어요. 아래 주소를 직접 복사할 수 있어요.';
      field.focus();
      field.select();
    }
    status.textContent = '';
    try {
      if (!navigator.clipboard || typeof navigator.clipboard.writeText !== 'function') return showManual();
      Promise.resolve(navigator.clipboard.writeText(url)).then(function () {
        if (!article.isConnected || !article.classList.contains('on')) return;
        manual.hidden = true;
        status.textContent = '질문 링크를 복사했어요.';
      }, showManual);
    } catch (error) {
      showManual();
    }
  }
  function faqSearchResults(questions, words, inGroup) {
    var matches = !words.length ? questions : questions.filter(function (item) {
      var haystack = faqSearchText(item.q) + ' ' + faqSearchText(item.a);
      return words.every(function (word) { return haystack.indexOf(word) >= 0; });
    });
    var visible = matches.filter(inGroup);
    return { visible: visible, otherCount: visible.length || !words.length ? 0 : matches.length };
  }
  function draw() {
    if (!items.length) return;
    var words = faqSearchWords(term);
    var results = faqSearchResults(items, words, selectedGroup);
    var filtered = results.visible;
    count.textContent = (term ? '“' + term + '” 검색 결과 ' : '') + filtered.length + '개 질문 / 전체 ' + items.length + '개' + (group >= 0 ? ' · ' + groups[group].label : '');
    if (!filtered.length) {
      var help = results.otherCount
        ? '선택한 분류에는 없지만, 다른 분류에 질문 ' + results.otherCount + '개가 있어요.'
        : '이 암종에서는 검색어와 일치하는 질문을 찾지 못했어요. 더 짧거나 다른 말로 검색해 보세요.';
      var widen = results.otherCount
        ? '<button type="button" class="btn primary" id="widenFaqSearch">다른 분류에서도 찾기</button>' : '';
      root.innerHTML = '<div class="empty faq-search-empty">' + help +
        widen + '<button type="button" class="btn" id="clearFaqSearch">검색어 지우기</button></div>';
      return;
    }
    var expanded = words.length > 0 && filtered.length <= 5;
    root.innerHTML = filtered.map(function (item) {
      return '<article class="q' + (expanded ? ' on' : '') + '" id="q' + item.n + '"><button type="button" aria-expanded="' + (expanded ? 'true' : 'false') + '" aria-controls="answer' + item.n + '"><span class="num">' + item.n + '</span><span class="qt">' + highlight(item.q) + '</span><span class="chev" aria-hidden="true">›</span></button><div class="answer" id="answer' + item.n + '">' + highlight(item.a) + reviewInfo(item) + '<div class="faq-answer-actions"><button type="button" class="faq-answer-close" aria-controls="answer' + item.n + '">답변 닫고 질문으로 돌아가기 ↑</button><button type="button" class="faq-answer-share">이 질문 링크 복사</button></div><p class="faq-share-status" role="status"></p><label class="faq-share-manual" hidden>복사할 질문 링크<input type="text" readonly dir="ltr" spellcheck="false"></label></div></article>';
    }).join('');
  }
  function renderGroups() {
    groupRoot.innerHTML = '<button type="button" class="on" aria-pressed="true" data-g="-1">전체 ' + items.length + '</button>' + groups.map(function (definition, index) {
      return '<button type="button" aria-pressed="false" data-g="' + index + '">' + esc(definition.label) + '</button>';
    }).join('');
  }
  function selectGroup(nextGroup) {
    group = nextGroup;
    groupRoot.querySelectorAll('button').forEach(function (control) {
      var selected = Number(control.dataset.g) === group;
      control.classList.toggle('on', selected);
      control.setAttribute('aria-pressed', String(selected));
    });
    draw();
  }
  function clearSearch() {
    clearTimeout(timer);
    query.value = ''; term = '';
    draw(); query.focus();
  }
  var incomingQuestionHash = hasQuestionLink ? location.hash : '';
  var linkNotice = document.getElementById('faq-link-notice');
  var recoverButton = document.getElementById('faq-link-recover');
  if (recoverButton) recoverButton.addEventListener('click', function () {
    linkNotice.hidden = true;
    if (history.replaceState) history.replaceState(null, '', location.pathname + location.search);
    query.focus();
  });
  var readerInteracted = false;
  var arrivalEvents = ['pointerdown', 'keydown', 'wheel', 'touchmove'];
  function markArrivalInteraction() {
    readerInteracted = true;
    stopArrivalTracking();
  }
  function stopArrivalTracking() {
    arrivalEvents.forEach(function (name) { global.removeEventListener(name, markArrivalInteraction); });
  }
  if (incomingQuestionHash) {
    arrivalEvents.forEach(function (name) { global.addEventListener(name, markArrivalInteraction, { passive: true }); });
  }
  function findQuestionForHash(hash, questions) {
    if (!/^#q\d+$/.test(hash)) return null;
    return questions.find(function (item) { return hash === '#q' + item.n; }) || null;
  }
  function openHash() {
    stopArrivalTracking();
    if (!items.length) return;
    var hash = location.hash;
    linkNotice.hidden = true;
    if (!/^#q\d+$/.test(hash)) return;
    var shouldFocus = !readerInteracted && hash === incomingQuestionHash && document.activeElement === document.body;
    var item = findQuestionForHash(hash, items);
    if (!item) {
      var notice = linkNotice;
      notice.hidden = false;
      if (shouldFocus) {
        notice.focus({ preventScroll: true });
        notice.scrollIntoView({ block: 'center' });
      }
      return;
    }
    var article = document.getElementById('q' + item.n);
    if (!article) return; // A reader may have filtered it out while data loaded.
    var heading = article.querySelector(':scope > button');
    article.classList.add('on');
    heading.setAttribute('aria-expanded', 'true');
    if (shouldFocus) {
      heading.focus({ preventScroll: true });
      article.scrollIntoView({ block: 'start' });
    }
  }
  function visitQuestions(list, name, fromMini) {
    if (!Array.isArray(list) || !list.length) return;
    document.getElementById('askIntro').textContent = name + ' 진료를 준비하는 질문입니다. 한 번에 3개씩 골라 가져가세요.';
    document.getElementById('ask').innerHTML = list.map(function (question) {
      var text = String(question).replace(/^\s*(?:\d+[.)·]?\s+|[①-⑳]\s*)/, '');
      return '<li>' + esc(text) + '</li>';
    }).join('');
    document.getElementById('links').innerHTML =
      (fromMini ? '<a href="/library/mini/?cancer=' + book.slug + '">MINI 미리보기</a><a href="/library/treatment-map/?cancer=' + book.slug + '">🗺️ 치료결정 지도</a>' : '') + '<a href="/note/">📝 암환자 노트</a>';
    document.getElementById('askSec').hidden = false;
  }
  document.getElementById('cancers').innerHTML = books.map(function (entry) {
    return '<a href="' + esc(cancerQuery(entry.slug)) + '"' + (book && entry.slug === book.slug ? ' class="on" aria-current="page"' : '') + '>' + esc(entry.name) + '</a>';
  }).join('');
  if (book && book.hasFaq && /^\/library\/first30\/books\/\d{2}$/.test(book.href)) {
    var guideLink = document.getElementById('faq-guide-link');
    if (guideLink) {
      guideLink.href = book.href;
      guideLink.textContent = '📖 ' + book.name + ' 첫 30일 안내서 읽기';
      document.getElementById('faq-guide-links').hidden = false;
    }
  }
  var chooser = document.getElementById('cancerSelect');
  chooser.innerHTML = '<option value="">암종을 선택하세요</option>' + books.map(function (entry) {
    return '<option value="' + entry.slug + '"' + (book && entry.slug === book.slug ? ' selected' : '') + '>' + esc(entry.name) + (entry.faqCount ? ' · ' + entry.faqCount + '문항' : '') + '</option>';
  }).join('');
  chooser.addEventListener('change', function () { if (catalog.get(chooser.value)) location.href = cancerQuery(chooser.value); });
  if (!book || !book.hasFaq) {
    document.getElementById('title').textContent = chooseCancer ? '암종별 FAQ' : '암종을 확인해 주세요';
    document.getElementById('lead').textContent = ambiguousCancer ? '공유 링크에 암종이 여러 번 지정돼 있어요. 아래에서 원하는 암종을 하나 선택해 주세요.' : chooseCancer ? (missingSharedCancer ? '공유 링크에 암종이 없어요. 암종을 선택한 뒤 질문을 다시 찾아주세요.' : '암종을 고르면 해당 질문과 답변을 볼 수 있어요.') : '요청한 암종의 FAQ를 찾을 수 없습니다. 위 목록에서 알맞은 암종을 선택하세요.';
    document.getElementById('edition').textContent = '암종 선택 필요';
    document.getElementById('tools').hidden = true;
    root.innerHTML = '<div class="empty">위 목록에서 진단받은 암종을 선택해 주세요.</div>';
    stopArrivalTracking();
    return;
  }
  document.getElementById('title').textContent = book.name + ' FAQ';
  var questionsHeading = document.getElementById('faq-questions');
  var jumpToQuestions = document.querySelector('.faq-jump');
  if (questionsHeading) {
    questionsHeading.textContent = book.name + ' 질문 찾아보기';
    questionsHeading.hidden = false;
  }
  if (jumpToQuestions) jumpToQuestions.hidden = false;
  if (global.ApuDaCancerVideos) document.getElementById('cancerVideos').innerHTML = global.ApuDaCancerVideos.html(book.slug, { heading: 2 });
  groupRoot.addEventListener('click', function (event) {
    var button = event.target.closest('button'); if (!button) return;
    selectGroup(Number(button.dataset.g));
  });
  query.addEventListener('input', function () { clearTimeout(timer); timer = setTimeout(function () { term = query.value.trim(); draw(); }, 120); });
  function closeAnswer(article, returnToQuestion) {
    var heading = article.querySelector(':scope > button');
    article.classList.remove('on');
    heading.setAttribute('aria-expanded', 'false');
    if (history.replaceState && location.hash === '#' + article.id) history.replaceState(null, '', location.pathname + location.search);
    if (returnToQuestion) {
      heading.focus({ preventScroll: true });
      article.scrollIntoView({ block: 'start' });
    }
  }
  root.addEventListener('click', function (event) {
    if (event.target.id === 'clearFaqSearch') { clearSearch(); return; }
    if (event.target.id === 'widenFaqSearch') {
      clearTimeout(timer);
      term = query.value.trim();
      selectGroup(-1);
      count.focus();
      return;
    }
    if (event.target.id === 'retryFaq') { location.reload(); return; }
    var share = event.target.closest('.faq-answer-share');
    if (share) { copyQuestionLink(share); return; }
    var close = event.target.closest('.faq-answer-close');
    if (close) { closeAnswer(close.closest('.q'), true); return; }
    var button = event.target.closest('.q > button'); if (!button) return;
    var article = button.parentNode;
    if (article.classList.contains('on')) { closeAnswer(article, false); return; }
    article.classList.add('on');
    button.setAttribute('aria-expanded', 'true');
    linkNotice.hidden = true;
    if (history.replaceState) history.replaceState(null, '', '#' + article.id);
  });
  fetch('./data/' + book.slug + '.json', { cache: 'no-store' }).then(function (response) {
    if (!response.ok) throw new Error('faq-unavailable'); return response.json();
  }).then(function (data) {
    if (data.slug !== book.slug || !Array.isArray(data.items) || !data.items.length || (book.faqCount && data.items.length !== book.faqCount) || data.items.some(function (item) { return !Number.isInteger(item.n) || typeof item.q !== 'string' || typeof item.a !== 'string'; })) throw new Error('faq-identity-mismatch');
    items = data.items; sources = data.sources || {};
    groups = data.reviewMode ? categories.map(function (category) { return { key: category[0], label: category[1] }; }).filter(function (definition) { return items.some(function (item) { return item.category === definition.key; }); }) : legacyGroups.map(function (definition) { return { start: definition[0], end: definition[1], label: definition[0] + '–' + definition[1] + ' ' + definition[2] }; });
    document.title = 'ApuDa ' + data.name + ' FAQ ' + items.length + ' — 자주 묻는 질문';
    document.getElementById('title').textContent = data.name + ' FAQ ' + items.length;
    document.getElementById('lead').textContent = data.reviewMode || data.additionalDraftCount ? '진단 후 첫 30일에 확인할 핵심 질문 ' + items.length + '개입니다. 진단·검사, 치료 선택, 치료 중 관리, 생활·추적 순서로 찾아보세요.' : '환자·보호자를 위한 기존 FAQ ' + items.length + '문항입니다. 증상·검사부터 치료, 생활, 비용·돌봄까지 찾아보세요.';
    document.getElementById('edition').textContent = (data.updated || '') + ' · ' + '출처를 첨부한 환자교육용 참고정보';
    document.getElementById('faqFooter').innerHTML = '이 FAQ는 환자교육용 참고정보로, 국내 약제 허가·급여와 개인별 치료를 보증하지 않습니다. 진단·치료·약 복용은 담당 의료진과 결정하세요. 각 문항의 「근거·출처」에서 자료와 확인일을 확인할 수 있습니다. <a href="/library/review/?cancer=' + encodeURIComponent(book.slug) + '">자료 출처·검토 범위</a>';
    clearTimeout(timer);
    term = query.value.trim();
    renderGroups(); draw(); openHash();
    if (!book.hasMini) visitQuestions(data.questionsForVisit, data.name, false);
  }).catch(function () {
    stopArrivalTracking();
    document.getElementById('edition').textContent = '자료를 불러오지 못했습니다';
    root.innerHTML = '<div class="empty">이 암종의 FAQ를 불러오지 못했어요. 인터넷 연결을 확인한 뒤 <button type="button" class="btn" id="retryFaq">새로고침</button></div>';
  });
  if (book.hasMini) fetch('../mini/data/' + book.slug + '.json', { cache: 'no-store' }).then(function (response) {
    if (!response.ok) throw new Error('mini-unavailable'); return response.json();
  }).then(function (data) { if (data.slug === book.slug) visitQuestions(data.faq, data.name, true); }).catch(function () {});
  global.addEventListener('hashchange', openHash);
})(window);
