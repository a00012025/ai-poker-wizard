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
  assert.match(await detail.innerText(),/全下到 24bb.*100%/);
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
  await p.goto(url);
  await p.locator('.phase-config').waitFor();
  const choices=p.locator('.phase-config select');
  for(const width of [320,390,768,880,1280]){
    await p.setViewportSize({width,height:900});
    const fit=await choices.evaluateAll(list=>list.every(el=>{
      const font=getComputedStyle(el);
      const c=document.createElement('canvas').getContext('2d');
      c.font=[font.fontWeight,font.fontSize,font.fontFamily].join(' ');
      const width=el.clientWidth-parseFloat(font.paddingLeft)-parseFloat(font.paddingRight)-20;
      return [...el.options].every(o=>c.measureText(o.textContent).width<=width);
    }));
    assert.ok(fit,'keep the all-in suffix visible at '+width);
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
