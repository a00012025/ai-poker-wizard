import test from 'node:test';
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {bundleSite} from './bundle-site.mjs';

test('only opening the comparison loads hands, then changing bands, suits and the original pair stays local',async t=>{
  const site=(await import('data:text/javascript;base64,'+(await bundleSite()).toString('base64'))).default;
  const browser=await chromium.launch();
  t.after(()=>browser.close());
  const page=await browser.newPage({viewport:{width:320,height:750},reducedMotion:'reduce',permissions:['clipboard-read','clipboard-write']});
  const calls=[],errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.route('**/*',async route=>{
    const url=route.request().url();
    if(url.includes('/study/assets/'))calls.push(url);
    const response=await site.fetch(new Request(url));
    await route.fulfill({status:response.status,headers:Object.fromEntries(response.headers),body:Buffer.from(await response.arrayBuffer())});
  });
  const a='c30-BTN-7d6c5c9c',b='c30-BTN-7d6c5cKd';
  const url='https://ai-poker-wizard.app/study/turns/'+a+'/oop/card/all/vs/'+b;
  await page.goto(url);
  await page.locator('.turn-shapes').waitFor();
  const box=page.locator('.turn-flow');
  assert.equal(await box.count(),1);
  assert.ok(!calls.some(c=>c.includes('/b-')||c.includes('/p-')));
  const launch=box.locator(':scope>summary');
  await launch.click();
  const chart=box.locator('svg[data-flow-chart]');
  await chart.waitFor({timeout:7000});
  const boards=calls.map(c=>new URL(c).pathname.split('/')[3]).filter(k=>k.startsWith('b-'));
  assert.equal(boards.length,2,'one deal per turn, without earlier streets or priced replies');
  assert.ok(boards.every(key=>key.endsWith('-d')));
  const loaded=calls.slice();
  await box.locator('[data-origin="3"]').click();
  await box.locator('button[data-target="0"]').click();
  assert.match(await box.innerText(),/2\.42%/);
  await box.locator('.tf-hands summary').click();
  await box.locator('.hand-matrix').waitFor();
  assert.equal(await box.locator('.hand-matrix>*').count(),169);
  await box.locator('[data-flow-hand="T8s"]').click();
  await box.locator('[data-flow-combo="Ts8s"]').click();
  const active=box.locator('.tf-sample');
  assert.match(await active.innerText(),/81\.8%/);
  assert.match(await active.innerText(),/22\.6%/);
  for(const id of [a,b])assert.ok(await active.locator('a[href*="/equity/'+id+'/T8s/"][href$="/Ts8s"]').count());
  const back=await active.locator('a').last().getAttribute('href');
  for(const width of [1280,768,390,320]){
    await page.setViewportSize({width,height:820});
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width);
    assert.ok(await box.evaluate(el=>{
      const caption=el.querySelector('.tf-map p').getBoundingClientRect().top;
      return [...el.querySelectorAll('.tf-chart button')].every(n=>n.getBoundingClientRect().bottom<caption);
    }),'chart labels overlap the caption at '+width);
    assert.deepEqual(await box.evaluate(el=>Array.from(el.querySelectorAll('button, a')).filter(b=>b.clientWidth&&b.scrollWidth>b.clientWidth+1).map(b=>b.innerText)),[]);
  }
  assert.equal(await chart.evaluate(s=>s.getAnimations({subtree:true}).length),0);
  await box.locator('button[data-target="4"]').click();
  assert.match(await active.innerText(),/轉牌擋住/);
  assert.equal(await active.locator('a[href*="/equity/'+b+'/"]').count(),0);
  await launch.click();
  await launch.click();
  assert.deepEqual(calls,loaded);
  assert.equal(page.url(),url);
  await page.locator('[data-copy-article]').click();
  await page.getByText('已複製 ✓',{exact:true}).waitFor();
  assert.equal(await page.evaluate(()=>navigator.clipboard.readText()),await (await site.fetch(new Request(url+'.md'))).text());
  await page.locator('[data-turn-hand]').selectOption('TT');
  await box.waitFor({state:'detached'});
  await page.goto(new URL(back,url).href);
  await page.locator('.eq-cells').waitFor();
  assert.equal(await page.locator('.eq-sides button[aria-pressed=true]').innerText(),'BB');
  assert.equal(await page.locator('[data-eq=hand]').inputValue(),'T8s');
  assert.match(await page.locator('[data-combo=Ts8s][data-owner="1"][aria-pressed=true]').innerText({timeout:4000}),/22\.6%/);

  // A nonzero path below 0.0001% has the longest label, and no B link.
  await page.setViewportSize({width:450,height:850});
  await page.goto('https://ai-poker-wizard.app/study/turns/limp-Ad6s2h-vs-R1-C-9c/oop/line/all/vs/limp-Ad6s2h-X-X-9c');
  await launch.click();
  await box.locator('[data-origin="0"]').click();
  const thin=box.locator('button[data-target="5"]');
  await thin.click();
  assert.match(await thin.innerText(),/＜0\.0001%/);
  assert.equal(await thin.evaluate(b=>b.scrollWidth<=b.clientWidth+1),true);
  assert.equal(await active.locator('a').count(),1);
  assert.deepEqual(errors,[]);
});
