import {test} from 'node:test';
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {bundleSite} from './bundle-site.mjs';

test('phone-sized postflop ranges keep exact cells reachable without a wall of hands',async t=>{
  const {default:site}=await import('data:text/javascript;base64,'+(await bundleSite()).toString('base64'));
  const browser=await chromium.launch();
  t.after(()=>browser.close());
  const p=await browser.newPage({viewport:{width:320,height:850},reducedMotion:'reduce'});
  p.setDefaultTimeout(5000);
  await p.route('**/*',async route=>{
    const response=await site.fetch(new Request(route.request().url()));
    await route.fulfill({status:response.status,headers:Object.fromEntries(response.headers),body:Buffer.from(await response.arrayBuffer())});
  });
  const base='https://ai-poker-wizard.app/study/';
  await p.goto(base+'spot/limp-Ad6s2h-X/A2o');
  const grid=p.locator('.post-grid');
  await grid.waitFor();
  assert.equal(await grid.locator('[data-hand]').count(),140);
  const visible=grid.locator('button:visible');
  assert.ok(await visible.count()<=25);
  assert.ok((await grid.boundingBox()).height<400);
  assert.equal(await p.locator('[data-post-rank]').inputValue(),'A');
  const tendency=p.locator('.post-tendency');
  assert.match(await tendency.innerText(),/18\.8%/);
  await p.locator('[data-post-rank]').selectOption('K');
  assert.match(await tendency.innerText(),/57\.9%/);
  assert.ok((await visible.allTextContents()).every(name=>name.includes('K')));
  await grid.locator('[data-hand=KQo]').click();
  assert.equal(p.url(),base+'spot/limp-Ad6s2h-X/KQo');
  const active=()=>grid.locator('button:visible[tabindex="0"]').getAttribute('data-hand');
  assert.equal(await active(),'KQo');
  await p.locator('[data-ev-hand]').selectOption('62o');
  assert.equal(await p.locator('[data-post-rank]').inputValue(),'6');
  assert.ok(await grid.locator('[data-hand="62o"]').isVisible());
  assert.equal(await p.evaluate(()=>document.body.scrollWidth),320);
  await p.setViewportSize({width:1280,height:850});
  assert.equal(await visible.count(),140);
  assert.ok((await grid.boundingBox()).height<690);
  await grid.locator('[data-hand="63s"]').focus();
  await p.keyboard.press('ArrowRight'); // 62s is missing. Stay in row.
  assert.equal(await grid.locator('button:focus').getAttribute('data-hand'),'63s');
  await grid.locator('[data-hand="QJs"]').focus();
  await p.keyboard.press('ArrowLeft'); // Jump over the vacant QQ cell.
  assert.equal(await active(),'KQo');
  await p.keyboard.press('ArrowLeft'); // AQo is missing. Stay in row.
  assert.equal(await active(),'KQo');
  await p.keyboard.press('ArrowDown');
  assert.equal(await active(),'KJo');
  await p.setViewportSize({width:320,height:850});
  assert.equal(await active(),'KJo');
  await p.goto(base+'spot/c30-BTN-Ad6s2h-X/33');
  await p.locator('details:has(>.ev-post)>summary').click();
  await p.locator('.variants a[href$="/3s3h"]').click();
  assert.equal(p.url(),base+'equity/c30-BTN-Ad6s2h-X/33/80/curve/0/3s3h');
  await p.waitForSelector('.combos [data-combo="3s3h"][aria-pressed=true]');
});
