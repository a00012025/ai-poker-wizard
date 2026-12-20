import {test} from 'node:test';
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {bundleSite} from './bundle-site.mjs';

async function lab(t){
  const {default:site}=await import('data:text/javascript;base64,'+(await bundleSite()).toString('base64'));
  const browser=await chromium.launch();
  t.after(()=>browser.close());
  const errors=[];
  async function visit(url){
    const p=await browser.newPage({viewport:{width:320,height:900},permissions:['clipboard-read','clipboard-write']});
    p.setDefaultTimeout(7000);
    const data=[];
    p.on('pageerror',e=>errors.push(e.message));
    await p.route('**/*',async r=>{
      const request=new URL(r.request().url());
      const key=request.pathname.match(/^\/study\/assets\/(p-[^/]+)\//)?.[1];
      if(key)data.push(key);
      const res=await site.fetch(new Request(request));
      await r.fulfill({status:res.status,headers:Object.fromEntries(res.headers),body:Buffer.from(await res.arrayBuffer())});
    });
    assert.equal((await p.goto(url)).status(),200);
    await p.locator('.approach .phase-config').waitFor();
    return {p,data};
  }
  const base='https://ai-poker-wizard.app/study/approach/';
  return {base,visit,errors,site};
}

test('same cost on two different shoves keeps 88, its exact stage and all 169 cells on a narrow phone',async t=>{
  const {base,visit,errors,site}=await lab(t);
  const first=base+'far/SB-vs-CO-20-jam/152/88/call/160';
  const next=base+'far/SB-vs-BTN-15-jam/152/88/call/160';
  const {p}=await visit(first);
  const panel=p.locator('.phase-matched');
  const co=panel.locator('[data-source="SB-vs-CO-20-jam"]');
  const btn=panel.locator('[data-source="SB-vs-BTN-15-jam"]');
  assert.equal(await co.getAttribute('aria-pressed'),'true');
  assert.match(await co.innerText(),/1\.91%/);
  assert.match(await btn.innerText(),/93\.22%/);
  for(const w of [320,390,768,1280]){
    await p.setViewportSize({width:w,height:848});
    assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),w);
    assert.deepEqual(await panel.evaluate(el=>Array.from(el.querySelectorAll('button,small,b')).filter(e=>e.scrollWidth>e.clientWidth+1).map(e=>e.innerText)),[]);
  }
  await btn.click();
  await p.waitForURL(next);
  assert.equal(await btn.getAttribute('aria-pressed'),'true');
  assert.equal(await p.locator('.phase-cards [data-hand]').count(),169);
  await p.locator('[data-copy-article]').click();
  await p.getByText('已複製 ✓',{exact:true}).waitFor();
  assert.equal(await p.evaluate(()=>navigator.clipboard.readText()),await (await site.fetch(new Request(next+'.md'))).text());
  await p.locator('[data-at="180"]').first().click();
  await p.waitForURL(next.replace('152','180'));
  assert.match(await btn.innerText(),/100%/);
  await p.locator('[data-switch=spot]').selectOption('SB-vs-BTN-14.9');
  await panel.waitFor({state:'detached'});
  assert.match(await p.locator('.phase-message').innerText(),/4\.9bb/);
  assert.equal(await p.locator('[data-switch=ref]').isDisabled(),true);
  assert.deepEqual(errors,[]);
});

test('openers stay on the same hand through a lazy comparison, a row click, the clipboard and a cold visit',async t=>{
  const {base,visit,errors,site}=await lab(t);
  const path=base+'near/SB-CO/152/98s/call/chip/changes';
  const {p,data}=await visit(path);
  const seats=p.locator('.phase-seats');
  assert.deepEqual(await seats.locator('[data-out]').evaluateAll(items=>items.map(el=>el.firstChild.textContent)),['UTG','UTG+1','LJ','HJ','BTN']);
  assert.equal(await seats.locator('[data-covers]').count(),0);
  assert.match(await p.locator('.phase-exposure').innerText(),/12bb/);
  const rows=p.locator('[data-opener]');
  assert.deepEqual(await rows.evaluateAll(xs=>xs.map(x=>x.dataset.opener)),['UTG','UTG+1','LJ','HJ','CO','BTN']);
  assert.ok(!data.some(x=>/p-third-\d+-(UTG|BTN)$/.test(x)));
  const initial=data.length;
  const btn=p.locator('[data-opener=BTN]');
  assert.match(await btn.innerText(),/15\.9%/);
  await p.locator('[data-by-hand="1"]').click();
  await p.waitForURL(path+'/hand');
  assert.match(await btn.innerText(),/99\.9%/);
  assert.ok(data.length>initial);
  const loaded=data.length;
  await p.locator('[data-by-hand="0"]').click();
  await p.locator('[data-by-hand="1"]').click();
  assert.equal(data.length,loaded);
  await p.locator('[data-opener="UTG+1"]').click();
  const selected=path.replace('SB-CO','SB-UTG+1')+'/hand';
  await p.waitForURL(selected);
  assert.equal(await p.locator('[data-opener="UTG+1"]').getAttribute('aria-pressed'),'true');
  assert.equal(await p.locator('.phase-cards [aria-pressed=true][data-hand]').textContent(),'98s');
  assert.match(await p.locator('.phase-message').innerText(),/UTG\+1.*2bb.*SB/);
  assert.match(await p.locator('[data-focus-mix]').innerText(),/58\.4%/);
  await p.locator('[data-copy-article]').click();
  await p.locator('[data-copy-article]').filter({hasText:'已複製'}).waitFor();
  const copied=await p.evaluate(()=>navigator.clipboard.readText());
  assert.ok(copied.includes(selected));
  assert.equal(copied,await (await site.fetch(new Request(selected+'.md'))).text());
  const {p:fresh}=await visit(selected);
  assert.equal(await fresh.locator('[data-by-hand="1"]').getAttribute('aria-pressed'),'true');
  assert.deepEqual(await rows.allInnerTexts(),await fresh.locator('[data-opener]').allInnerTexts());
  const switches=fresh.locator('[data-opener-metric]');
  assert.equal(await switches.count(),4);
  await fresh.locator('[data-opener-metric=raise]').click();
  await fresh.waitForURL(selected.replace('/call/','/raise/'));
  assert.equal(await fresh.locator('.phase-config [data-switch=metric]').inputValue(),'raise');
  assert.match(await fresh.locator('[data-opener="UTG+1"]').innerText(),/41\.6%/);
  for(const width of [320,390,768,1280]){
    await fresh.setViewportSize({width,height:900});
    assert.equal(await fresh.evaluate(()=>document.documentElement.scrollWidth),width);
    assert.ok(await fresh.locator('[data-opener]').evaluateAll(rows=>rows.every(row=>{
      const track=row.querySelector('.ev-bar');
      return row.clientHeight>=40&&row.scrollWidth<=row.clientWidth+1&&track.clientWidth>80&&
        [...row.children].every(e=>e.scrollWidth<=e.clientWidth+1);
    })));
  }
  const {p:solo}=await visit(base+'near/UTG+1-UTG/152/AQo/raise/chip/hand');
  assert.equal(await solo.locator('[data-opener]').count(),0);
  assert.equal(await solo.locator('.phase-cards [data-hand]').count(),169);
  await solo.goto(base+'far/SB-CO/160/KJo/raise/250/hand');
  assert.match(await solo.locator('.phase-exposure').innerText(),/BB/);
  assert.equal(await solo.locator('.phase-seats [data-covers]').count(),1);
  const detail=solo.locator('.opener-commitment');
  await detail.waitFor();
  const summary=await detail.innerText();
  for(const value of ['9.9bb','0.1bb','73.3%'])assert.ok(summary.includes(value));
  const sizes=await detail.locator('li').evaluateAll(items=>items.map(el=>({
    text:el.innerText.replace(/\s/g,''),top:el.offsetTop,overflow:el.scrollWidth>el.clientWidth+1,
  })));
  assert.deepEqual(sizes.map(s=>s.text),['4bb0%','9.9bb28.6%','10bb44.7%']);
  assert.ok(sizes.every(s=>!s.overflow&&s.top===sizes[0].top));
  assert.match(await solo.locator('[data-opener="CO"]').innerText(),/28\.6%/);
  await solo.locator('[data-opener-metric=jam]').click();
  assert.match(await solo.locator('[data-opener="CO"]').innerText(),/44\.7%/);
  await solo.locator('.phase-cards [data-hand="QTs"]').click();
  await solo.locator('[data-opener-metric=raise]').click();
  assert.match(await solo.locator('[data-opener="CO"]').innerText(),/56\.7%/);
  const most=await solo.locator('.phase-cards [data-hand="QTs"]').evaluate(el=>el.style.getPropertyValue('--ink'));
  assert.equal(most.trim(),'#8c50d0');
  const key=await solo.locator('.phase-cards > small').innerText();
  assert.ok(key.includes('單一')&&key.includes('合計'));
  await solo.locator('[data-at="152"]').first().click();
  await detail.waitFor({state:'detached'});
  assert.deepEqual(errors,[]);
});
