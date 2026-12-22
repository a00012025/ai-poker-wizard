import assert from 'node:assert/strict';
import test from 'node:test';
import {openingControls} from './study/content/core/opening-controls.js';
import {openingID} from './study/opening-book.js';
import nodes from './study/data.js';

function lesson(slug){
  const found=openingControls.find(l=>l.id==='core-opening-'+slug);
  assert.ok(found,slug);
  return found;
}
const values=(slug,i)=>lesson(slug).sections[i].chart.rows.map(([,x])=>x);

test('the comparison and BB examples stay on the opening range, size and stack named in the question',()=>{
  for(const [slug,seat,depth,hand,prices] of [
    ['button-low','BTN',50,'43s',[2.3,2.1]],['early-low','UTG',40,'65s',[2.3,2]],
    ['price-exception','UTG',30,'KTo',[2.1,2]],['cutoff-ace','CO',20,'A6o',[2,2]]
  ]){
    const item=lesson(slug);
    assert.equal(item.focus,hand);
    const [multi,single]=['multi','single'].map(book=>openingID(book,depth,seat));
    assert.deepEqual(item.sections[0].openingPair,{multi,single,hand});
    assert.equal(item.nodeIds[0],multi);
    for(const [i,key] of [multi,single].entries()){
      const child=item.nodeIds.map(k=>nodes[k]).find(n=>n.parent===key&&n.actor==='BB');
      assert.ok(child,key);
      assert.equal(child.line[0].split('-').filter(v=>v!=='F').join(','),'R'+prices[i]);
    }
  }
});

test('BTN 43s can cross to opening while its equity against BB calls barely changes',()=>{
  assert.deepEqual(values('button-low',1),[-.035,.00906,.001,-.00035]);
  assert.deepEqual(values('button-low',2),[-.065,.05289,-.008,.10035]);
  assert.deepEqual(values('button-low',3),[38.59,38.81,51.11,52.86]);
  assert.deepEqual(values('button-low',5),[-.05161,.00906,.01239]);
});

test('UTG has fewer raises at the smaller price but adds low suited connectors, measured in combos',()=>{
  assert.deepEqual(values('early-low',1),[24.69,4.61]);
  assert.deepEqual(values('early-low',2),[46.67,63.15]);
  assert.deepEqual(values('early-low',3),[-.066,.06161,-.042,.17883]);
  assert.deepEqual(values('early-low',5),[77.96,73.45,68.6,63.47]);
});

test('BB flatting changes direction by opener and stack. A seat swap must not silently replace UTG',()=>{
  assert.deepEqual(values('price-exception',1),[-3.98,5.15,5.93]);
  assert.deepEqual(values('price-exception',2),[.019,-.00664,0,-.01336]);
  assert.deepEqual(values('price-exception',3),[1.173,1.172,1.20628,1.12005]);
  assert.deepEqual(values('price-exception',5),[-.23,-3.98,8.47,16.48]);
});

test('20bb CO at the same price changes the BB options, with a separate card-removal calculation',()=>{
  assert.deepEqual(values('cutoff-ace',1),[82,18,100,0]);
  assert.deepEqual(values('cutoff-ace',2),[11.56,12.83,2.95,3.48]);
  assert.deepEqual(values('cutoff-ace',3),[38.21,37.58,60.03,46.27]);
  assert.deepEqual(values('cutoff-ace',5),[-.01875,.00795,.05895]);
});

for(const [slug,replies,chart] of [
  ['early-low',[['R8.5','65s']],[.00471,-.29788,-.00897]],
  ['button-low',[['R9.97','43s']],[-.45304,.13053,-.37071]],
  ['price-exception',[['RAI','AQo']],[-6.80492,-.04036,5.53982]],
  ['cutoff-ace',[['R6','A5s'],['RAI','A5s']],[-.20767,-2.09147,.84769,-1.00733]]
]){
  test(slug+' follows the opener at the actual blind price, with conditional EV vs folding',()=>{
    const item=lesson(slug);
    const parent=item.nodeIds[3];
    for(const [code,hand] of replies){
      const id=item.nodeIds.find(k=>nodes[k].parent===parent&&nodes[k].line[0].endsWith('-'+code));
      assert.ok(id,code);
      assert.equal(nodes[id].actor,nodes[item.nodeIds[1]].actor);
      assert.equal(item.focusByNode[id],hand);
      assert.ok(nodes[id].hands[hand].reach>0);
    }
    assert.deepEqual(values(slug,4),chart);
  });
}
