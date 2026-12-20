import test from 'node:test';
import assert from 'node:assert/strict';
import {suits} from './study/content/flop/suits.js';
import examples from './study/suits.json' with {type:"json"};

test("embedded suit investigations point to correct opening ranges and exact EVs",()=>{
  assert.deepEqual(suits.map(s=>s.focus),["QQ","AQs","QQ"]);
  for(const lesson of suits){
    assert.ok(lesson.nodeIds.includes(lesson.spectrum+"-X"));
    assert.ok(lesson.nodeIds.every(k=>examples[k]));
  }
  const [withSpade,without] = suits[0].sections[0].chart.rows;
  assert.ok(withSpade[1]>90 && without[1]<35);
  const [nut,draw]=suits[1].sections[0].chart.rows;
  assert.ok(nut[1]>98 && draw[1]<73);
  const [rainbow,connected]=suits[2].sections[1].chart.rows;
  assert.ok(rainbow[1]>.17 && connected[1]<.01);
});
