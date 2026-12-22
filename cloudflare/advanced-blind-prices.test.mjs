import test from 'node:test';
import assert from 'node:assert/strict';
import {blinds} from './study/content/preflop/blinds.js';
import {blindContinuations} from './study/content/preflop/blind-continuations.js';
import {defense} from './study/content/preflop/defense.js';
import nodes from './study/data.js';

function values(id,index){
  const lesson=[...blinds,...blindContinuations,...defense].find(l=>l.id===id);
  return lesson.sections[index]?.chart.rows.map(([,v])=>v);
}

test('KQo and ATo reached the 50bb raise more than ten times each but almost never pay off a limp jam',()=>{
  const bb=nodes['bc50-C-R3.5-RAI'];
  assert.ok(bb.hands.KQo.reach>10&&bb.hands.ATo.reach>10);
  assert.equal(bb.hands.A4o.reach,2.88);
  assert.equal(bb.hands.A4o.freq[0],1);
  assert.deepEqual(values('limp-shove',4),[5.04,0,11.11,.12,5.98,5.94]);
});

test('blocking part of the folding QTo and QJo as well as QQ reduces fold equity vs the entire 80bb 4bet',()=>{
  assert.equal(nodes['bc80-C-R3.5-R11'].hands.AA.freq[1],1);
  assert.equal(nodes['bc80-C-R3.5-R11-R25-RAI'].hands.AA,undefined);
  assert.deepEqual(values('blind-deep',3),[39.52,33.6,45.58,31.18]);
});

test('after SB limps the sunk 1bb is excluded, then both 87s lines are compared at the original isolation',()=>{
  assert.deepEqual(values('blind-connectors',4),[-10,-9.418,-17,-15.668]);
});

test('the BB overcall adds T9s, misses 98s and loses some of the heads-up profit with QTs',()=>{
  assert.deepEqual(values('defend-deuces',4),[-.669,-.014,-.167,.381,1.114,.991]);
});
