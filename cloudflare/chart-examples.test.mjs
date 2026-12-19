import test from 'node:test';
import assert from 'node:assert/strict';
import {library} from './study/catalog.js';
import nodes from './study/data.js';

const lesson=id=>library.find(l=>l.id===id);
const note=(id,i=0)=>lesson(id).sections.filter(s=>s.chart)[i].chart.insight;
const amounts=text=>[...text.matchAll(/(\d+(?:\.\d+)?)bb/g)].map(m=>+m[1]);

test('examples of hands folding to the 80bb limp shove actually reach the 25bb branch and fold',()=>{
  const after=nodes['bc80-C-R3.5-R11-R25-RAI'];
  const fold=after.actions.findIndex(a=>a.code==='F');
  const examples=note('blind-deep').match(/\b[A2-9TJQK]{2}[os]\b/g).filter(h=>h!=='AKo');
  assert.ok(examples.length);
  for(const h of examples){
    assert.ok(after.hands[h]?.reach>0,h);
    assert.equal(after.hands[h].freq[fold],1,h);
  }
});

test('both blinds replace TT shoves with a smaller squeeze, neither with a flat',()=>{
  const sizes=amounts(note('squeeze-seats',1));
  for(const seat of ['SB','BB']){
    const n=nodes['sq30-UTG-UTG+1-'+seat];
    const freq=a=>n.hands.TT.freq[n.actions.indexOf(a)];
    const small=n.actions.find(a=>a.code.startsWith('R')&&!a.jam);
    assert.equal(freq(n.actions.find(a=>a.code==='C')),0);
    assert.ok(freq(small)>0);
    assert.ok(sizes.includes(+small.code.slice(1)),seat);
  }
});

test('the limp raise comparison finishes the calculation of additional chips from calls alone',()=>{
  const numbers=amounts(note('limp-deep'));
  for(const size of [10,15]){
    const n=nodes['bc50-C-R3.5-R'+size];
    const extra=(size-3.5)*n.actions.find(a=>a.code==='C').freq;
    assert.ok(numbers.includes(+extra.toFixed(2)),String(extra));
  }
});

test('the QQ versus AKo turn calculation counts all four known hole cards',()=>{
  const {feedback}=lesson('post-overpair');
  assert.ok(feedback.includes((100*6/(52-3-4)).toFixed(1)+'%'));
});
