import {after,before,test} from 'node:test';
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {bundleSite} from './bundle-site.mjs';

let browser,site;
before(async()=>{
  ({default:site}=await import('data:text/javascript;base64,'+(await bundleSite()).toString('base64')));
  browser=await chromium.launch();
});
after(()=>browser?.close());

async function open(t,path){
  const page=await browser.newPage({viewport:{width:390,height:850},reducedMotion:'reduce'});
  t.after(()=>page.close());
  const errors=[],chunks=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.route('**/*',async route=>{
    const url=new URL(route.request().url());
    const key=url.pathname.match(/^\/study\/assets\/(p-[^/]+)\//)?.[1];
    if(key)chunks.push(key);
    const r=await site.fetch(new Request(url));
    await route.fulfill({status:r.status,headers:Object.fromEntries(r.headers),body:Buffer.from(await r.arrayBuffer())});
  });
  await page.goto('https://ai-poker-wizard.app/study/'+path);
  async function ready(path,hand){
    await page.waitForFunction(({path,hand})=>location.pathname==='/study/'+path&&
      document.querySelector('[data-ev-hand]')?.value===hand,{path,hand});
    assert.deepEqual(errors,[]);
  }
  return {page,chunks,ready};
}

async function holdAsset(page,pattern){
  const hold=Promise.withResolvers();
  await page.route('**/study/assets/'+pattern+'/*.txt',async route=>{
    await hold.promise;
    await route.fallback();
  },{times:1});
  return hold.resolve;
}

test('a locked hand compares first-in tables without downloading every response tree',async t=>{
  const path='ladder/BTN/17/A5s';
  const {page,chunks,ready}=await open(t,path);
  await ready(path,'A5s');
  assert.deepEqual(chunks,['p-open']);
  const release=await holdAsset(page,'p-single');
  try{
    await page.locator('[data-book=single]').click();
    const busy=page.locator('[aria-busy=true]:has([data-book=multi])');
    await busy.waitFor();
    // The 20bb button belongs to the still-visible Multi Size book.
    await page.locator('[data-d="20"]').click();
    assert.equal(await busy.count(),0);
    await ready(path.replace('17','20'),'A5s');
    await page.locator('[data-d="17"]').click();
    await ready(path,'A5s');
  }finally{
    release();
  }
  await page.locator('[data-book=single]').click();
  await ready(path.replace('17','16')+'/single','A5s');
  assert.deepEqual(chunks,['p-open','p-single']);
  assert.equal(await page.evaluate(()=>document.activeElement.dataset.book),'single');
  await page.locator('[data-d="160"]').click();
  await page.locator('[data-ev-hand]').selectOption('KQo');
  await ready('ladder/BTN/160/KQo/single','KQo');
  // The locked hand now compares all seats at 160bb. The short stacks
  // at other seats and all defence trees remain out of the request.
  assert.deepEqual(chunks.slice(2).sort(),['p-single-deep-early','p-single-deep-late']);
  const loaded=chunks.slice();
  await page.locator('[data-book=multi]').click();
  await ready('ladder/BTN/17/KQo','KQo');
  await page.locator('[data-book=single]').click();
  await ready('ladder/BTN/160/KQo/single','KQo');
  assert.deepEqual(chunks,loaded);
});

test('a pending 50bb comparison can return to 20bb and later follow SB without reloading a slice',async t=>{
  const path='ladder/BTN/17/A5s';
  const {page,chunks,ready}=await open(t,path);
  await ready(path,'A5s');
  const release=await holdAsset(page,'p-open-deep-late');
  const busy=page.locator('[aria-busy=true]:has(.depth-view)');
  try{
    await page.locator('[data-d="50"]').click();
    await busy.waitFor();
    await page.locator('[data-d="20"]').click();
    assert.equal(await busy.count(),0);
    await ready('ladder/BTN/20/A5s','A5s');
  }finally{
    release();
  }
  await page.locator('[data-d="50"]').click();
  await ready('ladder/BTN/50/A5s','A5s');
  await page.locator('[data-seat="SB"]').click();
  await ready('ladder/SB/50/A5s','A5s');
  assert.equal(await page.locator('.ev-top strong').first().innerText(),'SB 50bb');
  assert.deepEqual(chunks.slice().sort(),['p-open','p-open-deep-early','p-open-deep-late','p-open-short-late']);
  const loaded=chunks.slice();
  await page.locator('[data-ev-hand]').selectOption('KTs');
  await page.locator('[data-d="30"]').click();
  await ready('ladder/SB/30/KTs','KTs');
  await page.locator('[data-d="50"]').click();
  await ready('ladder/SB/50/KTs','KTs');
  assert.deepEqual(chunks,loaded);
});

test('an entire depth sweep starts with the selected seat and its comparison, then follows a new stack',async t=>{
  const path='pair/30/CO/SB/2/depth/shove/AJo';
  const {page,chunks,ready}=await open(t,path);
  await ready(path,'AJo');
  assert.ok(chunks.length>0&&chunks.length<=2,chunks.join(','));
  assert.ok(await page.locator('[data-sweep]').count()>10);
  const initial=chunks.length;
  await page.locator('[data-sweep="80"]').click();
  await ready(path.replace('30','80'),'AJo');
  assert.ok(chunks.length>initial);
  assert.equal(await page.evaluate(()=>document.activeElement.dataset.sweep),'80');
  const beforeOpening=chunks.length;
  const rows=page.locator('.ev-compare [data-node]');
  assert.equal(await rows.count(),0);
  await page.locator('.ev-more>summary').click();
  await rows.first().waitFor();
  assert.equal(await rows.count(),await page.locator('[data-sweep]').count());
  assert.ok(chunks.length>beforeOpening);
  assert.ok(chunks.every(key=>key.startsWith('p-equal-')));
});

test('changing the 40bb HJ response size retains the actual BB branch without fetching another depth',async t=>{
  const path='pair/40/HJ/BB/3/opener/flat/AA';
  const {page,chunks,ready}=await open(t,path);
  await ready(path,'AA');
  const large='br-c40-BB-HJ-R14';
  await page.locator('[data-size-path="'+large+'"]').click();
  await ready(path+'/'+large,'AA');
  assert.equal(await page.locator('[data-filter=variant]').inputValue(),large);
  assert.match(await page.locator('.ev-path').innerText(),/14bb/);
  assert.equal(chunks.length,1);
});

test('visible seats stay selectable while the depth comparison is in flight',async t=>{
  const path='pair/30/CO/SB/2/opener/shove/AJo';
  const {page,ready}=await open(t,path);
  await ready(path,'AJo');
  const release=await holdAsset(page,'p-equal-*');
  try{
    await page.locator('[data-filter=axis]').selectOption('depth');
    await page.locator('#range-view[aria-busy=true]').waitFor();
    await page.locator('[data-sweep=HJ]').click();
    assert.equal(await page.locator('[data-filter=axis]').inputValue(),'opener');
    await ready(path.replace('CO','HJ'),'AJo');
    await page.locator('.spot-grids>summary').click();
    const labels=page.locator('[data-labels]');
    await labels.check();
    await page.locator('[data-sweep=CO]').click();
    assert.ok(await labels.isChecked());
    await labels.uncheck();
    await page.locator('[data-sweep=HJ]').click();
    assert.equal(await labels.isChecked(),false);
  }finally{
    release();
  }
});

test('blind models and squeeze continuations retain the chosen hand across downloads',async t=>{
  const path='extra/b/bc30-C-R3.5/A5s';
  const {page,chunks,ready}=await open(t,path);
  await ready(path,'A5s');
  assert.equal(chunks.length,1);
  for(const width of [390,320]){
    await page.setViewportSize({width,height:844});
    const columns=await page.locator('[data-cat]').evaluateAll(buttons=>buttons.map(b=>{
      const {top,left}=b.getBoundingClientRect();
      return [top,left,b.scrollWidth<=b.clientWidth];
    }));
    assert.equal(columns.length,4);
    assert.ok(columns.every(([,left,fits],i)=>left===columns[i%2][1]&&fits),'two aligned columns without truncated labels');
    assert.equal(new Set(columns.map(([top])=>top)).size,2);
  }
  const release=await holdAsset(page,'p-pko-*');
  try{
    await page.locator('[data-filter=model]').selectOption('PKO');
    await page.locator('#range-view[aria-busy=true]').waitFor();
    await page.locator('[data-cat=sq]').click();
    await page.locator('[data-id="sq30-CO-BTN-BB-jam"]').waitFor();
    await page.locator('[data-cat=b]').click();
    assert.equal(await page.locator('#range-view').getAttribute('aria-busy'),'true');
  }finally{
    release();
  }
  // The two-table PKO solve now preserves the actual 3.5bb isolation size.
  // The 25%-left table at 3.25bb was only a fallback before that line existed.
  await ready('extra/b/contrast-12478-SB-F-F-F-F-F-F-C-R3p5/A5s','A5s');
  assert.equal(await page.locator('[data-filter=model]').inputValue(),'PKO');
  assert.equal(await page.locator('[data-filter=actor]').inputValue(),'SB');
  assert.ok(chunks.length>1);
  await page.locator('[data-cat=sq]').click();
  await page.locator('[data-id="sq30-CO-BTN-BB-jam"]').waitFor();
  await page.locator('[data-ev-hand]').selectOption('66');
  await page.locator('[data-id="sq30-CO-BTN-BB-jam"]').click();
  await ready('extra/sq/sq30-CO-BTN-BB-jam/66','66');
  await page.locator('[data-cat=cold]').click();
  await ready('extra/cold/x-MTTMRonlyGeneral-20.0-R2-F-F-F-F-F-R5.5/22','22');
  assert.equal(await page.locator('[data-filter=aggressor]').inputValue(),'SB');
  assert.equal(await page.locator('[data-filter=model]').inputValue(),'ChipEV');
  assert.match(await page.locator('[data-filter=setup] option:checked').innerText(),/Multi Size/);
  await page.locator('a[href="#line/d20-UTG-SB-3"]').click();
  await page.locator('.tree-share [data-link^="/study/tree/d20-UTG-SB-3/"]').waitFor({state:'attached'});
});

test('one squeeze slice compares the chosen hand across opening prices and keeps its EV grid and share link',async t=>{
  const path='extra/sq/sq30-CO-BTN-BB/A7o';
  const {page,chunks,ready}=await open(t,path);
  await ready(path,'A7o');
  const area=page.locator('.sq-depths');
  const fifty=area.locator('[data-sq="sq50-CO-BTN-BB"]');
  const short=area.locator('[data-sq="sq20-CO-BTN-BB"]');
  assert.equal(await short.count(),1);
  assert.match(await short.innerText(),/2.*全下/);
  assert.match(await area.innerText(),/短碼樹.*一般樹/s);
  const cells=page.locator('.ev-matrix [data-hand]');
  assert.equal(await cells.count(),169);
  assert.equal(await page.locator('.ev-matrix [data-hand][aria-label*="EV"]').count(),169);
  assert.match(await fifty.getAttribute('aria-label'),/2\.3bb.*A7o.*10\.4bb 18%/);
  assert.match(await fifty.innerText(),/2\.3.*10\.4/s);
  assert.match(await fifty.innerText(),/跟注.*82%/s);
  const insight=await area.locator('.sq-reading').innerText();
  assert.match(insight,/A7o/);
  assert.match(insight,/30bb.*0\.002/);
  assert.ok((await (await site.fetch(new Request(page.url()+'.md'))).text()).includes(insight));
  const setup=page.locator('[data-filter=setup]');
  await setup.selectOption('8bb');
  assert.equal(await setup.inputValue(),'30bb');
  assert.match(await page.locator('.sq-unavailable').innerText(),/8bb.*CO.*BTN.*BB/s);
  assert.match(await page.locator('.sq-unavailable button').innerText(),/CO.*SB.*BB/);
  await ready(path,'A7o');
  assert.match(await area.innerText(),/跟注.*加注/s);
  const pick=area.locator('select');
  assert.equal(await pick.count(),1);
  await area.locator('summary').click();
  for(const width of [320,1280]){
    await page.setViewportSize({width,height:844});
    assert.ok(await pick.evaluate(s=>s.parentElement.offsetHeight<=s.offsetHeight+1),'short hand menu keeps the title on one line');
    assert.ok(await area.evaluate(el=>el.scrollWidth<=el.clientWidth&&
      [...el.querySelectorAll('button')].every(b=>b.clientHeight>=44&&b.scrollWidth<=b.clientWidth)&&
      [...el.querySelectorAll('.sq-switch span')].every(s=>s.scrollWidth<=s.clientWidth+1)));
    assert.equal(await page.evaluate(()=>document.body.scrollWidth<=innerWidth),true);
  }
  await fifty.hover();
  const background=button=>button.evaluate(el=>getComputedStyle(el).backgroundColor);
  assert.notEqual(await background(fifty),await background(area.locator('[aria-pressed=true]')),'hover must not look selected');
  await fifty.press('Enter');
  await ready('extra/sq/sq50-CO-BTN-BB/A7o','A7o');
  assert.equal(await fifty.evaluate(b=>document.activeElement===b),true);
  assert.ok(await area.locator('details').evaluate(el=>el.open));
  await page.locator('.ev-matrix [data-hand=A3s]').click();
  await ready('extra/sq/sq50-CO-BTN-BB/A3s','A3s');
  assert.match(await area.locator('.sq-moves').innerText(),/全下 40\.5%/);
  assert.match(await area.locator('.sq-moves').innerText(),/全下 0%.*0\.073/s);
  assert.equal(await pick.inputValue(),'A3s');
  await pick.selectOption('AA');
  await ready('extra/sq/sq50-CO-BTN-BB/AA','AA');
  assert.match(await area.locator('.sq-reading').innerText(),/AA/);
  assert.match(await area.locator('.sq-moves').innerText(),/50bb.*10\.4bb.*3\.651bb/s);
  assert.equal(await page.locator('.ev-matrix [data-hand=AA]').getAttribute('aria-pressed'),'true');
  assert.ok(await area.locator('details').evaluate(el=>el.open));
  await pick.selectOption('A3s');
  await ready('extra/sq/sq50-CO-BTN-BB/A3s','A3s');
  await short.click();
  await ready('extra/sq/sq20-CO-BTN-BB/A3s','A3s');
  assert.equal(await page.locator('.ev-matrix [data-hand][aria-label*="EV"]').count(),169);
  assert.doesNotMatch(await short.getAttribute('aria-label'),/加到/);
  assert.equal(await page.locator('.ev-matrix [data-hand=A3s]').getAttribute('aria-pressed'),'true');
  await fifty.click();
  await ready('extra/sq/sq50-CO-BTN-BB/A3s','A3s');
  assert.equal(chunks.length,1,chunks.join(','));
  await page.locator('[data-id="sq50-CO-BTN-BB-jam"]').click();
  await ready('extra/sq/sq50-CO-BTN-BB-jam/A3s','A3s');
  assert.equal(await area.count(),0);
});

test('the payout comparison switches among the six loaded models without a second round trip',async t=>{
  const path='payout/first/SB/all/raise/p25';
  const {page,chunks,ready}=await open(t,path);
  await page.locator('[data-ev-hand]').waitFor();
  assert.equal(chunks.length,1);
  assert.ok(chunks[0].startsWith('p-pko-'));
  const locked=path.replace('all','A5s');
  await page.locator('[data-ev-hand]').selectOption('A5s');
  await ready(locked,'A5s');
  const initial=chunks.length;
  assert.ok(initial>1&&initial<=6);
  assert.equal(await page.locator('[data-model]').count(),6);
  await page.locator('[data-model=ift]').click();
  await ready(locked.replace('p25','ift'),'A5s');
  assert.equal(chunks.length,initial);
  await page.locator('[data-filter=spot]').selectOption('limp');
  await ready('payout/limp/SB/A5s/raise/ift','A5s');
  assert.equal(await page.locator('[data-model=ift]').getAttribute('aria-pressed'),'true');
});
