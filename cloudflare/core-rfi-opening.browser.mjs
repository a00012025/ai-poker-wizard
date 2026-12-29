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

for(const width of [320,390,1280]){
  test(`core RFI position navigation stays in place and Multi 30bb select has arrow clearance at ${width}px`,async t=>{
    const page=await browser.newPage({viewport:{width,height:900}});
    t.after(()=>page.close());
    await page.route('**/*',async route=>{
      const response=await site.fetch(new Request(route.request().url()));
      await route.fulfill({status:response.status,headers:Object.fromEntries(response.headers),body:Buffer.from(await response.arrayBuffer())});
    });
    const blocked=[];
    page.on('console',m=>{if(m.type()==='error'&&/data:image\/svg/.test(m.text()))blocked.push(m.text().slice(0,80))});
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
    assert.deepEqual(blocked,[],'The depth selector must render its arrow under the production content security policy');
    const padding=await select.evaluate(el=>parseFloat(getComputedStyle(el).paddingRight));
    assert.ok(padding>=30,`Multi 30bb select needs at least 30px right padding for its arrow, got ${padding}px`);
    const replay=page.locator('.replay-head.first-in-head select');
    assert.equal(await replay.count(),2);
    for(const item of await replay.all()){
      const box=await item.evaluate(el=>{
        const style=getComputedStyle(el);
        const context=document.createElement('canvas').getContext('2d');
        context.font=[style.fontWeight,style.fontSize,style.fontFamily].join(' ');
        const text=Math.max(...[...el.options].map(o=>context.measureText(o.textContent).width));
        const inset=parseFloat(style.paddingRight);
        return {inset,text,available:el.clientWidth-parseFloat(style.paddingLeft)-inset,
          positioned:style.appearance==='none'&&style.backgroundImage!=='none'&&style.backgroundPositionX.includes(' - ')};
      });
      assert.ok(box.inset>=30&&box.positioned,'replay dropdown needs an inset arrow at '+width+'px');
      assert.ok(box.available>=box.text,'longest choice needs '+box.text+'px but has '+box.available+'px');
    }
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'opening controls must not overflow the viewport');
  });
}

test('讀者能固定一組牌再換碼量，切換後仍可用鍵盤查看其餘牌',async t=>{
  const page=await browser.newPage({viewport:{width:360,height:860}});
  t.after(()=>page.close());
  await page.route('**/*',async route=>{
    const response=await site.fetch(new Request(route.request().url()));
    await route.fulfill({status:response.status,headers:Object.fromEntries(response.headers),body:Buffer.from(await response.arrayBuffer())});
  });
  await page.goto('http://127.0.0.1:8682/study/lesson/icm-bb-vs-button-depth');
  const g=page.locator('[data-decision-range]').filter({has:page.locator('[data-dc-mark]')}).first();
  const button=g.locator('[data-dc-mark]');
  const visible=g.locator('[data-hand]:not(.dc-muted)');
  await button.click();
  assert.equal(await visible.count(),32);
  const before=await visible.evaluateAll(bs=>bs.map(x=>x.dataset.hand));
  await g.locator('[data-spot="1"]').click();
  assert.deepEqual(await visible.evaluateAll(bs=>bs.map(x=>x.dataset.hand)),before);
  assert.ok((await g.locator('[data-hand="22"]').getAttribute('aria-label')).includes('跟注'));
  await g.locator('[data-hand="22"]').press('ArrowLeft');
  assert.equal(await page.locator(':focus').getAttribute('data-hand'),'32o');
  await button.click();
  assert.equal(await visible.count(),169);
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
});
