import {test} from 'node:test';
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {bundleSite} from './bundle-site.mjs';

test('scrolling through the deck reveals navigation, with no pinned transition in reduced motion',async t=>{
  const {default:site}=await import('data:text/javascript;base64,'+(await bundleSite()).toString('base64'));
  const browser=await chromium.launch();
  t.after(()=>browser.close());
  const page=await browser.newPage({viewport:{width:1280,height:800}});
  const errors=[];
  page.on("pageerror",error=>errors.push(error.message));
  page.on("console",msg=>{if(msg.type()==="error")errors.push(msg.text());});
  await page.route('**/*',async route=>{
    const res=await site.fetch(new Request(route.request().url()));
    await route.fulfill({status:res.status,headers:Object.fromEntries(res.headers),body:Buffer.from(await res.arrayBuffer())});
  });
  await page.goto('https://ai-poker-wizard.app/');
  const deck=page.locator('canvas');
  assert.equal(await deck.count(),1);
  await deck.waitFor({state:"visible"});
  const title=page.getByRole("heading",{level:1});
  assert.ok(await title.isVisible());
  await page.evaluate(()=>scrollBy(0,innerHeight*.9));
  await page.waitForFunction(()=>scrollY>0);
  await page.evaluate(()=>new Promise(requestAnimationFrame));
  assert.equal((await deck.boundingBox()).y,0);
  await title.waitFor({state:"hidden"});
  for(const phase of [.56,.86]){
    await page.evaluate(p=>{
      const travel=document.getElementById("tools").offsetTop;
      scrollTo(0,p*travel);
      return new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done)));
    },phase);
    assert.equal((await deck.boundingBox()).y,0);
  }
  await page.evaluate(()=>scrollTo(0,0));
  await title.waitFor({state:"visible"});
  await page.goto("https://ai-poker-wizard.app/#mcp");
  await deck.waitFor({state:"visible"});
  assert.ok(Math.abs((await page.locator("#mcp").boundingBox()).y)<2);
  assert.deepEqual(errors,[]);
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.setViewportSize({width:360,height:800});
  await page.goto('https://ai-poker-wizard.app/');
  await page.locator('header a[href="#tools"]').click();
  assert.ok((await page.locator('#tools').boundingBox()).y<5);
  assert.equal(await deck.isVisible(),false);
  assert.ok((await page.locator('h1').boundingBox()).y<0);
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
});
