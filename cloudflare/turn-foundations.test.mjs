import assert from 'node:assert/strict';
import {test} from 'node:test';
import {core} from './study/catalog.js';
import nodes from './study/data.js';
import {suitDecision} from './study/suit-decisions.js';

function series(id,topic){
  const lesson=core.find(l=>l.id==='core-turn-'+id);
  assert.ok(lesson,id);
  assert.equal(lesson.topic,topic);
  const first=nodes[lesson.nodeIds[0]];
  assert.ok(first.hands[lesson.focus]?.reach>0);
  for(const key of lesson.nodeIds)assert.equal(nodes[key].mode,'ChipEV',key);
  return {lesson,values:lesson.sections.map(s=>s.chart.rows.map(([,n])=>n))};
}

test('the BB probe lesson compares the two actual 1.15bb prices and separates bare overcards from a club',()=>{
  const {lesson,values}=series('check-position','turn_xx');
  const [btn,lj]=lesson.nodeIds.map(k=>nodes[k]);
  assert.equal(btn.pot,5.7);
  assert.equal(lj.pot,5.7);
  assert.deepEqual(values[0],[23.7,74.8]);
  assert.deepEqual(values[1],[14.5,8.4]);
  assert.deepEqual(values[2],[.3,80]);
  assert.deepEqual(values[3],[98.4,0,99.2,.1]);
  const decision='c30-LJ-7d6c5c-X-X-9c-vs-R1p15';
  assert.ok(lesson.nodeIds.includes(decision));
  assert.deepEqual(['KdQh','KcQd'].map(c=>suitDecision(decision,c).equity),[.226,.396]);
});

test('an apparent A-high probe trend is kept in context with its tiny flop reach and an on-path contrast',()=>{
  const {lesson,values}=series('check-reach','turn_xx');
  assert.deepEqual(lesson.nodeIds.slice(0,3).map(k=>nodes[k].depth),[20,30,50]);
  assert.deepEqual(values[0],[5.8,14.2,25.6]);
  assert.deepEqual(values[1],[1.4,2.07,2.23]);
  assert.deepEqual(values[2],[.057,.112,.135]);
  assert.deepEqual(values[3],[50.5,51.5,50.9]);
});

test('turn probes distinguish a spade blocker from a made pair that can check and realize',()=>{
  const {lesson,values}=series('check-spade','turn_xx');
  assert.deepEqual(lesson.nodeIds.slice(0,2).map(k=>nodes[k].board),['Ks7d2h9c','Ks7s2s9c']);
  assert.deepEqual(values[0],[44.1,44.2]);
  assert.deepEqual(values[1],[42.7,.1]);
  assert.deepEqual(values[2],[62.7,.1,6.1,5.8]);
  assert.deepEqual(values[3],[73.2,62.7,54.1]);
  assert.deepEqual(values[4],[1.071,-.614]);
});

test('same 8bb pot in both blind histories does not imply the same remaining range',()=>{
  const {lesson,values}=series('check-blinds','turn_xx');
  assert.deepEqual(lesson.nodeIds.slice(0,3).map(k=>[nodes[k].line[0].split('-').slice(6),nodes[k].pot]),[
    [['C','X'],3],[['C','R3.5','C'],8],[['R3.5','C'],8],
  ]);
  assert.deepEqual(values[0],[55.4,71.1,33.7]);
  assert.deepEqual(values[1],[15,20.7,15.8]);
  assert.deepEqual(values[2],[18.6,27.2,11.8]);
  assert.deepEqual(values[3],[98.2,53.1,41.4]);
  assert.deepEqual(values[4],[100,0,98.7,0]);
});
