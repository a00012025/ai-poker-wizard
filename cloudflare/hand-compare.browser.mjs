import test from 'node:test';
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {articleById} from './study/catalog.js';
import {readingPage} from './study/reader.js';
import {frame} from './study/navigation.js';
import {documentPage} from './study/document-page.js';
import {readingStyle} from './study/reading-style.js';
import {tableStyle} from './study/table-style.js';
import {figureStyle} from './study/figure-style.js';

async function scriptFreeReader(t,sections){
  const entry=articleById.get('open-middle');
  const html=readingPage({...entry.lesson,openingStudy:undefined,sections},entry);
  const browser=await chromium.launch();
  t.after(()=>browser.close());
  const page=await browser.newPage({viewport:{width:390,height:844},javaScriptEnabled:false});
  page.setDefaultTimeout(15000);
  const requests=[];
  await page.route('**/*',route=>{requests.push(route.request().url());return route.abort()});
  const reader='<script type="application/json" id="reader-data">{}</script>';
  const framed=frame('advanced',html);
  const hints='<style>'+tableStyle+readingStyle+figureStyle+'</style>';
  await page.setContent(documentPage({title:entry.lesson.title,path:'/study/lesson/'+entry.lesson.id,page:framed,reader,hints}));
  assert.ok(await page.locator('[data-copy-article]').evaluate(el=>el.inert));
  assert.ok(await page.locator('input[type=radio]').evaluateAll(els=>els.length&&els.every(el=>!el.inert)),'native choices are available before the reader loads');
  return {page,requests};
}

// A number detached from its unit changes how an adjacent hand comparison reads.
function intactUnits(el){
  const walker=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);
  let node,count=0;
  while((node=walker.nextNode())){
    for(const found of node.textContent.matchAll(/\d+(?:\.\d+)? (?:格|個百分點)/g)){
      const range=new Range();
      range.setStart(node,found.index);
      range.setEnd(node,found.index+found[0].length);
      if(range.getClientRects().length!==1)return false;
      count++;
    }
  }
  return count>0;
}

test('each set of hands updates independently by click and keyboard without a reader script or network',async t=>{
  const sections=[[80,'Ah6d3c'],[50,'As7d2c']].map(([depth,board])=>{
    const [from,to]=['lj','btn'].map(p=>'srp'+depth+'-'+p+'-bb-'+board+'-X');
    return {title:'單一牌型的影響',paragraphs:['固定同一張牌面'],rangeSwap:{from,to,hand:'KQs'}};
  });
  const {page,requests}=await scriptFreeReader(t,sections);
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
    assert.ok(await value.locator('.rs-one').evaluate(intactUnits),'split count at '+width);
    assert.ok(await figures.evaluateAll(parts=>parts.every(el=>[el,...el.querySelectorAll('label,output,b,strong')].every(
      x=>x.scrollWidth<=x.clientWidth+1))),'overflow at '+width);
  }
  assert.deepEqual(requests,[]);
});

test('both three-way comparisons fit together on narrow screens and switch with no script or request',async t=>{
  const [from,to]=['lj','btn'].map(p=>'srp80-'+p+'-bb-Ah6d3c-X-vs-R2');
  const replyPair={from,to,combos:['KdQd','Ks7s','AsKs']};
  const sections=[{title:'大盲面對小注',paragraphs:['看 BB 的回應'],replyPair}];
  const {page,requests}=await scriptFreeReader(t,sections);
  const fig=page.locator('figure.reply-pair');
  assert.equal(await fig.count(),1);
  const buttons=fig.getByRole('radio');
  const result=fig.locator('output:visible');
  assert.match(await result.innerText(),/LJ[\s\S]*28\.84%[\s\S]*BTN[\s\S]*40\.06%/);
  for(const [width,height] of [[320,568],[360,640],[390,844],[430,932],[768,1024],[1280,800]]){
    await page.setViewportSize({width,height});
    assert.ok(await fig.locator('label').evaluateAll(labels=>new Set(labels.map(el=>el.offsetTop)).size===1),
      'all three choices on one row at '+width);
    for(const index of [1,0]){
      await fig.locator('label').nth(index).click();
      assert.ok(await buttons.nth(index).isChecked());
      assert.equal(await result.locator('.reply-fan').count(),2);
      assert.match(await result.innerText(),index?/67\.67%[\s\S]*75\.98%/:/80\.64%[\s\S]*80\.82%/);
      assert.ok(await result.locator('.rp-insight').evaluate(intactUnits),'split percentage points at '+width);
      assert.ok(await fig.evaluate(el=>[el,...el.querySelectorAll('*')].every(x=>
        x.scrollWidth<=x.clientWidth+1)),'overflow at '+width);
      assert.ok(await fig.evaluate(el=>{
        const top=el.querySelector('label').getBoundingClientRect().top;
        const bottom=[...el.querySelectorAll('output')].find(x=>x.clientHeight).getBoundingClientRect().bottom;
        return bottom-top<=innerHeight;
      }),'both seats and selection controls must fit at '+width);
    }
  }
  await page.keyboard.press('ArrowRight');
  assert.ok(await buttons.nth(1).isChecked());
  assert.match(await result.innerText(),/21\.34%[\s\S]*29\.65%/);
  await page.keyboard.press('ArrowRight');
  assert.match(await result.innerText(),/少 23\.6 個百分點[\s\S]*少 14\.7 個百分點/);
  assert.deepEqual(requests,[]);
});

test('each price splits the fold mass without changing rank ink on white cards',async t=>{
  const item=articleById.get('ace-jack-high').lesson.sections.find(s=>s.denial);
  const {page,requests}=await scriptFreeReader(t,[item]);
  const fig=page.locator('figure.denial');
  const ranks=fig.locator('.fx-cards b');
  assert.ok(await ranks.evaluateAll(all=>all.length===3&&all.every(rank=>
    getComputedStyle(rank).color===getComputedStyle(rank.parentElement).color)),'card rank contrast');
  await page.setViewportSize({width:320,height:680});
  const sizes=fig.locator('label');
  assert.equal(await sizes.count(),3);
  for(const [i,expected] of [1.431,1.171,.926].entries()){
    await sizes.nth(i).click();
    const output=fig.locator('output:visible');
    const stake=output.locator('.denial-stake').first();
    const share=await stake.evaluate(el=>{
      const fold=el.querySelector('i');
      return parseFloat(fold.style.width)*parseFloat(fold.querySelector('i').style.width)/10000;
    });
    assert.ok(Math.abs(share*6.1-expected)<.0006);
    assert.ok(await output.evaluate(el=>el.scrollWidth<=el.clientWidth+1));
  }
  assert.deepEqual(requests,[]);
});

test('suit widths encode reach and the area equals calls even after switching opener at 320px',async t=>{
  const item=articleById.get('ace-mixture').lesson.sections.find(s=>s.suitMix);
  const {page,requests}=await scriptFreeReader(t,[item]);
  const fig=page.locator('.suit-mix');
  await page.emulateMedia({reducedMotion:'reduce'});
  for(const width of [320,390,768,1280]){
    await page.setViewportSize({width,height:760});
    for(const [i,expected] of [.85846,.06973].entries()){
      await fig.locator('label').nth(i).click();
      const metric=await fig.locator('output:visible').evaluate(el=>{
        const area=el.querySelector('.sm-area');
        const bars=[...area.querySelectorAll(':scope>span>i')];
        const total=bars.reduce((sum,bar)=>sum+bar.getBoundingClientRect().width*
          bar.firstElementChild.getBoundingClientRect().height,0);
        return [bars.length,total/area.getBoundingClientRect().width/bars[0].getBoundingClientRect().height,
          [...el.querySelectorAll('.sm-row,.sm-row>*,.sm-area>span,.sm-totals')].every(x=>x.scrollWidth<=x.clientWidth+1)];
      });
      assert.equal(metric[0],4);
      assert.ok(Math.abs(metric[1]-expected)<.0006,width+'px '+metric[1]);
      assert.ok(metric[2],width+'px');
    }
  }
  assert.deepEqual(requests,[]);
});

test('turn estimates exclude each physical hand separately and survive a change of card offline',async t=>{
  const item=articleById.get('ace-dirty-outs').lesson.sections.find(s=>s.impact);
  const {page,requests}=await scriptFreeReader(t,[item]);
  const fig=page.locator('.turn-impact');
  assert.match(await fig.locator('output:visible').innerText(),/46\.99%[\s\S]*28\.50%/);
  await fig.locator('label').nth(1).click();
  assert.match(await fig.locator('output:visible').innerText(),/46\.62%[\s\S]*64\.24%/);
  await fig.locator('summary').click();
  for(const table of await fig.locator('table').all()){
    assert.equal(await table.locator('td').count(),52);
    assert.ok(await table.locator('tr').filter({has:page.getByRole('rowheader',{name:'Q',exact:true})})
      .locator('td').first().evaluate(td=>getComputedStyle(td).outlineStyle==='solid'),'Q of spades selected');
    assert.equal(await table.locator('td').getByText('—',{exact:true}).count(),5);
  }
  for(const width of [320,390,620,768,1280]){
    await page.setViewportSize({width,height:760});
    assert.ok(await fig.evaluate(el=>[el,...el.querySelectorAll('label,output,table,th,td')].every(
      x=>x.scrollWidth<=x.clientWidth+1)),width+'px');
  }
  assert.deepEqual(requests,[]);
});
