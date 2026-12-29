import assert from 'node:assert/strict';
import {test,before,after} from 'node:test';
import {chromium} from 'playwright';
import {bundleSite} from './bundle-site.mjs';

let browser,site;
before(async()=>{
  ({default:site}=await import('data:text/javascript;base64,'+(await bundleSite()).toString('base64')));
  browser=await chromium.launch();
});
after(()=>browser?.close());

// Resolve color-mix() and transparent backgrounds in the actual browser.
function unreadable({labels,marks=[]}){
  const ctx=document.createElement('canvas').getContext('2d',{willReadFrequently:true});
  const light=()=>{
    const [r,g,b]=ctx.getImageData(0,0,1,1).data;
    const linear=x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4;
    return .2126*linear(r/255)+.7152*linear(g/255)+.0722*linear(b/255);
  };
  const paint=color=>{ctx.fillStyle=color;ctx.fillRect(0,0,1,1);};
  const failures=[];
  for(const selector of labels.concat(marks)){
    const mark=marks.includes(selector);
    const nodes=[...document.querySelectorAll(selector)].filter(el=>
      el.checkVisibility({visibilityProperty:true})&&(mark?el.getBoundingClientRect().width>0:el.textContent.trim()));
    if(!nodes.length)failures.push(selector+' missing');
    for(const el of nodes){
      const layers=[];
      for(let n=mark?el.parentElement:el;n;n=n.parentElement)layers.unshift(getComputedStyle(n).backgroundColor);
      ctx.clearRect(0,0,1,1);
      layers.forEach(paint);
      const bg=light();
      const style=getComputedStyle(el);
      paint(mark?style.backgroundColor:style.color);
      const ink=light();
      const ratio=(Math.max(ink,bg)+.05)/(Math.min(ink,bg)+.05);
      if(ratio<(mark?3:4.5)){
        failures.push(selector+' '+(mark?style.backgroundColor:el.textContent.trim().slice(0,12))+' '+ratio.toFixed(2)+':1');
        break;
      }
    }
  }
  return failures;
}

const examples=[
  ['approach/near/UTG/chip/AQo/raise/750/changes',320,['.approach .hand-matrix button','.phase-timeline b']],
  ['jam/30/CO/BTN/AJo',320,['.jam-focus b','.jam-chip strong','.jam-chip small','.jam-cut span','.jam-edge b']],
  ['tree/c30-BTN/A5s/0',320,['.tree-heading select','.tree-actions button span','.tree-group button b']],
  ['tree/c30-BB-limp/AA',1280,['.tree-actions button span']],
  ['tree/c30-BTN-Ad6s2h-X/AA',390,['.tree-demo summary span']],
  ['spot/limp-Ad6s2h-X/A2o',390,['.ev-matrix button','.post-tendency strong']],
  ['spot/d30-CO-SB-2/66',1280,['.ev-active strong','.ev-hands button','.ev-tabs button'],['.ev-legend i','.ev-scale i']],
  ['spot/c30-BTN-Ad6s2h-X/AA',390,['.ev-card'],['.ev-legend i']],
  ['pair/30/CO/SB/2/opener/shove/66',390,['.pair-grid button','.sweep-series strong']],
  ['ladder/UTG+1/10/A5s',320,['.depth-row b'],['.ladder-key i']],
  ['pressure/t17636/5/7/bf/timeline',390,['.chip-sky button b','.phase-point em','.risk-map button','.risk-ranking strong']],
  ['report/30/SRP/UTG+1/BB/ip/aceDry',1280,['.pot-list button b','.pair-grid button'],['.facts i i']],
  ['board/Ks7s2s',390,['.tiles small','.mini span']],
  ['flop/30/BTN/ip/families/mono/bet',1280,['.fr-ranking button span','.fr-hand i']],
  ['flop/10/HJ/bb/cuts/low/eq',320,['.fr-comparison button:not(:disabled)','.fr-hand i','.fr-ranking button span']],
  ['lesson/core-ip-blinds',320,['.bl-controls button','.bl-point b']],
  ['equity/c30-BTN-Ks7s2s/QQ/80/bins/1/QsQc',390,
    ['.eq-toggle button','.eq-sides button','.eq-legend b','.eq-cells button','.combos b']],
];

for(const [path,width,labels,marks] of examples){
  test('dark charts keep labels legible on '+path,async t=>{
    const page=await browser.newPage({viewport:{width,height:850},reducedMotion:'reduce'});
    t.after(()=>page.close());
    await page.route('**/*',async route=>{
      const response=await site.fetch(new Request(route.request().url()));
      await route.fulfill({status:response.status,headers:Object.fromEntries(response.headers),body:Buffer.from(await response.arrayBuffer())});
    });
    await page.goto('https://ai-poker-wizard.app/study/'+path);
    await page.locator(labels[0]).first().waitFor({state:'attached'});
    await page.evaluate(()=>{
      for(const d of document.querySelectorAll('.pressure details,.spot-grids,.ev-context details'))d.open=true;
    });
    const errors=await page.evaluate(unreadable,{labels,marks});
    if(path.startsWith('tree/')&&path.endsWith('/AA')){
      await page.locator('.tree-more>summary').click();
      await page.waitForSelector('.ev-detail');
      const palettes=await page.evaluate(()=>{
        const colors=(selector,pseudo)=>[...document.querySelectorAll(selector)]
          .map(el=>getComputedStyle(el,pseudo).backgroundColor);
        return {tree:colors('.tree-row[data-action]>span:first-child','::before'),
          detail:colors('.ev-detail .ev-numbers>span:first-child>i'),
          families:colors('.combo-picks [data-act]>i')};
      });
      assert.deepEqual(palettes.tree,palettes.detail);
      if(path.includes('BB-limp'))assert.deepEqual(palettes.families,palettes.tree);
      // Both examples offer a check, several bet sizes and finally a jam.
      assert.ok(palettes.tree.length>=5);
      assert.equal(new Set(palettes.tree).size,palettes.tree.length);
      const [red,green,blue]=palettes.tree.at(-1).match(/[\d.]+/g).map(Number);
      assert.ok(blue>red&&red>green,'a jam must stay purple');
    }
    const darkSpades=await page.evaluate(()=>{
      const failures=new Set();
      const walk=document.createTreeWalker(document.querySelector('main'),NodeFilter.SHOW_TEXT);
      for(let node=walk.nextNode();node;node=walk.nextNode()){
        const el=node.parentElement;
        if(!node.data.includes('♠️')||el.closest('.ink-s,style,script,.replay'))continue;
        if(getComputedStyle(el).filter==='none')failures.add(node.data.trim().slice(0,24));
      }
      return [...failures];
    });
    if(darkSpades.length)errors.push({darkSpades});
    if(path.startsWith('flop/')){
      const separated=await page.locator('.fr-reading').evaluate(block=>{
        const text=selector=>{
          const range=document.createRange();
          range.selectNodeContents(block.querySelector(selector));
          return range.getBoundingClientRect();
        };
        return text('small').bottom<=text('strong').top;
      });
      if(!separated)errors.push('flop frequency overlaps its label');
    }
    if(path.startsWith('equity/')){
      const chart=await page.locator('.eq-graph canvas').evaluate(c=>{
        const [r,g,b,a]=c.getContext('2d').getImageData(0,0,1,1).data;
        const data=c.getContext('2d').getImageData(0,0,c.width,c.height).data;
        let blue=0,orange=0;
        for(let i=0;i<data.length;i+=4){
          if(data[i+2]-data[i]>55)blue++;
          if(data[i]-data[i+2]>55)orange++;
        }
        return {dark:!a||Math.max(r,g,b)<90,blue:blue>100,orange:orange>100};
      });
      assert.deepEqual(chart,{dark:true,blue:true,orange:true});
      assert.match(await page.locator('.cursor-tip').textContent(),/Q♠️Q☘️/);
      // BB does not arrive with QQ. Its location must still be apparent when comparing sides.
      const chosen=page.locator('.eq-cells [aria-pressed=true]');
      assert.ok(await chosen.isDisabled());
      assert.ok(await chosen.evaluate(el=>parseFloat(getComputedStyle(el).outlineWidth)>0));
      await page.locator('[data-side="0"]').click();
      assert.ok(await chosen.isEnabled());
      errors.push(...await page.evaluate(unreadable,{labels:['.eq-cells button']}));
    }
    assert.deepEqual(errors,[]);
  });
}

test('the turn routes keep one physical hand in the share link and mark missing strategies',async t=>{
  const page=await browser.newPage({viewport:{width:320,height:840},permissions:['clipboard-read','clipboard-write']});
  t.after(()=>page.close());
  const calls=[],errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.route('**/*',async route=>{
    const url=route.request().url();
    const response=await site.fetch(new Request(url));
    if(url.includes('/study/assets/'))calls.push(url);
    await route.fulfill({status:response.status,headers:Object.fromEntries(response.headers),body:Buffer.from(await response.arrayBuffer())});
  });
  const base='https://ai-poker-wizard.app/study/turns/';
  await page.goto(base.slice(0,-1));
  await page.waitForSelector('.turn-explorer');
  assert.equal(await page.locator('[data-turn-row]').count(),3);
  assert.match(await page.locator('.turn-insight').innerText(),/23\.7%/);
  assert.equal(await page.locator('.turn-insight + .turn-shapes').count(),1);
  assert.ok(!calls.some(url=>url.includes('/b-')||url.includes('/p-')));
  const small='c30-BTN-Ks7s2s-X-vs-R1p15-C-9c',first='c30-BTN-Ks7s2s-X-X-9c';
  const versus=page.locator('[data-turn-against]');
  await versus.selectOption(small);
  await page.waitForURL(base+first+'/oop/line/all/vs/'+small);
  await page.reload();
  await page.waitForSelector('.turn-insight');
  assert.equal(await versus.inputValue(),small);
  assert.match(await page.locator('.turn-insight').innerText(),/1\.15bb/);
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),320);
  await page.locator('[data-turn-row="'+small+'"]').click();
  assert.equal(await versus.inputValue(),first);
  await page.locator('[data-turn-row="'+first+'"]').click();
  await versus.selectOption('');
  await page.locator('[data-turn-role=ip]').click();
  await page.waitForURL(base+'c30-BTN-Ks7s2s-X-X-9c/ip/line/all');
  await page.locator('[data-turn-hand]').selectOption('TT');
  await page.waitForSelector('[data-turn-combo=ThTd]');
  assert.equal(await page.locator('.turn-shapes').count(),0);
  await page.locator('[data-turn-combo=ThTd]').click();
  await page.locator('[data-turn-row="c30-BTN-Ks7s2s-XB-C-9c"]').click();
  const url=base+'c30-BTN-Ks7s2s-XB-C-9c/ip/line/TT/ThTd';
  await page.waitForURL(url);
  await page.locator('[data-copy-article]').click();
  await page.getByText('已複製 ✓',{exact:true}).waitFor();
  assert.equal(await page.evaluate(()=>navigator.clipboard.readText()),await (await site.fetch(new Request(url+'.md'))).text());
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),320);
  await page.goto(base+'c30-BTN-7d6c5c9c/ip/line/88/8s8c');
  await page.locator('[data-turn-axis=card]').click();
  await page.waitForURL(base+'c30-BTN-7d6c5c9c/ip/card/88/8s8c');
  assert.equal(await page.locator('[data-turn-row]').count(),3);
  assert.match(await page.locator('.turn-row[aria-pressed=true]').innerText(),/0\.002/);
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),320);
  assert.deepEqual(errors,[]);
});

test('an equity comparison preserves its seat, suit, action and public Markdown when changing lines',async t=>{
  const page=await browser.newPage({viewport:{width:390,height:850},permissions:['clipboard-read','clipboard-write']});
  t.after(()=>page.close());
  await page.route('**/*',async route=>{
    const response=await site.fetch(new Request(route.request().url()));
    await route.fulfill({status:response.status,headers:Object.fromEntries(response.headers),body:Buffer.from(await response.arrayBuffer())});
  });
  const base='https://ai-poker-wizard.app/study/equity/';
  await page.goto(base+'xx-2h-X/98o/80/curve/1/9d8c');
  const active=page.locator('.eq-walk-track [aria-pressed=true]');
  const side=page.locator('.eq-sides [aria-pressed=true]');
  assert.equal(await side.innerText(),'BB');
  assert.equal(await active.getAttribute('data-scene'),'xx-2h-X');
  await page.locator('[data-eq=lane]').selectOption('xr-2h-X');
  await page.waitForURL(base+'xr-2h-X/98o/80/curve/1/9d8c');
  assert.equal(await side.innerText(),'BB');
  assert.match(await page.locator('.eq-effect').textContent(),/35.4%/);
  const earlier=page.locator('[data-scene=xr-2h]');
  const button=await earlier.elementHandle();
  await earlier.click();
  assert.ok(await button.evaluate(el=>el.isConnected&&document.activeElement===el));
  assert.equal(page.url(),base+'xr-2h/98o/80/curve/1/9d8c');
  assert.equal(await active.getAttribute('data-scene'),'xr-2h');
  await page.locator('[data-copy-article]').click();
  await page.getByText('已複製 ✓',{exact:true}).waitFor();
  assert.equal(await page.evaluate(()=>navigator.clipboard.readText()),await page.evaluate(()=>fetch(location.pathname+'.md').then(r=>r.text())));
  await page.locator('[data-eq=match]').selectOption('c30-BB3-7d6c5c');
  await page.locator('[data-scene=c30-BB3-7d6c5c]').first().waitFor();
  assert.equal(await side.innerText(),'BB');
  await page.locator('[data-scene=c30-BB3-7d6c5c-B]').click();
  await page.locator('.eq-walk-track [data-scene=c30-BB3-7d6c5c-B][aria-pressed=true]').waitFor({timeout:5000});
  assert.deepEqual(await page.locator('.eq-walk-track [data-scene]').evaluateAll(nodes=>nodes.map(n=>n.dataset.scene)),
    ['c30-BB3-7d6c5c','c30-BB3-7d6c5c-B','c30-BB3-7d6c5c-B-vs-RAI']);
  await page.locator('.eq-walk-track [data-scene=c30-BB3-7d6c5c-B-vs-RAI]').click();
  await page.locator('.eq-walk-track [data-scene=c30-BB3-7d6c5c-B-vs-RAI][aria-pressed=true]').waitFor();
  assert.equal(await side.innerText(),'BB');
  assert.ok(page.url().startsWith(base+'c30-BB3-7d6c5c-B-vs-RAI/'));
  assert.deepEqual(await page.evaluate(unreadable,{labels:['.eq-step-meter strong','.eq-walk-track button','.eq-effect']}),[]);
});

test('a hand change from a nested picker keeps the address and clipboard on the active tool',async t=>{
  const page=await browser.newPage({viewport:{width:390,height:850},permissions:['clipboard-read','clipboard-write']});
  t.after(()=>page.close());
  await page.route('**/*',async route=>{
    const response=await site.fetch(new Request(route.request().url()));
    await route.fulfill({status:response.status,headers:Object.fromEntries(response.headers),body:Buffer.from(await response.arrayBuffer())});
  });
  const base='https://ai-poker-wizard.app/study/';
  const line='limp-Ad6s2h-X/';
  const verify=async path=>{
    assert.equal(page.url(),base+path);
    await page.locator('[data-copy-article]').click();
  await page.getByText('已複製 ✓',{exact:true}).waitFor();
    const copied=await page.evaluate(()=>navigator.clipboard.readText());
    const response=await site.fetch(new Request(base+path+'.md'));
    assert.equal(response.status,200);
    assert.ok(copied===await response.text());
  };
  await page.goto(base+'spot/'+line+'A2o');
  await page.locator('details:has(>.ev-post)>summary').click();
  const compare=page.locator('[data-compare]').first();
  const peer=await compare.getAttribute('data-compare');
  assert.notEqual(peer,'A2o');
  await compare.click();
  assert.equal(await page.locator('[data-ev-hand]').inputValue(),peer);
  await verify('spot/'+line+peer);
  await page.goto(base+'tree/'+line+'A2o/0');
  await page.locator('.tree-more>summary').click();
  await page.locator('[data-ev-hand]').selectOption('KQo');
  await page.locator('.tree-row[data-action="1"]').click();
  await verify('tree/'+line+'KQo/1');
  await page.goto(base+'pair/40/HJ/BB/3/opener/flat/99');
  await page.locator('[data-size-path="br-c40-BB-HJ-R14"]').click();
  await verify('pair/40/HJ/BB/3/opener/flat/99/br-c40-BB-HJ-R14');
  const cell=page.locator('.ev-matrix [data-hand="99"]');
  await cell.press('ArrowLeft');
  const next=await page.locator('.ev-matrix [aria-pressed=true]').getAttribute('data-hand');
  assert.notEqual(next,'99');
  assert.ok((await page.locator('.size-study strong').innerText()).includes(next));
  await verify('pair/40/HJ/BB/3/opener/flat/'+next+'/br-c40-BB-HJ-R14');
});

test('tree controls do not jump after measuring a new desktop decision',{timeout:45000},async t=>{
  const page=await browser.newPage({viewport:{width:1280,height:900}});
  t.after(()=>page.close());
  await page.route('**/*',async route=>{
    const r=await site.fetch(new Request(route.request().url()));
    await route.fulfill({status:r.status,headers:Object.fromEntries(r.headers),body:Buffer.from(await r.arrayBuffer())});
  });
  await page.goto('https://ai-poker-wizard.app/study');
  await page.evaluate(()=>document.fonts.ready);
  const measure=async id=>page.evaluate(async id=>{
    window.history.pushState(null,'','/study/tree/'+id+'/A5s/0');
    window.dispatchEvent(new PopStateEvent('popstate'));
    // The first tree program is loaded on demand. Measure the initial DOM
    // insertion in the same microtask checkpoint, before any animation frame.
    if(!document.querySelector('.tree-demo'))await new Promise(resolve=>{
      const observer=new MutationObserver(()=>{
        if(document.querySelector('.tree-demo')){
          observer.disconnect();
          resolve();
        }
      });
      observer.observe(document.getElementById('app'),{childList:true,subtree:true});
    });
    const demo=document.querySelector('.tree-demo');
    const before=demo.querySelectorAll('.replay').length;
    const y=()=>document.querySelector('.tree-next').getBoundingClientRect().top;
    const first=y();
    await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
    return [before,demo.querySelectorAll('.replay').length,Math.round(y()-first)];
  },id);
  assert.deepEqual(await measure('i25-UTG+1'),[1,1,0]);
  await page.setViewportSize({width:390,height:820});
  assert.deepEqual(await measure('c30-BTN'),[0,0,0]);
  await page.locator('.tree-demo > summary').click();
  await page.waitForSelector('.tree-demo .replay');
});

test('compare two suits and continue on the same seat only where the physical hand survives',async t=>{
  const page=await browser.newPage({viewport:{width:320,height:780},permissions:['clipboard-read','clipboard-write']});
  t.after(()=>page.close());
  await page.route('**/*',async route=>{
    const response=await site.fetch(new Request(route.request().url()));
    await route.fulfill({status:response.status,headers:Object.fromEntries(response.headers),body:Buffer.from(await response.arrayBuffer())});
  });
  const base='https://ai-poker-wizard.app/study/equity/';
  await page.goto(base+'xr-call/Q8s/80/curve/0/Qc8c');
  const view=page.locator('.eq-decision');
  await view.waitFor();
  assert.equal(await view.count(),1);
  const costs=view.locator('.suit-cost');
  assert.match(await costs.textContent(),/0\.01222bb/);
  assert.match(await costs.textContent(),/1\.14083bb/);
  const bars=await costs.locator('.edge-scale').evaluateAll(list=>list.map(el=>{
    const box=el.getBoundingClientRect(),bar=el.firstElementChild.getBoundingClientRect();
    return [bar.x-box.x-box.width/2,bar.width,bar.right-box.x-box.width/2];
  }));
  assert.equal(bars.length,2);
  assert.ok(Math.abs(bars[0][0])<1&&Math.abs(bars[1][2])<1);
  assert.ok(bars[0][1]>0&&bars[1][1]>bars[0][1]*60);
  assert.match(await costs.innerText(),/跟注.*全下/);
  assert.match(await costs.innerText(),/−1\.141/);
  assert.match(await view.innerText(),/0\.281%/);
  assert.equal(await view.locator('[data-suit-to=xr-9c-X]').count(),0);
  const peer=view.locator('[data-pick-suit=Qs8s]');
  await peer.click();
  assert.equal(page.url(),base+'xr-call/Q8s/80/curve/0/Qs8s');
  assert.equal(await peer.getAttribute('aria-pressed'),'true');
  assert.ok(await peer.evaluate(el=>el===document.activeElement));
  assert.deepEqual(await page.evaluate(unreadable,{labels:['.suit-choice','.suit-cost','.suit-next']}),[]);
  await view.locator('summary').first().click();
  assert.match(await view.innerText(),/0\.78053/);
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),320);
  await view.locator('[data-suit-to=xr-9c-X]').click();
  await page.waitForURL(base+'xr-9c-X/Q8s/80/curve/0/Qs8s');
  assert.match(await view.innerText(),/69\.1%/);
  assert.match(await view.innerText(),/67\.7%/);
  await page.locator('[data-copy-article]').click();
  await page.getByText('已複製 ✓',{exact:true}).waitFor();
  assert.equal(await page.evaluate(()=>navigator.clipboard.readText()),await page.evaluate(()=>fetch(location.pathname+'.md').then(r=>r.text())));
  await view.locator('[data-suit-to=xr-call]').click();
  assert.equal(page.url(),base+'xr-call/Q8s/80/curve/0/Qs8s');
  await page.locator('.eq-sides [data-side="1"]').click();
  assert.match(await view.innerText(),/輪到 BTN/);
  assert.equal(await view.locator('.suit-choice').count(),0);
  await view.locator('[data-actor-side]').click();
  assert.equal(page.url(),base+'xr-call/Q8s/80/curve/0/Qs8s');
  await page.goto(base+'xr-9c-X/Q8s/80/curve/0/Qc8c');
  assert.match(await view.innerText(),/0\.281%/);
  assert.equal(await view.locator('.suit-choice').count(),0);
});

test('tree filters restore the real opener and keep a narrow phone steady across table and seat changes',async t=>{
  const page=await browser.newPage({viewport:{width:320,height:840},permissions:['clipboard-read','clipboard-write']});
  t.after(()=>page.close());
  await page.route('**/*',async route=>{
    const r=await site.fetch(new Request(route.request().url()));
    await route.fulfill({status:r.status,headers:Object.fromEntries(r.headers),body:Buffer.from(await r.arrayBuffer())});
  });
  const base='https://ai-poker-wizard.app/study/tree/';
  await page.goto(base+'s17636-BB-BTN-jam/AKo/0');
  await page.evaluate(()=>document.fonts.ready);
  const filter=k=>page.locator(`[data-tree-filter="${k}"]`);
  const start=()=>page.locator('#decision').evaluate(el=>el.offsetTop);
  const top=await start();
  assert.equal(await filter('mode').inputValue(),'ChipEV');
  assert.equal(await filter('phase').inputValue(),'single');
  assert.equal(await filter('shape').inputValue(),'unequal');
  assert.equal(await page.locator('[data-tree-seat][aria-pressed=true]').getAttribute('data-tree-seat'),'BTN');
  assert.ok(await page.locator('[data-tree-seat=BB]').isDisabled());
  await filter('mode').selectOption('ICM');
  assert.equal(await filter('key').inputValue(),'t17636');
  assert.equal(await start(),top);
  await page.locator('[data-go=t17636-BB-BTN]').click();
  await page.locator('[data-tree-reset]').click();
  assert.ok(page.url().startsWith(base+'t17636-BTN/'));
  await page.locator('[data-copy-article]').click();
  await page.getByText('已複製 ✓',{exact:true}).waitFor();
  const copied=await page.evaluate(()=>navigator.clipboard.readText());
  assert.equal(copied,await (await site.fetch(new Request(page.url()+'.md'))).text());
  await filter('mode').selectOption('ChipEV');
  await filter('shape').selectOption('equal');
  await page.locator('[data-tree-seat="UTG+1"]').click();
  await filter('depth').selectOption('11');
  await page.locator('#decision[aria-busy=true]').waitFor({state:'detached'});
  assert.ok(page.url().startsWith(base+'f8024-UTG+1/'));
  assert.equal(await start(),top);
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
});

test('jam lab changes the model, keeps the real EV fixed and reproduces both from the link',async t=>{
  const page=await browser.newPage({viewport:{width:390,height:850},reducedMotion:'reduce',permissions:['clipboard-read','clipboard-write']});
  t.after(()=>page.close());
  await page.route('**/*',async route=>{
    const response=await site.fetch(new Request(route.request().url()));
    await route.fulfill({status:response.status,headers:Object.fromEntries(response.headers),body:Buffer.from(await response.arrayBuffer())});
  });
  const base='https://ai-poker-wizard.app/study/jam/30/CO/';
  await page.goto(base+'BTN/AJo');
  const $=selector=>page.locator(selector);
  const eq=()=>$('[data-jam-equity]').innerText();
  const actual=()=>$('.jam-output').innerText();
  assert.equal(await eq(),'44.72%');
  assert.match(await actual(),/-0.005bb/);
  const box=await $('.jam-center strong').boundingBox();
  assert.ok(box.width>box.height,'the hero ranks fit on a single line');
  await $('[data-jam-set="KJs+JTs"]').click();
  assert.equal(await eq(),'40.88%');
  assert.match(await actual(),/-0.005bb/);
  assert.equal(page.url(),base+'BTN/AJo/omit/KJs+JTs');
  await $('[data-copy-article]').click();
  await page.getByText('已複製 ✓',{exact:true}).waitFor();
  assert.equal(await page.evaluate(()=>navigator.clipboard.readText()),await (await site.fetch(new Request(page.url()+'.md'))).text());
  await page.reload();
  assert.equal(await eq(),'40.88%');
  await $('[data-jam-mode=half]').click();
  assert.ok(parseFloat(await eq())>40.88);
  await $('[data-jam-card=JTs]').click();
  assert.equal(page.url(),base+'BTN/AJo/half/KJs');
  await $('[data-jam-select=seat]').selectOption('SB');
  assert.equal(page.url(),base+'SB/AJo');
  assert.match(await actual(),/\+2.127bb/);
  assert.equal(await eq(),'46.35%');
  await $('[data-jam-select=pair]').selectOption('35/CO/BTN');
  assert.ok((await $('.jam-rare').innerText()).includes('極少'));
  await $('[data-jam-select=pair]').selectOption('6/LJ/HJ');
  await $('.jam-change').waitFor();
  assert.ok(await $('.jam-change').isVisible());
  await page.setViewportSize({width:320,height:740});
  await $('.jam-method summary').click();
  await page.goto(base+'BTN/33');
  const caution=$('.jam-baseline[data-reversal=true]');
  await caution.waitFor();
  assert.equal(await caution.count(),1);
  const initial=await caution.innerText();
  assert.match(initial,/43\.63%.*-0\.630bb.*\+0\.794bb/);
  await $('[data-jam-card=AKo]').click();
  assert.equal(await caution.innerText(),initial);
  await $('[data-jam-select=hand]').selectOption('AA');
  assert.equal(await caution.count(),0);
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),320);
});

test('the jack lesson embeds one optional range experiment at the tipping point and keeps its article address',async t=>{
  const page=await browser.newPage({viewport:{width:360,height:820},reducedMotion:'reduce'});
  t.after(()=>page.close());
  await page.route('**/*',async route=>{
    const response=await site.fetch(new Request(route.request().url()));
    await route.fulfill({status:response.status,headers:Object.fromEntries(response.headers),body:Buffer.from(await response.arrayBuffer())});
  });
  const url='https://ai-poker-wizard.app/study/lesson/case-jam-jack';
  const response=await page.goto(url);
  assert.equal(response.status(),200);
  assert.equal(await page.locator('[data-material=jam]').count(),1);
  const tool=page.locator('.passage').nth(2).locator('[data-material=jam]');
  assert.equal(await tool.evaluate(d=>d.open),false);
  assert.ok(await page.locator('.passage').nth(3).isVisible());
  await tool.locator('summary').click();
  await tool.locator('[data-jam-set="KJs+JTs"]').click();
  assert.equal(await tool.locator('[data-jam-equity]').innerText(),'40.88%');
  assert.equal(await page.locator('[data-copy-article]').count(),1);
  assert.equal(page.url(),url);
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),360);
});

test('a sparse all-in can be reduced but never rendered as a zero-probability conditional distribution',async t=>{
  const page=await browser.newPage({viewport:{width:320,height:740}});
  t.after(()=>page.close());
  await page.route('**/*',async route=>{
    const response=await site.fetch(new Request(route.request().url()));
    await route.fulfill({status:response.status,headers:Object.fromEntries(response.headers),body:Buffer.from(await response.arrayBuffer())});
  });
  const url='https://ai-poker-wizard.app/study/jam/50/UTG/SB/88/half/AKo+JJ';
  await page.goto(url);
  const omit=page.locator('[data-jam-mode=omit]');
  assert.ok(await omit.isDisabled());
  await page.locator('[data-jam-card=JJ]').click();
  assert.ok(await omit.isEnabled());
  await omit.click();
  assert.ok(await page.locator('[data-jam-card=JJ]').isDisabled());
  assert.equal(page.url(),url.replace('half/AKo+JJ','omit/AKo'));
  assert.ok(await page.locator('[data-jam-card=AKo]').isEnabled());
  await page.locator('[data-jam-card=AKo]').click();
  assert.equal(page.url(),url.split('/half')[0]);
  await page.goto(url.replace('50/UTG/SB/88/half/AKo+JJ','40/UTG/LJ/88'));
  await page.locator('[data-jam-card]').first().waitFor({state:'attached'});
  assert.equal(await page.locator('[data-jam-card]').count(),1);
  assert.ok(await page.locator('[data-jam-card=AKo]').isDisabled());
  assert.equal(await page.locator('[data-jam-mode]').count(),0);
});

async function showFoldLesson(t,id){
  const page=await browser.newPage({viewport:{width:320,height:810},reducedMotion:'reduce'});
  t.after(()=>page.close());
  await page.route('**/*',async route=>{
    const r=await site.fetch(new Request(route.request().url()));
    await route.fulfill({status:r.status,headers:Object.fromEntries(r.headers),body:Buffer.from(await r.arrayBuffer())});
  });
  const root='https://ai-poker-wizard.app/study/';
  const response=await page.goto(root+'lesson/'+id);
  assert.equal(response.status(),200);
  return {page,root};
}

test('the outcome slider reprices ties and preserves that choice when fold information changes',async t=>{
  const {page}=await showFoldLesson(t,'bubble-split-pair');
  const tool=page.locator('.split-window');
  const scores=()=>tool.locator('.split-line > div > b').allTextContents();
  assert.deepEqual(await scores(),['48.27 分','50.76 分','48.95 分']);
  await tool.getByRole('slider').press('End');
  assert.equal(await tool.locator('output').textContent(),'100 分');
  assert.deepEqual(await scores(),['48.95 分','51.39 分','52.24 分']);
  await tool.getByRole('button',{name:'只看兩家'}).click();
  assert.deepEqual(await scores(),['51.01 分','53.71 分','50.59 分']);
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),320);
});

test('the fold simulation changes one conditioning assumption at a time without re-solving the original decision',async t=>{
  const {page,root}=await showFoldLesson(t,'jam-bunching');
  const tool=page.locator('.fold-window');
  const field=tool.locator('.fold-field');
  assert.equal(await field.locator('span').count(),8);
  const seats=await field.locator('span').evaluateAll(spans=>spans.map(s=>[s.offsetLeft,s.offsetTop]));
  assert.equal(new Set(seats.map(([x])=>x)).size,4);
  assert.equal(new Set(seats.map(([,y])=>y)).size,2);
  assert.ok(await tool.locator('output b').evaluateAll(nums=>nums.every(n=>n.scrollWidth<=n.clientWidth+1)));
  const displayed=()=>tool.locator('output').innerText();
  assert.match(await displayed(),/44\.660%/);
  assert.equal(await tool.locator('[data-known=true]').count(),6);
  await tool.locator('[data-jammer=BB]').click();
  assert.match(await displayed(),/48\.855%/);
  assert.match(await displayed(),/2\.146bb/);
  await tool.locator('[data-folds="4"]').click();
  assert.equal(await tool.locator('[data-known=true]').count(),4);
  assert.match(await displayed(),/48\.236%/);
  await tool.locator('[data-folds="0"]').click();
  assert.equal(await tool.locator('[data-known=true]').count(),0);
  assert.match(await displayed(),/47\.121%/);
  await tool.locator('[data-jammer=SB]').click();
  assert.match(await displayed(),/46\.361%/);
  assert.equal(await tool.locator('[aria-pressed="true"]').count(),2);
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),320);
  await page.goto(root+'jam/30/CO/BTN/AJo');
  await page.locator('[data-jam-set="KJs+JTs"]').waitFor();
  const more=page.locator('a[href="/study/lesson/jam-bunching"]');
  assert.equal(await more.count(),1);
  await page.locator('[data-jam-set="KJs+JTs"]').click();
  assert.equal(await more.count(),0);
  await page.goto(root+'lesson/jam-fold-checks');
  const [threes,aceTen]=await page.locator('.fold-window').all();
  const profit=chart=>chart.locator('output b').last();
  const color=chart=>profit(chart).evaluate(e=>getComputedStyle(e).color);
  assert.equal(await profit(threes).innerText(),'-0.194bb');
  assert.equal(await profit(aceTen).innerText(),'-0.204bb');
  const minus=await color(threes);
  await threes.locator('[data-folds="0"]').click();
  assert.equal(await profit(threes).innerText(),'+0.807bb');
  assert.notEqual(await color(threes),minus);
  assert.equal(await color(aceTen),minus);
  assert.equal(await threes.locator('.fc-hero small').innerText(),'33');
  assert.equal(await aceTen.locator('.fc-hero small').innerText(),'ATo');
});

test('jam comparisons fetch just the two sides and an older depth cannot overwrite the active one',async t=>{
  const page=await browser.newPage({viewport:{width:390,height:850}});
  t.after(()=>page.close());
  const gate=Promise.withResolvers(),waiting=Promise.withResolvers();
  t.after(gate.resolve);
  const slices=[];
  let delay=false;
  await page.route('**/*',async route=>{
    const url=new URL(route.request().url());
    const key=url.pathname.match(/^\/study\/assets\/([^/]+)\//)?.[1];
    if(key)slices.push(key);
    if(delay&&key?.startsWith('p-equal-')){
      waiting.resolve();
      await gate.promise;
    }
    const response=await site.fetch(new Request(url));
    await route.fulfill({status:response.status,headers:Object.fromEntries(response.headers),body:Buffer.from(await response.arrayBuffer())});
  });
  const base='https://ai-poker-wizard.app/study/jam/30/CO/';
  await page.goto(base+'BTN/AJo');
  await page.locator('[data-jam-equity]').waitFor({timeout:4000});
  assert.ok(slices.includes('showdown'));
  const preflop=slices.filter(key=>key.startsWith('p-equal-')).sort();
  const first=preflop[0]?.match(/^(p-equal-\d+)-defend$/);
  assert.ok(first,preflop.join(','));
  assert.deepEqual(preflop,[first[0],first[1]+'-jam']);
  assert.ok(slices.every(key=>key.startsWith('p-equal-')||['meta','solutions','partition','showdown'].includes(key)));
  const pick=page.locator('[data-jam-select=pair]');
  delay=true;
  await pick.selectOption('6/LJ/HJ');
  await page.locator('[aria-busy=true]').waitFor({timeout:4000});
  await waiting.promise;
  await pick.selectOption('30/CO/SB');
  assert.equal(page.url(),base+'SB/AJo');
  gate.resolve();
  await page.waitForLoadState('networkidle');
  assert.equal(page.url(),base+'SB/AJo');
  assert.equal(await pick.inputValue(),'30/CO/SB');
  assert.match(await page.locator('.jam-output').innerText(),/\+2.127bb/);
});

test('a three-player lesson keeps its own address and copy while the comparison link follows the hand',async t=>{
  const page=await browser.newPage({viewport:{width:320,height:760},reducedMotion:'reduce',
    permissions:['clipboard-read','clipboard-write']});
  t.after(()=>page.close());
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.route('**/*',async route=>{
    const response=await site.fetch(new Request(route.request().url()));
    await route.fulfill({status:response.status,headers:Object.fromEntries(response.headers),body:Buffer.from(await response.arrayBuffer())});
  });
  const url='https://ai-poker-wizard.app/study/lesson/case-third-short-connectors';
  assert.equal((await page.goto(url)).status(),200);
  const panel=page.locator('[data-material=third]');
  assert.equal(await panel.count(),1);
  assert.equal(await panel.evaluate(d=>d.open),false);
  // Another panel can load the program without the three-player index.
  const hands=page.locator('[data-material=hands]');
  await hands.locator(':scope > summary').click();
  await hands.locator('[data-ev-hand]').waitFor();
  await hands.locator(':scope > summary').click();
  await panel.locator(':scope > summary').click();
  const hand=panel.locator('[data-third-hand]'),peer=panel.locator('[data-third-peer]');
  assert.equal(await hand.inputValue(),'JTs');
  assert.equal(await peer.inputValue(),'BTN');
  await hand.selectOption('T9s');
  await peer.selectOption('UTG');
  await panel.locator('a[href="/study/third/8026/CO-SB/T9s/opener/UTG"]').waitFor();
  await panel.locator('.third-evidence>summary').click();
  const evidence=panel.locator('[data-ev-hand]');
  assert.equal(await evidence.inputValue(),'T9s');
  await evidence.selectOption('99');
  assert.equal(await hand.inputValue(),'99');
  assert.equal(await peer.inputValue(),'UTG');
  assert.equal(page.url(),url);
  assert.equal(await page.locator('h1').count(),1);
  assert.equal(await page.locator('[data-copy-article]').count(),1);
  const copy=page.locator('[data-copy-article]');
  await copy.click();
  await copy.getByText('已複製 ✓').waitFor();
  const doc=await (await site.fetch(new Request(url+'.md'))).text();
  assert.equal(await page.evaluate(()=>navigator.clipboard.readText()),doc);
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),320);
  const deep='/study/third/8026/CO-SB/99/opener/UTG';
  const link=panel.locator('a[href="'+deep+'"]');
  assert.equal(await link.count(),1);
  await link.click();
  assert.equal(new URL(page.url()).pathname,deep);
  assert.equal(await page.locator('[data-third-hand]').inputValue(),'99');
  assert.equal(await page.locator('[data-third-peer]').inputValue(),'UTG');
  assert.deepEqual(errors,[]);
});

test('third-player range changes can be explored without a download or leaving the selected comparison',async t=>{
  const page=await browser.newPage({viewport:{width:320,height:785},reducedMotion:'reduce'});
  t.after(()=>page.close());
  const assets=[],errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.route('**/*',async route=>{
    const url=route.request().url();
    if(url.includes('/assets/'))assets.push(url);
    const response=await site.fetch(new Request(url));
    await route.fulfill({status:response.status,headers:Object.fromEntries(response.headers),body:Buffer.from(await response.arrayBuffer())});
  });
  const base='https://ai-poker-wizard.app/study/third/8011/BTN-SB/';
  await page.goto(base+'all/opener/CO');
  await page.locator('[data-third-hand]').waitFor();
  const lab=page.locator('.range-moves');
  assert.equal(await lab.count(),1);
  assert.match(await lab.innerText(),/79\.91/);
  const count=assets.length;
  await lab.locator('[data-move-mode=raise]').click();
  assert.match(await lab.innerText(),/84\.84/);
  assert.equal(await lab.locator('[data-move-mode=raise]').getAttribute('aria-pressed'),'true');
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),320);
  await lab.locator('[data-move-mode=jam]').click();
  await lab.locator('[data-move-hand="99"]').click();
  assert.equal(await page.locator('[data-third-hand]').inputValue(),'99');
  assert.equal(page.url(),base+'99/opener/CO');
  assert.match(await lab.locator('[data-move-locked]').innerText(),/99.*5\.76/);
  await page.setViewportSize({width:1280,height:900});
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),1280);
  assert.equal(assets.length,count);
  assert.deepEqual(errors,[]);
});

test('following an SB jam keeps the comparison, switches either grid and never substitutes a small raise',async t=>{
  const page=await browser.newPage({viewport:{width:320,height:785},reducedMotion:'reduce'});
  t.after(()=>page.close());
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.route('**/*',async route=>{
    const r=await site.fetch(new Request(route.request().url()));
    await route.fulfill({status:r.status,headers:Object.fromEntries(r.headers),body:Buffer.from(await r.arrayBuffer())});
  });
  const base='https://ai-poker-wizard.app/study/third/';
  await page.goto(base+'11601/CO-SB/JTs/model/8026');
  await page.locator('[data-third-reply=CO-BB]').click();
  await page.locator('[data-third-reply=CO-back]').click();
  await page.locator('.third-evidence>summary').click();
  const evidence=page.locator('.third-evidence');
  await evidence.locator('.ev-matrix').waitFor();
  assert.equal(await evidence.locator('.ev-matrix [data-hand]').count(),169);
  await evidence.locator('[data-ev-node]').selectOption('1');
  assert.match(await evidence.locator('.ev-top').innerText(),/Chip EV/);
  await evidence.locator('[data-ev-hand]').selectOption('99');
  assert.equal(page.url(),base+'11601/CO-back/99/model/8026');
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),320);
  await page.locator('[data-third-swap]').click();
  assert.equal(page.url(),base+'8026/CO-back/99/model/11601');
  assert.match(await page.locator('.third-take').innerText(),/再補 8bb.+22bb/);
  assert.ok((await site.fetch(new Request(page.url()+'.md'))).ok);
  await page.setViewportSize({width:1280,height:900});
  await page.goto(base+'17657/CO-BB/99/model');
  await page.locator('[data-third-hand]').waitFor();
  assert.match(await page.locator('.third-history').innerText(),/SB 加到 5bb/);
  // The short stack table has the same legacy -BB name but only after a shove.
  await page.locator('[data-third-table]').selectOption('11601');
  await page.waitForURL(/third\/11601\//);
  assert.equal(page.url(),base+'11601/CO-SB/99/model');
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),1280);
  assert.deepEqual(errors,[]);
});
