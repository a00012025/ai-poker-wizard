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
import {actionColors} from './study/action-colors.js';

test('a phone switches portions without moving the grid, losing keyboard selection or fetching a solver',async t=>{
  const entry=articleById.get('bubble-two-nineteens');
  const lesson={...entry.lesson,sections:[...entry.lesson.sections,{
    title:'再比一次',paragraphs:['回到 BTN。'],openingOverlap:{from:'c20-BTN',to:'ai20-CO',hand:'A5s'}
  }]};
  const state={...readerData(lesson),doc:articleText({...entry,lesson})};
  const path='/study/lesson/'+lesson.id;
  const pageHTML=documentPage({title:lesson.title,path,page:frame('advanced',readingPage(lesson,entry)),
    reader:'<script id="reader-data" type="application/json">'+JSON.stringify(state).replaceAll('<','\\u003c')+'</script>',
    extraStyle:tableStyle+readingStyle+figureStyle});
  const script=await build({entryPoints:[new URL('study/reader-boot.js',import.meta.url).pathname],
    define:{STUDY_MENU:'{"aliases":[]}'},bundle:true,format:'esm',write:false});
  const browser=await chromium.launch();
  t.after(()=>browser.close());
  const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
  const errors=[],requests=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.route('**/*',route=>{
    const name=new URL(route.request().url()).pathname;
    requests.push(name);
    if(name===path)return route.fulfill({contentType:'text/html',body:pageHTML});
    if(name==='/study.js')return route.fulfill({contentType:'text/javascript',body:script.outputFiles[0].text});
    return route.abort();
  });
  await page.goto('https://reader.test'+path);
  const panels=page.locator('figure.opening-overlap'),root=panels.first();
  assert.deepEqual(errors,[]);
  assert.equal(await panels.count(),lesson.sections.filter(s=>s.openingOverlap).length);
  const loaded=requests.slice();
  const grid=root.locator('.hand-matrix'),output=root.locator('output');
  const selected=()=>grid.locator('[aria-pressed=true]').innerText();
  const slot=name=>grid.locator('[data-slot="'+name+'"]');
  const tab=key=>root.locator('[data-portion="'+key+'"]');
  const ink=el=>el.evaluate(b=>b.getAttribute('style'));
  assert.equal(await grid.locator(':scope>button').count(),169);
  assert.equal(await selected(),'A9o');
  assert.equal(await tab('added').getAttribute('aria-pressed'),'true');
  assert.ok((await ink(slot('A9o'))).includes(actionColors.jam));
  assert.match(await output.innerText(),/A9o[\s\S]*0%[\s\S]*100%/);
  await root.evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));
  const bounds=()=>root.evaluate(el=>[el,el.querySelector('output'),el.querySelector('.hand-matrix')].map(box=>{
    const {top,bottom}=box.getBoundingClientRect();
    return [top,bottom];
  }));
  const baseline=await bounds();
  await tab('lost').tap();
  assert.equal(await selected(),'A9o');
  assert.equal(await slot('A9o').getAttribute('data-mix'),'fold');
  assert.ok((await ink(slot('98s'))).includes(actionColors.raise));
  await slot('98s').tap();
  assert.match(await output.innerText(),/98s[\s\S]*100%[\s\S]*0%/);
  await tab('common').tap();
  assert.deepEqual(await bounds(),baseline);
  const aces=await ink(slot('AA'));
  for(const key of ['raise','jam'])assert.ok(aces.includes(actionColors[key]));
  await slot('55').tap();
  assert.match(await output.innerText(),/0\.0048/);
  assert.deepEqual(await bounds(),baseline);
  await slot('AA').focus();
  await page.keyboard.press('ArrowRight');
  assert.equal(await selected(),'AKs');
  assert.equal(await page.evaluate(()=>document.activeElement.dataset.slot),'AKs');
  assert.match(await panels.last().locator('output').innerText(),/A5s[\s\S]*17\.5%[\s\S]*82\.5%/);
  for(const width of [320,390,600,768,1024,1280]){
    await page.setViewportSize({width,height:844});
    assert.equal(await grid.evaluate(m=>getComputedStyle(m).gridTemplateColumns.split(' ').length),13);
    const overflow=await panels.evaluateAll(els=>els.flatMap(el=>[el,...el.querySelectorAll('button,output,b,strong')]
      .filter(e=>e.scrollWidth>e.clientWidth+1).map(e=>e.outerHTML.slice(0,90))));
    assert.deepEqual(overflow,[],'control overflow at '+width+' '+overflow.slice(0,2).join(' '));
    const [,cards,matrix]=await bounds();
    assert.ok(Math.max(cards[1],matrix[1])-Math.min(cards[0],matrix[0])<=844);
  }
  assert.deepEqual(errors,[]);
  assert.deepEqual(requests,loaded);
});
