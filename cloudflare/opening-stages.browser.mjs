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

for(const [key,seats] of [['ace',[]],['connectors',['UTG','UTG+1','LJ','HJ']],['button',['HJ','CO','BTN']],['small',[]]]){
  test(key+' keeps the range and following paragraph in place on phones and desktop',async t=>{
    const {page,range,phase}=await openChapter(t,key);
    assert.deepEqual(await range.locator('[data-rfi-seat]').evaluateAll(
      controls=>controls.map(c=>c.dataset.rfiSeat)),seats);
    const positions=()=>page.evaluate(()=>['.stage-range .hand-matrix','.passage'].map(selector=>
      document.querySelector(selector).getBoundingClientRect().top+scrollY));
    for(const width of [320,390,768,1024,1280]){
      await page.setViewportSize({width,height:844});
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
