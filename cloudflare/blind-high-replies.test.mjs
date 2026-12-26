import assert from 'node:assert/strict';
import test from 'node:test';
import {blindHighReplies} from './study/content/flop/blind-high-replies.js';
import {lessonStudy} from './study/lesson-study.js';
import {suitDecision} from './study/suit-decisions.js';
import {replay} from './study/notation.js';
import {riverOutcomes} from './study/runout.js';
import nodes from './study/data.js';

function inspect(slug,hero,first){
  const lesson=blindHighReplies.find(l=>l.id==='blind-high-'+slug);
  assert.ok(lesson,slug);
  const {controls}=lessonStudy(lesson);
  assert.equal(controls.nodeIds[0],first);
  assert.equal(controls.holding,hero);
  assert.equal(controls.spectrum[5],hero);
  assert.ok(suitDecision(first,hero)?.reach>0);
  for(const key of controls.nodeIds){
    const n=nodes[key];
    assert.equal(n.mode,'ChipEV');
    assert.equal(n.depth,30);
    assert.equal(replay(n).next,n.actor);
    if(key.includes('-vs-'))assert.ok(controls.nodeIds.includes(n.parent),key);
  }
  return lesson.sections.map(s=>s.chart?.rows.map(([,x])=>x));
}

test('the extra hearts give 53 a larger share against top pair but not a larger check-raise incentive',()=>{
  const charts=inspect('ace-six','5h3h','limp-Ad6s2h-X-vs-R1');
  assert.deepEqual(charts[0],[34.5,64.7,.8,84.9,15.1,0]);
  assert.deepEqual(charts[1],[22.12,35,52.32,37.58]);
  assert.deepEqual(charts[2],[33.62,33.63,59.11,38.68]);
  assert.deepEqual(charts[3],[31.82,22.73,29.55]);
  assert.deepEqual(charts[4],[-.00257,-.00074]);
});

test('BB has less all-the-way equity with Q5 than Q9 but can call the 2bb bet with Q5',()=>{
  const charts=inspect('queen-nine','Qc9c','c30-SB-Ah6d4h-vs-R2');
  assert.deepEqual(charts[0],[99.5,4.8,0,98.8]);
  assert.deepEqual(charts[1],[36.2,35.84,28.95,28.57]);
  assert.deepEqual(charts[2],[.019,.007,-.146,.058]);
  assert.deepEqual(charts[3],[13.64,25,0,15.91]);
  assert.deepEqual(charts[4],[28.95,32.17,55.74]);
});

test('the same QTo hand faces a different betting range even in equally large pots',()=>{
  const charts=inspect('queen-ten','QdTc','iso-Ah6d4h-X-vs-R2');
  assert.deepEqual(charts[0],[93.6,0,95.1]);
  assert.deepEqual(charts[1],[50.1,100,5.8]);
  assert.deepEqual(charts[2],[0,11.04,1.87]);
  assert.deepEqual(charts[3],[.0705,-.052,.0321]);
  assert.deepEqual(charts[4],[37.4,40.22,61.15]);
});

test('bottom pair and a backdoor nut flush against a lead is a raise even though KT calls',()=>{
  const charts=inspect('bottom-five','Ah5d','iso-KhTd5h-vs-R2');
  assert.deepEqual(charts[0],[80.4,7.5,.4,97.9,98.1,73]);
  assert.deepEqual(charts[1],[61.2,87.94,54.59,86.85,52.99,86.73]);
  assert.deepEqual(charts[2],[11.23,12.3]);
  assert.deepEqual(charts[3],[31.82,15.91,95.45]);
  assert.deepEqual(charts[4],[.0007,.0016,.0632,-.0118,.0002,-.0023]);
});

test('BB can continue for a single blind with 32, SB folds J7 in the larger pots',()=>{
  const charts=inspect('jack-seven','Jd7c','c30-SB-KhTd5h-vs-R1');
  assert.deepEqual(charts[0],[1.3,0,98.8,.3,90.9,97.1]);
  assert.deepEqual(charts[1],[30.39,14.29,24.65,14.16,21,12.93]);
  assert.deepEqual(charts[2],[13.64,29.55,54.55,13.64]);
  assert.deepEqual(charts[3],[-.0078,.0448,.1639,-.021,.1583,-.0362]);
  assert.deepEqual(charts[4],[.0448,.2732,-.021,.5888,-.0362,.446]);
});

test('a three of hearts removes more two-heart betting combos than an ace in the open pot',()=>{
  const charts=inspect('low-heart','Ad3h','c30-SB-KhTd5h-X-vs-R2');
  assert.deepEqual(charts[0],[59,97.6,.4]);
  assert.deepEqual(charts[1],[2.493,2.348,1.425,15.476,12.316,13.26]);
  assert.deepEqual(charts[2],[8.64,7.93,9.95]);
  assert.deepEqual(charts[3],[6.82,25,27.27,0,0,15.91]);
  assert.deepEqual(charts[4],[-.0061,-.1056,.0134]);
});

test('KJ on K72 can redraw against a small flush with Js but not against QsTs',()=>{
  const charts=inspect('king-jack','KdJc','c30-SB-Ks7d2h-X-vs-R2');
  assert.deepEqual(charts[0],[.7,96.1,.2,99.5]);
  assert.deepEqual(charts[1],[86.32,67.48,84.26,65.43]);
  assert.deepEqual(charts[2],[91.72,89.8,2.83,2.83,2.83,31.62]);
  assert.deepEqual(charts[3],[9.09,25,25]);
  assert.deepEqual(charts[4],[-.0728,-.0964,.0138,-.004]);
});

test('the fourth spade is less likely when BB already has a flush, and can be beaten on the river',()=>{
  const charts=inspect('eight-spades','Jc8s','c30-SB-Ks7s2s-X-vs-R2');
  assert.deepEqual(charts[0],[.1,98.9]);
  assert.deepEqual(charts[1],[18.99,19.1,19.06]);
  assert.deepEqual(charts[2],[20.12,25.59,25.43]);
  assert.deepEqual(charts[3],[97.73,0,0,100]);
  assert.deepEqual(charts[4],[.8843,-.0457,2.1708,.0177,1.7329,-.1487]);
});

test('the share of bigger flushes among all bets differs from that among flushes',()=>{
  const charts=inspect('small-flush','8s4s','iso-Ks7s2s-X-vs-R1');
  assert.deepEqual(charts[0],[87,1.1,99.5]);
  assert.deepEqual(charts[1],[5.44,1.79,6.84]);
  assert.deepEqual(charts[2],[84.73,91.11,87.02]);
  assert.deepEqual(charts[3],[26.17,20.5]);
  assert.deepEqual(charts[4],[2.27,100,100]);
  assert.deepEqual(charts[5],[-.0035,.0186,-.0799]);
});

test('pairing 7 on J88 leaves K7 with three fewer safe rivers against A5 than pairing on QQ6',()=>{
  const charts=inspect('king-seven','Kc7d','c30-SB-Jh8h8d-vs-R2');
  assert.deepEqual(charts[0],[99.9,0,100,99.1]);
  assert.deepEqual(charts[1],[40.29,32.16,42.21,34.42]);
  assert.deepEqual(charts[2],[86.36,70.45,93.18,86.36]);
  assert.deepEqual(charts[3],[.096,-.0322,.1969,.0726]);
  assert.deepEqual(charts[4],[.0301,-.0974,1.8001,4.3243]);
});

test('weak and strong trips have opposite raise mixes on both paired boards but similar EVs',()=>{
  const charts=inspect('weak-trips','8c4c','c30-SB-Jh8h8d-vs-R2');
  assert.deepEqual(charts[0],[99.6,33.4,8.4,98.6,75.1,14.5,13.3,96.4]);
  assert.deepEqual(charts[1],[86.55,89.56,85.73,88.28,90.36,92.84,89.88,92.12]);
  assert.deepEqual(charts[2],[6.79,7.13,5.52,5.47]);
  assert.deepEqual(charts[3],[27.27,13.64,0]);
  const {riverStudy:study}=blindHighReplies.find(l=>l.id==='blind-high-weak-trips').sections[3];
  const rivers=riverOutcomes(study.board,study.hands[0][0],study.hands[1][0]);
  const tenth=rivers.find(r=>r.card===study.initial);
  assert.equal(tenth.villain.category,4); // 98 completes a straight, does not chop
  assert.equal(tenth.result,-1);
  assert.deepEqual(rivers.filter(r=>r.result===0).map(r=>r.card).sort(),
    '7c 7d 7h Ac Ad Ah As Jc Jd Js Kc Kd Kh Ks Qc Qd Qh Qs'.split(' '));
  assert.deepEqual(charts[4],[-.0166,-.0214,-.0146,-.0186,-.009,-.0085,.0112,-.0212]);
});

test('J8 blocks value from leading Jx and can lose to two straight flushes',()=>{
  const charts=inspect('eights-full','Jd8c','c30-SB-Jh8h8d-X-vs-R2');
  assert.deepEqual(charts[0],[88.7,90.1,99.1,0,.7,99.9,.1,86.1,99.9]);
  assert.deepEqual(charts[1],[22.64,15.02,21.1,14.52]);
  assert.deepEqual(charts[2],[5.244,4.905,18.866,16.76]);
  assert.deepEqual(charts[3],[95.45,89.77,98.86]);
  assert.deepEqual(charts[4],[-.005,-.0051,-.0369,.155,.0201,-.2186,.0809,-.0238,-.2505]);
});

test('AQ drops out of the flatting range and KQ makes a boat on a flush-completing king',()=>{
  const charts=inspect('queen-kicker','KdQc','iso-QhQd6h-X-vs-R2');
  assert.deepEqual(charts[0],[87.5,38.6,100,0,.2,0]);
  assert.deepEqual(charts[1],[2.472,0]);
  assert.deepEqual(charts[2],[2.14,10.8]);
  assert.deepEqual(charts[3],[84.09,77.27,95.45,95.45]);
  assert.deepEqual(charts[4],[-.0069,.0064,-.1898,.1307,.0068,.2181]);
});

test('KKK the backdoor flush helps against overcards but does nothing against a flopped boat',()=>{
  const charts=inspect('five-high','5c4c','limp-KhKdKc-vs-R1');
  assert.deepEqual(charts[0],[51.6,0,31.1,0]);
  assert.deepEqual(charts[1],[24.07,26.51,26,28.42]);
  assert.deepEqual(charts[2],[23.69,26.52,28.84,28.84,2.12,2.12]);
  assert.deepEqual(charts[3],[32.95,17.05,0]);
  assert.deepEqual(charts[4],[.0046,.0999,.0061,.1163]);
});

test('J8 has higher equity in the isolation pot but the half-pot call loses chips',()=>{
  const charts=inspect('jack-kicker','Jd8s','iso-KhKdKc-X-vs-R4');
  assert.deepEqual(charts[0],[0,0,74,23.2]);
  assert.deepEqual(charts[1],[45.97,45.32,40.57,40.12]);
  assert.deepEqual(charts[2],[19.84,17.95]);
  assert.deepEqual(charts[3],[17.05,32.95,17.05,9.09,2.27,2.27]);
  assert.deepEqual(charts[4],[-.0114,-.0396,.0171,.0094]);
});

test('four kings almost always win but can still lose to a straight flush',()=>{
  const charts=inspect('last-king','KsQd','iso-KhKdKc-X-vs-R4');
  assert.deepEqual(charts[0],[99.4,100,89.5]);
  assert.deepEqual(charts[1],[15.74,37.22,56.18]); // losses per million, visible at two decimals
  assert.deepEqual(charts[2],[99.8,99.8,99.9,100]);
  assert.deepEqual(charts[3],[95.45,97.73,100]);
  assert.deepEqual(charts[4],[-.2207,-2.5509,-1.7165,-4.388,-.029,-2.069]);
});

test('each blind response is linked with the correct actor, action path and price',()=>{
  const byBoard={
    Ad6s2h:['limp-X-1'],
    Ah6d4h:['c30-2','limp-1','iso-X-2','limp-X-1','c30-X-2'],
    KhTd5h:['iso-2','limp-1','c30-1','iso-X-2','limp-X-1','c30-X-2'],
    Ks7d2h:['limp-X-1','c30-X-2'],
    Ks7s2s:['limp-X-1','iso-X-1','c30-X-2'],
    KhKdKc:['limp-1','iso-X-4','c30-X-2'],
    Jh8h8d:['c30-2','limp-1','limp-X-1','iso-X-2','c30-X-2'],
    QhQd6h:['c30-2','limp-1','iso-X-2','limp-X-1','c30-X-2']
  };
  const found=new Set(blindHighReplies.flatMap(l=>l.nodeIds).filter(id=>id.includes('-vs-')));
  for(const [board,paths] of Object.entries(byBoard)){
    for(const path of paths){
      const [type,...tail]=path.split('-'),size=Number(tail.pop()),checked=tail[0]==='X';
      const key=(type==='c30'?'c30-SB':type)+'-'+board+(checked?'-X':'')+'-vs-R'+size;
      assert.ok(found.delete(key),key);
      assert.equal(nodes[key].actor,checked?'SB':'BB');
      assert.equal(nodes[key].pot,(type==='limp'?3:8)+size);
    }
  }
  assert.equal(found.size,0);
});
