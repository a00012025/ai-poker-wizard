import test from 'node:test';
import assert from 'node:assert/strict';
import {cold} from './study/content/preflop/cold.js';
import {coldCourse} from './study/content/preflop/cold-course.js';
import {squeeze} from './study/content/preflop/squeeze.js';
import {focusHand} from './study/learning.js';
import nodes from './study/data.js';

const group=[...cold,...coldCourse,...squeeze];
const lesson=id=>group.find(l=>l.id===id);
function comparison(id,index=3){
  const chart=lesson(id).sections[index]?.chart;
  assert.ok(chart?.insight,id);
  return chart.rows.map(([,value])=>value);
}

test('BB facing an open still has the opener behind, unlike an overcall or a call after BB folds',()=>{
  assert.deepEqual(comparison('three-jack'),[-.661,-.276,.288,.713]);
  assert.deepEqual(comparison('cold-tens'),[2.376,.13,-.519,-.316]);
  assert.deepEqual(comparison('cold-sixes'),[-.331,.707,.789,1.893,.777,1.859]);
});

test('when CO makes it 6.9bb, a cold call and an opener call have different EV and only one closes the action',()=>{
  assert.deepEqual(comparison('cold-cutoff'),[-.027,1.292,-1.027,.541,-.157,.932]);
  assert.deepEqual(comparison('cold-wheel'),[-1.697,-2.894,-6.716,.009]);
  const id=lesson('cold-wheel').nodeIds.find(k=>nodes[k].actor==='CO'&&nodes[k].line[0].endsWith('RAI'));
  assert.equal(nodes[id].line[0],'F-F-R2.3-F-R6.9-F-F-F-RAI');
});

test('25bb examples keep the actor correct after a fold by BB, never substituting that line for a cold call',()=>{
  assert.deepEqual(comparison('cold-price'),[-.205,1.594,.584,2.799]);
  assert.deepEqual(comparison('cold-flat',4),[2.916,3.358,.733,-.281]);
  assert.deepEqual(comparison('cold-five'),[.416,1.125,-1.168,.294]);
  const last=lesson('cold-flat').nodeIds.find(k=>nodes[k].line[0].endsWith('R6-F-RAI'));
  assert.equal(nodes[last].actor,'SB');
});

test('an opener may still face a call behind while the original caller can close or re-raise',()=>{
  assert.deepEqual(comparison('squeeze-depth'),[-.556,.287,1.481,2.228,-2.436,-2.233]);
  assert.deepEqual(comparison('squeeze-trap'),[.29,1.74,1.35,4.58]);
  assert.deepEqual(comparison('squeeze-seats'),[.32,.816,1.27,1.968,3.755,3.514]);
});

test('the reachable caller after the opener folds uses the right blind, original seat, and raise size',()=>{
  assert.deepEqual(comparison('squeeze-blinds',2),[-.346,.111,.011,.486]);
  assert.deepEqual(comparison('squeeze-origin',4),[-2.444,-2.024,2.363,3.407]);
  assert.deepEqual(comparison('squeeze-kicker'),[100,58,70.5,72.1]);
});

test('PKO can move the same ATo in opposite directions for the two seats that face the jam',()=>{
  assert.deepEqual(comparison('squeeze-bounty'),[20.1,0,6,100,100,0]);
});

test('every linked example can be opened at a hand in the lesson instead of an arbitrary fallback',()=>{
  for(const l of group)for(const id of l.nodeIds){
    const {hands}=nodes[id],key=focusHand(l,hands);
    assert.ok(hands[key]?.reach>0,l.id+' '+id);
  }
});
