import assert from 'node:assert/strict';
import test from 'node:test';
import {finalLessons} from './study/final-lessons.js';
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
test('risk premium on the shorter small blind is lower and flatting is not a shove',()=>{
  assert.deepEqual(chart('ft-short',0),[4.89,9.18]);
  assert.deepEqual(chart('ft-short',1),[39.9,9.5,22.5]);
});
test('fixed minraise comparison excludes the 2.1bb ChipEV baseline from FT averages',()=>{
  assert.deepEqual(chart('ft-tables',0),[43,42.7,43.3]);
  assert.deepEqual(chart('ft-tables',1),[51.7,27.5,20.8]);
  for(const l of finalLessons){
    assert.ok(l.options[l.answer]&&l.transfer&&l.rule&&l.resolution);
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
