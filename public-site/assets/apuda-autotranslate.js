/* ApuDa 자동번역 보기 (15개 언어 2단계, B층)
 * - 기본은 한국어. 사용자가 언어를 고를 때만 Google 번역 페이지(translate.goog)로 이 공개 페이지를 연다.
 *   누르기 전에는 외부로 아무것도 보내지 않는다.
 * - <html translate="no"> 페이지(환자수첩·기억돌봄·검진 등 개인 기록 화면)에서는 아무것도 하지 않는다.
 * - 자동번역은 의료 검수 전이라 고지를 함께 보여 준다. 숫자·약 이름·용량은 한국어 원문으로 확인하도록 안내한다.
 */
(function () {
  'use strict';
  var d = document, de = d.documentElement;
  if (de.getAttribute('translate') === 'no') return;
  var LANGS = [
    ['en', 'en', 'English', 'Machine translation. The Korean original is the reference; this translation has not been medically reviewed.'],
    ['ja', 'ja', '日本語', '機械翻訳です。韓国語の原文が基準で、医療専門家による確認は受けていません。'],
    ['zh-Hans', 'zh-CN', '简体中文', '机器翻译。以韩语原文为准，未经医疗专业人员审核。'],
    ['zh-Hant', 'zh-TW', '繁體中文', '機器翻譯。以韓語原文為準，未經醫療專業人員審閱。'],
    ['vi', 'vi', 'Tiếng Việt', 'Bản dịch máy. Bản tiếng Hàn là bản gốc; bản dịch chưa được chuyên gia y tế xem xét.'],
    ['th', 'th', 'ไทย', 'การแปลด้วยเครื่อง ข้อความภาษาเกาหลีเป็นต้นฉบับ คำแปลนี้ยังไม่ผ่านการตรวจทานทางการแพทย์'],
    ['id', 'id', 'Bahasa Indonesia', 'Terjemahan mesin. Teks bahasa Korea adalah naskah asli; terjemahan ini belum ditinjau tenaga medis.'],
    ['es', 'es', 'Español', 'Traducción automática. El texto coreano es el original; esta traducción no ha sido revisada por profesionales médicos.'],
    ['fr', 'fr', 'Français', 'Traduction automatique. Le texte coréen fait foi ; cette traduction n’a pas été relue par des professionnels de santé.'],
    ['de', 'de', 'Deutsch', 'Maschinelle Übersetzung. Maßgeblich ist der koreanische Text; die Übersetzung ist nicht medizinisch geprüft.'],
    ['pt', 'pt', 'Português', 'Tradução automática. O texto em coreano é o original; esta tradução não foi revisada por profissionais de saúde.'],
    ['ar', 'ar', 'العربية', 'ترجمة آلية. النص الكوري هو الأصل، ولم يراجع مختصون طبيون هذه الترجمة.'],
    ['hi', 'hi', 'हिन्दी', 'मशीन अनुवाद। कोरियाई पाठ मूल है; इस अनुवाद की चिकित्सा विशेषज्ञों ने समीक्षा नहीं की है।'],
    ['ru', 'ru', 'Русский', 'Машинный перевод. Оригиналом является корейский текст; перевод не проверен медицинскими специалистами.']
  ];
  var host = location.hostname;
  var css = '.apuda-at{margin:0 0 12px;font-size:14px;line-height:1.5}.apuda-at>button{min-height:44px;padding:6px 12px;border:1px solid #8ca8c4;border-radius:10px;background:#fff;color:#0b5fa5;font:inherit;font-weight:700;cursor:pointer}.apuda-at>button:focus-visible,.apuda-at a:focus-visible{outline:3px solid #0b5fa5;outline-offset:2px}.apuda-at-panel{margin-top:8px;padding:12px;border:1px solid #8ca8c4;border-radius:12px;background:#fff;color:#10243a}.apuda-at-panel p{margin:0 0 8px}.apuda-at-list{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:4px;margin:0;padding:0;list-style:none}.apuda-at-list a{display:flex;align-items:center;min-height:44px;padding:4px 8px;border-radius:8px;color:#0b5fa5;text-decoration:underline}.apuda-at-banner{position:sticky;top:0;z-index:1000;padding:8px 12px;background:#fff7e6;color:#5b3a00;border-bottom:1px solid #e0b450;font-size:14px;line-height:1.45}';
  function addStyle() { var s = d.createElement('style'); s.textContent = css; d.head.appendChild(s); }

  // 이미 Google 번역 화면 안에서 열렸다면: 그 언어로 고지 띠만 붙인다.
  if (/\.translate\.goog$/.test(host)) {
    var tl = new URLSearchParams(location.search).get('_x_tr_tl') || 'en';
    var hit = LANGS.filter(function (l) { return l[1] === tl; })[0] || LANGS[0];
    addStyle();
    var b = d.createElement('div');
    b.className = 'apuda-at-banner'; b.setAttribute('role', 'note'); b.setAttribute('translate', 'no'); b.lang = hit[0];
    if (hit[0] === 'ar') b.dir = 'rtl';
    b.textContent = hit[3];
    d.body.insertBefore(b, d.body.firstChild);
    return;
  }

  function proxyUrl(gcode) {
    var u = new URL(location.href);
    var p = u.searchParams;
    p.set('_x_tr_sl', 'ko'); p.set('_x_tr_tl', gcode); p.set('_x_tr_hl', gcode); p.set('_x_tr_pto', 'wapp');
    var h = u.hostname.replace(/-/g, '--').replace(/\./g, '-') + '.translate.goog';
    return 'https://' + h + u.pathname + '?' + p.toString() + u.hash;
  }

  function build() {
    addStyle();
    var wrap = d.createElement('div');
    wrap.className = 'apuda-at'; wrap.setAttribute('translate', 'no');
    var btn = d.createElement('button');
    btn.type = 'button'; btn.setAttribute('aria-expanded', 'false');
    btn.textContent = '🌐 다른 언어로 자동번역 보기 · Translate';
    var panel = d.createElement('div');
    panel.className = 'apuda-at-panel'; panel.hidden = true; panel.id = 'apuda-at-panel';
    btn.setAttribute('aria-controls', panel.id);
    var note = d.createElement('p');
    note.textContent = '언어를 고르면 이 공개 페이지가 Google 번역 화면으로 새 창에 열립니다(Google의 개인정보처리방침 적용). 한국어 원문이 기준이며, 자동번역은 의료 전문가가 검수하지 않았습니다. 숫자·약 이름·용량·연락처는 반드시 한국어 원문으로 확인하세요. 응급 상황이면 한국에서는 119, 다른 나라에서는 현지 응급번호로 연락하세요.';
    var ul = d.createElement('ul');
    ul.className = 'apuda-at-list';
    LANGS.forEach(function (l) {
      var li = d.createElement('li'), a = d.createElement('a');
      a.href = proxyUrl(l[1]); a.target = '_blank'; a.rel = 'noopener noreferrer';
      a.lang = l[0]; a.hreflang = l[0]; if (l[0] === 'ar') a.dir = 'rtl';
      a.textContent = l[2]; a.title = l[3];
      li.appendChild(a); ul.appendChild(li);
    });
    panel.appendChild(note); panel.appendChild(ul);
    btn.addEventListener('click', function () {
      var open = panel.hidden; panel.hidden = !open; btn.setAttribute('aria-expanded', String(open));
    });
    wrap.appendChild(btn); wrap.appendChild(panel);
    var main = d.querySelector('main');
    if (main) main.insertBefore(wrap, main.firstChild); else d.body.insertBefore(wrap, d.body.firstChild);
  }
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', build); else build();
})();
