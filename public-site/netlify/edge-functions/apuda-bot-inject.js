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
    if (request.method === 'GET' && res.ok) html = addFamilyReturn(html, pathname);
    if (!html.includes('apuda-bot.js')) {
      const tag = `<script src="/assets/apuda-bot.js" data-context="${ctx}" data-pos="left" defer></script>`;
      html = /<\/body>/i.test(html) ? html.replace(/<\/body>(?![\s\S]*<\/body>)/i, tag + '</body>') : html + tag;
    }
    // /risk/ 첫 화면: 한국어 브라우저는 언어 선택 창 생략 (환자감수단 P0, 2026-10-31)
    if (seg === 'risk' && !html.includes('apuda-risk-lang.js')) {
      const lt = '<script src="/assets/apuda-risk-lang.js" defer></script>';
      html = /<\/body>/i.test(html) ? html.replace(/<\/body>(?![\s\S]*<\/body>)/i, lt + '</body>') : html + lt;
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
