import test from 'node:test';
import assert from 'node:assert/strict';
import {suits} from './study/content/flop/suits.js';
import examples from './study/suits.json' with {type:"json"};
import {suitDecision} from './study/suit-decisions.js';

test("embedded suit investigations point to correct opening ranges and exact EVs",()=>{
  assert.deepEqual(suits.map(s=>s.focus),["QQ","AQs","QQ"]);
  const reply='c30-BTN-Ks7s2s-X-vs-R1p15';
  for(const lesson of suits){
    assert.ok(lesson.nodeIds.includes(lesson.spectrum+"-X"));
    for(const k of lesson.nodeIds){
      if(lesson.id==='suit-nuts'&&k===reply){
        // The extra price is a full response, outside the selected examples in suits.json.
        const {freq}=suitDecision(k,'QdJd');
        assert.equal(freq[0],.13);
        assert.equal(freq[1],.615);
        assert.ok(Math.abs(freq.slice(2).reduce((a,b)=>a+b)-.255)<1e-8);
      }else assert.ok(examples[k],k);
    }
  }
  assert.ok(suits[1].nodeIds.includes(reply));
  const [withSpade,without] = suits[0].sections[0].chart.rows;
  assert.ok(withSpade[1]>90 && without[1]<35);
  const [nut,draw]=suits[1].sections[0].chart.rows;
  assert.ok(nut[1]>98 && draw[1]<73);
  const [rainbow,connected]=suits[2].sections[1].chart.rows;
  assert.ok(rainbow[1]>.17 && connected[1]<.01);
});
