import test from 'node:test';
import assert from 'node:assert/strict';
import {squeeze} from './study/content/preflop/squeeze.js';
import nodes from './study/data.js';

function values(id,index){
  return squeeze.find(l=>l.id===id).sections[index]?.chart.rows.map(([,v])=>v);
}

test('at 30bb only KQo loses to the price after HJ jams, dropping AQ hurts 88 but helps KQo',()=>{
  const price=22.6/64.6;
  assert.ok(.3412<price&&price<.38);
  for(const h of ['88','KQo']){
    assert.ok(nodes['sq30-LJ-HJ-BTN'].hands[h].freq[2]>0);
  }
  assert.deepEqual(values('squeeze-trap',4),[38,35.76,28.04,34.12,33.62,38.4]);
});

test('KJs vs a blind squeeze is not facing the same proportion of AJs, KQs and KQo',()=>{
  assert.deepEqual(values('squeeze-blinds',3),[43.53,44.95,44.48,44.87]);
});

test('the 66 to 77 jam boundary is not explained by a jump in joint folds',()=>{
  assert.deepEqual(values('squeeze-origin',5),[56.01,56.02,57.6,57.97]);
  assert.deepEqual(values('squeeze-origin',6),[40.66,41.85,44.83,41.96]);
});

test('losing a whole 2.1bb call on one in ten trials replaces that trial rather than taxing the original mean',()=>{
  assert.deepEqual(values('squeeze-seats',4),[-.209,-.127,.026,.210]);
});
