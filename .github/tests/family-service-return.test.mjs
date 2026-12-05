import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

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

test('native family links, non-home routes, bad responses and data are not decorated', async () => {
  for (const path of ['/care/check/','/pet/disease/','/farm/outbreak/','/support/','/risk/','/checkup/','/family/','/careful/']) {
    assert.ok(!(await (await get(path)).text()).includes(marker),path);
  }
  for (const href of ['/family/','https://apuda.app/family/']) {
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
