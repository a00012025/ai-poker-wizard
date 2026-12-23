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
  const deck=page.locator('.flight canvas');
  assert.equal(await deck.count(),1);
  await deck.waitFor({state:"visible"});
  const title=page.getByRole("heading",{level:1});
  assert.ok(await title.isVisible());
  await page.evaluate(()=>scrollBy(0,innerHeight*.9));
  await page.waitForFunction(()=>scrollY>0);
  await page.evaluate(()=>new Promise(requestAnimationFrame));
  assert.equal((await deck.boundingBox()).y,0);
  await title.waitFor({state:"hidden"});
  for(const phase of [.56,.86,.94,.86]){
    await page.evaluate(p=>{
      const travel=document.getElementById("tools").offsetTop;
      scrollTo(0,p*travel);
      return new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done)));
    },phase);
    assert.equal((await deck.boundingBox()).y,0);
    const revealed=await page.evaluate(()=>document.elementFromPoint(innerWidth/2,innerHeight/2).closest("#tools")!==null);
    assert.equal(revealed,phase===.94,"the slit should expose the tools and close on reverse scroll");
    if(phase===.94){
      assert.ok(await page.evaluate(()=>!document.elementFromPoint(innerWidth/2,innerHeight*.95).closest("#tools")),
        "the lower edge stays dark while the horizontal seam opens");
    }
  }
  await page.evaluate(()=>scrollTo(0,0));
  await title.waitFor({state:"visible"});
  await page.goto("https://ai-poker-wizard.app/#mcp");
  await deck.waitFor({state:"visible"});
  assert.ok(Math.abs((await page.locator("#mcp").boundingBox()).y)<2);
  await page.evaluate(()=>document.fonts.ready);
  assert.ok(await page.evaluate(()=>["Cinzel","APW Ming"].every(name=>
    [...document.fonts].some(face=>face.family.replaceAll('"',"")===name&&face.status==="loaded"))));
  await page.goto("https://ai-poker-wizard.app/");
  await deck.waitFor({state:"visible"});
  await testNavigation(page);
  await page.waitForFunction(()=>Math.abs(document.querySelector("#training").getBoundingClientRect().top)<2);
  await testArcana(page);
  await testCrystal(page);
  await testOrbit(page);
  await testPortals(page);
  await page.setViewportSize({width:360,height:800});
  await page.locator("#coach").evaluate(el=>el.scrollIntoView());
  await page.waitForFunction(()=>document.querySelector(".compass [aria-current]")?.hash==="#coach");
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  assert.deepEqual(errors,[]);
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.setViewportSize({width:360,height:800});
  await page.goto('https://ai-poker-wizard.app/');
  await page.locator('header a[href="#tools"]').click();
  const cards=page.locator("#tools .arcana a");
  assert.equal(await cards.count(),6);
  for(const card of await cards.all())assert.ok(await card.isVisible());
  assert.ok((await page.locator('#tools').boundingBox()).y<5);
  assert.equal(await deck.isVisible(),false);
  assert.ok((await page.locator('h1').boundingBox()).y<0);
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
});

async function testNavigation(page){
  const nav=page.getByRole('navigation',{name:'頁面章節',includeHidden:true});
  assert.equal(await nav.count(),1);
  assert.equal(await nav.isVisible(),false);
  await page.locator('#coach').evaluate(e=>e.scrollIntoView());
  await nav.waitFor({state:'visible'});
  const active=nav.locator('[aria-current="location"]');
  assert.equal(await active.getAttribute("href"),"#coach");
  const trigger=page.locator('#coach img[role="button"][src="/study-example.webp"]');
  await trigger.click();
  const dialog=page.getByRole('dialog',{name:'圖片檢視'});
  assert.ok(await dialog.isVisible());
  assert.equal(await dialog.locator('img').getAttribute('src'),'/study-example.webp');
  await page.keyboard.press('Escape');
  assert.equal(await dialog.isVisible(),false);
  assert.ok(await trigger.evaluate(el=>el===document.activeElement));
  await nav.locator('a[href="#training"]').click();
  await nav.locator('a[href="#training"][aria-current="location"]').waitFor();
  assert.equal(new URL(page.url()).hash,"#training");
}

async function testArcana(page){
  const cards=page.locator(".arcana a");
  const move=async fraction=>page.evaluate(f=>{
    const grid=document.querySelector(".arcana");
    scrollBy(0,grid.getBoundingClientRect().top-innerHeight*f);
    return new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done)));
  },fraction);
  await move(.82);
  const spread=await cards.evaluateAll(links=>links.slice(0,3).map(a=>a.getBoundingClientRect().width));
  await move(.1);
  const dealt=await cards.evaluateAll(links=>links.slice(0,3).map(a=>a.getBoundingClientRect().width));
  assert.ok(dealt.every((width,i)=>width>spread[i]*1.25),"cards expand from the deck as you scroll");
  const effects=new Set();
  for(const i of [0,3]){
    await cards.nth(i).evaluate(a=>scrollBy(0,a.offsetTop+a.parentElement.getBoundingClientRect().top-60));
    await page.waitForFunction(start=>[...document.querySelectorAll(".arcana a")].slice(start,start+3)
      .every(a=>a.querySelector("svg")?.getAnimations({subtree:true}).length),i);
    for(const name of await cards.evaluateAll((links,start)=>links.slice(start,start+3)
      .map(a=>a.querySelector("svg").getAnimations({subtree:true})[0].animationName),i))effects.add(name);
  }
  assert.equal(effects.size,6,"each ability has its own animation");
  await move(.1);
  const first=cards.first();
  const box=await first.boundingBox();
  await page.mouse.move(box.x+box.width*.8,box.y+box.height*.45);
  await page.waitForFunction(()=>Math.abs(new DOMMatrix(getComputedStyle(document.querySelector(".arcana a")).transform).m13)>.025);
  await move(.82);
  assert.ok((await first.boundingBox()).width<dealt[0]*.8,"reverse scroll returns the hand to the deck");
}

async function testCrystal(page) {
  const coach = page.locator('#coach');
  const stage = position => coach.evaluate(async (el, y) => {
    scrollBy(0, el.getBoundingClientRect().top - innerHeight * y);
    await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    const opacity = selector => Number(getComputedStyle(el.querySelector(selector)).opacity);
    return {question: opacity('blockquote'), response: opacity('blockquote + p'), chart: opacity('img')};
  }, position);
  const entering = await stage(.54);
  assert.ok(entering.question > entering.response, 'The question arrives before the answer');
  const rotation = () => coach.locator(".sphere i").evaluate(el => getComputedStyle(el).transform);
  const before = await rotation();
  const answer = await stage(.22);
  assert.ok(answer.response > answer.chart, 'The explanation leads into the chart');
  assert.deepEqual(await stage(-.32), {question: 1, response: 1, chart: 1});
  assert.notEqual(await rotation(), before, "Scrolling rotates the crystal");
  assert.ok((await stage(.54)).response < 1, 'Scrolling back rewinds the example');
}

async function testOrbit(page){
  const training=page.locator('#training');
  const steps=training.getByRole('group').getByRole('button');
  assert.equal(await steps.count(),5);
  const active=training.locator('[aria-pressed="true"]');
  await training.evaluate(el=>el.scrollIntoView());
  await steps.getByText('練習').click();
  await page.waitForFunction(()=>document.querySelector('#training [aria-pressed="true"]')?.textContent.includes('練習'));
  assert.ok(await training.locator('p:visible').filter({hasText:'/training'}).count());
  await training.evaluate(el=>scrollBy(0,el.getBoundingClientRect().top+(el.offsetHeight-innerHeight)/2));
  await page.waitForFunction(()=>document.querySelector('#training [aria-pressed="true"]')?.textContent.includes('排課'));
  assert.equal(await active.count(),1);
  assert.ok(await training.locator('p:visible').filter({hasText:'/today'}).count());
}

async function testPortals(page){
  const portals=page.locator('#start details');
  assert.equal(await portals.count(),4);
  await portals.last().locator('summary').click();
  await portals.last().locator('a[href="#mcp"]').waitFor({state:"visible"});
  await portals.first().locator("a").waitFor({state:"hidden"});

  await page.locator('#mcp label').filter({hasText:'Claude'}).click();
  assert.ok(await page.locator('#mcp a[href*="support.claude.com"]').isVisible());
  assert.equal(await page.locator('#mcp a[href*="developers.openai.com"]').isVisible(),false);
  await page.context().grantPermissions(['clipboard-read','clipboard-write']);
  const copy=page.getByRole('button',{name:'複製網址'});
  await copy.click();
  await page.locator('#mcp [role=status]').filter({hasText:'已複製網址'}).waitFor();
  assert.equal(await page.evaluate(()=>navigator.clipboard.readText()),'https://mcp.ai-poker-wizard.app/mcp');

  await page.locator('#install summary').nth(1).click();
  await page.getByText('/pair',{exact:true}).waitFor({state:"visible"});
}
