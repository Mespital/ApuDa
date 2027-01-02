import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { runInNewContext } from 'node:vm';

const code = readFileSync(new URL('../../public-site/netlify/edge-functions/apuda-bot-inject.js',import.meta.url), 'utf8');
const { default: edge } = await import('data:text/javascript;base64,' + Buffer.from(code).toString('base64'));
const page = '<!doctype html><html><head><title>Fixture</title></head><body class="home"><header>Original menu</header><main>Original page</main></body></html>';
const marker = 'id="apuda-family-return"';
const get = (path, html=page, status=200, type='text/html', method='GET') =>
  edge(new Request('https://apuda.app'+path,{method}), {
    next: () => new Response(html,{status,headers:{'content-type':type}})
  });

test('family shortcuts appear once, with existing content and chat preserved', async () => {
  for (const slug of ['care','pet','farm']) {
    for (const path of ['/'+slug+'/', '/'+slug, '/'+slug+'/?check=1']) {
      const out = await (await get(path)).text();
      assert.equal(out.split(marker).length, 2, path);
      assert.ok(out.includes('href="/family/"'));
      assert.match(out, /<link rel="stylesheet" href="\/assets\/apuda-family-return\.css[^"]*"><\/head>/);
      assert.match(out, /<body class="home"><nav class="apuda-family-return"/);
      assert.ok(out.includes('<header>Original menu</header><main>Original page</main>'));
      assert.ok(out.includes('data-context="'+slug+'"'));
      assert.equal(await (await get(path,out)).text(),out);
    }
  }
});

test('native links, unrelated routes, bad responses and data are not decorated', async () => {
  for (const path of ['/care/check/','/pet/check/','/farm/common/','/care/vaccine/extra/','/pet/disease-data/','/farm/outbreak/extra/','/support/','/risk/','/checkup/','/family/','/careful/']) {
    assert.ok(!(await (await get(path)).text()).includes(marker),path);
  }
  for (const href of ['/family/','https://apuda.app/family/','https://apuda.app/family/#care']) {
    const native = page.replace('</main>', "<a href='"+href+"'>기존 패밀리 링크</a></main>");
    assert.ok(!(await (await get('/care/',native)).text()).includes(marker));
  }
  const error = await get('/pet/',page,404);
  assert.equal(error.status,404);
  assert.ok(!(await error.text()).includes(marker));
  assert.ok(!(await (await get('/care/',page,200,'text/html','HEAD')).text()).includes(marker));
  assert.equal(await (await get('/farm/','{"ok":true}',200,'application/json')).text(),'{"ok":true}');
  assert.ok(!(await (await get('/farm/','<p>missing shell</p>')).text()).includes(marker));
});

test('public tool links return to the matching card in the family guide', async () => {
  const hub = readFileSync(new URL('../../public-site/family/index.html',import.meta.url), 'utf8');
  for (const [path,slug] of [
    ['/care/vaccine','care'], ['/care/disease','care'],
    ['/pet/disease','pet'], ['/pet/poison','pet'],
    ['/farm/outbreak','farm'], ['/farm/report','farm']
  ]) {
    assert.ok(hub.includes('href="'+path+'/"'));
    assert.ok(hub.includes('id="'+slug+'" tabindex="-1"'));
    for (const variant of [path, path+'/', path+'/?qa=sample']) {
      const out = await (await get(variant)).text();
      assert.equal(out.split(marker).length, 2);
      assert.ok(out.includes('href="/family/#'+slug+'"'));
      assert.ok(out.includes('패밀리 목록으로 돌아가기'));
      assert.ok(out.includes('data-context="'+slug+'"'));
      assert.equal(await (await get(variant,out)).text(),out);
    }
  }
});

test('first-30-day catalog shows a fixed return link only for the family entry', () => {
  const site = new URL('../../public-site/',import.meta.url);
  const hub = readFileSync(new URL('family/index.html',site), 'utf8');
  const guide = readFileSync(new URL('library/first30/index.html',site), 'utf8');
  assert.ok(hub.includes('href="/library/first30/?from=family"'));
  assert.ok(hub.includes('id="cancer" tabindex="-1"'));
  assert.match(guide, /id="first30-family-return"[^>]* hidden><a href="\/family\/#cancer">/);
  assert.ok(guide.includes('rel="canonical" href="https://apuda.app/library/first30/"'));
  const fn = guide.match(/function isFamilyEntry\(params\) \{\n[^}]+\}/)?.[0];
  assert.ok(fn);
  for (const query of ['?from=family','?cancer=lung&from=family']) {
    assert.equal(runInNewContext(fn+'; isFamilyEntry(params)', {params:new URLSearchParams(query)}),true);
  }
  for (const query of ['', '?cancer=lung', '?from=external', '?from=family&from=other', '?from=https://example.test/']) {
    assert.equal(runInNewContext(fn+'; isFamilyEntry(params)', {params:new URLSearchParams(query)}),false);
  }
});

test('memory and cafe entries retain fixed targets to the matching family cards', () => {
  const site = new URL('../../public-site/',import.meta.url);
  const hub = readFileSync(new URL('family/index.html',site), 'utf8');
  for (const slug of ['memory','community']) {
    const page = readFileSync(new URL(slug+'/index.html',site), 'utf8');
    assert.ok(hub.includes('href="/'+slug+'/?from=family"'));
    assert.ok(hub.includes('id="'+slug+'" tabindex="-1"'));
    const bar = page.match(new RegExp('id="'+slug+'-family-return"[^>]* hidden><a href="([^"]+)"'));
    assert.ok(bar);
    assert.equal(new URL(bar[1], 'https://apuda.app/'+slug+'/').href,'https://apuda.app/family/#'+slug);
    assert.ok(page.includes("getAll('from')"));
    assert.ok(page.includes("familySources.length===1&&familySources[0]==='family'"));
    if(slug==='memory')assert.ok(page.includes("familyReturn.hidden=!(familyEntry&&(wel||h==='home'))"));
    if(slug==='community')assert.ok(page.includes('href="/#floor-5"'));
  }
});

test('family look and service bar reach every care/pet/farm page once, and nothing else', async () => {
  const link = '/assets/family/family-ui.css';
  for (const [path,line] of [['/care/','care'],['/care/check/','care'],['/pet/lost/','pet'],['/farm/common/','farm']]) {
    const out = await (await get(path)).text();
    assert.equal(out.split('id="apuda-fam"').length, 2, path);
    assert.equal(out.split(link).length, 2, path);
    assert.ok(out.includes('<html data-apuda-line="'+line+'"'));
    assert.equal(out.split('aria-current="true"').length, 2);
    assert.ok(out.includes('<header>Original menu</header><main>Original page</main>'));
    assert.equal(await (await get(path,out)).text(), out);
  }
  for (const [path,n] of [['/pet/',2],['/farm',2],['/care/check/',1]]) assert.equal((await (await get(path)).text()).split('/assets/family/family-mag.js').length, n, path);
  const skip = page.replace('<header>', '<a class="pet-skip" href="#x">본문</a><header>');
  assert.match(await (await get('/pet/check/',skip)).text(), /<\/a><nav class="apuda-fam"/);
  for (const path of ['/support/','/risk/','/checkup/']) assert.ok(!(await (await get(path)).text()).includes(link), path);
  assert.ok(!(await (await get('/pet/',page,404)).text()).includes(link));
});

test('pet triage page gets the reference-image script once, other pages do not', async () => {
  const count = async path => (await (await get(path)).text()).split('pet-check-images.js').length - 1;
  for (const path of ['/pet/check', '/pet/check/', '/pet/check/index.html']) assert.equal(await count(path), 1, path);
  for (const path of ['/pet/', '/pet/disease/', '/care/check/', '/pet/check/extra/']) assert.equal(await count(path), 0, path);
  const once = await (await get('/pet/check/')).text();
  assert.equal(await (await get('/pet/check/', once)).text(), once);
});

test('new pet home gets line colours, channel links and no floor labels; other pages are untouched', async () => {
  const home = page.replace('<main>Original page</main>', '<main id="home"><img src="assets/hero/apuda-pet-main.webp" width="1600"><a class="tile"><em>1F · 응급</em><strong>지금 아파요</strong></a></main>');
  const out = await (await get('/pet/', home)).text();
  assert.ok(out.includes('/assets/family/pet-home-hero.webp') && !out.includes('apuda-pet-main.webp') && !out.includes('1F ·') && out.includes('지금 아파요'));
  assert.equal(out.split('id="pet-channels"').length, 2);
  assert.equal(await (await get('/pet/', out)).text(), out);
  for (const [path, html] of [['/pet/', page], ['/pet/check/', home], ['/care/', home]]) assert.ok(!(await (await get(path, html)).text()).includes('pet-channels'), path);
});

test('pet symptom check gets the flow upgrade once, and nothing else does', async () => {
  const js = 'pet-check-upgrade.js', css = 'pet-check-upgrade.css';
  for (const path of ['/pet/check/','/pet/check','/pet/check/index.html']) {
    const out = await (await get(path)).text();
    assert.equal(out.split(js).length, 2, path);
    assert.equal(out.split(css).length, 2, path);
    assert.ok(out.indexOf('pet-check-images.js') < out.indexOf(js));
    assert.equal(await (await get(path,out)).text(), out);
  }
  for (const path of ['/pet/','/pet/disease/','/care/check/','/farm/check/']) assert.ok(!(await (await get(path)).text()).includes(js), path);
  const more = 'pet-disease-more.js';
  for (const path of ['/pet/check/','/pet/disease/']) {
    const out = await (await get(path)).text();
    assert.equal(out.split(more).length, 2, path);
    assert.equal(await (await get(path,out)).text(), out);
  }
  assert.ok(!(await (await get('/care/disease/')).text()).includes(more));
  assert.ok(!(await (await get('/pet/check/',page,404)).text()).includes(js));
});
