import assert from 'node:assert/strict';
import test from 'node:test';
import {shortFinal} from './study/short-final.js';
import nodes from './study/data.js';
const values=(key,i)=>shortFinal.find(l=>l.id===key).sections[i].chart.rows.map(([,x])=>x);
test('same FT risk but moving BTN sizing split',()=>{
  assert.deepEqual(values('ft-size',0),[40.8,24.3,10.7,8.6,15.9,25.8]);
  assert.deepEqual(values('ft-size',1),[100,21.8,0,100,100,0]);
});
test('A9o and ATo move across BB defense boundaries at distinct depths',()=>{
  assert.deepEqual(values('ft-catch',0),[100,0,0,100,100,0]);
  assert.deepEqual(values('ft-catch',1),[30.6,11.5]);
});
test('20bb BB vs R2 is compared with same-depth chip EV at identical stacks',()=>{
  assert.deepEqual(values('ft-resteal',0),[80,0,79.4]);
  assert.deepEqual(values('ft-resteal',1),[100,0,0,81.8]);
  assert.deepEqual(nodes['c20-BB-BTN'].stacks,nodes['t17257-BB-BTN'].stacks);
});
test('5bb polar raise and its continuation are separate strategies',()=>{
  assert.deepEqual(values('ft-five',0),[42.2,4.2,98.3,100]);
  assert.deepEqual(values('ft-five',1),[0,0,100,100]);
});
test('SB can eliminate BTN, BB cannot, pressure direction follows hero',()=>{
  assert.deepEqual(values('ft-between',0),[11.74,9.27,8.79,9.96]);
  assert.deepEqual(values('ft-between',1),[10.7,2.9,8.5]);
  assert.deepEqual(nodes['s17687-BTN'].stacks,nodes['t17687-BTN'].stacks);
});
test('complete linked prompts',()=>{
  for(const l of shortFinal){
    assert.ok(l.options[l.answer]&&l.transfer&&l.resolution&&l.rule);
    for(const id of l.nodeIds)assert.ok(nodes[id],id);
    assert.ok(nodes[l.nodeIds[0]].hands[l.focus]);
  }
});
