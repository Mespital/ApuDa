// ApuDa 길잡이 자동 삽입 — apuda.app을 거쳐 열리는 외부 앱(/care, /pet, /farm, /support, /risk, /checkup)에
// 원본 사이트를 고치지 않고 </body> 앞에 길잡이 스크립트를 넣는다. 실패하면 원본 그대로 돌려준다.
const CTX = { care: 'care', pet: 'pet', farm: 'farm', support: 'support', risk: 'cancercheck', checkup: 'checkup' };

// Only these public tools are linked directly from the family directory.
const FAMILY_DESTINATIONS = {
  '/care': '/family/', '/pet': '/family/', '/farm': '/family/',
  '/care/vaccine': '/family/#care',
  '/care/disease': '/family/#care',
  '/pet/disease': '/family/#pet',
  '/pet/poison': '/family/#pet',
  '/farm/outbreak': '/family/#farm',
  '/farm/report': '/family/#farm'
};
const FAMILY_STYLE = '<link rel="stylesheet" href="/assets/apuda-family-return.css?v=20261206">';

function addFamilyReturn(html, pathname) {
  const destination = FAMILY_DESTINATIONS[pathname.replace(/\/$/, '')];
  if (!destination || html.includes('id="apuda-family-return"') ||
      /<a\s[^>]*\bhref\s*=\s*(['"])(?:https:\/\/apuda\.app)?\/family\/?(?:#[\w-]+)?\1/i.test(html)) return html;
  if (!/<\/head>/i.test(html) || !/<body\b[^>]*>/i.test(html)) return html;
  const label = destination.includes('#') ? '패밀리 목록으로 돌아가기' : '아프다 패밀리 전체 보기';
  const link = `<nav class="apuda-family-return" id="apuda-family-return" aria-label="아프다 패밀리"><a href="${destination}"><span aria-hidden="true">‹</span>${label}</a></nav>`;
  return html.replace(/<\/head>/i, end => FAMILY_STYLE + end)
    .replace(/<body\b[^>]*>/i, start => start + link);
}

// 패밀리 공통 화면(2026-12-26): 라인 표시 + 공통 스타일 + 위쪽 패밀리 줄. 원본 사이트는 그대로 둔다.
const FAMILY_LINES = [['cancer', '/', '암 정보'], ['care', '/care/', '일상 건강'], ['memory', '/memory/', '기억돌봄'], ['pet', '/pet/', '반려동물'], ['farm', '/farm/', '축산']];
const FAMILY_UI = '<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Noto+Serif+KR:wght@900&display=swap"><link rel="stylesheet" href="/assets/family/family-ui.css?v=20270102">';
const FAMILY_MAG = '<script src="/assets/family/family-mag.js?v=20270102" defer></script>';

function addFamilyUi(html, line, home) {
  if (!['care', 'pet', 'farm'].includes(line) || html.includes('id="apuda-fam"')) return html;
  if (!/<html\b[^>]*>/i.test(html) || !/<\/head>/i.test(html) || !/<body\b[^>]*>/i.test(html)) return html;
  const items = FAMILY_LINES.map(([id, href, name]) =>
    `<li><a href="${href}"${id === line ? ' aria-current="true"' : ''}>${name}</a></li>`).join('');
  const bar = `<nav class="apuda-fam" id="apuda-fam" aria-label="아프다 패밀리 서비스"><ul>${items}<li><a href="/family/#${line}">패밀리 전체</a></li></ul></nav>`;
  // 본문 바로가기 링크가 있으면 키보드 순서상 그 링크가 먼저 오게 둔다.
  const anchor = /<body\b[^>]*>(?:\s*<nav class="apuda-family-return"[\s\S]*?<\/nav>)?(?:\s*<a\b[^>]*class="[^"]*-skip"[^>]*>[\s\S]*?<\/a>)?/i;
  // 서비스 화면의 인라인 스타일보다 뒤에 오도록 </head> 바로 앞(되돌아가기 스타일이 있으면 그 앞)에 넣는다.
  const at = html.includes(FAMILY_STYLE) ? html.indexOf(FAMILY_STYLE) : html.search(/<\/head>/i);
  return (html.slice(0, at) + FAMILY_UI + (home ? FAMILY_MAG : '') + html.slice(at))
    .replace(/<html\b/i, start => `${start} data-apuda-line="${line}"`)
    .replace(anchor, start => start + bar);
}

// 펫 새 홈(2027-01-02): 대표 그림을 라인 색(보라)으로 바꾸고 폰에서는 간단한 그림을 쓴다. 층 표시를 빼고 블로그·영상 채널 길을 넣는다.
// 새 홈이 아니면(대표 그림이 없으면) 아무것도 바꾸지 않는다.
const PET_HERO = /<img\b[^>]*assets\/hero\/apuda-pet-main\.webp[^>]*>/i;
const PET_CHANNELS = '<section class="pet-channels" id="pet-channels" aria-labelledby="pet-channels-title"><h2 id="pet-channels-title">글과 짧은 영상으로 미리 알아두세요</h2><ul>' +
  [['https://petblog.apuda.app/', '펫 블로그', '증상과 돌봄 글'], ['https://www.instagram.com/apudapet/', '인스타그램', '카드와 영상'], ['https://www.tiktok.com/@apudapet', '틱톡', '30초 영상'], ['https://www.youtube.com/@apudapet', '유튜브', '30초 영상']]
    .map(([href, name, note]) => `<li><a href="${href}"${href.includes('apuda.app') ? '' : ' target="_blank" rel="noopener"'}><strong>${name}</strong><small>${note}</small></a></li>`).join('') + '</ul></section>';
function polishPetHome(html) {
  if (!PET_HERO.test(html) || html.includes('id="pet-channels"')) return html;
  return html
    .replace(PET_HERO, '<picture><source media="(max-width:640px)" srcset="/assets/family/pet-home-hero-m.webp?v=20270102" width="1080" height="600"><img src="/assets/family/pet-home-hero.webp?v=20270102" width="1600" height="840" alt="ApuDa.pet 아프지만, 다행이다. 반려동물 건강 정보" fetchpriority="high"></picture>')
    .replace(/<em>\s*\dF\s*·[^<]*<\/em>/g, '')
    .replace(/<footer\b[^>]*\bsitefoot\b|<\/main>/i, start => PET_CHANNELS + start);
}

export default async (request, context) => {
  const res = await context.next();
  let html = null;
  try {
    const ct = res.headers.get('content-type') || '';
    if (!ct.includes('text/html')) return res;
    const pathname = new URL(request.url).pathname;
    const seg = pathname.split('/')[1];
    const ctx = CTX[seg];
    if (!ctx) return res;
    html = await res.text();
    // The main site owns this link, not the separately deployed service apps.
    if (request.method === 'GET' && res.ok) html = addFamilyUi(addFamilyReturn(html, pathname), seg, pathname.replace(/\/$/, '') === '/' + seg);
    if (request.method === 'GET' && res.ok && pathname.replace(/\/$/, '') === '/pet') html = polishPetHome(html);
    if (!html.includes('apuda-bot.js')) {
      const tag = `<script src="/assets/apuda-bot.js" data-context="${ctx}" data-pos="left" defer></script>`;
      html = /<\/body>/i.test(html) ? html.replace(/<\/body>(?![\s\S]*<\/body>)/i, tag + '</body>') : html + tag;
    }
    // /risk/ 첫 화면: 한국어 브라우저는 언어 선택 창 생략 (환자감수단 P0, 2026-10-31)
    if (seg === 'risk' && !html.includes('apuda-risk-lang.js')) {
      const lt = '<script src="/assets/apuda-risk-lang.js" defer></script>';
      html = /<\/body>/i.test(html) ? html.replace(/<\/body>(?![\s\S]*<\/body>)/i, lt + '</body>') : html + lt;
    }
    // /pet/check/ 증상 문진: 질문 옆에 참고 이미지를 더한다 (2027-01-02). 판정 로직은 원본 그대로.
    if (pathname.replace(/\/(?:index\.html)?$/, '') === '/pet/check' && !html.includes('pet-check-images.js')) {
      const pt = '<script src="/assets/family/pet-check-images.js?v=20270102b" defer></script>';
      html = /<\/body>/i.test(html) ? html.replace(/<\/body>(?![\s\S]*<\/body>)/i, pt + '</body>') : html + pt;
    }
    // /pet/check/ 사용 흐름 개선: 질문 하나씩, 증상 찾기, 이동 전 처치, 병원 메모 (2027-01-02). 판정 규칙은 원본 그대로.
    if (request.method === 'GET' && res.ok && pathname.replace(/\/(?:index\.html)?$/, '') === '/pet/check' && !html.includes('pet-check-upgrade.js') && /<\/head>/i.test(html) && /<\/body>/i.test(html)) {
      html = html.replace(/<\/head>/i, '<link rel="stylesheet" href="/assets/family/pet-check-upgrade.css?v=20270102"></head>')
        .replace(/<\/body>(?![\s\S]*<\/body>)/i, '<script src="/assets/family/pet-disease-more.js?v=20270102" defer></script><script src="/assets/family/pet-check-upgrade.js?v=20270102" defer></script></body>');
    }
    // /pet/disease/ 흔한 질환: 질환을 더하고 이름 찾기와 그림을 붙인다 (2027-01-02).
    if (request.method === 'GET' && res.ok && pathname.replace(/\/(?:index\.html)?$/, '') === '/pet/disease' && !html.includes('pet-disease-more.js') && /<\/head>/i.test(html) && /<\/body>/i.test(html)) {
      html = html.replace(/질환 24가지의/g, '질환 84가지의')
        .replace(/<\/head>/i, '<link rel="stylesheet" href="/assets/family/pet-check-upgrade.css?v=20270102"></head>')
        .replace(/<\/body>(?![\s\S]*<\/body>)/i, '<script src="/assets/family/pet-disease-more.js?v=20270102" defer></script></body>');
    }
    const headers = new Headers(res.headers);
    headers.delete('content-length');
    headers.delete('content-encoding');
    headers.delete('etag');
    return new Response(html, { status: res.status, statusText: res.statusText, headers });
  } catch (e) {
    if (html !== null) return new Response(html, { status: res.status, headers: res.headers });
    return res;
  }
};

export const config = {
  path: ['/care/*', '/pet/*', '/farm/*', '/support/*', '/risk/*', '/checkup/*']
};
