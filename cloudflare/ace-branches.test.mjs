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
