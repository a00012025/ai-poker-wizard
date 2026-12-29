import assert from 'node:assert/strict';
import {after,before,test} from 'node:test';
import {chromium} from 'playwright';
import {bundleSite} from './bundle-site.mjs';

const url='https://ai-poker-wizard.app/study';
let browser,site;
before(async()=>{
  ({default:site}=await import('data:text/javascript;base64,'+(await bundleSite()).toString('base64')));
  browser=await chromium.launch();
});
after(()=>browser?.close());

async function visit(t){
  const page=await browser.newPage({viewport:{width:320,height:780},hasTouch:true,permissions:['clipboard-read','clipboard-write']});
  const errors=[],requests=[];
  page.setDefaultTimeout(5000);
  page.on('pageerror',e=>errors.push(e.message));
  t.after(async()=>{await page.close();assert.deepEqual(errors,[]);});
  page.on('request',r=>requests.push(r.url()));
  await page.route('**/*',async route=>{
    const r=await site.fetch(new Request(route.request().url()));
    await route.fulfill({status:r.status,headers:Object.fromEntries(r.headers),body:Buffer.from(await r.arrayBuffer())});
  });
  await page.goto(url);
  return {page,requests,copy:page.locator('[data-copy-article]')};
}

test('opening a guide at the linked paragraph still copies the entire Markdown including its spot references',async t=>{
  const {page,copy}=await visit(t);
  const path=url+'/lesson/branch-turn-seven-king';
  await page.goto(path+'#part-4');
  await page.locator('#part-4').waitFor();
  const markdown=await (await site.fetch(new Request(path+'.md'))).text();
  assert.ok(markdown.includes('/study/spot/'));
  await copy.click();
  await copy.filter({hasText:'已複製'}).waitFor();
  const copied=await page.evaluate(()=>navigator.clipboard.readText());
  assert.ok(copied===markdown,'The copy should include the range data for every section');
});

test('the map fetches its full Markdown on copy only, and a failed download can be retried from a chapter',async t=>{
  const {page,copy,requests}=await visit(t);
  const origin=new URL(url).origin;
  assert.deepEqual(requests.toSorted(),[url,url+'.js?reader=4',origin+'/logo.png',origin+'/cinzel.woff2'].sort());
  const read=()=>page.evaluate(()=>navigator.clipboard.readText());
  await page.evaluate(()=>navigator.clipboard.writeText('keep'));
  await page.route('**/study.md',route=>route.fulfill({status:503,body:'offline'}),{times:1});
  await copy.click();
  await copy.filter({hasText:/重試/}).waitFor();
  assert.equal(await read(),'keep');
  await page.locator('[data-chapter]').nth(1).click();
  await copy.click();
  await copy.filter({hasText:'已複製'}).waitFor();
  const doc=await (await site.fetch(new Request(url+'.md'))).text();
  assert.ok(await read()===doc);
  await page.locator('nav [href="#map"]').click();
  await page.evaluate(()=>navigator.clipboard.writeText('replace'));
  await copy.click();
  await copy.filter({hasText:'已複製'}).waitFor();
  assert.ok(await read()===doc);
  assert.equal(requests.filter(x=>x===url+'.md').length,2);
});

test('a late map download cannot overwrite a different section, and Back restores the full lesson',async t=>{
  const {page,copy}=await visit(t);
  const gate=Promise.withResolvers();
  t.after(gate.resolve);
  await page.route('**/study.md',async route=>{await gate.promise;return route.fallback();});
  await page.evaluate(()=>{
    const native=navigator.clipboard.write.bind(navigator.clipboard);
    navigator.clipboard.write=items=>window.pendingWrite=native(items);
  });
  await Promise.all([page.waitForRequest('**/study.md'),copy.click()]);
  assert.ok(await page.evaluate(()=>!!window.pendingWrite),'ClipboardItem starts before the response');
  await page.locator('nav [href="#tools"]').click();
  await page.locator('.tool-rows').first().waitFor();
  gate.resolve();
  assert.equal(await page.evaluate(()=>pendingWrite.then(()=>true,()=>false)),false);
  assert.equal(await page.locator('dialog').count(),0);
  await page.goBack();
  await page.locator('.opening [data-read]').click();
  const article=await (await site.fetch(new Request(page.url()+'.md'))).text();
  await page.locator('nav [href="#tools"]').click();
  await copy.click();
  assert.ok((await page.evaluate(()=>navigator.clipboard.readText())).includes('#tools'));
  await page.goBack();
  await copy.click();
  assert.ok(await page.evaluate(()=>navigator.clipboard.readText())===article);
});

test('search shows totals and expands one ordered group at a time, including keyboard focus and Back',async t=>{
  const {page,requests}=await visit(t);
  const {lessons}=await (await site.fetch(new Request(url+'/search.json'))).json();
  await page.locator('a.find').click();
  const sections=page.locator('#results section');
  await sections.first().waitFor();
  const total=()=>page.locator('#view h1').innerText().then(text=>Number(text.match(/\d+/)?.[0]));
  assert.equal(await total(),lessons.filter(l=>!l.example).length);
  assert.ok(lessons.some(l=>l.example));
  const ids=section=>section.locator('[data-read]').evaluateAll(list=>list.map(a=>a.dataset.read));
  const groups=[true,false].map(core=>lessons.filter(l=>l.core===core&&!l.example).map(l=>l.id));
  for(const [i,group] of groups.entries()){
    const section=sections.nth(i);
    assert.equal(Number(await section.locator('h2 small').textContent()),group.length);
    const first=await ids(section);
    assert.ok(first.length>0&&first.length<=30&&first.length<group.length);
    assert.deepEqual(first,group.slice(0,first.length));
    const more=section.getByRole('button');
    const box=await more.boundingBox();
    assert.ok(box.height>=44&&box.x>=0&&box.x+box.width<=320);
    if(i===0)await more.tap();
    else await more.press('Enter');
    assert.equal(await page.locator(':focus').getAttribute('data-read'),group[first.length]);
    assert.deepEqual(await ids(section),group);
  }
  await sections.last().locator('[data-read]').last().click();
  await page.locator('.reader').waitFor();
  await page.goBack();
  await sections.last().waitFor();
  assert.deepEqual(await ids(sections.last()),groups[1]);
  await page.getByRole('searchbox').fill('A5s');
  const counts=await sections.locator('h2 small').allTextContents();
  const totals=await page.locator('h1 output').textContent();
  const amounts=totals.match(/\d+/g).map(Number);
  assert.deepEqual(amounts,[Number(counts[0])+Number(counts[1]),Number(counts[2])]);
  assert.equal(amounts.reduce((a,b)=>a+b,0),counts.reduce((n,s)=>n+Number(s),0));
  await page.getByRole('searchbox').clear();
  assert.ok((await ids(sections.last())).length<groups[1].length);
  assert.ok(requests.every(x=>!x.includes('/assets/')&&!x.includes('/code/')&&x!==url+'.js'));
});

test('手機版開場插圖保留正文和開始閱讀按鈕的空間',async t=>{
  const {page}=await visit(t);
  await page.emulateMedia({reducedMotion:'reduce'});
  for(const width of [320,375,430,555]){
    await page.setViewportSize({width,height:850});
    const rect=async selector=>page.locator('.opening '+selector).boundingBox();
    const art=await rect('.opening-art'),paragraph=await rect('p'),button=await rect('.primary');
    assert.ok(art.y>=paragraph.y+paragraph.height-1,'文字與兩張底牌重疊 '+width);
    assert.ok(art.x>=button.x+button.width,'插圖遮住按鈕 '+width);
    assert.ok(art.x+art.width<=width,'插圖溢出 '+width);
  }
});

test('A74 在手機換尺寸、花色和 equity 區間，牌格對齊且複製版保留同一張牌面',async t=>{
  const {page}=await visit(t);
  await page.setViewportSize({width:375,height:844});
  const path=url+'/lesson/co-bb-a74-rainbow';
  await page.goto(path);
  const reader=page.locator('[data-decision-range]');
  const bb=reader.filter({has:page.locator('[data-spot]',{hasText:'4.75bb'})});
  const board=bb.locator('.hand-matrix');
  assert.equal(await board.locator('[data-hand]').count(),169);
  const start=await board.boundingBox();
  await bb.locator('[data-spot]',{hasText:'4.75bb'}).evaluate(b=>b.click());
  const end=await board.boundingBox();
  assert.equal(end.y,start.y);
  assert.equal(end.width,start.width);
  assert.equal(await bb.locator('[aria-pressed=true][data-spot]').innerText(),'4.75bb');
  const co=reader.filter({has:page.locator('figcaption',{hasText:'點選 AA'})});
  await co.locator('[data-hand=Q9o]').evaluate(b=>b.click());
  await co.locator('[data-bucket="3"]').evaluate(b=>b.click());
  assert.ok(!await co.locator('[data-combo="Qc9s"]').evaluate(el=>el.classList.contains('dc-muted')));
  await co.locator('[data-bucket="4"]').evaluate(b=>b.click());
  assert.ok(await co.locator('[data-combo="Qc9s"]').evaluate(el=>el.classList.contains('dc-muted')));
  const copy=page.locator('[data-copy-article]');
  assert.equal(await copy.count(),1);
  await copy.click();
  const doc=await(await site.fetch(new Request(path+'.md'))).text();
  assert.ok(doc.includes('/spot/srp30-co-bb-As7d4h-X-vs-R4p75.md'));
  await copy.filter({hasText:'已複製'}).waitFor();
  assert.ok(await page.evaluate(()=>navigator.clipboard.readText())===doc);
});

test('切換攻守方先看各自的範例，自行指定牌型後則留在同一格比較',async t=>{
  const {page}=await visit(t);
  await page.goto(url+'/lesson/turn-depth-lead');
  const fig=page.locator('[data-decision-range]').filter({has:page.locator('[data-hand="43o"][aria-pressed=true]')}).first();
  const index=await page.locator('[data-decision-range]').evaluateAll(list=>
    list.findIndex(el=>el.querySelector('[data-hand="43o"][aria-pressed=true]')));
  assert.equal(await fig.locator('[data-spot="1"]').getAttribute('aria-pressed'),'true');
  const grid=page.locator('[data-decision-range]').nth(index);
  const shown=()=>grid.locator('[data-hand][aria-pressed=true]').getAttribute('data-hand');
  const tab=async i=>grid.locator('[data-spot="'+i+'"]').evaluate(b=>b.click());
  await tab(0);
  assert.equal(await shown(),'AA');
  await tab(1);
  assert.equal(await shown(),'43o');
  await grid.locator('[data-hand="43o"]').evaluate(b=>b.click());
  await tab(0);
  assert.equal(await shown(),'43o');
  assert.match(await grid.locator('[data-current]').innerText(),/未收錄或未到達/);
});

test('四個對照情境在窄螢幕兩兩對齊，查 EV 保留目前的位置與選牌',async t=>{
  const {page}=await visit(t);
  await page.setViewportSize({width:390,height:820});
  await page.goto(url+'/lesson/icm-late-depth');
  const figure=page.locator('[data-decision-range]').first();
  const options=figure.locator('[data-spot]');
  const rows=await options.evaluateAll(choices=>choices.map(b=>Math.round(b.getBoundingClientRect().top)));
  assert.equal(rows.length,4);
  assert.deepEqual([rows[0],rows[2]],[rows[1],rows[3]]);
  assert.ok(rows[0]<rows[2]);
  await options.nth(3).evaluate(b=>b.click());
  await figure.locator('[data-hand="K5o"]').evaluate(b=>b.click());
  const link=figure.locator('.dc-status a');
  assert.equal(await link.getAttribute('href'),'/study/spot/ic-11883-BTN-BB-R2p1/K5o');
  assert.equal(await link.getAttribute('target'),'_blank');
  await options.nth(0).evaluate(b=>b.click());
  assert.equal(await link.getAttribute('href'),'/study/spot/ic-12219-BTN-SB-R2p1/K5o');
});

test('切換 ICM 兩種尺寸，手機下方的同一手牌明細和下一段保持原位',async t=>{
  const {page}=await visit(t);
  const shifted=[];
  for(const [id,choice] of [['core-icm-threebet','全下 15bb'],['core-icm-bvb-preflop','開 4bb 遇 9bb']]){
    await page.goto(url+'/lesson/'+id);
    const button=page.getByRole('button',{name:choice,exact:true});
    const figure=page.locator('[data-decision-range]').filter({has:button});
    await page.evaluate(()=>document.fonts.ready);
    const measure=()=>figure.evaluate(el=>({
      height:el.getBoundingClientRect().height,
      rows:[...el.querySelectorAll('.dc-row')].map(row=>row.getBoundingClientRect().height),
      colors:[...el.querySelectorAll('.dc-row>span')].map(span=>getComputedStyle(span).color),
    }));
    for(const width of [390,360]){
      await page.setViewportSize({width,height:820});
      const previous=await button.getAttribute('aria-pressed');
      const before=await measure();
      await figure.locator('[data-spot][aria-pressed="false"]').click();
      const after=await measure();
      assert.equal(await button.getAttribute('aria-pressed'),previous==='true'?'false':'true');
      assert.equal(after.rows.length,2);
      assert.notEqual(after.colors[0],after.colors[1]);
      assert.deepEqual(after.colors,before.colors.toReversed());
      if(Math.abs(before.height-after.height)>.5||after.rows.some((v,i)=>Math.abs(v-before.rows[i])>.5))
        shifted.push({id,width,before,after});
    }
  }
  assert.deepEqual(shifted,[]);
});

test('手機上比較同一手牌的混合策略，每個行動、尺寸和頻率一起換行',async t=>{
  const {page}=await visit(t);
  await page.goto(url+'/lesson/branch-turn-seven-king');
  await page.setViewportSize({width:390,height:844});
  const figure=page.locator('[data-decision-range]').first();
  await figure.locator('[data-spot="1"]').evaluate(el=>el.click());
  await figure.locator('[data-combo="Qh7h"]').evaluate(el=>el.click());
  const results=await figure.locator('.dc-row,.dc-suit-result').evaluateAll(blocks=>blocks.map(box=>{
    const row=box.textContent;
    const lines=document.createRange(),walk=document.createTreeWalker(box,NodeFilter.SHOW_TEXT);
    const points=[];
    for(let node=walk.nextNode();node;node=walk.nextNode()){
      for(let i=0;i<node.length;i++) points.push([node,i]);
    }
    const broken=[];
    for(const m of row.matchAll(/(?:下注 [\d.]+bb|過牌|全下) [＜＞]?[\d.]+%/g)){
      lines.setStart(...points[m.index]);
      const [end,i]=points[m.index+m[0].length-1];
      lines.setEnd(end,i+1);
      if(lines.getBoundingClientRect().height>parseFloat(getComputedStyle(box).lineHeight)+2) broken.push(m[0]);
    }
    return {row,broken,overflow:box.scrollWidth>box.clientWidth+1};
  }));
  assert.ok(results.some(r=>r.row.includes('下注 3.15bb')));
  assert.ok(results.at(-1).row.includes('Q'));
  assert.deepEqual(results.filter(r=>r.broken.length||r.overflow),[]);
});

test('長文首屏略過遠處的範圍圖，捲到圖前後仍保留完整 13×13 與後文位置',async t=>{
  const {page}=await visit(t);
  await page.goto(url+'/lesson/blind-check-seven');
  await page.evaluate(()=>document.fonts.ready);
  const grid=page.locator('[data-decision-range] .hand-matrix').last();
  const last=grid.locator('[data-hand="22"]');
  const cell=await last.elementHandle();
  const skipped=button=>!button.checkVisibility({contentVisibilityAuto:true});
  const painted=()=>page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
  assert.equal(await cell.evaluate(skipped),true,'最後一張表的 169 個按鈕不必跟著第一屏一起繪製');
  await page.emulateMedia({media:'print'});
  await painted();
  assert.equal(await cell.evaluate(skipped),false,'列印整篇文章時，尚未捲到的範圍圖也要印出');
  await page.emulateMedia({media:'screen'});
  for(const width of [320,1366,390]){
    await page.evaluate(()=>{document.activeElement.blur();scrollTo({top:0,behavior:'instant'})});
    await page.waitForFunction(skipped,cell);
    await page.setViewportSize({width,height:780});
    await painted();
    const below=()=>grid.evaluate(el=>el.nextElementSibling.getBoundingClientRect().top+scrollY);
    const before=await below();
    await grid.evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));
    await last.waitFor();
    assert.equal(await cell.evaluate(skipped),false);
    const layout=await grid.evaluate(el=>{
      const box=el.getBoundingClientRect();
      const cells=Array.from(el.children,b=>b.getBoundingClientRect());
      return [cells.length,new Set(cells.map(c=>c.left)).size,new Set(cells.map(c=>c.top)).size,
        cells.every(c=>c.height>=24&&c.top>=box.top-1&&c.bottom<=box.bottom+1)];
    });
    assert.deepEqual(layout,[169,13,13,true]);
    assert.ok(Math.abs(await below()-before)<1,'範圍圖第一次進入視窗時不應推移下方內容');
    await last.click();
    assert.equal(await last.getAttribute('aria-pressed'),'true');
  }
});
