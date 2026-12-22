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
