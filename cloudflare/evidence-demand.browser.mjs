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
  const errors=[],assets=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.route('**/*',async route=>{
    const url=route.request().url(),name=new URL(url).pathname.match(/^\/study\/assets\/([^/]+)\//)?.[1];
    if(name)assets.push(name);
    const r=await site.fetch(new Request(url));
    await route.fulfill({status:r.status,headers:Object.fromEntries(r.headers),body:Buffer.from(await r.arrayBuffer())});
  });
  await page.goto('https://ai-poker-wizard.app/study/'+path);
  return {page,errors,assets};
}

test('手機點跟注頻率旁的留白也能開啟對應的手牌，不能誤點隔壁的盲位',async t=>{
  const {page}=await open(t,'lesson/squeeze-middle-tens');
  for(const seat of ['SB','BB']){
    const path='/study/spot/course-sq50-UTG+1-HJ-BTN-jam-'+seat+'/AKo';
    const cell=page.locator('td:has(>a[href="'+path+'"])');
    await cell.scrollIntoViewIfNeeded();
    const targets=await cell.evaluate(el=>{
      const b=el.getBoundingClientRect();
      return [b.left+3,b.right-3].map(x=>
        document.elementFromPoint(x,b.top+b.height/2)?.closest('a')?.pathname);
    });
    assert.deepEqual(targets,[path,path]);
  }
});

test('lesson hand details keep EV and comparisons without follow-up quizzes',async t=>{
  for(const [id,key] of [['core-rfi','A9o'],['core-turn-bc','QQ']]){
    const {page,errors}=await open(t,'lesson/'+id);
    const panel=page.locator('[data-material="hands"]');
    await panel.locator(':scope > summary').click();
    const detail=panel.locator('[data-ev-hand]');
    await detail.waitFor();
    assert.equal(await detail.inputValue(),key);
    const headings=await panel.locator('.ev-lab :is(summary,h3,.ev-head)').allTextContents();
    assert.doesNotMatch(headings.join('\n'),/相鄰牌型|頻率和 EV 怎麼看|？/);
    assert.ok(await panel.locator('[data-ev-value]').isVisible());
    const compare=panel.locator('.ev-more');
    await compare.locator('summary').click();
    await compare.locator('[data-node]').first().waitFor();
    assert.ok(await compare.locator('[data-node]').count()>1);
    assert.deepEqual(errors,[]);
  }
});

test('opponent details stay idle until requested, then track the chosen reply and hero hand',async t=>{
  const {page,errors,assets}=await open(t,'spot/d30-CO-SB-2/66');
  const hand=page.locator('[data-ev-hand]');
  assert.equal(await hand.inputValue(),'66');
  assert.ok(!assets.includes('showdown'));
  assert.ok(!assets.includes('p-open'));
  const panel=page.locator('.ev-opposition');
  assert.equal(await panel.locator('.op-groups').count(),0);
  await page.locator('details:has(>.ev-opposition) > summary').click();
  await panel.locator('a[href="#line/d30-CO-SB-3jam"]').waitFor();
  assert.doesNotMatch(await panel.textContent(),/？/);
  const opponent=panel.locator('[data-opponent]');
  await opponent.selectOption('1');
  await panel.locator('a[href="#line/d30-CO-SB-3"]').waitFor();
  await hand.selectOption('AA');
  assert.equal(await panel.locator('a').getAttribute('href'),'#line/d30-CO-SB-3');
  assert.match(await panel.innerText(),/AA/);
  assert.ok(page.url().endsWith('/spot/d30-CO-SB-2/AA'));
  const opening=opponent.getByRole('option',{name:/回看 CO/});
  await opponent.selectOption(await opening.getAttribute('value'));
  await panel.locator('a[href="#line/c30-CO"]').waitFor();
  assert.ok(assets.includes('p-open'));
  assert.equal(assets.filter(name=>name==='showdown').length,1);
  assert.deepEqual(errors,[]);
});

test('同一個 8.6bb 3bet，切換到 BB 時移除 CO 的扣牌試算，切回 CO 仍可用',async t=>{
  const {page,errors}=await open(t,'spot/d40-CO-SB-2/A4s');
  const panel=page.locator('.ev-opposition');
  await page.locator('details:has(>.ev-opposition) > summary').click();
  const picker=panel.locator('[data-opponent]');
  const show=async seat=>{
    const option=picker.getByRole('option',{name:new RegExp('8\\.6bb.*'+seat)});
    await picker.selectOption(await option.getAttribute('value'));
    const id='br-d40-CO-SB-2-R8.6'+(seat==='CO'?'-F':'');
    await panel.locator('a[href="#line/'+id+'"]').waitFor();
  };
  await show('CO');
  assert.ok(await panel.locator('.op-result').count());
  await show('BB');
  assert.match(await panel.innerText(),/ATs.*5\.74/);
  assert.equal(await panel.locator('.op-result').count(),0);
  await show('CO');
  assert.ok(await panel.locator('.op-result').count());
  assert.deepEqual(errors,[]);
});

test('a tree branch can go back to the exact hand and action, then follow a turn with its own suits',async t=>{
  const path='tree/c30-BTN-7d6c5c-X/88/0';
  const {page,errors,assets}=await open(t,path);
  const hand=page.locator('[data-tree-hand]');
  assert.equal(await hand.inputValue(),'88');
  await page.locator('[data-go="xx-2h"]').click();
  await page.locator('[data-go="xx-2h-X"]').waitFor();
  assert.ok(page.url().includes('/tree/xx-2h/'));
  await page.locator('[data-go="c30-BTN-7d6c5c-X"]').click();
  await page.locator('[data-go="xx-2h"]').waitFor();
  assert.equal(await hand.inputValue(),'88');
  assert.equal(await page.locator('[data-action="0"]').getAttribute('aria-pressed'),'true');
  assert.ok(page.url().endsWith('/'+path));
  await page.locator('[data-go="xx-2h"]').click();
  await page.locator('[data-go="xx-2h-X"]').click();
  await page.locator('.tree-more > summary').click();
  await page.locator('[data-ev-hand]').selectOption('QQ');
  await page.locator('details:has(>.ev-post) > summary').click();
  await page.locator('.variants a').first().waitFor();
  assert.ok((await page.locator('.variants a').first().getAttribute('href')).includes('xx-2h-X/QQ/'));
  assert.equal(await hand.inputValue(),'QQ');
  assert.ok(page.url().endsWith('/tree/xx-2h-X/QQ'));
  assert.ok(!assets.some(name=>name==='showdown'||name.startsWith('p-')));
  assert.deepEqual(errors,[]);
});

test('a delayed tournament change cannot replace a newer tree or its share link',async t=>{
  const {page,errors}=await open(t,'tree/c30-BTN/AA');
  const hand=page.locator('[data-tree-hand]'),mode=page.locator('[data-tree-filter="mode"]');
  assert.equal(await hand.inputValue(),'AA');
  const pending=Promise.withResolvers();
  const release=Promise.withResolvers();
  await page.route('**/study/assets/**',async route=>{
    pending.resolve(route.request());
    await release.promise;
    await route.fallback();
  },{times:1});
  const changed=async()=>{
    await mode.selectOption('PKO');
    return Promise.race([pending.promise,page.locator('[data-link^="/study/tree/k"]').waitFor({state:'attached'} )]);
  };
  try{
    const request=await changed();
    assert.ok(request,'a different tournament should fetch its own decision data');
    await mode.selectOption('ChipEV');
    await page.locator('[data-link="/study/tree/c30-BTN/AA"]').waitFor({state:'attached'});
    await hand.selectOption('KK');
    release.resolve();
    await (await request.response()).finished();
    await page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done))));
    assert.equal(await mode.inputValue(),'ChipEV');
    assert.equal(await hand.inputValue(),'KK');
    assert.ok(page.url().endsWith('/tree/c30-BTN/KK'));
    assert.deepEqual(errors,[]);
  }finally{
    release.resolve();
  }
});

test('未到達的 22 保留空格，有逐手資料的牌不顯示估算標記',async t=>{
  const {page,errors,assets}=await open(t,'spot/d30-CO-SB-3/QQ');
  const grid=page.locator('.ev-matrix');
  await grid.waitFor();
  assert.equal(await grid.locator('[data-hand]').count(),169);
  assert.equal(await grid.locator('[data-exact]').count(),0);
  assert.equal(await grid.locator('.ev-missing').count(),88);
  assert.doesNotMatch(await page.locator('.ev-lab').textContent(),/有圓點|5% (?:一格|為單位)/);
  await grid.locator('[data-hand="22"]').click();
  const detail=await page.locator('.ev-detail').innerText();
  assert.match(detail,/到達/);
  assert.doesNotMatch(detail,/估算|100%/);
  assert.ok(!assets.includes('showdown'));
  assert.deepEqual(errors,[]);
});
