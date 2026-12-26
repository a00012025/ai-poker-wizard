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

const clipped=root=>root.evaluate(el=>[el,...el.querySelectorAll('*')]
  .filter(e=>e.clientWidth&&e.scrollWidth>e.clientWidth+1).map(e=>e.outerHTML.slice(0,80)));

function article(id){
  const entry=articleById.get(id),{lesson}=entry;
  const state={...readerData(lesson),doc:articleText(entry)};
  const path='/study/lesson/'+lesson.id;
  const pageHTML=documentPage({title:lesson.title,path,page:frame('advanced',readingPage(lesson,entry)),
    reader:'<script id="reader-data" type="application/json">'+JSON.stringify(state).replaceAll('<','\\u003c')+'</script>',
    extraStyle:tableStyle+readingStyle+figureStyle});
  return {state,path,pageHTML};
}

test('moving one shove frequency on a phone keeps both rows in place and copy retains all reference comparisons',async t=>{
  const {state,path,pageHTML}=article('bubble-button-nine');
  const script=await build({entryPoints:[new URL('study/reader-boot.js',import.meta.url).pathname],
    define:{STUDY_MENU:'{"aliases":[]}'},bundle:true,format:'esm',write:false,metafile:true});
  assert.ok(!Object.keys(script.metafile.inputs).some(s=>/showdown\.json|opposition\.js|study\/data\.js/.test(s)));
  const browser=await chromium.launch();
  t.after(()=>browser.close());
  const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,permissions:['clipboard-read','clipboard-write']});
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
  const root=page.locator('figure.jam-shift');
  assert.deepEqual(errors,[]);
  assert.equal(await root.count(),1);
  const loaded=requests.slice(),output=root.locator('output'),slider=root.getByRole('slider');
  const choose=name=>root.getByRole('button',{name,exact:true});
  const snapshot=()=>root.evaluate(el=>[el,el.querySelector('input'),el.querySelector('output')].map(box=>{
    const {top,bottom}=box.getBoundingClientRect();
    return [top,bottom];
  }));
  assert.equal(await choose('A9o').getAttribute('aria-pressed'),'true');
  assert.equal(await slider.inputValue(),'0');
  assert.match(await output.innerText(),/54\.27%[\s\S]*55\.62%/);
  for(const width of [320,390,600,768,1024,1280]){
    await page.setViewportSize({width,height:844});
    await root.evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));
    const baseline=await snapshot();
    await choose('A3o').tap();
    assert.match(await output.innerText(),/52\.21%[\s\S]*54\.47%/);
    await slider.focus();
    await page.keyboard.press('End');
    assert.equal(await slider.inputValue(),'100');
    assert.deepEqual(await snapshot(),baseline);
    await choose('K8s').tap();
    assert.equal(await slider.inputValue(),'0');
    await slider.fill('50');
    assert.match(await output.innerText(),/53\.07%[\s\S]*55\.38%/);
    await choose('還原').tap();
    assert.equal(await slider.inputValue(),'64.53');
    assert.match(await output.innerText(),/53\.13%[\s\S]*55\.41%/);
    assert.deepEqual(await snapshot(),baseline);
    const overflow=await clipped(root);
    assert.deepEqual(overflow,[],'control overflow at '+width+' '+overflow.join(' '));
    await choose('A9o').tap();
    assert.match(await output.innerText(),/54\.27%[\s\S]*55\.62%/);
  }
  await page.locator('[data-copy-article]').first().click();
  await page.locator('[data-copy-article]').first().getByText('已複製',{exact:false}).waitFor({timeout:3000});
  assert.equal(await page.evaluate(()=>navigator.clipboard.readText()),state.doc);
  assert.deepEqual(errors,[]);
  assert.deepEqual(requests,loaded);
});

test('a narrow reader without scripts retains the chart and the default equity comparison in setup order',async t=>{
  const browser=await chromium.launch();
  t.after(()=>browser.close());
  const page=await browser.newPage({javaScriptEnabled:false,viewport:{width:320,height:720},isMobile:true,hasTouch:true});
  for(const [id,first,equities] of [
    ['bubble-covered-price','A5o',['33.88%','34.39%']],
    ['bubble-button-nine','A9o',['54.27%','55.62%']]
  ]){
    const {pageHTML}=article(id);
    await page.setContent(pageHTML);
    const root=page.locator('figure.jam-shift');
    assert.equal(await root.locator('button[aria-pressed=true]').innerText(),first);
    const shown=await root.locator('output').innerText();
    for(const value of equities)assert.ok(shown.includes(value),value);
    assert.deepEqual(await clipped(root),[]);
    if(id==='bubble-covered-price'){
      const preceding=await root.evaluate(el=>Array.from(el.parentElement.children).slice(0,5).map(e=>e.tagName));
      assert.deepEqual(preceding,['H2','P','FIGURE','P','FIGURE']);
    }
  }
});
