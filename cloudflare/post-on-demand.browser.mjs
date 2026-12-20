import {after,before,test} from 'node:test';
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {bundleSite} from './bundle-site.mjs';
import {suitPanel} from './study/suit-action.js';

const base='https://ai-poker-wizard.app/study/';
let browser,site;
before(async()=>{
  ({default:site}=await import('data:text/javascript;base64,'+(await bundleSite()).toString('base64')));
  browser=await chromium.launch();
});
after(()=>browser?.close());

async function open(t,path){
  const page=await browser.newPage({reducedMotion:'reduce',permissions:['clipboard-read','clipboard-write']});
  const assets=[],reports=[],errors=[];
  let gate;
  t.after(()=>page.close());
  page.on('pageerror',e=>errors.push(e.message));
  await page.route('**/*',async route=>{
    const request=new Request(route.request().url());
    const report=request.url.match(/\/study\/assets\/(matchups|flops-data)\//);
    if(report)reports.push(report[1]);
    if(request.url.startsWith(base+'assets/b-')){
      assets.push(request.url);
      if(gate&&await gate.promise===503)return route.fulfill({status:503});
    }
    const response=await site.fetch(request);
    await route.fulfill({status:response.status,headers:Object.fromEntries(response.headers),
      body:Buffer.from(await response.arrayBuffer())});
  });
  await page.goto(base+path);
  return {page,assets,reports,errors,pause(){
    gate=Promise.withResolvers();
    t.after(gate.resolve);
    return gate.resolve;
  }};
}

async function checkCopy(page){
  const expected=await (await site.fetch(new Request(page.url()+'.md'))).text();
  await page.locator('[data-copy-article]').click();
  await page.locator('[data-copy-article]').filter({hasText:'已複製 ✓'}).waitFor();
  assert.equal(await page.evaluate(()=>navigator.clipboard.readText()),expected);
}

test('the cold 765 trail matches the full solve and the first suit, price and blocked turn stay on the board',async t=>{
  const id='c30-BTN-7d6c5c-X',small=id+'B',large=id+'-vs-R3p15';
  const {page,assets,errors}=await open(t,'equity/'+id+'/88/80');
  const panel=page.locator('.eq-decision');
  async function matches(hand,combo){
    const rendered=await panel.evaluate((el,html)=>{
      const expected=document.createElement('div');
      expected.innerHTML=html;
      return el.innerHTML===expected.innerHTML;
    },suitPanel(id,hand,'BTN',combo));
    assert.ok(rendered,hand+' '+combo);
  }
  const select=combo=>page.locator('[data-owner="0"][data-combo="'+combo+'"]').click();
  const price=id=>page.locator('[data-reply-price="'+id+'"]');
  await panel.locator('.suit-choice').first().waitFor();
  const count=assets.length;
  assert.ok(count<=3);
  await matches('88','');
  await select('8s8c');
  await matches('88','8s8c');
  assert.equal(await price(large).getAttribute('aria-pressed'),'true');
  assert.ok(await price(small).isDisabled());
  await select('8s8h');
  await price(large).click();
  await price(small).click();
  await select('8s8c');
  assert.equal(await price(small).getAttribute('aria-pressed'),'true');
  assert.equal(await page.locator('.reply-flow').count(),0);
  await checkCopy(page);
  await page.locator('[data-eq=hand]').selectOption('A9o');
  await select('Ad9c');
  await matches('A9o','Ad9c');
  assert.equal(await panel.locator('[data-suit-to=xx-9c-X]').count(),0);
  assert.equal(assets.length,count);
  await panel.locator('[data-suit-to=xx-2h-X]').click();
  await page.waitForURL(/equity\/xx-2h-X\/A9o\/80\/curve\/0\/Ad9c$/);
  await panel.locator('[data-suit-to="'+id+'"]').click();
  await page.waitForURL(base+'equity/'+id+'/A9o/80/curve/0/Ad9c');
  await matches('A9o','Ad9c');
  assert.equal(new Set(assets).size,assets.length);
  assert.deepEqual(errors,[]);
});

for(const width of [320,1280])for(const chart of ['equity','flop']){
  test(`${chart} at ${width}px keeps a stalled selection and its retry visible without scrolling`,async t=>{
    const equity=chart==='equity';
    const path=equity?'equity/c30-BTN-Ks7s2s/QQ/80':'compare-flops/board/c30-BTN/aceDry/ip/all';
    const {page,pause,errors}=await open(t,path);
    await page.setViewportSize({width,height:width===320?640:850});
    const control=page.locator(equity?'[data-eq=board]':'[data-fx-hand=QQ]');
    await control.evaluate(el=>el.scrollIntoView({block:'center'}));
    await control.focus();
    const position=()=>control.evaluate(el=>[scrollY,el.getBoundingClientRect().top,document.body.scrollHeight]);
    const start=await position();
    const fail=pause();
    if(equity)await control.selectOption('c30-BTN-7d6c5c');
    else await control.press('Enter');
    const visible=el=>{
      const r=el.getBoundingClientRect();
      return r.top>=0&&r.bottom<=innerHeight&&r.left>=0&&r.right<=innerWidth;
    };
    const notice=page.locator('.study-loading[role=status]');
    await notice.waitFor();
    assert.ok(await notice.evaluate(visible),'loading message is outside the viewport');
    assert.deepEqual(await position(),start);
    const other=page.locator('[data-eq=hand]');
    if(equity)await other.evaluate(el=>el.focus({preventScroll:true}));
    fail(503);
    const retry=page.getByRole('button',{name:'重新載入'});
    await retry.waitFor();
    assert.ok(await retry.evaluate(visible),'retry button is outside the viewport');
    const blocked=await retry.evaluate(el=>{
      const r=el.parentElement.getBoundingClientRect();
      const content=document.querySelectorAll('.eq-controls select,.eq-cells,.fx-row[aria-pressed=true],.fx-title h1');
      return [...content].filter(node=>{
        const b=node.getBoundingClientRect();
        return b.top<r.bottom&&b.bottom>r.top&&b.left<r.right&&b.right>r.left;
      }).map(node=>node.className||node.tagName);
    });
    assert.deepEqual(blocked,[]);
    assert.ok(await retry.evaluate(el=>{
      const r=el.getBoundingClientRect();
      return el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));
    }));
    assert.deepEqual(await position(),start);
    assert.ok(await (equity?other:retry).evaluate(el=>el===document.activeElement));
    assert.equal(page.url(),base+path);
    const resume=pause();
    await retry.press('Enter');
    resume();
    await page.waitForURL(base+(equity?path.replace('Ks7s2s','7d6c5c'):path.replace('/all','/QQ')));
    assert.equal(await page.locator('.study-loading').count(),0);
    assert.deepEqual(errors,[]);
  });
}

test('the Q8 equity grid keeps keyboard focus on a rank and refreshes ranges when switching seats',async t=>{
  const {page,assets,errors}=await open(t,'equity/xr-call/Q8s/80/curve/0/Qc8c');
  const aces=page.locator('.eq-cells [data-rank=AA]');
  const selected=page.locator('.eq-cells [aria-pressed=true]');
  const handle=await aces.elementHandle();
  const count=assets.length;
  await aces.press('Enter');
  assert.equal(await selected.getAttribute('data-rank'),'AA');
  assert.equal(page.url(),base+'equity/xr-call/AA/80');
  assert.ok(await handle.evaluate(el=>el.isConnected&&document.activeElement===el));
  await page.locator('[data-side="1"]').click();
  assert.equal(await selected.getAttribute('data-rank'),'AA');
  assert.ok(await aces.isDisabled(),'BB has no AA after this check-raise');
  await page.locator('[data-eq=hand]').selectOption('Q8s');
  assert.equal(await selected.getAttribute('data-rank'),'Q8s');
  assert.equal(page.url(),base+'equity/xr-call/Q8s/80/curve/1');
  assert.equal(assets.length,count);
  await checkCopy(page);
  assert.deepEqual(errors,[]);
});

test('a delayed flop preserves the displayed selection and loads its turn relatives once',async t=>{
  const path='equity/c30-BTN-Ks7s2s/QQ/80';
  const {page,assets,errors,pause}=await open(t,path);
  const board=page.locator('[data-eq=board]');
  await board.waitFor();
  const boards=()=>new Set(assets.map(url=>url.match(/\/assets\/(b-\d+)/)[1]));
  const deals=()=>assets.filter(url=>url.includes('-d/'));
  assert.equal(boards().size,1);
  assert.equal(deals().length,0);
  const resume=pause();
  await board.selectOption('c30-BTN-7d6c5c');
  assert.equal(await board.inputValue(),'c30-BTN-Ks7s2s');
  assert.equal(page.url(),base+path);
  resume();
  await page.waitForURL(base+'equity/c30-BTN-7d6c5c/QQ/80');
  await page.locator('[data-scene="c30-BTN-7d6c5c9c"]').click();
  await page.waitForURL(/\/equity\/c30-BTN-7d6c5c9c\//);
  assert.equal(await board.inputValue(),'c30-BTN-7d6c5c9c');
  assert.equal(boards().size,2);
  assert.equal(deals().length,1,'the complete curve needs only the current turn line');
  const count=assets.length;
  await page.locator('[data-mode="deal"]').click();
  await page.locator('[data-mode="deal"][aria-pressed=true]').waitFor();
  assert.equal(deals().length,1);
  assert.equal(assets.length,count,'the pairing view reuses the current turn weights');
  assert.equal(new Set(assets).size,assets.length);
  await checkCopy(page);
  assert.deepEqual(errors,[]);
});

test('a second control applies to the requested hand while the old chart stays visible',async t=>{
  const {page,pause,errors}=await open(t,'compare-flops/board/c30-BTN/aceDry/ip/all');
  const hands=page.locator('[data-fx-hand][aria-pressed=true]');
  const family=page.locator('[data-fx-select=family]');
  await family.waitFor();
  const resume=pause();
  await page.locator('[data-fx-hand="QQ"]').click();
  await page.locator('[aria-busy=true]').waitFor();
  await family.selectOption('mono');
  assert.equal(await family.inputValue(),'aceDry');
  assert.equal(await hands.getAttribute('data-fx-hand'),'all');
  resume();
  await page.waitForURL(base+'compare-flops/board/c30-BTN/mono/ip/QQ');
  assert.equal(await hands.getAttribute('data-fx-hand'),'QQ');
  assert.equal(await family.inputValue(),'mono');
  await page.locator('[data-fx-select=combo]').selectOption('QdQc');
  assert.equal(await page.locator('[data-fx-row][aria-pressed=true] .fx-rate').innerText(),'30.8%');
  assert.deepEqual(errors,[]);
});

test('a price chosen on the visible board survives a failed board load and a pending retry',async t=>{
  const j='c30-BTN-Jh9d7c-X',k='c30-BTN-Ks7s2s-X';
  const path=(id,size)=>'equity/'+id+'/Q8s/80/curve/0/Qc8c/'+id+'-vs-R'+size;
  const {page,errors,pause}=await open(t,path(j,'1p15'));
  const board=page.locator('[data-eq=board]');
  const price=size=>page.locator('[data-reply-price="'+j+'-vs-R'+size+'"]');
  await board.waitFor();
  const fail=pause();
  await board.selectOption(k);
  await page.locator('[aria-busy=true]').waitFor();
  await price('1p9').click();
  const chosen=base+path(j,'1p9');
  assert.equal(await price('1p9').getAttribute('aria-pressed'),'true');
  assert.equal(page.url(),chosen);
  fail(503);
  const retry=page.getByRole('button',{name:'重新載入'});
  await retry.waitFor();
  assert.equal(await board.inputValue(),j);
  assert.equal(await page.locator('link[rel=alternate]').evaluate(a=>a.href),chosen+'.md');
  await checkCopy(page);
  const resume=pause();
  await retry.click();
  await page.locator('[aria-busy=true]').waitFor();
  await price('1p15').click();
  assert.equal(page.url(),base+path(j,'1p15'));
  resume();
  await page.waitForURL(base+path(k,'1p15'));
  assert.equal(await board.inputValue(),k);
  await page.goBack();
  assert.equal(page.url(),chosen);
  assert.equal(await price('1p9').getAttribute('aria-pressed'),'true');
  assert.deepEqual(errors,[]);
});

test('only the visible comparison axis loads hand data and both seats share each flop',async t=>{
  const path='compare-flops/board/c30-BTN/aceDry/ip/';
  const {page,assets,reports,errors,pause}=await open(t,path+'all');
  await page.locator('[data-fx-row]').first().waitFor();
  assert.equal(assets.length,0);
  const resume=pause();
  await page.locator('[data-fx-hand="QQ"]').click();
  assert.equal(await page.locator('[data-fx-hand="all"]').getAttribute('aria-pressed'),'true');
  assert.equal(page.url(),base+path+'all');
  resume();
  await page.waitForURL(base+path+'QQ');
  assert.equal(assets.length,12);
  await page.locator('[data-fx-role="oop"]').click();
  assert.equal(assets.length,12);
  await page.locator('[data-fx-axis="spot"]').click();
  await page.waitForURL(base+'compare-flops/spot/c30-BTN/aceDry/oop/QQ');
  assert.equal(assets.length,24);
  assert.equal(new Set(assets).size,24);
  await checkCopy(page);
  assert.deepEqual(reports,[]);
  const report='report/30/SRP/BTN/BB/oop/aceDry';
  await page.locator('.fx-links a[href="/study/'+report+'"]').click();
  await page.waitForURL(base+report);
  assert.equal(await page.locator('[data-filter="family"]').inputValue(),'aceDry');
  assert.equal(await page.locator('[data-filter="role"]').inputValue(),'oop');
  assert.deepEqual(reports,['matchups']);
  assert.equal(await page.locator('.compare-pots a[href^="#line/"]').getAttribute('href'),'#line/c30-BB-BTN');
  await checkCopy(page);
  assert.deepEqual(errors,[]);
});
