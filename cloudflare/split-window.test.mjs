import {test} from 'node:test';
import assert from 'node:assert/strict';
import {outcomeRows,splitScore} from './study/split-window.js';

const hand={
  base:.51,baseSplit:.1,
  steps:[
    {folds:4,win:.44,split:.1,loss:.46,margin:.001},
    {folds:6,win:.4,split:.12,loss:.48,margin:.002},
  ],
};

test('an equity estimate includes half of ties, survival includes every tie',()=>{
  const outcomes=outcomeRows(hand);
  const start=outcomes[0],all=outcomes[6];
  assert.ok(Math.abs(start.win-.46)<1e-10);
  assert.ok(Math.abs(start.loss-.44)<1e-10);
  assert.equal(splitScore(start,50),51);
  assert.equal(splitScore(all,50),46);
  assert.equal(splitScore(all,75),49);
  assert.equal(splitScore(all,100),52);
  assert.equal(splitScore(outcomes[4],50),49);
});

test('partial data cannot silently fall back to an unconditioned showdown',()=>{
  assert.throws(()=>outcomeRows({...hand,steps:hand.steps.slice(1)}));
  assert.throws(()=>outcomeRows({...hand,baseSplit:undefined}));
  assert.throws(()=>outcomeRows({...hand,steps:[hand.steps[0],{...hand.steps[1],loss:.6}]}));
});
