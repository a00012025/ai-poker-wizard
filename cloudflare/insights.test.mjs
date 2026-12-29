import test from 'node:test';
import assert from 'node:assert/strict';
import nodes from './study/data.js';
import {boundary} from './study/insights.js';

test('A9o to ATo changes calling frequency, but calling both has asymmetric costs',()=>{
  const pair=boundary(nodes['c30-BB-BTN'],'A9o');
  assert.deepEqual(pair.keys,['A9o','ATo']);
  assert.equal(pair.action.code,'C');
  assert.deepEqual(pair.freq,[.415,0]);
  assert.equal(pair.loss[0],0);
  assert.ok(Math.abs(pair.loss[1]-.256)<.0001);
});
test('a sparse tree never substitutes unrelated cards for the selected hand or extrapolates missing EVs',()=>{
  const node=nodes['c30-BB-BTN'];
  const hands={AA:node.hands.AA,TT:node.hands.TT,'33':node.hands['33'],'44':node.hands['44']};
  assert.equal(boundary({...node,hands},'AA'),null);
  assert.deepEqual(boundary({...node,hands},'33').keys,['33','44']);
  assert.equal(boundary({...node,hands,board:'AsTs4d'},'33'),null);
  hands['33']={...hands['33'],ev:[0,null,0,1]};
  assert.equal(boundary({...node,hands},'33'),null);
});
