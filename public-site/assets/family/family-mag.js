/* 패밀리 홈의 '매거진' 구역: 라인별 블로그의 공개 글 3편을 불러온다.
   불러오지 못하면 구역 자체를 만들지 않으므로 기존 화면은 그대로 남는다. */
(function () {
  var LINES = {
    care: { title: '가족의 건강을 매일, 다르게.', blog: 'https://careblog.apuda.app', after: '.quick-section', cls: 'mag care-shell' },
    pet: { title: '반려동물과 함께하는 더 건강한 하루', blog: 'https://petblog.apuda.app', after: '#pet-care, #pet-channels', cls: 'mag' },
    farm: { title: '가족이 함께 지키는 건강한 농장', blog: 'https://farmblog.apuda.app', after: '.hero ~ section', cls: 'mag' }
  };
  var line = document.documentElement.getAttribute('data-apuda-line');
  var conf = LINES[line];
  var anchor = conf && document.querySelector(conf.after);
  if (!anchor || document.getElementById('apuda-mag') || !window.fetch) return;

  function text(html) {
    return (new DOMParser().parseFromString(String(html || ''), 'text/html').body.textContent || '').replace(/\s+/g, ' ').trim();
  }
  function own(url) { return typeof url === 'string' && url.indexOf(conf.blog + '/') === 0 ? url : ''; }
  function el(tag, cls, value) {
    var node = document.createElement(tag);
    if (cls) node.className = cls;
    if (value) node.textContent = value;
    return node;
  }
  function link(href, label) { var a = el('a', '', label); a.href = href; return a; }
  function card(post) {
    var url = own(post.link), title = text(post.title && post.title.rendered);
    if (!url || !title) return null;
    var a = el('a', 'mag-post');
    a.href = url;
    var media = post._embedded && post._embedded['wp:featuredmedia'];
    var src = own(media && media[0] && media[0].source_url);
    if (src) {
      var img = el('img');
      img.alt = ''; img.loading = 'lazy'; img.decoding = 'async'; img.width = 1200; img.height = 675; img.src = src;
      img.onerror = function () { img.remove(); };
      a.appendChild(img);
    }
    a.appendChild(el('span', 'badge', /^news-/.test(post.slug || '') ? '뉴스 풀이' : '생활 정보'));
    a.appendChild(el('strong', '', title));
    var day = String(post.date || '').slice(0, 10);
    if (/^\d{4}-\d\d-\d\d$/.test(day)) {
      var time = el('time', '', day.replace(/-/g, '.'));
      time.dateTime = day;
      a.appendChild(time);
    }
    var summary = text(post.excerpt && post.excerpt.rendered).replace(/^ApuDa\.\w+ · \S+ \S+ /, '').replace(/\s*\[(…|\.\.\.)\]$/, '…');
    if (summary) a.appendChild(el('p', '', summary));
    return a;
  }

  var ctl = window.AbortController ? new AbortController() : null;
  var timer = setTimeout(function () { if (ctl) ctl.abort(); }, 8000);
  fetch(conf.blog + '/wp-json/wp/v2/posts?per_page=3&_embed=wp:featuredmedia&_fields=slug,date,link,title,excerpt,_links,_embedded',
    { credentials: 'omit', signal: ctl ? ctl.signal : undefined })
    .then(function (res) { if (!res.ok) throw new Error(res.status); return res.json(); })
    .then(function (posts) {
      var cards = (Array.isArray(posts) ? posts : []).map(card).filter(Boolean);
      if (!cards.length) return;
      var section = el('section', conf.cls);
      section.id = 'apuda-mag';
      section.setAttribute('aria-labelledby', 'apuda-mag-title');
      var head = el('div', 'mag-head'), h2 = el('h2', '', conf.title), nav = el('nav');
      h2.id = 'apuda-mag-title';
      nav.setAttribute('aria-label', '매거진 더 보기');
      nav.appendChild(link(conf.blog + '/#latest', '매거진 글 전체'));
      nav.appendChild(link(conf.blog + '/#news', '최신 뉴스'));
      head.appendChild(h2); head.appendChild(nav);
      var grid = el('div', 'mag-grid');
      cards.forEach(function (c) { grid.appendChild(c); });
      section.appendChild(head); section.appendChild(grid);
      anchor.parentNode.insertBefore(section, anchor.nextSibling);
    })
    .catch(function () {})
    .then(function () { clearTimeout(timer); });
})();
