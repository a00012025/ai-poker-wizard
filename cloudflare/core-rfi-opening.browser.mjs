import assert from 'node:assert/strict';
import {after,before,test} from 'node:test';
import {chromium} from 'playwright';
import {bundleSite} from './bundle-site.mjs';

let site,browser;
before(async()=>{
  ({default:site}=await import('data:text/javascript;base64,'+(await bundleSite()).toString('base64')));
  browser=await chromium.launch();
});
after(()=>browser?.close());

for(const width of [390,1280]){
  test(`core RFI position navigation stays in place and Multi 30bb select has arrow clearance at ${width}px`,async t=>{
    const page=await browser.newPage({viewport:{width,height:900}});
    t.after(()=>page.close());
    await page.route('**/*',async route=>{
      const response=await site.fetch(new Request(route.request().url()));
      await route.fulfill({status:response.status,headers:Object.fromEntries(response.headers),body:Buffer.from(await response.arrayBuffer())});
    });
    await page.goto('http://127.0.0.1:8682/study/lesson/core-rfi');
    const map=page.locator('.opening-map');
    await map.waitFor();
    const select=map.locator('[data-depth-select]');
    await select.waitFor();
    await select.selectOption('30');
    const position=map.locator('[data-open="UTG"]');
    await position.scrollIntoViewIfNeeded();
    const before=(await position.boundingBox()).y;
    await map.locator('[data-open="UTG+1"]').click();
    assert.equal(await map.locator('[data-open="UTG+1"]').getAttribute('aria-pressed'),'true');
    await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))));
    assert.ok(Math.abs((await position.boundingBox()).y-before)<2,'changing UTG to UTG+1 must not jump the reader page');
    assert.match(await map.locator('output').innerText(),/UTG\+1/);
    await position.click();
    assert.ok(Math.abs((await position.boundingBox()).y-before)<2);
    const padding=await select.evaluate(el=>parseFloat(getComputedStyle(el).paddingRight));
    assert.ok(padding>=30,`Multi 30bb select needs at least 30px right padding for its arrow, got ${padding}px`);
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'opening controls must not overflow the viewport');
  });
}
