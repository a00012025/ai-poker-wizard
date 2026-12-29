import assert from 'node:assert/strict';
import test from 'node:test';
import {build} from 'esbuild';
import {chromium} from 'playwright';
import {articleById} from './study/catalog.js';
import {articleText} from './study/documents.js';
import {documentPage} from './study/document-page.js';
import {frame} from './study/navigation.js';
import {readingPage,readerData} from './study/reader.js';
import {readingStyle} from './study/reading-style.js';
import {tableStyle} from './study/table-style.js';
import {figureStyle} from './study/figure-style.js';

let browser,script;
test.before(async()=>{
  const bundle=await build({entryPoints:[new URL('study/reader-boot.js',import.meta.url).pathname],
    define:{STUDY_MENU:'{"aliases":[]}'},bundle:true,format:'esm',write:false});
  script=bundle.outputFiles[0].text;
  browser=await chromium.launch();
});
test.after(()=>browser?.close());

async function openChapter(t,key){
  const entry=articleById.get('approach-open-'+key);
  assert.ok(entry,'missing opening chapter '+key);
  const {lesson}=entry,path='/study/lesson/'+lesson.id;
  const state={...readerData(lesson),doc:articleText(entry)};
  const html=documentPage({title:lesson.title,path,page:frame('advanced',readingPage(lesson,entry)),
    reader:'<script id="reader-data" type="application/json">'+JSON.stringify(state).replaceAll('<','\\u003c')+'</script>',
    extraStyle:tableStyle+readingStyle+figureStyle});
  const page=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'});
  page.setDefaultTimeout(3500);
  const unexpected=[];
  t.after(async()=>{
    await page.close();
    assert.deepEqual(unexpected,[],'reading a stage should not load the research app or extra data');
  });
  page.on('pageerror',e=>unexpected.push(e.message));
  await page.route('**/*',route=>{
    const url=new URL(route.request().url());
    if(url.pathname===path)return route.fulfill({contentType:'text/html',body:html});
    if(url.pathname==='/study.js'&&url.searchParams.has('reader')){
      return route.fulfill({contentType:'text/javascript',body:script});
    }
    if(url.pathname.startsWith('/study'))unexpected.push(url.pathname);
    return route.abort();
  });
  await page.goto('https://reader.test'+path);
  const range=page.locator('.stage-range');
  assert.equal(await range.count(),1,'inline range missing in '+key);
  assert.equal(await range.locator('.hand-matrix [data-slot]').count(),169);
  assert.deepEqual(await range.locator('button[data-phase]').evaluateAll(
    buttons=>buttons.map(b=>b.dataset.phase)),['0','1','2','3','4']);
  assert.ok(await page.locator('.onward a[href]').count());
  assert.equal(await page.locator('.onward :is(button,input,select,details),[data-material]').count(),0);
  return {page,range,cell:h=>range.locator('[data-slot="'+h+'"]'),
    phase:i=>range.locator('[data-phase="'+i+'"]').click(),
    hand:()=>range.locator('[data-slot][aria-pressed=true]').getAttribute('data-slot'),
    output:()=>range.locator('output').innerText()};
}

test('UTG keeps the selected hand across Chip EV and ICM, with a keyboard-accessible grid',async t=>{
  const {page,range,cell,hand,phase,output}=await openChapter(t,'ace');
  await phase(0);
  await cell('98s').click();
  assert.equal(await cell('98s').getAttribute('data-mix'),'raise');
  await phase(1);
  assert.equal(await hand(),'98s');
  assert.match(await output(),/98s/);
  assert.equal(await cell('98s').getAttribute('data-mix'),'fold');
  assert.equal(await cell('98s').getAttribute('data-change'),'down');
  await cell('ATo').click();
  await page.keyboard.press('ArrowDown');
  assert.equal(await hand(),'A9o');
  assert.equal(await page.evaluate(()=>document.activeElement.dataset.slot),'A9o');
  await phase(2);
  assert.equal(await hand(),'A9o');
  assert.equal(await cell('A9o').getAttribute('data-change'),'up');
  assert.match(await output(),/A9o/);
  const row=await range.locator('output tbody td').allInnerTexts();
  assert.deepEqual(row.map(parseFloat),[0,26.9,60.8,60.5,49.5]);
});

test('moving the same 87s from LJ to HJ keeps the 16% stage and updates the strategy',async t=>{
  const {range,cell,hand,phase,output}=await openChapter(t,'connectors');
  await phase(3);
  await cell('87s').click();
  for(const [position,mix] of [['LJ','fold'],['HJ','mixed']]){
    await range.locator('[data-rfi-seat="'+position+'"]').click();
    assert.equal(await range.locator('[data-phase][aria-pressed=true]').getAttribute('data-phase'),'3');
    assert.equal(await hand(),'87s');
    assert.equal(await cell('87s').getAttribute('data-mix'),mix);
  }
  assert.match(await output(),/82\.7/);
});

test('SB compares limping and open jamming 22 instead of treating both as a minraise',async t=>{
  const {range,cell,hand,phase,output}=await openChapter(t,'small');
  await phase(0);
  await cell('22').click();
  assert.match(await output(),/22/);
  const current=action=>range.locator('output tr').filter({hasText:action}).locator('td.current').innerText();
  assert.equal(parseFloat(await current(/limp/i)),14.2);
  assert.equal(parseFloat(await current(/jam|全下/i)),85.8);
  await phase(1);
  assert.equal(await hand(),'22');
  assert.equal(parseFloat(await current(/limp/i)),89.8);
  assert.equal(parseFloat(await current(/jam|全下/i)),0);
});

// Initial hand, stage index, and BB/LJ fold, call, 3bet and jam rates for that hand.
const replies={
  ace:['AKo',2,[0,4.23,23.45,72.32]],
  connectors:['A4s',1,[.09,0,99.91,0]],
  button:['96o',3,[0,59.79,40.2,0]],
  small:['A7o',0,[0,7.32,34.67,58]],
};

async function verifyReply(page,hero,key){
  const reply=page.locator('.reply-range'),[hand,initial,rates]=replies[key];
  assert.equal(await reply.count(),1,'inline defence missing in '+key);
  assert.equal(await reply.locator('.hand-matrix [data-slot]').count(),169);
  const phases=reply.locator('button[data-phase]');
  const labels=key==='small'?['18%','16%']:['Chip EV','25%','18%','16%','15.2%'];
  const count=labels.length;
  const buttons=await phases.allInnerTexts();
  assert.equal(buttons.length,count);
  labels.forEach((label,i)=>assert.ok(buttons[i].replace(/\s+/g,' ').includes(label),key+' '+label));
  assert.equal(await reply.locator('output tbody td').count(),4*count);
  assert.equal(await phases.nth(initial).getAttribute('aria-pressed'),'true');
  const selected=()=>reply.locator('[data-slot][aria-pressed=true]').getAttribute('data-slot');
  assert.equal(await selected(),hand);
  const current=reply.locator('output td.current');
  const values=(await current.allInnerTexts()).map(parseFloat);
  assert.equal(values.length,4);
  rates.forEach((rate,i)=>assert.ok(Math.abs(values[i]-rate)<=.06,key+' '+hand+' '+values));
  const legend=reply.locator('.open-legend');
  const first=await legend.innerText();
  assert.ok((first.match(/%/g)||[]).length>=4,'range frequencies missing from legend');
  const grouped=await legend.locator('span').evaluateAll(items=>items.every(item=>{
    const label=document.createRange();
    label.selectNodeContents(item.firstChild);
    const bounds=label.getBoundingClientRect();
    const value=item.querySelector('b').getBoundingClientRect();
    return value.x<=bounds.right+12;
  }));
  assert.ok(grouped,'a frequency must sit with its own action, away from the next label');
  const heroState=()=>hero.evaluate(el=>[el.querySelector('[data-phase][aria-pressed=true]').dataset.phase,
    el.querySelector('[data-slot][aria-pressed=true]').dataset.slot,el.querySelector('output').innerText]);
  const before=await heroState();
  await phases.last().click();
  assert.equal(await selected(),hand);
  assert.notEqual(await legend.innerText(),first);
  assert.notDeepEqual((await current.allInnerTexts()).map(parseFloat),values);
  if(key==='ace'){
    await reply.locator('[data-slot="AA"]').click();
    assert.deepEqual((await current.allInnerTexts()).map(parseFloat),[0,0,100,0]);
    await page.keyboard.press('ArrowDown');
    assert.equal(await selected(),'AKo');
    assert.equal(await page.evaluate(()=>document.activeElement.dataset.slot),'AKo');
    assert.deepEqual((await current.allInnerTexts()).map(parseFloat),[0,82.8,17.2,0]);
  }
  assert.deepEqual(await heroState(),before,'changing the reply altered the opener');
  return async width=>{
    const layout=()=>reply.evaluate(el=>{
      const grid=el.querySelector('.hand-matrix');
      const clipped=[el,...el.querySelectorAll('button,output,th,td,.hand-matrix,.open-legend,.open-legend span')]
        .filter(e=>e.clientWidth&&e.scrollWidth>e.clientWidth+1).map(e=>e.outerHTML.slice(0,80));
      return {clipped,columns:getComputedStyle(grid).gridTemplateColumns.split(' ').length,
        y:grid.getBoundingClientRect().top+scrollY,end:el.getBoundingClientRect().bottom+scrollY};
    });
    const start=await layout();
    for(const index of new Set([0,initial,count-1])){
      await phases.nth(index).click();
      const {clipped,columns,y,end}=await layout();
      assert.equal(columns,13);
      assert.deepEqual(clipped,[],width+'px stage '+index+' '+clipped.join(' '));
      assert.ok(Math.abs(y-start.y)<=1&&Math.abs(end-start.end)<=1,
        width+'px stage '+index+' shifted the defence grid or following text');
    }
  };
}

for(const [key,seats] of [['ace',[]],['connectors',['UTG','UTG+1','LJ','HJ']],['button',['HJ','CO','BTN']],['small',[]]]){
  test(key+' keeps the range and following paragraph in place on phones and desktop',async t=>{
    const {page,range,phase}=await openChapter(t,key);
    const checkReplyLayout=await verifyReply(page,range,key);
    assert.deepEqual(await range.locator('[data-rfi-seat]').evaluateAll(
      controls=>controls.map(c=>c.dataset.rfiSeat)),seats);
    const positions=()=>page.evaluate(()=>['.stage-range .hand-matrix','.passage'].map(selector=>
      document.querySelector(selector).getBoundingClientRect().top+scrollY));
    for(const width of [320,390,768,1024,1280]){
      await page.setViewportSize({width,height:844});
      await checkReplyLayout(width);
      const before=await positions();
      for(const seat of seats.length?seats:[null]){
        if(seat)await range.locator('[data-rfi-seat="'+seat+'"]').click();
        for(const i of [0,1,2,3,4]){
          await phase(i);
          const after=await positions();
          assert.ok(after.every((top,k)=>Math.abs(top-before[k])<=1),
            width+'px, '+seat+' stage '+i+' moved the grid or text from '+before+' to '+after);
          const clipped=await range.locator('td,th').evaluateAll(cells=>cells
            .filter(el=>el.scrollWidth>el.clientWidth+1).map(el=>el.innerText));
          assert.deepEqual(clipped,[],width+'px '+seat+' stage '+i);
        }
      }
      const overflow=await range.evaluate(el=>[document.documentElement,el,...el.querySelectorAll('button,output,.hand-matrix'),
        ...document.querySelectorAll('.lesson-comparison,.lesson-comparison :is(th,td)')]
        .filter(e=>e.clientWidth&&e.scrollWidth>e.clientWidth+1).map(e=>e.outerHTML.slice(0,80)));
      assert.deepEqual(overflow,[],'overflow at '+width+'px '+overflow.join(' '));
      assert.equal(await range.locator('.hand-matrix').evaluate(m=>
        getComputedStyle(m).gridTemplateColumns.split(' ').length),13);
    }
  });
}

test('SB action columns match fold, call, raise and all-in swatches on its range',async t=>{
  const {page,range}=await openChapter(t,'small');
  const tiles=await page.locator('.lesson-comparison').last().locator('tbody tr').first().locator('td').evaluateAll(
    list=>list.map(el=>getComputedStyle(el,'::after').backgroundColor));
  const legend=await range.locator('.open-legend span').evaluateAll(list=>list.map(el=>getComputedStyle(el,'::before').backgroundColor));
  const [raise,call,jam,fold]=legend;
  assert.equal(new Set(legend).size,4);
  assert.deepEqual(tiles,[fold,call,raise,jam]);
});

test('跨賽程與六位置比較，窄螢幕上低於 0.1% 和超過 99.9% 的數字都留在原格內',async t=>{
  const {articleById:course}=await import('./study/course/library.js');
  const page=await browser.newPage({viewport:{width:320,height:844}});
  t.after(()=>page.close());
  for(const key of ['icm-20-open-by-seat','icm-utg-depth']){
    const entry=course.get(key),path='/study/lesson/'+key;
    await page.setContent(documentPage({
      title:entry.lesson.title,path,page:frame('advanced',readingPage(entry.lesson,entry)),
      extraStyle:tableStyle+readingStyle+figureStyle,
    }));
    const tables=page.locator('.lesson-comparison');
    assert.ok(await tables.count()>=3);
    for(const width of [320,390,1280]){
      await page.setViewportSize({width,height:844});
      const clipped=await tables.locator('td,td small').evaluateAll(list=>
        list.filter(el=>el.scrollWidth>el.clientWidth+1).map(el=>el.innerText));
      assert.deepEqual(clipped,[],key+' at '+width);
    }
  }
});
