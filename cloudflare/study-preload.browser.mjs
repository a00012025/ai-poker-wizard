import {gzipSync} from "node:zlib";
import {after,before,test} from 'node:test';
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {bundleSite} from './bundle-site.mjs';

const siteURL='https://ai-poker-wizard.app/study';
const assetKeys=urls=>urls.map(url=>new URL(url).pathname.split('/')[3]);
let browser,site;
before(async()=>{
  ({default:site}=await import('data:text/javascript;base64,'+(await bundleSite()).toString('base64')));
  browser=await chromium.launch();
});
after(()=>browser?.close());

async function visit(t,url,trigger,prepare){
  const page=await browser.newPage({reducedMotion:'reduce'});
  const pending=Promise.withResolvers(),started=Promise.withResolvers();
  const assets=[],codes=[],errors=[];
  t.after(()=>page.close());
  t.after(pending.resolve);
  page.on('pageerror',e=>errors.push(e.message));
  await page.route('**/*',async route=>{
    const href=route.request().url();
    if(href===siteURL+'.js'){
      started.resolve();
      await pending.promise;
    }
    if(href.startsWith(siteURL+'/assets/'))assets.push(href);
    if(href.startsWith(siteURL+'/code/'))codes.push(href);
    const r=await site.fetch(new Request(href));
    await route.fulfill({status:r.status,headers:Object.fromEntries(r.headers),body:Buffer.from(await r.arrayBuffer())});
  });
  await page.goto(siteURL+url,{waitUntil:'commit'});
  if(trigger){
    const target=page.locator(trigger);
    await target.waitFor();
    await prepare?.(page);
    assert.equal(assets.length,0,'the reader and tool directory stay independent of research downloads');
    await target.click();
  }
  await started.promise;
  const early=await page.locator('link[rel=preload][as=fetch]').evaluateAll(links=>links.map(l=>l.href));
  pending.resolve();
  return {page,early,assets,codes,errors};
}

for(const [url,trigger,ready] of [
  ['#tools','a[href="#ranges"]','.atlas [data-hand],.atlas [data-ev-hand]'],
  ['#tools','a[href="#line"]','[data-tree-hand]'],
  ['#tools','a[href="#depth"]','.depth-row'],
  ['#tools','a[href="#payout"]','.model-view [data-model]'],
  ['/ladder/UTG+1/50/A5s',null,'.depth-row'],
  ['/ladder/SB/11/A9o/single',null,'.depth-row'],
  ['#tools','a[href="#matchups"]','.report-figure'],
  ['/lesson/jam-depth','[data-material=hands] summary','.ev-lab [data-ev-hand]'],
  ['/lesson/case-third-cover-ace-ten','[data-material=third] summary','[data-third-hand]'],
  ['/lesson/case-jam-jack','[data-material=jam] summary','[data-jam-equity]'],
  ['/spot/d30-CO-SB-2/66',null,'[data-ev-hand]'],
  ['/equity/c30-BTN-7d6c5c-X/88/80',null,'.eq-graph canvas'],
  ['/equity/c30-BTN-7d6c5c-X/88/80/joint/1/8s8c',null,'.deal-readout'],
  ['/lesson/lead-price','[data-material=equity] summary','.reply-detail:visible'],
  ['/jam/30/CO/BTN/AJo',null,'[data-jam-equity]'],
  ['#tools','a[href="#third"]','[data-third-hand]'],
  ['/third/11601/CO-SB/all/model/8026',null,'[data-third-hand]'],
]){
  test('the first selection requests its data alongside the module at '+url+' '+(trigger||''),async t=>{
    const {page,early,assets,errors}=await visit(t,url,trigger);
    await page.locator(ready).first().waitFor({timeout:10000});
    await page.locator('[aria-busy=true]').waitFor({state:'detached'});
    assert.deepEqual(errors,[]);
    const keys=assetKeys(assets);
    if(trigger?.includes('matchups'))assert.deepEqual(keys,['matchups']);
    else{
      assert.ok(keys.includes('meta')||keys.includes('meta-boards'),'the tool needs its decision menu');
      if(url.includes('equity')||trigger?.includes('equity'))assert.ok(keys.some(k=>k.startsWith('b-')));
      else assert.ok(keys.some(k=>k.startsWith('p-')),'the selected hand must arrive with the menu');
    }
    assert.equal(new Set(assets).size,assets.length,'one transfer per needed slice');
    assert.deepEqual(early.sort(),assets.sort());
    if(url.startsWith('/spot/')||trigger?.includes('material=hands')){
      assert.deepEqual(keys.filter(k=>!k.startsWith('p-')),['meta']);
    }
    const third=url.includes('third')||trigger?.includes('third');
    if(third)assert.deepEqual(keys.filter(k=>!k.startsWith('p-')).sort(),['meta','third']);
    if(third||(url==='#tools'&&/line|depth|payout/.test(trigger))){
      const hand=page.locator(third?'[data-third-hand]':trigger.includes('line')?'[data-tree-hand]':'[data-ev-hand]');
      const count=assets.length;
      await hand.selectOption('KQo');
      await page.locator('[aria-busy=true]').waitFor({state:'detached'});
      assert.equal(await hand.inputValue(),'KQo');
      assert.equal(assets.length,count,'the first hand is included in the opening selection');
    }
  });
}

test('a text-only index and its deep links open without the decision menus',async t=>{
  const {page,assets,early,errors}=await visit(t,'/index/equity');
  await page.locator('#paper').waitFor({state:'detached'});
  assert.ok(await page.locator('#view a[href*="/study/equity/"]').count());
  assert.deepEqual(early,[]);
  assert.deepEqual(assets,[]);
  assert.deepEqual(errors,[]);
});

test('a cached preflop document keeps its street when the menu URL changes',async t=>{
  const page=await browser.newPage({reducedMotion:'reduce'});
  t.after(()=>page.close());
  const url=siteURL+'/spot/d30-CO-SB-2/66',stale='/study/assets/meta/'+'0'.repeat(24)+'.txt';
  const requests=[];
  await page.route('**/*',async route=>{
    const href=route.request().url();
    const response=await site.fetch(new Request(href));
    if(href===url){
      const body=(await response.text()).replaceAll(/\/study\/assets\/meta\/[\da-f]+\.txt/g,stale);
      return route.fulfill({contentType:'text/html',body});
    }
    if(href.startsWith(siteURL+'/assets/meta'))requests.push(new URL(href).pathname);
    await route.fulfill({status:response.status,headers:Object.fromEntries(response.headers),body:Buffer.from(await response.arrayBuffer())});
  });
  await page.goto(url);
  await page.locator('[data-ev-hand]').first().waitFor();
  assert.ok(requests.includes(stale));
  assert.deepEqual(requests.filter(path=>path!==stale).map(path=>path.split('/')[3]),['meta']);
});

test('a turn hand can enter the full tree without downloading preflop data before the click',async t=>{
  const {page,assets,early,errors}=await visit(t,'/spot/xx-2h/KQo');
  await page.locator('.ev-lab [data-post-rank]').waitFor();
  assert.deepEqual(assetKeys(assets).filter(k=>!k.startsWith('b-')),['meta-boards']);
  assert.deepEqual(early.sort(),assets.sort());
  await page.locator('.ev-links a[href="#line/xx-2h"]').click();
  await page.locator('[data-go="xx-2h-X"]').first().waitFor();
  assert.deepEqual(assetKeys(assets).filter(k=>!k.startsWith('b-')).sort(),['meta','meta-boards','solutions']);
  await page.locator('[data-go="c30-BTN-7d6c5c-X"]').click();
  await page.locator('[data-go="c30-BTN-7d6c5c"]').first().waitFor();
  assert.equal(assets.length,new Set(assets).size);
  assert.deepEqual(errors,[]);
});

for(const [lesson,menus,spot,hand] of [
  ['case-core-turn-xx',['meta-boards'],/轉牌 2.*，BB 過牌，輪到 BTN/,'KQo'],
  ['case-core-ip-blinds',['meta','meta-boards'],/BTN 開到 2\.1bb，SB 棄牌，輪到 BB/,'88'],
]){
  test('article hands cover all and only the streets in '+lesson,async t=>{
    const mixed=menus.length===2;
    const open='[data-material=hands] summary';
    const {page,assets,early,errors}=await visit(t,'/lesson/'+lesson,mixed?'[data-material=equity] summary':open);
    if(mixed){
      // The module was first imported for the equity panel. Its hints do
      // not include the preflop comparison in this other panel.
      await page.locator('.eq-graph canvas').waitFor();
      assert.deepEqual(early.sort(),assets.slice().sort());
      assert.ok(!assetKeys(assets).includes('meta'));
      await page.locator(open).click();
    }
    const select=page.locator('.ev-lab [data-ev-node]');
    await select.waitFor();
    assert.deepEqual(assetKeys(assets).filter(k=>!k.startsWith('b-')).sort(),menus);
    if(!mixed)assert.deepEqual(early.sort(),assets.sort());
    const next=await select.locator('option').filter({hasText:spot}).getAttribute('value');
    await select.selectOption(next);
    await page.locator('[aria-busy=true]').first().waitFor({state:'detached'});
    assert.equal(await select.inputValue(),next);
    assert.equal(await page.locator('.ev-lab [data-ev-hand]').inputValue(),hand);
    assert.equal(await page.locator('.ev-lab [data-post-rank]').count(),mixed?0:1);
    if(!mixed){
      const pot=page.locator('.ev-lab .ev-row > span').filter({hasText:/底池/});
      assert.match(await pot.innerText(),/5\.7bb/);
      const bet=select.locator('option').filter({hasText:/轉牌 2.*，BB 下注 3\.15bb，輪到 BTN/});
      await select.selectOption(await bet.getAttribute('value'));
      await page.locator('[aria-busy=true]').first().waitFor({state:'detached'});
      assert.match(await pot.innerText(),/8\.85bb/);
      assert.equal(await page.locator('.ev-lab [data-ev-hand]').inputValue(),hand);
      assert.deepEqual(assetKeys(assets).filter(k=>!k.startsWith('b-')).sort(),menus);
    }
    assert.equal(assets.length,new Set(assets).size);
    assert.deepEqual(errors,[]);
  });
}

test('opening a lesson hand after changing stacks starts only the visible table alongside the module',async t=>{
  const {page,early,assets,errors}=await visit(t,'/lesson/single-king-ten','[data-material=hands] summary',async page=>{
    await page.locator('.opening-track [data-bb="55"]').click();
  });
  await page.locator('.ev-lab [data-ev-hand]').waitFor();
  assert.equal(await page.locator('.ev-top strong').first().innerText(),'LJ 55bb');
  assert.deepEqual(errors,[]);
  assert.deepEqual(early.sort(),assets.sort());
  assert.equal(assets.filter(url=>url.includes('/p-')).length,1);
  assert.ok(!assets.some(url=>url.includes('/p-open')));
  const release=Promise.withResolvers();
  const slow=page.waitForResponse(/\/study\/assets\/p-single\//);
  await page.route('**/study/assets/p-single/**',async route=>{
    await release.promise;
    await route.fallback();
  },{times:1});
  const track=page.locator('.opening-track');
  const panel=page.locator('[data-material=hands]');
  const height=await panel.evaluate(el=>el.offsetHeight);
  try{
    await track.locator('[data-bb="16"]').click();
    await panel.locator('[aria-busy=true]').waitFor();
    assert.equal(await track.locator('[data-bb="16"]').getAttribute('aria-pressed'),'true');
    assert.equal(await panel.locator('.ev-lab:visible').count(),0,'the 55bb answer must not remain visible beside the 16bb table');
    assert.equal(await panel.evaluate(el=>el.offsetHeight),height);
    await track.locator('[data-bb="55"]').click();
    assert.equal(await panel.locator('.ev-lab:visible').count(),1);
  }finally{
    release.resolve();
  }
  await (await slow).finished();
  await page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done))));
  assert.equal(await panel.locator('.ev-top strong').first().innerText(),'LJ 55bb');
  assert.deepEqual(errors,[]);
});

test('changing the opening replay while its EV panel is closed only downloads the table reopened',async t=>{
  const {page,assets,errors}=await visit(t,'/lesson/single-king-ten','[data-material=hands] summary');
  const panel=page.locator('[data-material=hands]');
  const header=panel.locator('.ev-top strong').first();
  assert.equal(await header.innerText(),'LJ 16bb');
  await panel.locator('> summary').click();
  const loaded=assets.length;
  const choose=d=>page.locator('.opening-track [data-bb="'+d+'"]').click();
  await choose(55);
  await choose(11);
  assert.equal(assets.length,loaded);
  await panel.locator('> summary').click();
  await panel.locator('.ev-lab:visible').waitFor();
  assert.equal(await header.innerText(),'LJ 11bb');
  assert.equal(assets.length,loaded+1);
  assert.deepEqual(errors,[]);
});

test('entering either street first loads only that menu and reuses its code and data on a return visit',async t=>{
  for(const first of ['ranges','equity']){
    const page=await browser.newPage({reducedMotion:'reduce'});
    t.after(()=>page.close());
    const errors=[],bytes=new Map(),seen=[];
    page.on('pageerror',e=>errors.push(e.message));
    await page.route('**/*',async route=>{
      const href=route.request().url(),path=new URL(href).pathname;
      const response=await site.fetch(new Request(href));
      const body=Buffer.from(await response.arrayBuffer());
      if(path.startsWith('/study/assets/')||path.startsWith('/study/code/')||href===siteURL+'.js'){
        assert.equal(response.status,200,path);
        seen.push(path);
        bytes.set(path,gzipSync(body).length);
      }
      await route.fulfill({status:response.status,headers:Object.fromEntries(response.headers),body});
    });
    await page.goto(siteURL+'#tools');
    const visit=async id=>{
      await page.locator('.hub [href="#'+id+'"]').click();
      const control=page.locator(id==='ranges'?'.atlas [data-ev-hand="JTs"],.atlas [data-hand="JTs"]':'.eq-graph canvas').first();
      await control.waitFor({timeout:8000});
      const count=seen.length;
      if(id==='ranges')await control.click();
      else await page.locator('[data-mode=bins]').click();
      await page.locator('[aria-busy=true]').waitFor({state:'detached'});
      assert.equal(seen.length,count,'first actual hand selection must not wait for another request');
      await page.locator('.tool-crumb').click();
    };
    assert.equal(seen.length,0);
    await visit(first);
    const menus=()=>seen.filter(path=>path.includes('/meta')).map(path=>path.split('/')[3]);
    assert.deepEqual(menus(),[first==='ranges'?'meta':'meta-boards']);
    assert.deepEqual(seen.filter(path=>/\/(solutions|partition)\//.test(path)),[]);
    const weight=[...bytes.values()].reduce((a,b)=>a+b,0);
    t.diagnostic(first+' cost '+weight+' gzip bytes');
    assert.ok(weight<340000,first+' cost '+weight+' gzip bytes');
    await visit(first==='ranges'?'equity':'ranges');
    assert.deepEqual(menus().sort(),['meta','meta-boards']);
    const both=seen.length;
    await visit(first);
    assert.equal(seen.length,both);
    assert.equal(new Set(seen).size,seen.length);
    assert.deepEqual(errors,[]);
  }
});

test('opening stacks, pairs and all-ins load just their own entry and share the preflop menu',async t=>{
  const {page,errors,codes,assets}=await visit(t,'#tools','a[href="#depth"]');
  const loaded=name=>codes.some(url=>url.startsWith(siteURL+'/code/'+name+'-'));
  const open=async(name,selector)=>{
    await page.locator('.tool-crumb').click();
    await page.locator('.hub a[href="#'+name+'"]').click();
    await page.locator(selector).first().waitFor();
    await page.locator('[aria-busy=true]').first().waitFor({state:'detached'});
  };
  await page.locator('.depth-row').first().waitFor();
  assert.equal(loaded('preflop'),false);
  assert.equal(loaded('jam'),false);
  await open('ranges','.atlas [data-ev-hand]');
  assert.equal(loaded('preflop'),true);
  assert.equal(loaded('jam'),false);
  await open('jam','[data-jam-equity]');
  assert.equal(loaded('jam'),true);
  const count=codes.length;
  await open('depth','.depth-row');
  assert.equal(codes.length,count);
  assert.equal(assetKeys(assets).filter(key=>key==='meta').length,1);
  assert.deepEqual(errors,[]);
});

test('an equity-first visit retains the opening response selector and the link to the family report',async t=>{
  const {page,errors}=await visit(t,'#tools','a[href="#equity"]');
  await page.locator('.eq-graph canvas').waitFor();
  const open=async(name,selector)=>{
    await page.locator('.tool-crumb').click();
    await page.locator('.hub a[href="#'+name+'"]').click();
    await page.locator(selector).first().waitFor();
    await page.locator('[aria-busy=true]').first().waitFor({state:'detached'});
  };
  await open('depth','.depth-row');
  const replies=await page.locator('[data-opponent] option,[data-target]').allTextContents();
  await open('compare-flops','.fx-row');
  const comparison=await page.locator('.fx-read a[href^="/study/report/"]').count();
  await open('matchups','.report-figure');
  const target=await page.locator('a[href^="#line/"]').first().getAttribute('href');
  assert.deepEqual(errors,[]);
  assert.deepEqual([replies.includes('加到 2bb → BB'),comparison,target],[true,1,'#line/d30-HJ-BTN-2']);
});

// Static imports have their own module-map entries, including failures.
for(const [failed,embedded] of [['preflop',false],['shared',false],['shared',true]]){
  test('retry a failed '+failed+' chunk without losing access to '+(embedded?'the article':'the directory'),async t=>{
    const page=await browser.newPage({reducedMotion:'reduce'});
    t.after(()=>page.close());
    let interrupted;
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    await page.route('**/*',async route=>{
      const href=route.request().url();
      if(!interrupted&&href.startsWith(siteURL+'/code/'+failed+'-')){
        interrupted=href;
        return route.fulfill({status:503,body:'unavailable'});
      }
      const response=await site.fetch(new Request(href));
      return route.fulfill({status:response.status,headers:Object.fromEntries(response.headers),body:Buffer.from(await response.arrayBuffer())});
    });
    await page.goto(siteURL+(embedded?'/lesson/core-rfi':'#tools'));
    await page.locator(embedded?'[data-material=hands] summary':'.hub a[href="#ranges"]').click();
    const hand=page.locator(embedded?'.ev-lab [data-ev-hand]':'.atlas [data-hand="JTs"],.atlas [data-ev-hand="JTs"]').first();
    const retry=page.getByRole('button',{name:'重試'}).first();
    await hand.or(retry).first().waitFor({timeout:5000});
    if(await retry.isVisible())await retry.click();
    await hand.click({timeout:5000});
    assert.ok(interrupted);
    assert.deepEqual(errors,[]);
  });
}

test('starting with the family report still populates the later board comparison',async t=>{
  const {page,errors,assets}=await visit(t,'#tools','a[href="#families"]');
  await page.locator('#board-picker .deck [data-card]').first().waitFor();
  assert.deepEqual(assetKeys(assets).sort(),['flops-data','partition']);
  await page.locator('.tool-crumb').click();
  await page.locator('.hub a[href="#compare-flops"]').click();
  await page.waitForFunction(()=>location.hash!=='#tools'&&!document.querySelector('[aria-busy=true]')&&
    !document.querySelector('#board-picker'));
  assert.deepEqual(errors,[]);
  assert.equal(await page.locator('.fx-row').count(),12);
  assert.equal(await page.locator('.fx-read a[href^="/study/report/"]').count(),1);
  assert.deepEqual(assetKeys(assets).sort(),['flops-data','meta-boards','partition']);
  await page.locator('.tool-crumb').click();
  await page.locator('.hub a[href="#line"]').click();
  await page.locator('[data-tree-hand]').first().waitFor();
  assert.equal(assetKeys(assets).filter(k=>k==='meta').length,1);
  await page.locator('.tool-crumb').click();
  await page.locator('.hub a[href="#compare-flops"]').click();
  const link=page.locator('.fx-read a[href^="/study/report/"]');
  assert.equal(await link.getAttribute('href'),'/study/report/30/SRP/BTN/BB/ip/aceDry');
  assert.deepEqual(errors,[]);
});

test('a turn hand preloads only the compared lines and keeps both seats and suits local',async t=>{
  const {page,assets,early,errors}=await visit(t,'/turns/c30-BTN-Ks7s2s-X-X-9c/oop/line/QJs');
  await page.locator('.turn-prices.with-ev').waitFor();
  const count=await page.locator('[data-turn-row]').count();
  assert.ok(count>=3);
  assert.equal(assets.length,1+count);
  assert.deepEqual(early.sort(),assets.sort());
  await page.locator('[data-turn-role=ip]').click();
  await page.locator('[data-turn-combo=QhJh]').click();
  await page.waitForURL(/\/ip\/line\/QJs\/QhJh$/);
  assert.equal(await page.locator('.turn-prices.with-ev').count(),1);
  assert.equal(assets.length,1+count);
  assert.deepEqual(errors,[]);
});

test('the direct report keeps the exact caller, source text and return link without a solver menu',async t=>{
  const path='/report/30/SRP/UTG+1/BB/ip/aceDry/small';
  const {page,assets,early,errors}=await visit(t,path);
  await page.locator('.report-figure').waitFor({timeout:5000});
  assert.deepEqual(assetKeys(assets),['matchups']);
  assert.deepEqual(early,assets);
  assert.equal(await page.locator('.report-figure').textContent(),'66.4%');
  const link=page.locator('.compare-pots a[href^="#line/"]');
  assert.equal(await link.getAttribute('href'),'#line/c30-BB-UTG+1');
  assert.equal(await page.locator('[data-markdown]').getAttribute('data-markdown'),'/study'+path+'.md');
  const doc=await site.fetch(new Request(siteURL+path+'.md'));
  assert.equal(doc.status,200);
  const text=await doc.text();
  assert.ok(text.includes('/study'+path));
  assert.ok(text.includes('66.36%'));
  await page.context().grantPermissions(['clipboard-read','clipboard-write']);
  await page.locator('[data-copy-article]').click();
  await page.getByText('已複製 ✓',{exact:true}).waitFor({timeout:5000});
  assert.equal(await page.evaluate(()=>navigator.clipboard.readText()),text);
  await link.click();
  await page.locator('.tree-actions button[data-action]').first().waitFor({timeout:5000});
  const back=page.locator('a[href^="#matchups/30/SRP/UTG+1/BB/"]');
  await back.click({timeout:5000});
  await page.locator('.report-figure').waitFor({timeout:5000});
  assert.equal(await link.getAttribute('href'),'#line/c30-BB-UTG+1');
  assert.equal(assets.filter(url=>url.includes('/matchups/')).length,1);
  assert.deepEqual(errors,[]);
});

for(const [url,trigger,ready,key] of [
  ['/flop/30/BTN/ip/families/mono/bet',null,'.fr-ranking [data-cell]','flops-data'],
  ['/lesson/blind-leads','[data-material=report] summary','.report-figure','matchups'],
]){
  test('a report opens independently of both solver menus at '+url,async t=>{
    const {page,assets,early,errors}=await visit(t,url,trigger);
    await page.locator(ready).first().waitFor({timeout:5000});
    assert.deepEqual(errors,[]);
    assert.deepEqual(assetKeys(assets),[key]);
    assert.deepEqual(early,assets);
  });
}

for(const [name,role] of [['flops','bb/cuts/all/bet'],['reports','oop/all']]){
  test('both decisions stay together on phones without research downloads at /index/'+name,async t=>{
    const path='/index/'+name;
    assert.equal((await site.fetch(new Request(siteURL+path))).status,200);
    const {page,assets,early,errors}=await visit(t,path);
    await page.setViewportSize({width:320,height:740});
    await page.waitForFunction(()=>!document.getElementById('paper'));
    const leads=page.locator('article.document a[href$="/'+role+'"]');
    await leads.first().waitFor();
    const split=await leads.evaluateAll(rows=>rows.flatMap(a=>{
      const b=a.nextElementSibling;
      if(/^ · IP 報表尚未齊全(?:\n|$)/.test(a.nextSibling?.textContent)&&a.getClientRects().length===1)return [];
      if(!b?.href?.includes('/ip/'))return [a.href];
      return a.offsetTop===b.offsetTop&&a.getClientRects().length===1&&b.getClientRects().length===1?[]:[a.href];
    }));
    assert.deepEqual(split,[]);
    assert.equal(await page.locator('link[rel=alternate]').getAttribute('href'),'/study'+path+'.md');
    assert.deepEqual(early,[]);
    assert.deepEqual(assets,[]);
    assert.deepEqual(errors,[]);
  });
}

test('the family heatmap keeps missing depth/seat pairs separate and switches both axes without other assets',async t=>{
  const {page,assets,errors}=await visit(t,'/flop/30/BTN/ip/families/mono/bet');
  await page.setViewportSize({width:320,height:844});
  const cell=key=>page.locator('[data-spot="'+key+'"]');
  await cell('30:BTN').waitFor({timeout:5000});
  for(const key of ['10:CO','60:BTN','60:CO'])assert.ok(await cell(key).isDisabled(),key);
  // A warning or an extra example above the grid must not move the cell
  // under the reader's finger. Arrow keys skip the missing CO line.
  const thin=cell('10:HJ');
  await thin.evaluate(el=>el.scrollIntoView({block:'center'}));
  const top=(await thin.boundingBox()).y;
  await thin.click();
  assert.ok(Math.abs(top-(await thin.boundingBox()).y)<2);
  await page.keyboard.press('ArrowRight');
  assert.equal(await page.locator(':focus').getAttribute('data-spot'),'10:BTN');
  await cell('60:UTG').click();
  await page.locator('.fr-lab [data-role=bb]').click();
  await page.locator('.fr-lab [data-mode=cuts]').click();
  await page.locator('.fr-lab [data-cell="UTG:low"]').click();
  await page.locator('.fr-lab [data-metric=eq]').click();
  const path='/flop/60/UTG/bb/cuts/low/eq';
  assert.equal(page.url(),siteURL+path);
  assert.equal(await page.locator('link[rel=alternate]').evaluate(el=>el.href),siteURL+path+'.md');
  assert.equal(await page.locator('link[rel=canonical]').evaluate(el=>el.href),siteURL+path);
  assert.equal(await page.locator('.fr-reading').getAttribute('data-reading'),'43.36');
  await page.locator('.fr-lab [data-stack]').selectOption('10');
  await page.locator('.fr-lab [data-seat]').selectOption('HJ');
  assert.equal(page.url(),siteURL+'/flop/10/HJ/bb/cuts/low/eq');
  assert.match(await page.locator('.fr-lab').innerText(),/0\.9375%.*26\.11%/);
  assert.equal(await page.locator('.fr-reading').getAttribute('data-reading'),'39.03');
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  assert.deepEqual(assetKeys(assets),['flops-data']);
  assert.deepEqual(errors,[]);
});

test('a report can change openers before and after both catalogues and the event tables arrive',async t=>{
  const {page,assets,errors}=await visit(t,'#tools','a[href="#matchups"]');
  const sweep=page.locator('.sweep-series [data-sweep]').first();
  const caller=page.locator('.compare-pots a[href^="#line/"]');
  await sweep.click({timeout:5000});
  assert.equal(await caller.getAttribute('href'),'#line/d30-UTG-BTN-2');
  assert.equal(assets.length,1);
  for(const [tool,marker] of [
    ['equity','.eq-graph canvas'],['icm','.chip-sky [data-seat]'],
    ['solutions','.sol-results .sol-summary'],['compare-flops','.fx-row'],['matchups','.report-figure'],
  ]){
    await page.locator('.tool-crumb').click();
    await page.locator('.hub a[href="#'+tool+'"]').click();
    await page.locator(marker).first().waitFor({timeout:5000});
    if(tool==='compare-flops'){
      assert.equal(await page.locator('.fx-row').count(),12);
      assert.equal(await page.locator('.fx-read a[href^="/study/report/"]').count(),1);
    }
  }
  assert.equal(await caller.getAttribute('href'),'#line/d30-HJ-BTN-2');
  await sweep.click();
  assert.equal(await caller.getAttribute('href'),'#line/d30-UTG-BTN-2');
  assert.equal(new Set(assets).size,assets.length);
  assert.deepEqual(errors,[]);
});

test('history between preflop and postflop spots hydrates the missing menu once',async t=>{
  const pre='/spot/d30-CO-SB-2/66',post='/spot/c30-BTN-7d6c5c';
  const {page,assets,errors}=await visit(t,pre);
  const body=page.locator('.single-spot .spot-data');
  await body.locator('[data-ev-hand]').waitFor({timeout:5000});
  assert.ok(!assetKeys(assets).includes('meta-boards'));
  const change=async path=>{
    await page.evaluate(path=>{
      history.pushState(null,'',path);
      window.dispatchEvent(new PopStateEvent('popstate'));
    },'/study'+path);
    await page.locator('#view[aria-busy=true],.spot-data[aria-busy=true]').waitFor({state:'detached',timeout:6000});
    assert.deepEqual(errors,[]);
  };
  await change(post);
  await page.locator('.single-spot .spot-data').getByText(/BTN/).first().waitFor({timeout:6000});
  assert.equal(assetKeys(assets).filter(k=>k==='meta-boards').length,1);
  const first=await body.innerText();
  await change(pre);
  await body.locator('[data-ev-hand]').waitFor({timeout:5000});
  assert.notEqual(await body.innerText(),first);
  await change(post);
  assert.equal(await body.innerText(),first);
  assert.equal(new Set(assets).size,assets.length);
  assert.deepEqual(errors,[]);
});
