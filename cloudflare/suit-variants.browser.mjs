import assert from 'node:assert/strict';
import test from 'node:test';
import {chromium} from 'playwright';
import nodes from './study/data.js';
import {layout} from './study/layout.js';
import {evidenceStyle} from './study/evidence-style.js';
import {renderPostcombo} from './study/postcombo.js';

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
