import test from 'node:test';
import assert from 'node:assert/strict';
import nodes from './study/data.js';
import {lessonStudy} from './study/lesson-study.js';
import {bountyView} from './study/knockout-lab.js';
import {prizeLimp} from './study/content/final/prize-limp.js';

const first=prizeLimp[0];
const values=i=>first.sections[i].chart.rows.map(([,v])=>v);

test('the limp lesson starts at 10bb PKO and compares each stack order with its own regular FT',()=>{
  const {controls}=lessonStudy(first);
  assert.equal(controls.nodeIds[0],'f17134-SB');
  assert.equal(controls.examples[0],'Q2s');
  for(const [id,pair,stacks] of [
    ['f17134-SB','f17638-SB',[10,45]],['f17142-SB','t17687-SB',[26,17]],
  ]){
    assert.equal(bountyView(['bounty',id,'Q2s','call']).current.pair,pair);
    assert.deepEqual(nodes[id].stacks.slice(6),stacks);
    assert.ok([id,pair].every(k=>controls.nodeIds.includes(k)));
  }
  assert.deepEqual(values(0),[0.09,9.39,4.23,12.41]);
});

test('limping Q2s at 10bb does not carry over to Q2o or to the 17bb effective stack',()=>{
  assert.deepEqual(values(1),[1.93,100,90.72,0,7.35,0]);
  assert.deepEqual(values(2),[0,0.51,30.12,68.68,5.05,25.68]);
  assert.deepEqual(values(3),[3.83,0.75,3.31,0.01,0,8.24]);
});

test('with BB holding two fives, only one 55 remains, and every TT is available',()=>{
  assert.deepEqual(values(4),[115.58,144.45,17.29,6.68,0.18,0.15]);
  assert.deepEqual(values(5),[19.16,19.12,56.66,61.23,51.04,59.27]);
});
