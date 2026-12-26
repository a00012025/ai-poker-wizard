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

const entry=articleById.get('bubble-button-queen');
const {lesson}=entry,state={...readerData(lesson),doc:articleText(entry)};
const path='/study/lesson/'+lesson.id;
const html=documentPage({title:lesson.title,path,page:frame('advanced',readingPage(lesson,entry)),
  reader:'<script id="reader-data" type="application/json">'+JSON.stringify(state).replaceAll('<','\\u003c')+'</script>',
  extraStyle:tableStyle+readingStyle+figureStyle});

test('the four remaining-stack comparisons stay visible and work offline before scripts arrive',async t=>{
  const browser=await chromium.launch();
  t.after(()=>browser.close());
  const page=await browser.newPage({javaScriptEnabled:false,isMobile:true,hasTouch:true});
  await page.route('**/*',route=>route.abort());
  await page.setContent(html);
  const root=page.locator('.three-way');
  assert.equal(await root.count(),1);
  const shown=root.locator('output:visible');
  const height=()=>root.evaluate(e=>e.getBoundingClientRect().height);
  for(const width of [320,360,390,600,768,1024,1280]){
    await page.setViewportSize({width,height:844});
    const baseline=await height();
    for(const [hand,eq,risk] of [
      ['AQs','36.28%','77.80%'],['AKo','40.24%','63.70%'],['JJ','44.00%','79.74%'],['TT','38.18%','84.91%']
    ]){
      await root.locator('label').filter({hasText:hand}).tap();
      assert.equal(await shown.count(),1);
      const text=await shown.innerText();
      for(const value of [eq,risk,'100.00%'])assert.ok(text.includes(value),hand+' '+value);
      const clipped=await root.evaluate(el=>[el,...el.querySelectorAll('*')]
        .filter(e=>e.clientWidth&&e.scrollWidth>e.clientWidth+1).map(e=>e.outerHTML.slice(0,60)));
      assert.deepEqual(clipped,[],'overflow at '+width+' '+clipped.join(' '));
      assert.equal(await height(),baseline,'layout shift at '+width+' '+hand);
    }
  }
});

test('the light reader keeps simulation inputs on the server and copies both denominators',async t=>{
  const script=await build({entryPoints:[new URL('study/reader-boot.js',import.meta.url).pathname],
    define:{STUDY_MENU:'{"aliases":[]}'},bundle:true,format:'esm',write:false,metafile:true});
  assert.ok(!Object.keys(script.metafile.inputs).some(s=>/button-three-equity|three-way\.js/.test(s)));
  const browser=await chromium.launch();
  t.after(()=>browser.close());
  const page=await browser.newPage({viewport:{width:390,height:844},permissions:['clipboard-read','clipboard-write']});
  const errors=[],requests=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.route('**/*',route=>{
    const name=new URL(route.request().url()).pathname;
    requests.push(name);
    if(name===path)return route.fulfill({contentType:'text/html',body:html});
    if(name==='/study.js')return route.fulfill({contentType:'text/javascript',body:script.outputFiles[0].text});
    return route.abort();
  });
  await page.goto('https://reader.test'+path);
  const root=page.locator('.three-way'),before=requests.slice();
  assert.match(await root.locator('output:visible').innerText(),/36\.20%[\s\S]*77\.80%/);
  await root.locator('input:checked').focus();
  await page.keyboard.press('ArrowRight');
  assert.match(await root.locator('output:visible').innerText(),/63\.70%/);
  await page.locator('[data-copy-article]').first().click();
  await page.locator('[data-copy-article]').first().getByText('已複製',{exact:false}).waitFor({timeout:3000});
  const doc=await page.evaluate(()=>navigator.clipboard.readText());
  assert.equal(doc,state.doc);
  assert.ok(doc.includes('46.16%')&&doc.includes('77.80%'));
  assert.deepEqual(errors,[]);
  assert.deepEqual(requests,before);
});
