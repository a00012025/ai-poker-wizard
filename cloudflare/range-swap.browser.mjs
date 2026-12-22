import test from 'node:test';
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {articleById} from './study/catalog.js';
import {readingPage} from './study/reader.js';
import {frame} from './study/navigation.js';
import {layout} from './study/layout.js';
import {readingStyle} from './study/reading-style.js';
import {tableStyle} from './study/table-style.js';
import {figureStyle} from './study/figure-style.js';

test('each set of hands updates independently by click and keyboard without a reader script or network',async t=>{
  const entry=articleById.get('open-middle');
  const sections=[[80,'Ah6d3c'],[50,'As7d2c']].map(([depth,board])=>{
    const [from,to]=['lj','btn'].map(p=>'srp'+depth+'-'+p+'-bb-'+board+'-X');
    return {title:'單一牌型的影響',paragraphs:['固定同一張牌面'],rangeSwap:{from,to,hand:'KQs'}};
  });
  const html=readingPage({...entry.lesson,openingStudy:undefined,sections},entry);
  const browser=await chromium.launch();
  t.after(()=>browser.close());
  const page=await browser.newPage({viewport:{width:390,height:844},javaScriptEnabled:false});
  const requests=[];
  await page.route('**/*',route=>{requests.push(route.request().url());return route.abort()});
  await page.setContent('<style>'+layout+tableStyle+readingStyle+figureStyle+'</style>'+frame('advanced',html));
  const figures=page.locator('figure.range-swap');
  assert.equal(await figures.count(),2);
  const first=figures.first();
  const value=first.locator('output:visible');
  assert.match(await value.innerText(),/\+0\.974[\s\S]*72\.37%/);
  await first.locator('label').getByText('A9o',{exact:true}).click();
  assert.match(await value.innerText(),/\+0\.172[\s\S]*71\.57%/);
  assert.ok(await figures.last().getByRole('radio',{name:'KQs'}).isChecked());
  await page.keyboard.press('ArrowRight');
  assert.ok(await first.getByRole('radio',{name:'KQo'}).isChecked());
  assert.match(await value.innerText(),/\+1\.144/);
  await first.locator('label').getByText('QJo',{exact:true}).click();
  assert.match(await value.innerText(),/−0\.816[\s\S]*70\.58%/);
  await figures.last().locator('label').getByText('AQo',{exact:true}).click();
  const tiny=await figures.last().locator('output:visible').innerText();
  assert.equal((tiny.match(/≈/g)||[]).length,1,'tiny values only need one approximation sign');
  for(const width of [320,390,600,768,1024,1280]){
    await page.setViewportSize({width,height:844});
    assert.ok(await first.locator('figcaption small').evaluate(e=>
      e.getBoundingClientRect().height<=parseFloat(getComputedStyle(e).lineHeight)+1),'split price label at '+width);
    assert.ok(await value.locator('.rs-one').evaluate(el=>{
      const walker=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);
      let node;
      while((node=walker.nextNode())){
        const found=/\d+ 格/.exec(node.textContent);
        if(!found)continue;
        const range=new Range();
        range.setStart(node,found.index);
        range.setEnd(node,found.index+found[0].length);
        return range.getClientRects().length===1;
      }
      return false;
    }),'split count at '+width);
    assert.ok(await figures.evaluateAll(parts=>parts.every(el=>[el,...el.querySelectorAll('label,output,b,strong')].every(
      x=>x.scrollWidth<=x.clientWidth+1))),'overflow at '+width);
  }
  assert.deepEqual(requests,[]);
});
