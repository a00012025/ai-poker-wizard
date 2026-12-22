import assert from 'node:assert/strict';
import test from 'node:test';
import {thirdEarly} from './study/content/icm/third-early.js';
import {thirdEighteen} from './study/content/icm/third-eighteen.js';
import {lessonStudy} from './study/lesson-study.js';
import nodes from './study/data.js';

function pick(slug){
  const lesson=[...thirdEarly,...thirdEighteen].find(x=>x.id==='third-'+slug);
  const {controls}=lessonStudy(lesson);
  return {
    series:i=>lesson.sections[i]?.chart.rows.map(row=>row[1]),
    spot(id,actor,hand){
      const i=controls.nodeIds.indexOf(id);
      assert.ok(i>=0,id+' should be available in the hand viewer');
      assert.equal(controls.examples[i],hand,id);
      assert.equal(nodes[id].actor,actor);
      return nodes[id];
    },
  };
}

test('all visible comparisons identify their stages, even for the earlier 6.5bb price',()=>{
  for(const lesson of [...thirdEarly,...thirdEighteen]){
    for(const {chart} of lesson.sections){
      for(const [label] of chart.rows)assert.doesNotMatch(label,/undefined|NaN/,lesson.id+' '+label);
    }
  }
});

test('the covering opener and 10bb small blind face opposite changes in risk premium',()=>{
  const {series}=pick('early-wheel');
  assert.deepEqual(series(5),[1.87,4.34,.98,19.75]);
});

test('removing aces and restoring three dominated hands are two separate KJs counterfactuals',()=>{
  const {series}=pick('early-king');
  assert.deepEqual(series(5),[40.68,41.18,38.54,40.77]);
  const sb=nodes['od-11588-HJ-SB'];
  assert.deepEqual(sb.actions.slice(-2).map(a=>[a.code,a.jam]),[['R9.9',false],['R10',true]]);
  assert.equal(sb.hands.AA.freq.at(-1),.2843);
});

test('AQo faces two distinct raising ranges before HJ acts again',()=>{
  const {series,spot}=pick('early-queen');
  const small=spot('fu-11588-HJ-R9.9-BB','BB','AQo');
  const jam=spot('fu-11588-HJ-BB','BB','AQo');
  assert.deepEqual([small.pot,jam.pot],[13.9,14]);
  assert.deepEqual(series(5),[55.04,54.33,53.23,51.89]);
  assert.deepEqual(series(6),[5.34,6.66,5.02,3.34]);
  assert.deepEqual([small.hands.AQo.ev.at(-1),jam.hands.AQo.ev.at(-1)],[.14182,.03433]);
});

test('the LJ flat costs 4.5bb or 5bb and the KQo result can be negative',()=>{
  const {series,spot}=pick('early-double');
  const offers=[9648,10237,11594,11564].map(t=>spot('fu-'+t+'-LJ-back','LJ','KQs'));
  assert.deepEqual(offers.map(n=>n.pot),[10.5,10,11,11]);
  assert.deepEqual(series(5),[.26337,.00013,.15693,-.01548]);
});

test('the sudden jump in 66 jams is much larger than the change in its value over folding',()=>{
  const {series}=pick('early-sixes');
  assert.deepEqual(series(6),[-.04326,-.00764,.00182,.00337]);
});

test('both 4bet prices are measured against the same LJ flat at 28bb',()=>{
  const {series}=pick('early-ten');
  assert.deepEqual(series(6),[-.00318,-.00182,-.20634,.0133]);
});

test('AKo mirror lower bound excludes four-flush boards only in occupied suits',()=>{
  const {series}=pick('eighteen-split');
  // A♠ K♦ leaves seven AKo combinations. Two have neither of our suits,
  // four share one and only A♦ K♠ shares both.
  const boards=1712304;
  const unavailable=[74448,49896,25344];
  const lower=unavailable.map(b=>1-b/boards);
  const mirror=(2*lower[0]+4*lower[1]+lower[2])/7;
  const mirrorShare=4.7159/5.5275;
  assert.deepEqual(series(6),[...lower,mirror,mirror*mirrorShare].map(x=>+(100*x).toFixed(2)));
});

test('when SB changes from 6 to 7bb, the BB and CO do not inherit each other’s KJs alternatives',()=>{
  const {series,spot}=pick('eighteen-jacks');
  const bb=spot('cold-11564-CO-BB','BB','KJs');
  const co=spot('cold-11564-CO-back','CO','KJs');
  assert.deepEqual([bb.line[0],co.line[0]],['F-F-F-F-R2-F-R7','F-F-F-F-R2-F-R7-F']);
  assert.deepEqual(series(6),[7.45,70.97,3.76,8.48]);
});

test('on the same 36bb SB table, fewer CO call combinations can still mean a higher call rate',()=>{
  const {series,spot}=pick('eighteen-cover');
  const replies=[9765,10246,11623,11617].map(t=>spot('cold-'+t+'-CO-jam-back','CO','AJo'));
  assert.ok(replies.every(n=>n.line[0]==='F-F-F-F-R2-F-R34-F'&&n.depth===24));
  assert.deepEqual(series(5),[89.43,64.55,52.42,49.47]);
  assert.deepEqual(series(6),[38.45,35.2,33.02,32.55]);
  assert.equal(spot('ai30-SB','SB','KQs').hands.KQs.freq[1],.8656);
});

test('ATo can improve against the 10bb shover while losing money on the 15bb isolation',()=>{
  const {series,spot}=pick('eighteen-isolate');
  for(const t of [9572,11588,11601]){
    const sb=spot('cold-'+t+'-CO-SB','SB','ATo');
    assert.equal(sb.actions.find(a=>a.jam).code,'R10');
  }
  assert.deepEqual(series(5),[49.67,50.17,50.67,49.42]);
});

test('a 9.9bb raise leaves a genuine 10bb reraise distinct from the call against a jam',()=>{
  const {series,spot}=pick('eighteen-queen');
  const n=spot('fu-11588-CO-R9.9-back','CO','QJo');
  assert.deepEqual(n.actions.map(a=>a.code),['F','C','R10']);
  assert.equal(n.hands.QJo.reach,5.166);
  assert.deepEqual(series(5),[.02881,.02886,.03465]);
});
