import test from 'node:test';
import assert from 'node:assert/strict';
import {coldCourse} from './study/content/preflop/cold-course.js';
import {squeeze} from './study/content/preflop/squeeze.js';
import nodes from './study/data.js';

const lesson=id=>[...coldCourse,...squeeze].find(l=>l.id===id);
const values=(id,index=4)=>lesson(id).sections.at(index)?.chart.rows.map(([,v])=>v);

test('CO has the same 5.31 weighted AKo against either AQ, yet suited AQ wins as a BB cold shove',()=>{
  assert.deepEqual(values('cold-cutoff'),[-.027,-.426,1.099,1.103,.004,.014]);
  assert.equal(nodes['d40-LJ-CO-2'].hands.AKo.freq[2]*9,5.31);
});

test('removing the extra 88 and AJo from a 25bb SB shove changes AQo in opposite directions',()=>{
  assert.deepEqual(values('cold-price'),[48.78,49.13,47.57,47.82]);
});

test('BTN prefers a fold even from a hand it beats and never counts the 2.1bb open twice',()=>{
  const l=lesson('cold-five');
  const reply=l.nodeIds.map(k=>nodes[k]).find(n=>n.actor==='SB'&&n.pot===33);
  assert.equal(reply?.hands.QJo.reach,2.88);
  assert.equal(reply.hands.QJo.freq[0],1);
  assert.equal(reply.hands.T9s.freq[1],1);
  assert.deepEqual(values(l.id),[10.1,7.64,5.508,3.142,-15.963]);
});

test('the first caller and the last player to act supply different ranges for the 50bb LJ squeeze',()=>{
  assert.deepEqual(values('squeeze-depth',-1),[31.45,42.86,40.27,48.16]);
  const last=nodes['sq50-LJ-HJ-BTN-jam-F'].hands;
  assert.equal(last['99'].reach,3.696);
  assert.equal(last.KK,undefined);
});

test('K5o turns a similar fold frequency into more denied equity than K8o at both seats',()=>{
  assert.deepEqual(values('squeeze-kicker'),[49.97,45.39,53.56,50.28]);
});
