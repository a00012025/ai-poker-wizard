import {after,before,test} from 'node:test';
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {bundleSite} from './bundle-site.mjs';

let browser,site;
const path='/study/report/80/4bet/UTG+1/CO/oop/';
const origin='https://ai-poker-wizard.app';

before(async()=>{
  ({default:site}=await import('data:text/javascript;base64,'+(await bundleSite()).toString('base64')));
  browser=await chromium.launch();
});
after(()=>browser?.close());

async function open(t,selection,width,article,base=path,selector='[data-spread-panel]'){
  const page=await browser.newPage({viewport:{width,height:850},reducedMotion:'reduce'});
  t.after(()=>page.close());
  const errors=[],chunks=[],preflop=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.route('**/*',async route=>{
    const url=new URL(route.request().url());
    const key=url.pathname.match(/^\/study\/assets\/(spread-[^/]+)\//)?.[1];
    if(key)chunks.push(key);
    if(url.pathname.startsWith('/study/assets/p-'))preflop.push(url.pathname);
    const r=await site.fetch(new Request(url));
    await route.fulfill({status:r.status,headers:Object.fromEntries(r.headers),body:Buffer.from(await r.arrayBuffer())});
  });
  await page.goto(origin+(article??base+selection));
  if(article){
    assert.deepEqual(chunks,[]);
    const assets=await page.locator('#reader-data').evaluate(el=>JSON.parse(el.textContent).preload.panels.report);
    assert.equal(assets.filter(s=>s.includes('/spread-80-4bet/')).length,1);
    await page.locator('[data-material=report]>summary').click();
  }
  const panel=page.locator(selector);
  await panel.waitFor({timeout:5000});
  async function check(addr){
    await page.waitForURL(origin+addr);
    assert.equal(await page.locator('link[rel=alternate]').getAttribute('href'),addr+'.md');
    assert.equal(await page.locator('link[rel=canonical]').getAttribute('href'),origin+addr);
    assert.equal(await page.locator('#view [data-markdown]').getAttribute('data-markdown'),addr+'.md');
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    assert.deepEqual(errors,[]);
  }
  return {page,panel,chunks,preflop,check,errors};
}

test('opening a mobile report defers the spread, follows the family and shares only its active example',async t=>{
  const {page,panel,chunks,check}=await open(t,'aceDry',320);
  const summary=panel.locator(':scope > summary');
  assert.deepEqual(chunks,[]);
  await summary.press('Enter');
  await check(path+'aceDry/spread/matched');
  assert.deepEqual(chunks,['spread-80-4bet']);
  const flow=panel.locator('[data-first-bettor]');
  assert.equal(await flow.count(),1);
  assert.match(await flow.innerText(),/47\.17%/);
  assert.ok((await flow.innerText()).includes('4.34'));
  const peak=panel.locator('[data-bin][aria-pressed=true]');
  assert.equal(await peak.getAttribute('data-bin'),'8');
  const price=panel.locator('[data-spread-sizes]');
  await price.locator('summary').click({timeout:2000});
  assert.match(await price.innerText(),/72\.16%.*1\.34%/s);
  assert.ok((await panel.innerText()).includes('264'));
  await peak.press('ArrowRight');
  assert.equal(await peak.getAttribute('data-bin'),'9');
  assert.equal(await page.evaluate(()=>document.activeElement.dataset.bin),'9');
  await panel.locator('[data-spread-pick=low]').click();
  await check(path+'aceDry/spread/low');
  assert.ok((await flow.innerText()).includes('14.06'));
  assert.ok(!(await flow.innerText()).includes('4.34'));
  await page.keyboard.press('End');
  await check(path+'aceDry/spread/matched');
  await panel.locator('[data-spread-family]').selectOption('gap1');
  await check(path+'gap1/spread/matched');
  assert.equal(await page.locator('[data-filter=family]').inputValue(),'gap1');
  const text=await panel.innerText();
  assert.ok(text.includes('18.39')&&text.includes('80bb')&&text.includes('4bet')&&text.includes('CO'));
  // A surrounding light-on-dark rule must never bleed into the white cards.
  assert.ok(await panel.locator('.fx-cards b').evaluateAll(ranks=>ranks.length===6&&
    ranks.every(b=>getComputedStyle(b).color===getComputedStyle(b.parentElement).color)));
  await page.locator('[data-filter=role]').selectOption('ip');
  const ip=path.replace('/oop/','/ip/')+'gap1';
  await check(ip+'/spread/matched');
  assert.ok((await panel.innerText()).includes('38.29'));
  // Both boards in this pair can reach IP more than 1% of the time.
  assert.equal(await panel.locator('.rsp-warning').count(),0);
  await page.context().grantPermissions(['clipboard-read','clipboard-write']);
  await page.locator('[data-copy-article]').click();
  await page.getByText('已複製 ✓',{exact:true}).waitFor({timeout:5000});
  const saved=await site.fetch(new Request(origin+ip+'/spread/matched.md'));
  assert.equal(await page.evaluate(()=>navigator.clipboard.readText()),await saved.text());
  await panel.locator('[data-spread-pick=low]').click();
  await check(ip+'/spread/low');
  assert.ok((await flow.innerText()).includes('0.03 次'));
  assert.equal(await panel.locator('.rsp-warning').count(),1);
  // The caveat must already be visible next to the conditional strategy,
  // even when the joint chart is more than a phone screen below it.
  assert.ok((await panel.locator('.rsp-insight').innerText()).includes('不到 1%'));
  await summary.click();
  await check(ip);
  assert.deepEqual(chunks,['spread-80-4bet']);
});

test('an article requesting the matched pair announces the spread to its report panel without loading it on entry',async t=>{
  const {page,panel,chunks,preflop,errors}=await open(t,'',320,'/study/lesson/fourbet-texture-checked');
  assert.deepEqual(chunks,['spread-80-4bet']);
  assert.deepEqual(preflop,[]);
  assert.deepEqual(errors,[]);
  await panel.locator('[data-spread-pick=matched][aria-pressed=true]').waitFor();
  assert.match(await panel.innerText(),/67\.64%/);
  assert.equal(new URL(page.url()).pathname,'/study/lesson/fourbet-texture-checked');
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),320);
});

test('an expanded link lands on the report comparison and returns the same example in Markdown',async t=>{
  const choice='aceDry/small/spread/matched';
  const {page,panel,chunks,check}=await open(t,choice,1280);
  await panel.locator('[data-spread-pick=matched][aria-pressed=true]').waitFor();
  await check(path+choice);
  assert.deepEqual(chunks,['spread-80-4bet']);
  await page.waitForFunction(()=>document.querySelector('[data-spread-panel]').getBoundingClientRect().top<innerHeight/2);
  const doc=await site.fetch(new Request(origin+path+choice+'.md'));
  assert.equal(doc.status,200);
  assert.ok((await doc.text()).includes('A❤️8☘️4🔷'));
  await page.locator('[data-filter=defender]').selectOption('BTN');
  await panel.locator('[data-spread-family]').selectOption('trips');
  await check(path.replace('/CO/','/BTN/')+'trips/small/spread/low');
  assert.equal(await panel.locator('[data-spread-pick=matched]').count(),0);
  assert.deepEqual(chunks,['spread-80-4bet']);
  const wrong=await site.fetch(new Request(origin+path.replace('/CO/','/BTN/')+'trips/spread/matched.md'));
  assert.equal(wrong.status,404);
});

test('mobile report uses actual preflop weights from the spread asset and never fetches the hand library',async t=>{
  const {page,panel,preflop,check}=await open(t,'king/spread/matched',320);
  await page.locator('[data-filter=opener]').selectOption('HJ');
  await page.locator('[data-filter=role]').selectOption('ip');
  const full=path.replace('UTG+1/CO/oop','HJ/CO/ip')+'king/spread/matched';
  await check(full);
  const text=await panel.locator('.rsp-insight').innerText();
  assert.match(text,/AK.*頂對.*高牌/);
  assert.match(text,/HJ.*10\.88.*14\.5.*CO.*0\.95.*1\.27/);
  assert.deepEqual(preflop,[]);
  const md=await (await site.fetch(new Request(origin+full+'.md'))).text();
  assert.match(md,/HJ.*10\.88.*14\.5.*CO.*0\.95.*1\.27/);
});

test('the greater-than 99.99 label fits its column beside the matched LJ versus BTN bars',async t=>{
  const {page,panel,check}=await open(t,'broad/spread/matched',320,null,'/study/report/20/3bet/LJ/BTN/ip/');
  await check('/study/report/20/3bet/LJ/BTN/ip/broad/spread/matched');
  const counts=panel.locator('.rsp-each b');
  assert.ok((await counts.allTextContents()).some(s=>s.includes('＞99.99')));
  for(const width of [320,1280]){
    await page.setViewportSize({width,height:850});
    await page.evaluate(()=>document.fonts.ready);
    const spill=await counts.evaluateAll(labels=>labels.map(el=>el.scrollWidth-el.clientWidth));
    assert.ok(spill.length>0&&spill.every(px=>px<=0),width+'px overflow '+spill);
  }
});

test('a zero-check board stays out of the 50bb IP aggregate and its shareable mobile view',async t=>{
  const url='/study/report/50/4bet/UTG/LJ/ip/';
  const {page,panel,chunks,check}=await open(t,'all',320,null,url,'[data-checked-flops]');
  await check(url+'all');
  assert.match(await panel.innerText(),/22,088/);
  await page.selectOption('[data-filter=family]','pairHigh');
  await check(url+'pairHigh');
  assert.match(await panel.innerText(),/1,428/);
  const result=await site.fetch(new Request(origin+url+'pairHigh.md'));
  assert.equal(result.status,200);
  assert.match(await result.text(),/43\.71%/);
  await page.selectOption('[data-filter=family]','king');
  await check(url+'king');
  assert.doesNotMatch(await panel.innerText(),/A❤️A🔷4❤️/);
  assert.deepEqual(chunks,[]);
});

test('a depth bar switches both the current metric and its link while keeping the family and positions',async t=>{
  const tail='/SRP/BTN/BB/ip/pairHigh/small';
  const {page,panel,check}=await open(t,'35'+tail,390,null,'/study/report/','.match-depth');
  await check('/study/report/35'+tail);
  assert.equal(await page.locator('.report-figure').innerText(),'85.7%');
  await panel.locator('[data-sweep="25"]').click();
  await check('/study/report/25'+tail);
  assert.equal(await page.locator('.report-figure').innerText(),'87.7%');
  assert.equal(await page.locator('[data-filter=depth]').inputValue(),'25');
});
