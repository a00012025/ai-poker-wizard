import assert from 'node:assert/strict';
import {test,before,after} from 'node:test';
import {chromium} from 'playwright';
import {bundleSite} from './bundle-site.mjs';

let browser,site;
before(async()=>{
  ({default:site}=await import("data:text/javascript;base64,"+(await bundleSite()).toString('base64')));
  browser=await chromium.launch();
});
after(()=>browser?.close());

async function article(t,id,width){
  const page=await browser.newPage({viewport:{width,height:850},reducedMotion:'reduce'});
  t.after(()=>page.close());
  await page.route('**/*',async route=>{
    const response=await site.fetch(new Request(route.request().url()));
    await route.fulfill({status:response.status,headers:Object.fromEntries(response.headers),body:Buffer.from(await response.arrayBuffer())});
  });
  await page.goto('https://ai-poker-wizard.app/study/lesson/'+id);
  await page.evaluate(()=>document.fonts.ready);
  return page;
}

test('a long scenario name stays inside the table on a narrow phone',async t=>{
  const page=await article(t,'core-icm-squeeze',320);
  const selector=await page.locator('.replay-head select').boundingBox();
  const box=await page.locator('.replay').boundingBox();
  assert.ok(selector.x>=box.x && selector.x+selector.width<=box.x+box.width);
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),320);
});

test('two-digit lesson numbers do not break across lines in the desktop sidebar',async t=>{
  const page=await article(t,'core-icm-squeeze',1280);
  const lines=await page.locator('.lesson-nav li>*>span').evaluateAll(nodes=>
    nodes.map(el=>el.offsetHeight/parseFloat(getComputedStyle(el).lineHeight)));
  assert.ok(lines.length && lines.every(x=>x<1.1));
});

test('opening the hand data preserves the page position and leaves the chapter list available',async t=>{
  const page=await article(t,'core-icm-squeeze',1024);
  const heading=page.locator('.reading-title');
  const bounds=await heading.boundingBox();
  await page.locator('.support>summary').first().click();
  await page.waitForSelector('.support[open] .ev-lab');
  assert.deepEqual(await heading.evaluate(el=>[el.offsetLeft,el.offsetWidth]),[Math.round(bounds.x),Math.round(bounds.width)]);
  assert.ok(await page.locator('.lesson-nav').isVisible());
});

test('the three digit field sizes fit on the narrowest pressure timeline and can be selected',async t=>{
  const page=await article(t,'bubble-blind-switch',320);
  const ticks=page.locator('.plot button span');
  const boxes=await ticks.evaluateAll(t=>t.map(el=>el.getBoundingClientRect()));
  assert.equal(boxes.length,11);
  assert.ok(boxes.every((x,i)=>Math.abs(x.height-boxes.at(-1).height)<1&&(!i||boxes[i-1].right<=x.left)));
  await ticks.filter({hasText:'152'}).click();
  assert.match(await page.locator('.trend output').innerText(),/6\.54/);
});

test('a long sidebar keeps the current lesson and a route to all titles within view',async t=>{
  const page=await article(t,'bounty-blinds',1280);
  const current=await page.locator('.lesson-nav [aria-current]').boundingBox();
  assert.ok(current&&current.y+current.height<850);
  assert.ok(await page.locator('.lesson-nav .back[href^="#advanced/"]').isVisible());
});

test('moving the first example hand to BTN changes the live opponents and its opening range together',async t=>{
  const page=await article(t,'core-rfi',390);
  const seat=page.locator('.replay [data-seat="BTN"]');
  assert.equal(await seat.count(),1);
  assert.equal(await page.locator('.place.out').count(),0);
  await seat.click();
  assert.equal(await page.locator('.place.out').count(),5);
  assert.equal(await page.locator('.place.acting b').textContent(),'BTN');
  assert.match(await page.locator('.opening-key').innerText(),/BTN.*A9o.*100%/);
  assert.equal(await page.locator('.opening-map [data-slot]').count(),169);
  await page.locator('.opening-map [data-slot="A9s"]').click();
  await page.locator('.opening-map [data-open="UTG"]').click();
  assert.match(await page.locator('.opening-key').innerText(),/UTG.*A9s.*100%/);
  await page.locator('.opening-map [data-slot="A9o"]').click();
  assert.match(await page.locator('.opening-key').innerText(),/UTG.*A9o.*0%/);
});

test('a full-page capture can include the end of the search directory without scrolling each title into view',async t=>{
  const page=await article(t,'core-rfi',390);
  await page.locator('a.find').click();
  await page.waitForSelector('#results a.lesson');
  const last=page.locator('#results a.lesson').last();
  assert.ok(await last.evaluate(el=>el.getBoundingClientRect().top>window.innerHeight));
  assert.ok(await last.evaluate(el=>el.querySelector('b').checkVisibility({contentVisibilityAuto:true})));
});
