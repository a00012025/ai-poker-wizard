import {after,before,test} from 'node:test';
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {bundleSite} from './bundle-site.mjs';

let browser,site;
before(async()=>{
  ({default:site}=await import('data:text/javascript;base64,'+(await bundleSite()).toString('base64')));
  browser=await chromium.launch();
});
after(()=>browser?.close());

async function open(t,path){
  const page=await browser.newPage({viewport:{width:390,height:850},reducedMotion:'reduce'});
  t.after(()=>page.close());
  const errors=[],chunks=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.route('**/*',async route=>{
    const url=new URL(route.request().url());
    const asset=url.pathname.match(/^\/study\/assets\/(p-[^/]+)\//)?.[1];
    if(asset)chunks.push(asset);
    const r=await site.fetch(new Request(url));
    await route.fulfill({status:r.status,headers:Object.fromEntries(r.headers),body:Buffer.from(await r.arrayBuffer())});
  });
  await page.goto('https://ai-poker-wizard.app/study/'+path);
  return {page,errors,chunks};
}

test('FT comparisons defer other tables and the three-format study until opened',async t=>{
  const {page,chunks,errors}=await open(t,'strategy/t17636/4/7/CO/all/jam');
  const strategy=page.locator('.risk-strategy');
  const primary=strategy.locator('[data-review="t17636-CO"]');
  await primary.waitFor();
  assert.deepEqual(chunks,[]);
  await strategy.locator('[data-filter=hand]').selectOption('22');
  await primary.getByText('0.0%',{exact:true}).waitFor();
  assert.ok(chunks.length>0&&chunks.length<=2,chunks.join(','));
  assert.ok(!chunks.some(key=>key.startsWith('p-pko-')));
  assert.equal(await strategy.locator('[data-panel=variants] [data-review]').count(),0);
  assert.ok(page.url().endsWith('/strategy/t17636/4/7/CO/22/jam'));
  await strategy.locator('[data-panel=opening-formats] summary').click();
  await strategy.locator('a[href="/study/spot/k17128-CO/22"]').waitFor();
  assert.ok(chunks.some(key=>key.startsWith('p-pko-')));
  assert.match(await strategy.locator('.fmt-wrap table').innerText(),/93\.03%/);
  const first=strategy.locator('[data-format-hand]').first();
  const hand=await first.getAttribute('data-format-hand');
  await first.click();
  assert.equal(await strategy.locator('[data-filter=hand]').inputValue(),hand);
  assert.ok(page.url().endsWith('/CO/'+hand+'/jam'));
  await strategy.locator('[data-panel=variants] summary').click();
  await strategy.locator('[data-review="ift-CO"]').waitFor();
  await strategy.locator('[data-review="ift-CO"]').click();
  assert.equal(await strategy.locator('[data-ev-hand]').inputValue(),hand);
  assert.deepEqual(errors,[]);
});


test('two final-table fields keep their real chip controls on demand as the selected hand and event change',async t=>{
  const {page,chunks,errors}=await open(t,'strategy/t18776/5/7/BTN/all/jam');
  const panel=page.locator('.risk-strategy');
  const fields=panel.locator('[data-panel=opening-fields]');
  await page.setViewportSize({width:320,height:790});
  await panel.locator('[data-review=ft-18776-BTN]').waitFor();
  assert.deepEqual(chunks,[]);
  assert.equal(await fields.locator('table').count(),0);
  await fields.locator('summary').click();
  await fields.locator('table').waitFor();
  assert.ok(chunks.length>0&&chunks.length<=3,chunks.join(','));
  assert.ok(chunks.every(k=>!k.startsWith('p-pko-')),chunks.join(','));
  const button=fields.locator('[data-format-hand]').first();
  const hand=await button.getAttribute('data-format-hand');
  await button.click();
  const check=async()=>{
    assert.equal(await panel.locator('[data-filter=hand]').inputValue(),hand);
    for(const id of ['f8048-BTN','t17468-BTN','ft-18776-BTN']){
      await fields.locator('a[href="/study/spot/'+id+'/'+hand+'"]').waitFor();
    }
    assert.equal(await fields.locator('[aria-pressed=true]').textContent(),hand);
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  };
  await check();
  assert.ok(page.url().endsWith('/strategy/t18776/5/7/BTN/'+hand+'/jam'));
  await page.locator('.pressure [data-filter=coverage]').selectOption('fields');
  await page.locator('.pressure [data-filter=field]').selectOption('1000');
  assert.equal(await page.locator('.pressure [data-filter=id]').inputValue(),'t17468');
  await page.setViewportSize({width:1280,height:850});
  await check();
  assert.deepEqual(errors,[]);
});

test('PKO rotates a hand with its exact control and ignores the late response of an old selection',async t=>{
  const {page,chunks,errors}=await open(t,'bounty/f17125-BTN/all/enter');
  const hand=page.locator('.ko-filters [data-filter=hand]');
  const note=page.locator('.ko-rotation p');
  await note.waitFor();
  assert.match(await note.innerText(),/低 21%.*高 1\.4%/);
  assert.deepEqual(chunks,[]);
  const started=Promise.withResolvers(),release=Promise.withResolvers();
  await page.route('**/study/assets/p-pko-*/**',async route=>{
    started.resolve(route.request());
    await release.promise;
    await route.fallback();
  },{times:1});
  try{
    await hand.selectOption('A5s');
    const req=await Promise.race([started.promise,page.locator('.ko-result h2').filter({hasText:'A5s'}).waitFor()]);
    assert.ok(req,'the selected hand needs a separate PKO decision asset');
    await hand.selectOption('');
    await note.waitFor();
    release.resolve();
    await (await req.response()).finished();
    assert.ok(page.url().endsWith('/f17125-BTN/all/enter'));
    assert.match(await note.innerText(),/低 21%.*高 1\.4%/);
  }finally{release.resolve();}
  await hand.selectOption('A5s');
  await page.locator('[data-ko-rotate="f17129-LJ"]').click();
  await page.locator('.ko-result h2').filter({hasText:'A5s'}).waitFor();
  assert.ok(page.url().endsWith('/f17129-LJ/A5s/enter'));
  assert.equal(await hand.inputValue(),'A5s');
  const before=chunks.length;
  await page.locator('.ko-evidence summary').click();
  assert.equal(await page.locator('[data-ev-hand]').inputValue(),'A5s');
  assert.equal(chunks.length,before);
  assert.deepEqual(errors,[]);
});

test('catalogue, pressure and opening summaries work without downloading hand decisions',async t=>{
  const {page,chunks,errors}=await open(t,'solutions/icm/200/8/equal-15/single/pressure/1/18776');
  await page.locator('a[href="/study/pressure/t18776/5/7"]').click();
  await page.locator('.risk-reading').first().waitFor();
  await page.locator('.risk-strategy [data-review=ft-18776-BTN]').waitFor();
  assert.equal(await page.locator('.risk-strategy [data-review=ft-18776-BB]').count(),0);
  await page.locator('[data-reverse]').click();
  assert.ok(page.url().endsWith('/pressure/t18776/7/5'));
  assert.deepEqual(chunks,[]);
  await page.locator('.pressure [data-filter=coverage]').selectOption('fields');
  await page.locator('[data-panel=opening-fields] table').waitFor();
  assert.equal(await page.locator('.risk-strategy [data-filter=spot]').inputValue(),'BTN');
  assert.equal(await page.locator('.pressure [data-filter=hero]').inputValue(),'5');
  assert.equal(await page.locator('.pressure [data-filter=villain]').inputValue(),'7');
  assert.deepEqual(errors,[]);
});

test('FT exact price filter, hand and direct link stay synchronized at 320px and desktop',async t=>{
  const {page,chunks,errors}=await open(t,'strategy/t17636/4/3/CO-HJ/all/call');
  await page.setViewportSize({width:320,height:780});
  const panel=page.locator('.risk-strategy');
  const primary=panel.locator('[data-review="ft-17636-HJ-CO-R2"]');
  await primary.waitFor({timeout:6000});
  assert.deepEqual(chunks,[]);
  const coverage=page.locator('[data-filter=coverage]');
  await coverage.selectOption('replies');
  const names=await page.locator('[data-filter=id] option').allTextContents();
  assert.ok(names.length>1&&names.every(label=>label.includes('同價')));
  await page.locator('[data-compare-final]').click();
  assert.equal(await panel.locator('[data-filter=spot]').inputValue(),'CO-HJ');
  await panel.locator('[data-filter=hand]').selectOption('A5s');
  await primary.waitFor();
  assert.match(await panel.locator('.ft-contrast').innerText(),/12\.6/);
  assert.ok(page.url().endsWith('/strategy/t17636/4/3/CO-HJ/A5s/call'));
  assert.ok(chunks.length>0&&chunks.length<=2,chunks.join(','));
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
  await page.setViewportSize({width:1220,height:830});
  await page.locator('[data-filter=shape]').selectOption('SYMMETRIC');
  await page.locator('[data-filter=id]').selectOption('t17658');
  assert.match(await panel.locator('[data-filter=spot] option:checked').innerText(),/同價/);
  await panel.locator('[data-filter=spot]').selectOption('SB-UTG');
  await panel.locator('[data-review="cold-7979-UTG-SB"]').waitFor();
  assert.equal(await panel.locator('[data-filter=hand]').inputValue(),'A5s');
  assert.match(await panel.locator('.ft-contrast').innerText(),/SB 和 UTG 的碼量相同。.*雙方的 RP 都是 13\.1%/);
  assert.ok(page.url().endsWith('/strategy/t17658/6/0/SB-UTG/A5s/call'),page.url());
  assert.equal(await page.locator('.pressure [data-filter=hero]').inputValue(),'6');
  assert.equal(await page.locator('.pressure [data-filter=villain]').inputValue(),'0');
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
  assert.deepEqual(errors,[]);
});

test('FT line picker stays in place when changing the seat rotates the table above it',async t=>{
  const {page,errors}=await open(t,'strategy/t17636/4/3/CO-HJ/A5s/call');
  await page.setViewportSize({width:320,height:910});
  const panel=page.locator('.risk-strategy');
  await panel.locator('[data-review="ft-17636-HJ-CO-R2"]').waitFor();
  await page.locator('[data-compare-final]').click();
  const line=panel.locator('[data-filter=spot]');
  const before=await line.boundingBox();
  await line.selectOption('BB-SB-jam');
  await panel.locator('[data-review="t17636-BB-SB-jam"]').waitFor();
  const after=await line.boundingBox();
  assert.ok(Math.abs(after.y-before.y)<before.height,`line moved from ${before.y} to ${after.y}`);
  assert.equal(await line.evaluate(el=>el===document.activeElement),true);
  assert.deepEqual(errors,[]);
});

test('an FT seat comparison opens only the chosen peer and keeps the hand in the evidence',async t=>{
  const {page,chunks,errors}=await open(t,'strategy/t17214/5/7/BTN/all/jam');
  await page.setViewportSize({width:320,height:824});
  const panel=page.locator('.risk-strategy');
  await panel.locator('[data-review=f17214-BTN]').waitFor();
  const compare=panel.locator('[data-panel=seating]');
  assert.equal(await compare.count(),1);
  await compare.locator('summary').click();
  const select=compare.locator('[data-seating]');
  await select.selectOption('t17213');
  await compare.locator('[data-review=f17213-BTN]').waitFor();
  assert.deepEqual(chunks,[]);
  await panel.locator('[data-filter=hand]').selectOption('KJs');
  await compare.getByText(/65\.91%/).first().waitFor();
  const row=compare.locator('.ft-mix').first();
  const label=await row.locator('strong').boundingBox();
  const edge=await row.boundingBox();
  assert.ok(Math.abs(label.x+label.width-edge.x-edge.width)<2,'action value is aligned with its bar');
  assert.ok(chunks.length>0&&chunks.length<=3,chunks.join(','));
  await select.selectOption('t17638');
  await panel.locator('[data-filter=metric]').selectOption('raise');
  assert.equal(await select.inputValue(),'t17638');
  assert.equal(await compare.locator('[data-review=f17213-BTN]').count(),0);
  await compare.locator('[data-review=f17638-BTN]').click();
  assert.equal(await panel.locator('[data-ev-hand]').inputValue(),'KJs');
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  assert.deepEqual(errors,[]);
});
