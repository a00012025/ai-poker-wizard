import test from 'node:test';
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {bundleSite} from './bundle-site.mjs';

const from='c30-BTN-7d6c5c-X',small=from+'B',big=from+'-vs-R3p15';
const base='https://ai-poker-wizard.app/study/equity/';
let app,browser;
test.before(async()=>{
  app=(await import('data:text/javascript;base64,'+(await bundleSite()).toString('base64'))).default;
  browser=await chromium.launch();
});
test.after(()=>browser?.close());
async function offlinePage(t){
  const p=await browser.newPage({viewport:{width:320,height:800},permissions:['clipboard-read','clipboard-write']});
  const errors=[];
  p.on('pageerror',err=>errors.push(err.message));
  t.after(()=>p.close());
  t.after(()=>assert.deepEqual(errors,[]));
  await p.route('**/*',async route=>{
    const r=await app.fetch(new Request(route.request().url()));
    await route.fulfill({status:r.status,headers:Object.fromEntries(r.headers),body:Buffer.from(await r.arrayBuffer())});
  });
  return p;
}

async function copyArticle(p){
  const copy=p.locator('[data-copy-article]');
  await copy.click();
  await copy.filter({hasText:'已複製 ✓'}).waitFor();
  return p.evaluate(()=>navigator.clipboard.readText());
}

test('the equity view follows physical cards into the response without losing the hero or resetting the selected range',async t=>{
  const p=await offlinePage(t);
  await p.goto(base+'c30-BTN-7d6c5c-X/Q8s/80/curve/0/Qc8c');
  const panel=p.locator('.reply-flow');
  await panel.waitFor();
  assert.equal(await panel.count(),1);
  const note=panel.locator('.reply-detail:visible');
  assert.match(await note.innerText(),/64\.97%/);
  await panel.locator('[data-response-pick=fold]').click();
  assert.match(await note.innerText(),/7\.02%/);
  await panel.locator('[data-response-pick=raise]').click();
  assert.match(await note.innerText(),/58\.04%/);
  assert.ok(await panel.locator('[data-response-pick=raise]').evaluate(b=>b===document.activeElement));
  await panel.locator('summary').click();
  assert.match(await panel.innerText(),/64\.973%/);
  assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),320);
  const copied=await copyArticle(p);
  assert.ok(copied===await p.evaluate(()=>fetch(location.pathname+'.md').then(r=>r.text())));
  assert.match(copied,/64\.973%/);
  await p.locator('.combos [data-owner="0"][data-combo=Qs8s]').click();
  assert.match(p.url(),/Qs8s$/);
  assert.match(await note.innerText(),/45\.46%/);
  await p.locator('.eq-sides [data-side="1"]').click();
  assert.equal(await panel.count(),0);
  await p.goto(base+'c30-SB-Ad6s2h-XB/A8s/80/curve/0/Ac8c');
  assert.match(await panel.locator('.reply-thin').innerText(),/96\.7%.*89\.8%/);
  await p.setViewportSize({width:1280,height:850});
  assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),1280);
});

test('the wager survives sharing and history, including exits from an embedded lesson',async t=>{
  const p=await offlinePage(t);
  const panel=p.locator('.reply-flow');
  const stem=base+from+'/Q8s/80/curve/0/',cards=stem+'Qc8c';
  const open=cards+'/'+small,chosen=cards+'/'+big;
  const button=id=>p.locator('[data-reply-price="'+id+'"]');
  const price=async id=>assert.equal(await button(id).getAttribute('aria-pressed'),'true');
  await p.goto(open);
  assert.equal(await p.locator('.eq-share [data-link]').getAttribute('data-link'),new URL(open).pathname);
  await price(small);
  await panel.locator('[data-response-pick=fold]').click();
  await button(big).click();
  await price(big);
  assert.equal(await panel.locator('[data-response-pick=fold]').getAttribute('aria-pressed'),'true');
  assert.equal(p.url(),chosen);
  assert.equal(await p.locator('link[rel=alternate]').evaluate(a=>a.href),chosen+'.md');
  assert.match(await panel.innerText(),/3\.15bb.*68\.3%/);
  assert.match(await panel.locator('[data-response-pick=fold]').innerText(),/42\.70%/);
  assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),320);
  const other=await copyArticle(p);
  assert.match(other,/## BTN 下注 3\.15bb/);
  assert.match(other,/63\.658%/);
  assert.doesNotMatch(other,/64\.973%/);
  assert.ok(other===await p.evaluate(()=>fetch(location.pathname+'.md').then(r=>r.text())));
  await p.goBack();
  await price(small);
  assert.equal(p.url(),open);
  await p.goForward();
  await price(big);
  await p.locator('.combos [data-owner="0"][data-combo=Qd8d]').click();
  assert.equal(p.url(),stem+'Qd8d/'+big);
  assert.equal(await panel.count(),0);
  assert.equal(await button(big).isDisabled(),true);
  assert.match(await p.locator('.reply-empty').innerText(),/0%/);
  await button(small).click();
  assert.match(await panel.innerText(),/1\.9bb.*28\.5%/);
  await p.goto(chosen);
  await p.locator('.eq-walk-track [data-scene="'+big+'"]').click();
  assert.match(await panel.innerText(),/3\.15bb/);
  await p.locator('.eq-walk-track [data-scene="'+from+'"]').click();
  assert.equal(p.url(),chosen);
  await price(big);
  await p.goto(new URL('/study/lesson/reply-straight',base).href);
  await p.locator('[data-material=equity] summary').first().click();
  await price(small);
  assert.equal(await button(big).isDisabled(),true);
  await p.locator('[data-eq=hand]').selectOption('Q8s');
  await p.locator('.combos [data-owner="0"][data-combo=Qc8c]').click();
  await button(big).click();
  await price(big);
  const article=p.url();
  assert.match(article,/lesson\/reply-straight$/);
  assert.ok((await copyArticle(p))===
    (await p.evaluate(()=>fetch(location.pathname+'.md').then(r=>r.text()))));
  const expand=p.locator('[data-open-price]');
  assert.equal(await expand.evaluate(a=>a.href),chosen);
  await p.goBack();
  await price(small);
  assert.equal(p.url(),article);
  await p.goForward();
  await price(big);
  await expand.click();
  await price(big);
  assert.equal(p.url(),chosen);
  await p.goBack();
  await price(big);
  assert.equal(p.url(),article);
  // This lesson starts on the same board and cards as the previous tool,
  // but its published price is the larger one even on a fresh visit.
  await p.goto(new URL('/study/lesson/lead-price',base).href);
  await p.locator('[data-material=equity] summary').first().click();
  await price(big);
  assert.equal(await expand.evaluate(a=>a.href),chosen);
  assert.match(await panel.locator('.reply-detail:visible').innerText(),/63\.66%/);
});

test('the other side of the same board can switch from a small lead to an all-in and back',async t=>{
  const p=await offlinePage(t),id='c20-BTN-7d6c5c';
  const stem=base+id+'/K9o/80/curve/1/Kd9h/',small=id+'-vs-R1p8',jam=id+'-vs-RAI';
  await p.goto(stem+small);
  const panel=p.locator('.reply-flow');
  assert.match(await panel.locator('.reply-detail:visible').innerText(),/42\.27%/);
  await panel.locator('[data-response-pick=raise]').click();
  await p.locator('[data-reply-price="'+jam+'"]').click();
  assert.equal(p.url(),stem+jam);
  assert.match(await panel.innerText(),/BB 全下 18bb/);
  assert.equal(await panel.locator('[data-response-pick=raise]').count(),0);
  assert.match(await panel.locator('.reply-detail:visible').innerText(),/29\.67%/);
  assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),320);
  await p.goBack();
  assert.equal(p.url(),stem+small);
  assert.equal(await panel.locator('[data-response-pick=raise]').count(),1);
  assert.match(await panel.locator('.reply-detail:visible').innerText(),/42\.27%/);
});

test('a pinned wager follows a board with the same price and calls out a different depth without that price',async t=>{
  const p=await offlinePage(t);
  const j='c30-BTN-Jh9d7c-X',k='c30-BTN-Ks7s2s-X',short='c20-BTN-Ks7s2s-X';
  const path=id=>base+id+'/Q8s/80/curve/0/Qc8c/'+id+'-vs-R1p15';
  await p.goto(path(j));
  await p.locator('[data-eq=board]').selectOption(k);
  await p.locator('[data-reply-price="'+k+'-vs-R1p15"][aria-pressed=true]').waitFor();
  assert.equal(p.url(),path(k));
  assert.match(await p.locator('.reply-flow').innerText(),/1\.15bb.*64\.0%/);
  await p.locator('[data-eq=match]').selectOption(short);
  await p.locator('[data-eq=match] option:checked[value="'+short+'"]').waitFor({state:'attached'});
  assert.match(await p.locator('.eq-notice').innerText(),/1\.15bb/);
  assert.equal(await p.locator('.eq-share [data-link]').getAttribute('data-link'),new URL(p.url()).pathname);
  assert.ok(!p.url().includes('R1p15'));
});
