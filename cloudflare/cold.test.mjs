import test from 'node:test';
import assert from 'node:assert/strict';
import {cold} from './study/cold.js';
import nodes from './study/data.js';

const values=(id,i)=>cold.find(l=>l.id===id).sections[i].chart.rows.map(([,v])=>v);
test('BB closes the action against two all ins but the BTN minraiser can still call',()=>{
  assert.deepEqual(values('three-jack',0),[.974,-.661]);
  assert.deepEqual(values('three-jack',1),[-.016,.309]);
  assert.deepEqual(cold.find(l=>l.id==='three-jack').nodeIds.slice(0,2).map(k=>nodes[k].pot),[22,14]);
});
test('against UTG a call versus a jam and a cold 4bet against 5.5bb have very different TT values',()=>{
  assert.deepEqual(values('cold-tens',0),[.037,3.466]);
  assert.deepEqual(values('cold-tens',1),[-.014,.144]);
});
test('66 costs against a shove and a small 3bet reverse in the same two seats',()=>{
  assert.deepEqual(values('cold-sixes',0),[-1.191,-.879,-.331,.789,.777,1.825]);
  assert.deepEqual(values('cold-sixes',1),[-.958,-1.01,-.022,.103]);
});
test('the linked evidence belongs to the same depth as each lesson',()=>{
  for(const l of cold){
    assert.ok(l.options[l.answer]&&l.transfer&&l.resolution&&l.rule);
    for(const id of l.nodeIds)assert.ok(l.tags.includes(nodes[id].depth+'bb'));
  }
});
