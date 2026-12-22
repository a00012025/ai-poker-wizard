import assert from 'node:assert/strict';
import test from 'node:test';
import {articleById} from './study/catalog.js';
import nodes from './study/data.js';

const find=slug=>articleById.get('ace-'+slug)?.lesson;
const values=(slug,i)=>find(slug).sections[i].chart.rows.map(([,value])=>value);

test('the A63 comparison fixes the board, price, and hero suits when replacing LJ with BTN',()=>{
  const lesson=find('branches');
  assert.ok(lesson);
  const {from,to,combos}=lesson.sections[0].replyPair;
  assert.deepEqual([from,to].map(id=>[nodes[nodes[id].parent].actor,nodes[id].board,nodes[id].pot]),
    [['LJ','Ah6d3c',8.1],['BTN','Ah6d3c',8.1]]);
  assert.deepEqual(combos,['Ks7s','KdQd','AsKs']);
  assert.deepEqual(lesson.replyStudy,{id:from,combo:'Ks7s'});
});

test('after removing K7 of spades from BB, both high cards and two pair or better occupy more of the raises',()=>{
  assert.deepEqual(values('branches',1),[23.17,44.91,75.33,23.16,1.5,31.92]);
  assert.deepEqual(values('branches',2),[6.98,4.5,8.01,2.98]);
});

test('a weak king and top pair reverse the ordering of calls and raises against the same small bet',()=>{
  assert.deepEqual(values('branches',3),[2.22,2.93,52.37,66.31]);
  assert.deepEqual(values('branches',4),[21.34,33.91,85.04,61.39]);
  assert.deepEqual(values('branches',5),[23.17,36,44.91,49.02]);
});

test('flop weights count twelve offsuit JT and only four suited 54 before their own bet rates',()=>{
  const page=find('jack-high');
  assert.ok(page);
  assert.deepEqual(values('jack-high',0),[4.61,4.69,2.93,.63]);
  assert.deepEqual(page.sections[1].denial.combos,['JdTc','QdTc']);
  assert.deepEqual(page.sections[1].denial.prices.map(id=>nodes[id].pot),[9.45,8.1,7.3]);
  assert.deepEqual(values('jack-high',2),[25,83.18,25,25]);
});

test('K9o crosses the fold boundary when the size increases but Q9o rarely continues even against a tiny bet',()=>{
  assert.deepEqual(values('jack-high',3),[99.91,99.65,100,0,.15,97.11]);
  assert.deepEqual(values('jack-high',4),[22.74,24.23,82.88,41.66]);
  assert.deepEqual(values('jack-high',5),[.926,1.171,1.431,.561,.78,1.015]);
  assert.deepEqual(values('jack-high',6),[.65,38.41,.63,39.04]);
});
