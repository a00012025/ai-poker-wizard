import assert from 'node:assert/strict';
import test from 'node:test';
import nodes from './study/data.js';
import tables from './study/third.json' with {type:'json'};
import {classes} from './study/hand-classes.js';
import {actionOverlap} from './study/action-overlap.js';

const seat=(table,slot)=>nodes[tables[table][slot]];
const row=(result,hand)=>result.rows[classes.indexOf(hand)];
const close=(actual,expected)=>assert.ok(Math.abs(actual-expected)<1e-10,actual+' ≠ '+expected);

for(const [name,a,b,expected] of [
  ['8011 SB facing CO then BTN',seat(8011,'CO-SB'),seat(8011,'BTN-SB'),
    [79.913,28.302,28.8886,108.215,108.8016]],
  ['9648 and 11564 BB facing a BTN open and SB raise',seat(9648,'BTN-BB'),seat(11564,'BTN-BB'),
    [54.4812,32.3682,33.6442,86.8494,88.1254]],
]){
  test(name+' compares shoves by hand before adding the mixed combinations',()=>{
    const result=actionOverlap(a,b,'jam');
    assert.ok(result);
    assert.deepEqual(result.rows.map(r=>r.hand),classes);
    const {common,lost,added,before,after}=result;
    [common,lost,added,before,after].forEach((x,i)=>close(x,expected[i]));
    close(common+lost,before);
    close(common+added,after);
    assert.ok(row(result,'99').before-row(result,'99').after>5);
  });
}

test('a pair with a rounded action sum counts each physical combination once on both sides of one',()=>{
  const a=seat(8011,'CO-SB'),b=seat(8011,'BTN-SB');
  const sixes=row(actionOverlap(a,b,'jam'),'66');
  assert.deepEqual([sixes.beforeReach,sixes.afterReach],[6.0006,5.9994]);
  close(sixes.before,6*.855);
  close(sixes.after,6*.9487);
});

test('a hand outside an opener’s range has no reach, unlike a reached hand that never calls',()=>{
  const result=actionOverlap(seat(8011,'UTG-back'),seat(8011,'CO-back'),'call');
  assert.deepEqual(row(result,'A8o'),{hand:'A8o',before:0,after:0,beforeReach:0,afterReach:12});
  assert.deepEqual(row(result,'32o'),{hand:'32o',before:0,after:0,beforeReach:0,afterReach:0});
  close(row(result,'A2s').after,3.9996);
  close(result.before,36.76894672);
  close(result.after,132.34139642);
});

test('PKO hands can both fold every time but bring different amounts to the decision',()=>{
  const result=actionOverlap(seat(9370,'UTG-back'),seat(9370,'CO-back'),'fold');
  assert.deepEqual(row(result,'K8s'),{hand:'K8s',before:.828,after:4,beforeReach:.828,afterReach:4});
  close(row(result,'A6s').before,3.6456);
  close(result.common,41.054);
  close(result.added,166.918041542);
});

test('two non-all-in raises combine within each hand, even at 33.9 versus a 34bb shove',()=>{
  const a=seat(9370,'CO-BB'),b=seat(9370,'BTN-BB');
  const raises=actionOverlap(a,b,'raise'),shoves=actionOverlap(a,b,'jam');
  close(row(raises,'QQ').before,6*(.0596+.2731));
  close(row(raises,'QQ').after,6*(.0064+.1686));
  close(row(shoves,'QQ').after,6*.825);
  close(raises.after,20.33+19.375);
  close(shoves.after,83.1112);
});

test('calling off the remaining stack counts as calling, never as a new shove',()=>{
  const facingJam=nodes['d30-UTG-UTG+1-4jam'],back=seat(8011,'UTG-back');
  const calls=actionOverlap(facingJam,back,'call');
  close(row(calls,'99').before,2.4*.195);
  assert.equal(actionOverlap(facingJam,back,'jam'),null);
  assert.equal(actionOverlap(back,facingJam,'jam'),null);
  assert.equal(actionOverlap(seat(9648,'BTN-BB'),seat(11564,'BTN-BB'),'call'),null);
});

test('an offered but unused shove is a known zero on both sides',()=>{
  const result=actionOverlap(seat(9648,'CO'),seat(11564,'CO'),'jam');
  assert.deepEqual([result.before,result.after,result.common,result.lost,result.added],[0,0,0,0,0]);
  assert.equal(row(result,'AA').beforeReach,6);
});

test('the range index can round a half-hundredth either way without changing an exact call',()=>{
  const result=actionOverlap(seat(8011,'BTN-back'),seat(9572,'BTN-back'),'call');
  assert.equal(row(result,'22').beforeReach,5.715); // stored as 572
  assert.equal(row(result,'88').after,.225); // stored as 22
});

test('a rounded grid cannot fill in missing details, even for a hand that usually folds',()=>{
  const n=seat(8011,'CO-SB'),opening=seat(11943,'UTG');
  // All four PKO tables now carry exact actions, including weak folds.
  for(const id of [11943,11969,11964,11996])for(const name of ['UTG','UTG+1','LJ','HJ','CO','BTN','SB']){
    const full=seat(id,name);
    assert.equal(Object.keys(full.hands).length,169);
    assert.ok(actionOverlap(full,full,'fold'),id+' '+name);
  }
  const partial={...opening,hands:{...opening.hands}};
  delete partial.hands.A8s;
  assert.ok(partial.mass[classes.indexOf('A8s')]>0&&!partial.hands.A8s);
  const hands={...n.hands};
  delete hands['32o'];
  for(const incomplete of [
    partial,{...n,hands},{...n,hands:undefined},{...n,mass:undefined},
    {...n,mass:n.mass.slice(1)},{...n,mass:n.mass.with(0,0)},
    {...n,hands:{...n.hands,AA:{reach:6,freq:[0,0,1]}}},
  ]){
    assert.equal(actionOverlap(incomplete,n,'fold'),null);
    assert.equal(actionOverlap(n,incomplete,'fold'),null);
  }
});
