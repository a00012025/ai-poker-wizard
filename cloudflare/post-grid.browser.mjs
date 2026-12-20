import {test} from 'node:test';
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {bundleSite} from './bundle-site.mjs';

async function expectRange(el,width){
  await el.waitFor();
  const seen=await el.evaluate(grid=>{
    const all=[...grid.children],rects=all.map(n=>n.getBoundingClientRect());
    const column=r=>Math.round(r.left),row=r=>Math.round(r.top);
    const invalid=all.flatMap((n,i)=>{
      const r=rects[i];
      if(!r.width||Math.abs(r.height-Math.max(24,r.width))>1||column(r)!==column(rects[i%13])||row(r)!==row(rects[i-i%13]))return [i];
      if(n.tagName!=='BUTTON')return [];
      if(parseFloat(getComputedStyle(n).fontSize)<10)return ['size '+n.textContent];
      const ranks='AKQJT98765432',a=Math.floor(i/13),b=i%13;
      const expected=a===b?ranks[a]+ranks[b]:a<b?ranks[a]+ranks[b]+'s':ranks[b]+ranks[a]+'o';
      const text=document.createRange();
      text.selectNodeContents(n.firstChild);
      const label=text.getBoundingClientRect();
      return n.textContent!==expected||label.left<r.left-1||label.right>r.right+1||
        label.top<r.top-1||label.bottom>r.bottom+1?[expected]:[];
    });
    const container=grid.closest('.ev-grid');
    if(container&&container.scrollWidth>container.clientWidth)invalid.push('container');
    return [all.length,new Set(rects.map(column)).size,new Set(rects.map(row)).size,
      document.documentElement.scrollWidth,invalid];
  });
  assert.deepEqual(seen,[169,13,13,width,[]]);
}

test('phone and desktop ranges keep mixed hands, folds and unreachable slots in the same 13 by 13 coordinates',async t=>{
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
  await p.goto(base+'spot/ai20-BTN/AKs');
  const pre=p.locator('.ev-matrix');
  for(const width of [320,390,768,1280]){
    await p.setViewportSize({width,height:850});
    await expectRange(pre,width);
  }
  assert.equal(await p.locator('[data-shape-filter]').count(),0);
  await p.setViewportSize({width:320,height:850});
  const strip=pre.locator('[data-hand="87s"] .range-mix i');
  assert.deepEqual(await strip.evaluateAll(parts=>parts.map(p=>+getComputedStyle(p).flexGrow)),[.2239,.5289,.2472]);
  assert.equal(await pre.locator('[data-hand=AKs] .range-mix').count(),0);
  await pre.locator('[data-hand=AKs]').press('ArrowDown');
  assert.equal(await pre.locator('button:focus').getAttribute('data-hand'),'KK');
  await pre.locator('[data-hand=AKo]').click();
  assert.equal(p.url(),base+'spot/ai20-BTN/AKo');
  await expectRange(pre,320);
  await p.goto(base+'lesson/core-rfi');
  const opening=p.locator('.open-range').first();
  await expectRange(opening,320);
  await opening.locator('[data-slot=A2s]').click();
  await p.keyboard.press('ArrowRight');
  assert.equal(await opening.locator('[aria-pressed=true]').getAttribute('data-slot'),'A2s');
  await p.keyboard.press('ArrowDown');
  assert.equal(await opening.locator('[aria-pressed=true]').getAttribute('data-slot'),'K2s');
  assert.ok(await opening.locator('.range-mix').count()>0);
  await p.goto(base+'equity/c30-BTN-Ks7s2s/QQ/80');
  await expectRange(p.locator('.eq-cells'),320);
  await p.goto(base+'spot/c30-BB3-Ad6s2h-XB/AKs');
  await expectRange(p.locator('.ev-hands'),320);
  assert.equal(await p.locator('.post-grid [data-absent]').count(),153);
  assert.equal(await p.locator('.post-grid [data-hand=AKs] .range-mix i').count(),3);
  await p.goto(base+'spot/limp-Ad6s2h-X/A2o');
  const grid=p.locator('.post-grid');
  await grid.waitFor();
  assert.equal(await grid.locator('[data-hand]').count(),140);
  const visible=grid.locator('button:visible');
  await expectRange(grid,320);
  assert.equal(await visible.count(),140);
  assert.ok((await grid.boundingBox()).height<400);
  assert.equal(await p.locator('[data-post-rank]').inputValue(),'A');
  const tendency=p.locator('.post-tendency');
  assert.match(await tendency.innerText(),/18\.8%/);
  await p.locator('[data-post-rank]').selectOption('K');
  assert.match(await tendency.innerText(),/57\.9%/);
  await expectRange(grid,320);
  assert.equal(await visible.count(),140);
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
  await expectRange(grid,1280);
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
