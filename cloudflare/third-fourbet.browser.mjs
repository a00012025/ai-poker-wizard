import assert from 'node:assert/strict';
import test from 'node:test';
import {chromium} from 'playwright';
import {bundleSite} from './bundle-site.mjs';

test('mobile BTN returns share a hand and price, but changing the earlier 3bet requires a fresh CO decision',async t=>{
  const {default:site}=await import('data:text/javascript;base64,'+(await bundleSite()).toString('base64'));
  const browser=await chromium.launch();
  t.after(()=>browser.close());
  const page=await browser.newPage({viewport:{width:320,height:850},permissions:['clipboard-read','clipboard-write']});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.route('**/*',async route=>{
    const r=await site.fetch(new Request(route.request().url()));
    await route.fulfill({status:r.status,headers:Object.fromEntries(r.headers),body:Buffer.from(await r.arrayBuffer())});
  });
  const base='https://ai-poker-wizard.app/study/third/';
  await page.goto(base+'11601/cold-CO/ATo/model/8026');
  await page.locator('[data-third-reply=cold-BTN-20]').click();
  await page.locator('.third-evidence>summary').click();
  const matrix=page.locator('.third-evidence .ev-matrix');
  await matrix.waitFor();
  assert.equal(await matrix.locator('[data-hand]').count(),169);
  await page.locator('[data-ev-node]').selectOption('1');
  await page.locator('[data-ev-hand]').selectOption('JTs');
  const locked=base+'11601/cold-BTN-20/JTs/model/8026';
  assert.equal(page.url(),locked);
  assert.match(await page.locator('.third-take').innerText(),/JTs.+0\.5%/);
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),320);
  const copy=page.locator('[data-copy-article]');
  await copy.click();
  await copy.filter({hasText:'已複製'}).waitFor();
  const text=await page.evaluate(()=>navigator.clipboard.readText());
  assert.equal(text,await (await site.fetch(new Request(locked+'.md'))).text());
  await page.locator('[data-third-route]').selectOption('cold-BTN-9');
  await page.waitForURL(base+'11601/cold-BTN-9/JTs/model');
  assert.match(await page.locator('.third-take').innerText(),/再補 4\.5bb.+11bb/);
  await page.goto(base+'7979/cold-BTN-30/AKo/model');
  // Both CO players jam for 30bb. BTN invested 5.5bb on the first table
  // but 6bb on the second, so no price can carry over automatically.
  await page.locator('[data-third-table]').selectOption('11564');
  await page.waitForURL(/third\/11564\//);
  assert.equal(page.url(),base+'11564/cold-CO/AKo/model');
  await page.locator('[data-third-reply=cold-BTN-30]').click();
  await page.waitForURL(base+'11564/cold-BTN-30/AKo/model');
  assert.match(await page.locator('.third-take').innerText(),/再補 24bb.+62\.5bb/);
  assert.deepEqual(errors,[]);
});
