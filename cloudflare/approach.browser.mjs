import {before,after,test} from 'node:test';
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {bundleSite} from './bundle-site.mjs';

let site,browser;
before(async()=>{
  ({default:site}=await import('data:text/javascript;base64,'+(await bundleSite()).toString('base64')));
  browser=await chromium.launch();
});
after(async()=>browser?.close());

test('switch stages without moving the hand, follow the high pressure side and return to a copied link',async t=>{
  const p=await browser.newPage({viewport:{width:320,height:900},reducedMotion:'reduce'});
  t.after(()=>p.close());
  p.setDefaultTimeout(7000);
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  await p.route('**/*',async r=>{
    const res=await site.fetch(new Request(r.request().url()));
    await r.fulfill({status:res.status,headers:Object.fromEntries(res.headers),body:Buffer.from(await res.arrayBuffer())});
  });
  const base='https://ai-poker-wizard.app/study/';
  const path='approach/near/HJ/250/33/raise/chip';
  const res=await p.goto(base+path);
  assert.equal(res.status(),200);
  const matrix=p.locator('.approach .hand-matrix');
  await matrix.waitFor();
  assert.equal(await matrix.locator(':scope > *').count(),169);
  assert.equal(await matrix.locator('[aria-pressed=true]').textContent(),'33');
  const detail=p.locator('.approach [data-focus-mix]');
  assert.match(await detail.innerText(),/棄牌.*100%/);
  assert.deepEqual(await p.locator('.phase-focus :is([data-focus-mix],.phase-base) span').evaluateAll(spans=>spans.map(s=>s.getBoundingClientRect().left)),await p.locator('.phase-focus').evaluate(s=>Array(2).fill(s.getBoundingClientRect().left+parseFloat(getComputedStyle(s).paddingLeft)+s.clientLeft)));
  await p.locator('[data-mode="1"]').click();
  await p.waitForURL(base+path+'/changes');
  assert.match(await matrix.locator('[data-hand="33"]').getAttribute('aria-label'),/減少 86\.3/);
  const hand33=matrix.locator('[data-hand="33"]');
  const fill=()=>hand33.evaluate(e=>getComputedStyle(e).backgroundColor);
  const selected=await fill();
  assert.ok(await hand33.evaluate(e=>parseFloat(getComputedStyle(e).outlineWidth)>0));
  await matrix.locator('[data-hand="A5o"]').click();
  assert.equal(await fill(),selected,'selection must preserve the frequency change colour');
  await hand33.hover();
  assert.equal(await fill(),selected,'hover must keep the action visible');
  await hand33.click();
  await p.locator('[data-mode="0"]').click();
  await p.locator('.approach .phase-rail [data-at="160"]').click();
  assert.match(await detail.innerText(),/加到 2bb.*100%/);
  await matrix.locator('[data-hand="33"]').press('ArrowDown');
  assert.equal(await matrix.locator('button:focus').textContent(),'32o');
  await matrix.locator('[data-hand="A5o"]').click();
  await p.locator('.approach .phase-rail [data-at="250"]').click();
  await p.waitForURL(base+'approach/near/HJ/250/A5o/raise/chip');
  await p.reload();
  assert.equal(await matrix.locator('[aria-pressed=true]').textContent(),'A5o');
  assert.match(await detail.innerText(),/加到 2bb.*100%/);
  await p.locator('.approach select[data-switch="spot"]').selectOption('BB-CO');
  await p.waitForURL(/near\/BB-CO\//);
  await matrix.locator('[data-hand=JTs]').click();
  assert.match(await detail.innerText(),/全下有效籌碼 24bb.*100%/);
  for(const width of [320,390,768,1280]){
    await p.setViewportSize({width,height:900});
    assert.deepEqual(await matrix.evaluate(m=>[getComputedStyle(m).gridTemplateColumns.split(' ').length,document.body.scrollWidth]),[13,width]);
  }
  await p.goto(base+'lesson/approach-cover-hijack');
  await p.locator('[data-material=approach] summary').click();
  await matrix.waitFor();
  assert.equal(await matrix.locator('[aria-pressed=true]').textContent(),'33');
  assert.deepEqual(errors,[]);
});

test('show the comparison before the controls and expose the original weight and EV without leaving the matrix',async t=>{
  const p=await browser.newPage({viewport:{width:320,height:900},reducedMotion:'reduce'});
  t.after(()=>p.close());
  p.setDefaultTimeout(6500);
  await p.route('**/*',async r=>{
    const res=await site.fetch(new Request(r.request().url()));
    await r.fulfill({status:res.status,headers:Object.fromEntries(res.headers),body:Buffer.from(await res.arrayBuffer())});
  });
  const url='https://ai-poker-wizard.app/study/approach/equal/BB-BTN4-jam/160/JJ/call/180';
  // Opening, BB three-bet and the original raiser’s four-bet must fit at each grid breakpoint.
  for(const path of ['far/SB-reply-2.25-4.5/160/AQo/jam/152',url.split('/approach/')[1]]){
    await p.goto('https://ai-poker-wizard.app/study/approach/'+path);
    await p.locator('.phase-config').waitFor();
    for(const width of [320,360,390,416,480,574,656,768,880,1024,1280]){
      await p.setViewportSize({width,height:900});
      const clipped=await p.locator('.phase-config select').evaluateAll(list=>list.flatMap(el=>{
        const font=getComputedStyle(el);
        const c=document.createElement('canvas').getContext('2d');
        c.font=[font.fontWeight,font.fontSize,font.fontFamily].join(' ');
        const width=el.clientWidth-parseFloat(font.paddingLeft)-parseFloat(font.paddingRight)-20;
        return [...el.options].map(o=>o.textContent).filter(s=>c.measureText(s).width>width);
      }));
      assert.deepEqual(clipped,[],'keep the price and all-in label visible at '+width+' in '+path);
    }
  }
  await p.setViewportSize({width:320,height:900});
  const lead=p.locator('.phase-config').evaluate(e=>e.previousElementSibling.innerText);
  assert.match(await lead,/JJ.*5\.18.*0\.55/);
  const detail=p.locator('[data-weights]');
  await detail.locator('summary').click();
  assert.match(await detail.innerText(),/2\.33346/);
  await p.locator('button[data-hand="KK"]').click();
  assert.equal(await detail.evaluate(d=>d.open),true);
  assert.match(await detail.innerText(),/KK/);
  const missing='https://ai-poker-wizard.app/study/approach/equal/BTN-BB3/180/AA/raise/250/changes';
  await p.goto(missing);
  await p.locator('.phase-config').waitFor();
  assert.equal(await p.locator('.phase-tabs [data-mode="1"]').isDisabled(),true);
  assert.equal(await p.locator('.phase-tabs [data-mode="0"]').getAttribute('aria-pressed'),'true');
  assert.match(await p.locator('.phase-cards [data-hand="AA"]').getAttribute('aria-label'),/跟注 100%/);
  const total=p.locator('.phase-timeline [data-at="chip"] b').first();
  assert.match(await total.innerText(),/0\.1%/);
  assert.ok(await total.evaluate(e=>e.clientHeight<=parseFloat(getComputedStyle(e).lineHeight)+1));
  await p.locator('[data-switch="metric"]').selectOption('jam');
  assert.equal(await p.locator('.phase-tabs [data-mode="1"]').isEnabled(),true);
  assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),320);
});

test('choosing a first response preserves the actor, opponent and hand in both directions and in copied Markdown',async t=>{
  const p=await browser.newPage({viewport:{width:320,height:900},permissions:['clipboard-read','clipboard-write']});
  t.after(()=>p.close());
  p.setDefaultTimeout(7000);
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  await p.route('**/*',async r=>{
    const res=await site.fetch(new Request(r.request().url()));
    await r.fulfill({status:res.status,headers:Object.fromEntries(res.headers),body:Buffer.from(await res.arrayBuffer())});
  });
  const root='https://ai-poker-wizard.app/study/approach/';
  await p.goto(root+'near/HJ/152/AQo/raise/chip');
  const spots=p.locator('.phase-config [data-switch=spot]');
  await spots.waitFor();
  const raises=spots.locator('optgroup:has(option[value="BTN-BB3"])');
  assert.equal(await raises.locator('option[value="BTN-BB5-jam"]').count(),1);
  assert.equal(await spots.locator('optgroup:has(option[value="BTN-UTG"]) option').count(),5);
  await spots.selectOption('BTN-UTG');
  await p.waitForURL(root+'near/BTN-UTG/152/AQo/raise/chip');
  assert.equal(await p.locator('.phase-cards [data-hand]').count(),169);
  assert.match(await p.locator('[data-focus-mix]').innerText(),/31\.4%/);
  await p.locator('[data-weights] summary').click();
  assert.match(await p.locator('[data-weights]').innerText(),/-0\.54063/);
  const risk=p.locator('.phase-risk');
  assert.match(await risk.innerText(),/4\.09%/);
  assert.match(await risk.innerText(),/15\.36%/);
  const directions=risk.locator('section:last-child tbody tr');
  assert.deepEqual(await directions.evaluateAll(rows=>rows.map(r=>[...r.cells].map(c=>c.textContent))),
    [['BTN 對 UTG','1.178','4.09%'],['UTG 對 BTN','1.887','15.36%']]);
  assert.ok(await directions.evaluateAll(rows=>rows.every(r=>r.clientHeight<=parseFloat(getComputedStyle(r).lineHeight)+8)));
  for(const hand of ['5/0','0/5'])assert.equal(await risk.locator('a[href="/study/pressure/t11617/'+hand+'"]').count(),1);
  const tracks=p.locator('.phase-config [data-switch=track]');
  await tracks.selectOption('far');
  await p.waitForURL(root+'far/BTN-UTG/152/AQo/raise/chip');
  await spots.selectOption('BTN-UTG+1');
  await p.waitForURL(root+'far/BTN-UTG+1/152/AQo/raise/chip');
  await p.locator('.phase-cards [data-hand=AJs]').click();
  await p.locator('[data-mode="1"]').click();
  const url=root+'far/BTN-UTG+1/152/AJs/raise/chip/changes';
  await p.waitForURL(url);
  await p.locator('[data-copy-article]').click();
  await p.locator('[data-copy-article]').filter({hasText:'已複製'}).waitFor();
  const copied=await p.evaluate(()=>navigator.clipboard.readText());
  assert.ok(copied.includes(url));
  assert.equal(copied,await (await site.fetch(new Request(url+'.md'))).text());
  await p.reload();
  await spots.waitFor();
  assert.equal(await spots.inputValue(),'BTN-UTG+1');
  assert.equal(await p.locator('.phase-cards [data-hand=AJs]').getAttribute('aria-pressed'),'true');
  assert.equal(await p.locator('[data-mode="1"]').getAttribute('aria-pressed'),'true');
  for(const width of [320,390,768,1280]){
    await p.setViewportSize({width,height:900});
    assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),width);
    assert.ok(await directions.evaluateAll(rows=>rows.every(r=>r.clientHeight<=parseFloat(getComputedStyle(r).lineHeight)+8)));
  }
  assert.deepEqual(errors,[]);
});

test('fixed ICM depths restore a linked UTG stage and show each SB price before changing to BB',async t=>{
  const p=await browser.newPage({viewport:{width:320,height:900},reducedMotion:'reduce'});
  t.after(()=>p.close());
  p.setDefaultTimeout(7000);
  const errors=[],assets=[];
  p.on('pageerror',e=>errors.push(e.message));
  await p.route('**/*',async request=>{
    const path=new URL(request.request().url()).pathname;
    if(path.startsWith('/study/assets/'))assets.push(path.split('/')[3]);
    const res=await site.fetch(new Request(request.request().url()));
    await request.fulfill({status:res.status,headers:Object.fromEntries(res.headers),body:Buffer.from(await res.arrayBuffer())});
  });
  const base='https://ai-poker-wizard.app/study/approach/';
  const res=await p.goto(base+'equal20/UTG/152/A9o/raise/chip');
  assert.equal(res.status(),200);
  const track=p.locator('.phase-config [data-switch=track]'),spot=p.locator('.phase-config [data-switch=spot]');
  await track.waitFor();
  assert.equal(await track.inputValue(),'equal20');
  assert.equal(await p.locator('[data-hand="A9o"]').getAttribute('aria-pressed'),'true');
  assert.equal(await p.locator('.phase-cards [data-hand]').count(),169);
  assert.match(await p.locator('[data-focus-mix]').innerText(),/2bb.*100%/);
  assert.ok(assets.includes('icm')&&assets.includes('meta'),assets.join(','));
  assert.ok(assets.every(s=>s==='icm'||s==='meta'||s.startsWith('p-icm')||s.startsWith('p-single')),assets.join(','));
  assert.equal(await p.locator('.phase-risk a').count(),0);
  await track.selectOption('equal50');
  await p.waitForURL(base+'equal50/UTG/152/A9o/raise/chip');
  await spot.selectOption('SB');
  await p.waitForURL(base+'equal50/SB/152/A9o/raise/chip');
  const rows=p.locator('.phase-timeline [data-at] span:first-child');
  assert.deepEqual(await rows.locator('small').allTextContents(),['3.5bb','3.5bb','3.5bb','2.5bb','2.5bb']);
  assert.equal(await spot.locator('option[value="BTN-BB3"]').count(),0);
  await spot.selectOption('BB-CO');
  await p.waitForURL(base+'equal50/BB-CO/152/A9o/raise/chip');
  assert.match(await p.locator('.phase-message').innerText(),/CO 開到 2\.1bb/);
  assert.match(await p.locator('.phase-risk').innerText(),/BB 對 CO.*CO 對 BB/s);
  await p.reload();
  await spot.waitFor();
  assert.equal(await spot.inputValue(),'BB-CO');
  assert.equal(await track.inputValue(),'equal50');
  assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),320);
  assert.deepEqual(errors,[]);
});

test('switching opener and blind keeps the visible grid, hand and both comparison stages in place',async t=>{
  const p=await browser.newPage({reducedMotion:'reduce'});
  t.after(()=>p.close());
  p.setDefaultTimeout(7000);
  await p.route('**/*',async request=>{
    const res=await site.fetch(new Request(request.request().url()));
    await request.fulfill({status:res.status,headers:Object.fromEntries(res.headers),body:Buffer.from(await res.arrayBuffer())});
  });
  const base='https://ai-poker-wizard.app/study/approach/';
  const matrix=p.locator('.phase-cards .hand-matrix');
  const active=p.locator('.phase-pair [aria-pressed=true]');
  const top=()=>matrix.evaluate(e=>e.getBoundingClientRect().top);
  const change=async(spot,path,title)=>{
    const before=await top();
    await p.locator('[data-side="'+spot+'"]').click();
    await p.waitForURL(base+path);
    assert.equal(await active.getAttribute('aria-label'),title);
    assert.equal(await matrix.locator('[aria-pressed=true]').textContent(),'A9o');
    assert.ok(Math.abs(before-await top())<1,'hand grid moved at '+p.viewportSize().width+'px, '+path);
  };
  for(const width of [320,390,768,1280]){
    await p.setViewportSize({width,height:880});
    await p.goto(base+'equal50/BB-CO/152/A9o/call/180/changes');
    await matrix.waitFor();
    await matrix.evaluate(el=>window.scrollBy(0,el.getBoundingClientRect().top-260));
    await change('CO','equal50/CO/152/A9o/raise/180/changes','CO 開池');
    await change('BB-CO','equal50/BB-CO/152/A9o/call/180/changes','BB 面對 CO 開到 2.1bb');
    await p.goto(base+'equal/SB/160/A9o/call/chip');
    await matrix.waitFor();
    await matrix.evaluate(el=>window.scrollBy(0,el.getBoundingClientRect().top-260));
    await change('BB-limp','equal/BB-limp/160/A9o/call/chip','BB 面對 SB limp');
    await change('BB-SB','equal/BB-SB/160/A9o/call/chip','BB 面對 SB 開到 4.5bb');
    await change('SB','equal/SB/160/A9o/call/chip','SB 開池');
    assert.ok(await p.locator('[data-side]').evaluateAll(list=>list.every(el=>el.clientWidth>=el.scrollWidth)));
    assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),width);
  }
});
