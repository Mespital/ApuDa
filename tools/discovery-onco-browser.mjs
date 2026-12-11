import assert from 'node:assert/strict';
import {writeFile} from 'node:fs/promises';
import {chromium} from 'playwright';
const origin=process.env.APUDA_TEST_ORIGIN || 'http://127.0.0.1:8765';
const routes=['drugs','biomarkers','treatment-map'];
const browser=await chromium.launch({headless:true});
const results=[];
const run=async(name,opts,test)=>{
  const ctx=await browser.newContext(opts);
  const p=await ctx.newPage(), errors=[];
  p.on('pageerror',e=>errors.push(String(e)));
  // Offline application smoke test: serve real repository assets, deny external
  // requests. News and supply feeds are unavailable intentionally, not verified.
  await p.route('**/*',r=>{
    const u=new URL(r.request().url());
    return u.origin!==origin || u.pathname.startsWith('/news/') || u.pathname==='/assets/apuda-bot.js' ? r.abort() : r.continue();
  });
  try {await test(p);assert.deepEqual(errors,[],'uncaught page errors');results.push({name,status:'PASS'});}
  catch(e){results.push({name,status:'FAIL',error:String(e),pageErrors:errors});}
  finally {await ctx.close();}
};
const goto=async(p,slug,query='')=>{const r=await p.goto(origin+'/library/'+slug+'/'+query,{waitUntil:'load'});assert.equal(r.status(),200);};
try {
  for(const width of [320,360,390,414,768,1440]) for(const slug of routes) for(const js of [false,true]){
    await run(slug+':'+width+':js='+js,{viewport:{width,height:900},javaScriptEnabled:js},async p=>{
      await goto(p,slug);
      assert.equal(await p.locator('h1').count(),1);
      assert.equal(await p.locator('#app').count(),1);
      const initial=p.locator('#'+slug+'-initial-guide');
      assert.equal(await initial.count(),js?0:1);
      if(!js){assert.equal(await initial.locator('nav a').count(),5);assert.ok(await initial.isVisible());}
      else if(slug==='treatment-map') assert.ok(await p.locator('#map .step').count()>0);
      else assert.ok(await p.locator('#grid .card').count()>0);
      assert.equal(await p.locator('link[rel=canonical]').getAttribute('href'),'https://apuda.app/library/'+slug+'/');
      const schema=JSON.parse(await p.locator('script[type="application/ld+json"]').textContent());
      assert.equal(schema.url,'https://apuda.app/library/'+slug+'/');
      assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'horizontal overflow');
    });
  }
  await run('drug:ingredient/filter/detail/back/deep-link',{viewport:{width:390,height:900}},async p=>{
    await goto(p,'drugs');
    await p.locator('#q').fill('osimertinib');
    assert.ok(await p.locator('#grid [data-id="osimertinib"]').isVisible());
    await p.locator('#cchips [data-c="lung"]').click();
    await p.locator('#grid [data-id="osimertinib"]').click();
    assert.ok(await p.locator('#dview h2').isVisible());
    assert.equal(new URL(p.url()).searchParams.get('id'),'osimertinib');
    await p.locator('#dsupply').getByText('데이터 없음').waitFor();
    await p.locator('#dclose').click();assert.ok(await p.locator('#q').isVisible());
    await goto(p,'drugs','?id=nivolumab');assert.ok(await p.locator('#dview h2').isVisible());
    await p.locator('#dsupply').getByText('데이터 없음').waitFor();
  });
  await run('biomarker:filter/detail/linked-drug/back',{viewport:{width:390,height:900}},async p=>{
    await goto(p,'biomarkers');await p.locator('#cchips [data-c="lung"]').click();
    await p.locator('#grid [data-id="EGFR"]').click();
    assert.match(await p.locator('#dview h2').innerText(),/EGFR/);
    assert.ok(await p.locator('#dview a[href*="/library/drugs/?id="]').count()>0);
    await p.locator('#dclose').click();assert.ok(await p.locator('#grid').isVisible());
  });
  await run('map:select/alias/invalid-route',{viewport:{width:390,height:900}},async p=>{
    await goto(p,'treatment-map','?cancer=lung');assert.equal(await p.locator('.ctab.on').getAttribute('data-c'),'lung');
    await p.locator('.ctab[data-c="breast"]').click();assert.equal(new URL(p.url()).searchParams.get('cancer'),'breast');
    await goto(p,'treatment-map','?cancer=pancreatic');assert.equal(await p.locator('.ctab.on').getAttribute('data-c'),'pancreas');
    await goto(p,'treatment-map','?cancer=unknown');assert.ok(await p.locator('#map [role="status"]').isVisible());
  });

  await run('review:all 30 map routes', {viewport:{width:390,height:900}}, async p=>{
    await goto(p,'treatment-map');
    const cancers=await p.evaluate(()=>Object.entries(window.APUDA_ONC.CANCERS).map(([id,c])=>({id,draft:c.draft===true})));
    assert.equal(cancers.length,30);
    assert.equal(cancers.filter(c=>c.draft).length,18);
    for(const c of cancers){
      await goto(p,'treatment-map','?cancer='+encodeURIComponent(c.id));
      assert.equal(await p.locator('#map [data-review-status="pending"]').count(),c.draft?1:0,c.id);
      if(c.draft) assert.ok(await p.locator('#map [data-review-status="pending"]').isVisible(),c.id);
    }
  });
  for(const slug of ['drugs','biomarkers']) await run('review:'+slug+':mixed and draft-only', {viewport:{width:390,height:900}}, async p=>{
    await goto(p,slug);
    const rows=await p.evaluate(slug=>{
      const O=window.APUDA_ONC;
      return (slug==='drugs'?O.DRUGS:O.MARKERS).map(d=>({id:d.id,cancers:d.cancers,flags:d.cancers.map(c=>O.CANCERS[c].draft===true)}));
    },slug);
    const mixed=rows.find(d=>d.flags.some(Boolean)&&d.flags.some(x=>!x));
    const only=rows.find(d=>d.flags.length&&d.flags.every(Boolean));
    const legacy=rows.find(d=>d.flags.length&&d.flags.every(x=>!x));
    assert.ok(mixed&&only&&legacy,'fixtures from real source');
    for(const d of [mixed,only,legacy]){
      await goto(p,slug,'?id='+encodeURIComponent(d.id));
      assert.ok(await p.locator('#dview h2').isVisible(),d.id);
      const notice=p.locator('#dview [data-review-status="pending"]');
      assert.equal(await notice.count(),d===legacy?0:1,d.id);
      if(d!==legacy){assert.ok(await notice.isVisible());assert.ok(await notice.locator('a[href="/library/review/"]').isVisible());}
      if(slug==='drugs')await p.locator('#dsupply').getByText('데이터 없음').waitFor();
    }
  });

  // Two central catalogs: static links remain accessible with and without JS.
  const hubTargets=['drugs','biomarkers','treatment-map','regimens'];
  for(const width of [320,360,390,414,768,1440]) for(const slug of ['faq','first30']) for(const js of [false,true]){
    await run('crosslinks:'+slug+':'+width+':js='+js,{viewport:{width,height:900},javaScriptEnabled:js},async p=>{
      await goto(p,slug);
      const nav=p.locator('nav[data-discovery-related="v32"]');
      assert.equal(await nav.count(),1);
      assert.ok(await nav.isVisible());
      const links=nav.locator('a');
      assert.equal(await links.count(),5);
      const expected=[...hubTargets,slug==='faq'?'first30':'faq'].map(s=>'/library/'+s+'/');
      assert.deepEqual(await links.evaluateAll(as=>as.map(a=>a.getAttribute('href'))),expected);
      const layout=await nav.evaluate(el=>{
        const r=el.getBoundingClientRect();
        return {within:r.left>=-1&&r.right<=innerWidth+1,links:[...el.querySelectorAll('a')].map(a=>{const b=a.getBoundingClientRect();return {height:b.height,inside:b.left>=r.left-1&&b.right<=r.right+1}})};
      });
      assert.ok(layout.within,'related navigation outside viewport');
      assert.ok(layout.links.every(x=>x.height>=43.5&&x.inside),'link hit area or wrapping');
      await nav.locator('a[href="/library/treatment-map/"]').click();
      await p.waitForURL(origin+'/library/treatment-map/');
      assert.ok(await p.locator('h1').isVisible());
    });
  }
  await run('crosslinks:all destinations',{viewport:{width:390,height:900},javaScriptEnabled:false},async p=>{
    for(const slug of ['faq','first30']){
      for(const dest of [...hubTargets,slug==='faq'?'first30':'faq']){
        await goto(p,slug);
        const [response]=await Promise.all([
          p.waitForResponse(r=>r.url()===origin+'/library/'+dest+'/'&&r.request().isNavigationRequest()),
          p.locator('nav[data-discovery-related="v32"] a[href="/library/'+dest+'/"]').click()
        ]);
        assert.equal(response.status(),200);
        assert.ok(await p.locator('h1').first().isVisible(),dest);
      }
    }
  });
} finally {await browser.close();}
const summary={scope:'real repository assets on local HTTP; external network, bot, news and supply not verified',total:results.length,passed:results.filter(x=>x.status==='PASS').length,failed:results.filter(x=>x.status==='FAIL').length,results};
console.log(JSON.stringify(summary,null,2));
await writeFile(process.env.APUDA_TEST_REPORT || 'onco-browser-report.json',JSON.stringify(summary,null,2));
if(summary.failed)process.exitCode=1;
