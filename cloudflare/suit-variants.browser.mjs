import assert from 'node:assert/strict';
import test from 'node:test';
import {chromium} from 'playwright';
import nodes from './study/data.js';
import {layout} from './study/layout.js';
import {evidenceStyle} from './study/evidence-style.js';
import {renderPostcombo} from './study/postcombo.js';
import {spectrumStyle} from './study/spectrum-style.js';
import {suitPanel} from './study/suit-action.js';

test('turn links group the betting line and the entire equity result at phone widths',async t=>{
  const browser=await chromium.launch();
  t.after(()=>browser.close());
  const page=await browser.newPage();
  const html=suitPanel('c30-BTN-Ad6s2h-X','QQ','BTN');
  await page.setContent(`<style>${layout}${spectrumStyle}</style>
    <div class="spectrum"><div class="eq-decision">${html}</div></div>`);
  const links=page.locator('.suit-leg a');
  const low=['9c-X','6c-X','6c-vs-R1p9'];
  const high=['9c','6c','Kd','4h'].map(card=>'-X-vs-R3p15-C-'+card+'-X');
  assert.deepEqual(await links.evaluateAll(items=>items.map(a=>a.getAttribute('href'))),
    [...low,...high].map(suffix=>'/study/equity/c30-BTN-Ad6s2h'+suffix+'/QQ/80/curve/0/QsQd'));
  for(const width of [320,390,1280]){
    await page.setViewportSize({width,height:840});
    const lines=await links.evaluateAll(items=>items.map(el=>{
      const range=document.createRange(),walker=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);
      const lineHeight=parseFloat(getComputedStyle(el).lineHeight),lines=[];
      for(let node;node=walker.nextNode();){
        for(const m of node.data.matchAll(/\S/gu)){
          range.setStart(node,m.index);
          range.setEnd(node,m.index+m[0].length);
          const y=range.getBoundingClientRect().top;
          if(!lines.length||y-lines.at(-1).y>lineHeight/2)lines.push({y,text:''});
          lines.at(-1).text+=m[0];
        }
      }
      if(el.scrollWidth>el.clientWidth)throw Error('Overflow in '+el.textContent);
      return lines.map(row=>row.text);
    }));
    for(const row of lines){
      assert.equal(row.length,width<500?2:1,row.join(' / '));
      assert.match(row.at(-1),width<500?/^勝率[\d.]+%·.+%→$/:/勝率[\d.]+%·.+%→$/);
    }
    if(width===320){
      assert.deepEqual(lines[2],['BB跟注→轉牌6☘️→BB下注1.9bb','勝率59.4%·跟注100%→']);
      assert.deepEqual(lines[3],['BB跟注→轉牌9☘️→BB過牌','勝率70.6%·下注6.6bb51.3%→']);
    }
  }
});

test('a missing continuation stays readable with enlarged phone text',async t=>{
  const browser=await chromium.launch();
  t.after(()=>browser.close());
  const page=await browser.newPage({viewport:{width:320,height:820}});
  const html=suitPanel('c30-BB3-Ad6s2h','AKs','BB','AcKc');
  await page.setContent(`<style>${layout}${spectrumStyle}
    .suit-leg small{font-size:24px!important}</style>
    <div class="spectrum"><div class="eq-decision">${html}</div></div>`);
  const notes=page.locator('.suit-leg small');
  assert.equal(await notes.count(),3);
  assert.match(await notes.last().innerText(),/BTN 過牌.*轉牌 9☘️/);
  assert.deepEqual(await notes.evaluateAll(els=>els.map(el=>el.scrollWidth-el.clientWidth)),[0,0,0]);
});

test('suit cards align equities and keep mixed bars full-width with draws, tied bets and long sizes',async t=>{
  const browser=await chromium.launch();
  t.after(()=>browser.close());
  const page=await browser.newPage();
  const markup=[['c30-BTN-Ks7s2s-XB','T9s'],['c30-BTN-Ad6s2h-X','Q8o'],['f80-co-btn-Ad6s2h-9c','A8s']].map(([id,key])=>{
    const el={querySelectorAll:()=>[]};
    renderPostcombo(el,nodes[id],key,()=>{});
    return el.innerHTML;
  });
  await page.setContent(`<style>${layout}${evidenceStyle}</style><div class="wrap"><div class="ev-lab">${markup.join('')}</div></div>`);
  for(const width of [320,390,1280]){
    await page.setViewportSize({width,height:840});
    const defects=await page.evaluate(()=>{
      const bad=[],levels=new Map();
      const links=document.querySelectorAll('.variants a');
      if(links.length!==19)bad.push('missing suits');
      for(const a of links){
        const path=a.getAttribute('href');
        const card=a.getBoundingClientRect();
        const line=a.querySelector('.variant-hand span').getBoundingClientRect();
        const bar=a.querySelector('.ev-bar').getBoundingClientRect();
        if(line.top!==(levels.get(card.top)??line.top))bad.push(path+' uneven equities');
        levels.set(card.top,line.top);
        if(bar.height<4||bar.height>10||bar.width<card.width*.8)bad.push(path+' malformed bar');
        if(card.right>innerWidth||card.left<0||a.scrollWidth>a.clientWidth)bad.push(path+' overflow');
      }
      return bad;
    });
    assert.deepEqual(defects,[],width+'px');
  }
});
