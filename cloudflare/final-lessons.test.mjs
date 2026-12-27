import assert from 'node:assert/strict';
import test from 'node:test';
import {finalLessons} from './study/content/final/final-lessons.js';
import nodes from './study/data.js';

const chart=(key,i)=>finalLessons.find(l=>l.id===key).sections[i].chart.rows.map(([,v])=>v);
test('risk premium reverses with hero direction and the button retains five blinds on a loss',()=>{
  assert.deepEqual(chart('ft-cover',0),[4.39,7.24,9.18]);
  const n=nodes['t17636-BTN'];
  assert.equal(n.stacks[5]-Math.max(...n.stacks.slice(6)),5);
  assert.equal(n.actions.find(a=>a.jam).code,'R15');
  assert.deepEqual(chart('ft-cover',1),[100,92.8,0,0]);
});
test('BB defending minraise differs from BB calling effective all in',()=>{
  assert.deepEqual(chart('ft-defend',0),[97.2,66.9,0,98.3]);
  assert.deepEqual(chart('ft-defend',1),[0,0,100,100]);
});
test('4bet shove is conditional on the tiny AQo open range',()=>{
  assert.deepEqual(chart('ft-four',0),[100,100,72.9,26.3,0]);
  assert.deepEqual(chart('ft-four',1),[.289,10.598,6,6,6]);
});
test('hands that the 4bet forces out can outflop both pairs or only TT',()=>{
  const example=finalLessons.find(l=>l.id==='ft-four').sections[5].paragraphs.join('');
  // A single J on the board beats tens but is still below both queens.
  const lower=example.match(/J[2-9]o/)?.[0];
  assert.ok(lower&&example.includes('A6o'));
  const bb=nodes['t17636-BB-BTN'],reply=nodes['t17636-BB-BTN4-jam'];
  for(const hand of ['A6o',lower]){
    assert.ok(bb.hands[hand].freq[bb.actions.findIndex(a=>a.code==='R4')]>0);
    assert.equal(reply.hands[hand].freq[reply.actions.findIndex(a=>a.code==='F')],1);
  }
});
test('risk premium on the shorter small blind is lower and flatting is not a shove',()=>{
  assert.deepEqual(chart('ft-short',0),[4.89,9.18]);
  assert.deepEqual(chart('ft-short',1),[39.9,9.5,22.5]);
});
test('fixed minraise comparison excludes the 2.1bb ChipEV baseline from FT averages',()=>{
  assert.deepEqual(chart('ft-tables',0),[43,42.7,43.3]);
  assert.deepEqual(chart('ft-tables',1),[51.7,27.5,20.8]);
  for(const l of finalLessons){
    for(const id of l.nodeIds)assert.ok(nodes[id],id);
  }
});
test('chip comparison fixes stacks and opening size, yet preserves the changed reraise menu',()=>{
  assert.deepEqual(chart('ft-tables',2),[12.8,18.4,24.7,24.6,48.9,31.6]);
  assert.deepEqual(nodes['s17636-BB-BTN'].stacks,nodes['t17636-BB-BTN'].stacks);
  assert.deepEqual(nodes['s17636-BB-BTN'].line,nodes['t17636-BB-BTN'].line);
  assert.equal(nodes['s17636-BB-BTN'].actions[2].code,'R5');
  assert.equal(nodes['t17636-BB-BTN'].actions[2].code,'R4');
});

test('BB calls the same 14bb against two different effective all-ins, and the smaller pairs occupy a different share',()=>{
  assert.deepEqual(chart('ft-cover',3),[28.83,0,5.79,4.7]);
  assert.deepEqual(chart('ft-cover',4),[0.30844,-0.17933,-0.11942,0.32535]);
});
test('a 3bet to 4bb is a separate alternative for TT and 99',()=>{
  assert.deepEqual(chart('ft-defend',4),[.07138,.00226,.00277,.00113]);
});
test('the blocker comparison removes folds as well as calls before dividing',()=>{
  assert.deepEqual(chart('ft-four',4),[38.67,34.99,44.9,41.7,36.04]);
  assert.deepEqual(chart('ft-four',5),[.0826,.10115,.0006,-.00136,-.24248]);
});
test('holding T9s removes a T from both weaker and stronger Tx',()=>{
  assert.deepEqual(chart('ft-short',4),[36.51,31.99,34.29,40.04]);
  assert.deepEqual(chart('ft-short',5),[.23368,-.07711,-.35758,-.51937]);
});
test('K5o has its highest showdown equity where it never flats, and a larger 3bet must risk more',()=>{
  assert.deepEqual(chart('ft-tables',4),[42.55,41.42,41.77,39.65]);
  assert.deepEqual(chart('ft-tables',5),[31.72,55.75,66.09]);
  for(const key of ['t17636','ift','t17657']){
    const l=finalLessons.find(l=>l.id==='ft-tables');
    assert.ok(l.nodeIds.includes(key+'-BTN-BB3'));
  }
});
