import assert from 'node:assert/strict';
import test from 'node:test';
import {articleById} from './study/catalog.js';
import {gap} from './study/frequency.js';
import {rate} from './study/third-weights.js';
import nodes from './study/data.js';
import {replay} from './study/notation.js';

const bb='bub-11618-BTN-BB-R2',response='br-t11618-BTN-R2-F-R',small=response+'4p5',push=response+'12',close=small+'-R12';
function lesson(slug,required){
  const item=articleById.get('bubble-button-'+slug)?.lesson;
  assert.ok(item,slug);
  for(const id of required){
    assert.ok(item.nodeIds.includes(id),id);
    assert.equal(replay(nodes[id]).next,nodes[id].actor);
  }
  return item.sections.filter(s=>s.chart).map(s=>s.chart.rows.map(r=>r[1]));
}

test('a non-all-in raise still leaves A9o and KQo a choice, but they enter through a rare open',()=>{
  const rows=lesson('four-bet',[bb,small,close]);
  assert.equal(nodes[small].pot,8);
  assert.equal(nodes[close].pot,18);
  assert.deepEqual(rows[0],[5.86,7.77]);
  assert.deepEqual(rows[1],[.59,28.53,70.88,0,100,0]);
  assert.deepEqual(rows[2],[50.48,52.18,26.01,30.33]);
  assert.deepEqual(rows[3],[61.97,65.69,103.79,97.97]);
  assert.deepEqual(rows[4],[.02898,.02452,.07777,.01412]);
  assert.equal(rate(close,'C','AJo'),100);
  assert.equal(rate(close,'F','Q5o'),100);
});

test('moving past the bubble call boundary changes A9o from an opponent to a chop candidate',()=>{
  const rows=lesson('nine',[bb,push]);
  assert.deepEqual(rows[0],[47.97,53.13,55.41,55.58]);
  assert.deepEqual(rows[1],[0,0,100,100]);
  assert.deepEqual(rows[2],[6.32,4.92,2.48,4.97]);
  assert.deepEqual(rows.at(-1),[-1.16438,-.04242,.39348,.28016]);
  assert.equal(nodes[push].pot,15.5);
});

test('keeping the weak part of the three-bet range changes AA differently from AKo',()=>{
  const rows=lesson('slow',[bb,small,close]);
  assert.deepEqual(rows[0],[51.23,11.87,0]);
  assert.deepEqual(rows[1],[30.07,40.15,35.32]);
  assert.deepEqual(rows[2],[86.24,84.8,68.01]);
  assert.deepEqual(rows[3],[86.8,66.95,57.87]);
  assert.deepEqual(rows.at(-1),['AA','KK','AKo'].map(h=>gap(small,h,'R12','C')));
});
