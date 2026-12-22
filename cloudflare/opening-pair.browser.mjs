import test from 'node:test';
import assert from 'node:assert/strict';
import {build} from 'esbuild';
import {chromium} from 'playwright';
import {articleById} from './study/catalog.js';
import {readerData,readingPage} from './study/reader.js';
import {articleText} from './study/documents.js';
import {frame} from './study/navigation.js';
import {documentPage} from './study/document-page.js';
import {layout} from './study/layout.js';
import {figureStyle} from './study/figure-style.js';
import {readingStyle} from './study/reading-style.js';
import {tableStyle} from './study/table-style.js';

test('a reader can switch opening books and follow a hand without resetting the other pair or loading tools',async t=>{
  const entry=articleById.get('open-middle');
  const sections=[
    {multi:'c50-BTN',single:'ft-8033-BTN',hand:'43s'},
    {multi:'c20-CO',single:'ft-7927-CO',hand:'A6o'}
  ].map(openingPair=>({title:'比較開池',paragraphs:['兩桌都蓋到你。'],openingPair}));
  const lesson={...entry.lesson,openingStudy:undefined,sections};
  const state={...readerData(lesson),doc:articleText({...entry,lesson})};
  const path='/study/lesson/'+lesson.id;
  const html=documentPage({path,title:lesson.title,sheet:'/book.css',
    reader:'<script id="reader-data" type="application/json">'+JSON.stringify(state).replaceAll('<','\\u003c')+'</script>',
    page:frame('advanced',readingPage(lesson,entry)).replace(/<(button|input|select)\b/g,'<$1 inert data-pending')
  });
  const script=await build({entryPoints:[new URL('study/reader-boot.js',import.meta.url).pathname],
    define:{STUDY_MENU:'{"aliases":[]}'},bundle:true,format:'esm',write:false});
  const browser=await chromium.launch();
  t.after(()=>browser.close());
  const page=await browser.newPage({viewport:{width:390,height:844},permissions:['clipboard-read','clipboard-write']});
  const errors=[],requests=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.route('**/*',async route=>{
    const name=new URL(route.request().url()).pathname;
    requests.push(name);
    if(name===path)return route.fulfill({contentType:'text/html',body:html});
    if(name==='/study.js')return route.fulfill({contentType:'text/javascript',body:script.outputFiles[0].text});
    if(name==='/book.css')return route.fulfill({contentType:'text/css',body:layout+tableStyle+readingStyle+figureStyle});
    return route.abort();
  });
  await page.goto('https://ai-poker-wizard.app'+path);
  assert.deepEqual(errors,[]);
  const pairs=page.locator('figure.opening-pair'),pair=pairs.first();
  assert.equal(await pairs.count(),2);
  const loaded=requests.slice();
  const selected=root=>root.locator('.hand-matrix [aria-pressed=true]').innerText();
  const links=()=>pair.locator('a').evaluateAll(anchors=>anchors.map(a=>a.pathname));
  const first=pair.locator('[data-slot="43s"]');
  assert.equal(await first.getAttribute('data-mix'),'fold');
  await first.focus();
  // A book switch from assistive controls should keep the current matrix cell usable.
  await pair.locator('[data-pair-book="single"]').evaluate(button=>button.click());
  assert.equal(await page.evaluate(()=>document.activeElement.dataset.slot),'43s');
  assert.equal(await selected(pair),'43s');
  assert.equal(await first.getAttribute('data-mix'),'mixed');
  await page.emulateMedia({reducedMotion:'reduce'});
  const shortcut=pair.locator('[data-pair-hand="Q7o"]');
  assert.match(await shortcut.getAttribute('aria-label')||'',/Q7o.*6\.87\s*組/);
  await shortcut.evaluate(b=>b.scrollIntoView({block:'center',behavior:'instant'}));
  await shortcut.click();
  assert.ok(await pair.locator('output').evaluate(box=>box.getBoundingClientRect().top>=0));
  assert.equal(await selected(pair),'Q7o');
  assert.deepEqual(await links(),['/study/ladder/BTN/50/Q7o','/study/ladder/BTN/50/Q7o/single']);
  assert.match(await pair.locator('output').innerText(),/39\.78%/);
  await pair.locator('[data-slot="AA"]').click();
  await page.keyboard.press('ArrowRight');
  assert.equal(await selected(pair),'AKs');
  assert.equal(await page.evaluate(()=>document.activeElement.innerText),'AKs');
  await pair.locator('[data-pair-book="multi"]').click();
  assert.equal(await selected(pair),'AKs');
  assert.equal(await selected(pairs.last()),'A6o');
  await pair.locator('[data-pair-book="single"]').click();
  await pair.locator('[data-pair-reset]').click();
  assert.equal(await first.getAttribute('data-mix'),'fold');
  assert.equal(await selected(pair),'43s');
  assert.match(await pair.locator('output').innerText(),/99\.83%/);
  assert.deepEqual(await links(),['/study/ladder/BTN/50/43s','/study/ladder/BTN/50/43s/single']);
  for(const width of [320,390,625,768,1024,1280]){
    await page.setViewportSize({width,height:844});
    assert.ok(await pair.evaluate(el=>[el,...el.querySelectorAll('button,output,b,strong')].every(
      e=>e.scrollWidth<=e.clientWidth+1)),'control overflow at '+width);
    assert.ok(await pair.locator('[data-pair-book] strong').evaluateAll(values=>values.length===2&&
      values.every(v=>v.clientHeight<=parseFloat(getComputedStyle(v).lineHeight)+1)),'percentage split at '+width);
    assert.ok(await pair.evaluate(el=>{
      const cards=el.querySelector('output').getBoundingClientRect();
      const range=el.querySelector('.hand-matrix').getBoundingClientRect();
      return Math.max(cards.bottom,range.bottom)-Math.min(cards.top,range.top)<=innerHeight;
    }),'the range and the comparison must fit together at '+width);
    const matrix=pair.locator('.hand-matrix');
    assert.equal(await matrix.locator(':scope>button').count(),169);
    assert.equal(await matrix.evaluate(m=>getComputedStyle(m).gridTemplateColumns.split(' ').length),13);
  }
  assert.deepEqual(errors,[]);
  const copy=page.locator('[data-copy-article]');
  await copy.click();
  await copy.getByText('已複製',{exact:false}).waitFor({timeout:3000});
  assert.equal(await page.evaluate(()=>navigator.clipboard.readText()),state.doc);
  assert.deepEqual(requests,loaded);
});
