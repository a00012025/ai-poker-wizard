import assert from 'node:assert/strict';
import test from 'node:test';
import {chromium} from 'playwright';
import {articleById} from './study/catalog.js';
import {documentPage} from './study/document-page.js';
import {readingPage} from './study/reader.js';
import {readingStyle} from './study/reading-style.js';

const page=articleById.get('bubble-button-prize');
const {lesson}=page;
const html=documentPage({title:lesson.title,path:'/study/lesson/'+lesson.id,
  page:'<main class="wrap">'+readingPage(lesson,page)+'</main>',reader:'<script type="application/json">{}</script>',extraStyle:readingStyle});

test('native choices preserve the other setting and the calculation stays readable without scripts',async t=>{
  const browser=await chromium.launch();
  t.after(()=>browser.close());
  const tab=await browser.newPage({javaScriptEnabled:false,hasTouch:true,isMobile:true});
  await tab.route('**/*',route=>route.abort());
  await tab.setContent(html);
  const figure=tab.locator('.button-prize');
  assert.equal(await figure.count(),1);
  const selected=figure.locator('output:visible');
  const pick=async value=>figure.locator('input[value="'+value+'"]+label').tap();
  await pick('SB');
  await pick(27);
  await figure.locator('input[value="27"]').focus();
  await tab.keyboard.press('ArrowRight');
  assert.match(await selected.innerText(),/50\.37%/);
  await pick('BB');
  assert.match(await selected.innerText(),/50\.99%/);
  await figure.locator('summary').tap();
  const table=figure.locator('table:visible');
  assert.match(await table.innerText(),/12\.75bb/);
  for(const width of [320,390,768,1280]){
    await tab.setViewportSize({width,height:900});
    const height=()=>figure.evaluate(e=>e.getBoundingClientRect().height);
    const original=await height();
    for(const s of ['SB','BB']){
      await pick(s);
      assert.match(await table.innerText(),s==='SB'?/13bb/:/12\.75bb/);
      for(const value of [1,3,8,27,100,150]){
        await pick(value);
        assert.equal(await selected.count(),1);
        const visible=await selected.innerText();
        for(const hand of ['K5s','A9o'])assert.ok(visible.includes(hand));
        assert.equal(visible.split(value<=27?'+':'−').length,3);
        if(value===150)assert.match(await table.innerText(),s==='SB'?/99\.999%/:/99\.998%/);
        const clipped=await figure.evaluate(root=>[root,...root.querySelectorAll('*')]
          .filter(e=>e.clientWidth&&e.scrollWidth>e.clientWidth+1).map(e=>e.outerHTML.slice(0,65)));
        assert.deepEqual(clipped,[],'overflow at '+width+' '+clipped.join(', '));
        assert.equal(await height(),original,'height changed at '+width+' '+s+' '+value);
      }
    }
  }
});
