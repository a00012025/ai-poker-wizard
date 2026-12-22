import test from 'node:test';
import assert from 'node:assert/strict';
import {denial} from './study/content/preflop/denial.js';
import nodes from './study/data.js';

const values=(id,i=5)=>denial.find(l=>l.id===id).sections[i]?.chart?.rows.map(([,x])=>x);

test('inducing 33 rather than folding it out benefits TT but not AQo in a 62.5bb pot',()=>{
  assert.equal(nodes['d30-CO-BTN-4jam'].hands.AQo,undefined);
  assert.deepEqual(values('deny-ten'),[16.288,-5.175,7.313,7.887]);
});

test('removing marginal CO calls uses the entire blocked opening range and includes money won by folding',()=>{
  assert.deepEqual(values('deny-six'),[-.168,-.175,.300,-.218,.025,.009]);
});

test('44 accounts for part of the equity difference between A5s and A4s, not all',()=>{
  assert.deepEqual(values('deny-wheel',4),[36.88,37.63,36.88,37.27]);
});

test('limp jams compare the 5.5bb fold with showdown after 29bb more, not a fresh 30bb',()=>{
  assert.deepEqual(values('deny-limp'),[-14.352,-1.407,2.332,-1.859,-12.211,15.075]);
});

test('a 30bb squeeze excludes shared cards in both the fold weight and its denominator',()=>{
  assert.deepEqual(values('deny-squeeze'),[60.11,60.71,56.93,57.60]);
  const pair=denial.find(l=>l.id==='deny-squeeze').nodeIds.slice(1,3).map(id=>nodes[id]);
  for(const seat of pair){
    assert.equal(seat.hands.KTo.reach,12);
    assert.equal(seat.hands.KTo.freq[0],1);
  }
});

test('final calls on BTN reshoves use net EV over folding and the 61.5bb heads-up pot',()=>{
  assert.deepEqual(values('deny-gap',4),[40.3,37.73,39.67,37.82,38.84,37.78,38.58,38.28]);
});
