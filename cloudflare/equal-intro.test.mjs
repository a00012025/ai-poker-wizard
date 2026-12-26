import assert from 'node:assert/strict';
import test from 'node:test';
import {equalCourse} from './study/content/core/core-equal.js';
import nodes from './study/data.js';
import {pct} from './study/frequency.js';

// Identify each comparison by its cases, independently of the order of lessons.
function values(topic,unit,cases){
  const {sections}=equalCourse.find(l=>l.topic===topic);
  const data=sections.map(s=>s.chart).find(c=>
    c?.unit===unit && c.rows.length===cases.length &&
    cases.every((re,i)=>re.test(c.rows[i][0])));
  assert.ok(data,'Missing comparison for '+topic);
  return data.rows.map(([,value])=>value);
}

test('BB holding a pair removes five matching combinations before counting larger BTN shoves',()=>{
  const rates=values('short_rfi','%',[/22.*17bb/,/22.*20bb/,/33.*17bb/,/33.*20bb/]);
  // 22 sees six combinations each of 33, 44 and 55, plus 0.81 of 66 at 17bb.
  // At 20bb only 33 and 44 remain, but the denominator falls much faster.
  assert.deepEqual(rates,[10.54,20.17,7.22,10.09]);
});

test('BTN accepts with both 99 and ATo, but their order reverses against two suited connectors',()=>{
  const equity=values('bb','%',[/JTs.*99/,/76s.*99/,/JTs.*ATo/,/76s.*ATo/]);
  assert.deepEqual(equity,[48.55,19.95,32.89,41.04]);
});

test('the SB shove permits more showdown equity than the small 3bet yet prices out JTs',()=>{
  const equity=values('threebet','%',[/JTs.*7\.5bb/,/JTs.*30bb/]);
  assert.deepEqual(equity,[35.27,43.43]);
});

test('a caller lowers the value of shoving ATo but lowers the value of flatting by even more',()=>{
  const profits=values('squeeze','bb',[/蓋.*跟/,/蓋.*推/,/跟.*跟/,/跟.*推/]);
  assert.deepEqual(profits,[1.89,1.839,1.192,1.197]);
});

test('a BB raise gains over checking AA and AKs, but beats calling only with AKs',()=>{
  const delta=values('bvb_preflop','bb',[/AA.*limp/,/AA.*開池/,/AKs.*limp/,/AKs.*開池/]);
  assert.deepEqual(delta,[2.028,-.146,1.224,.271]);
});

test('limp-jamming 66 beats limp-calling at 30bb and loses to it at 50bb',()=>{
  const relative=values('bvb_preflop','bb',[/30bb.*推/,/50bb.*推/,/50bb.*15bb/]);
  assert.deepEqual(relative,[.272,-.174,-.004]);
});

test('the hands to be paid by in heads-up pots no longer pay after a flat',()=>{
  const cards=['A9s','KTs','AJo'];
  const calls=id=>cards.map(h=>pct(id,a=>a.code==='C',h));
  assert.deepEqual(calls('d30-CO-BB-3jam'),[99.5,100,100]);
  assert.deepEqual(calls('sq30-CO-BTN-BB-jam'),[0,0,100]);
  assert.deepEqual(calls('sq30-CO-BTN-BB-jam-F'),[0,0,100]);
});

test('the illustrated folds really have combinations left after the earlier raise',()=>{
  for(const [id,hand] of [['d30-CO-SB-4jam','QJo'],['d30-SB-BB-4jam','K9o'],['d30-SB-BB-3','J7o']]){
    assert.ok(nodes[id].hands[hand].reach>0,id);
    assert.equal(pct(id,a=>a.code==='F',hand),100,id);
  }
});
