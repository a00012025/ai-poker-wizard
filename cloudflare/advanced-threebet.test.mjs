import test from 'node:test';
import assert from 'node:assert/strict';
import {threebetContinuations} from './study/content/preflop/threebet-continuations.js';
import {depthCourse} from './study/content/preflop/depth-course.js';
import nodes from './study/data.js';

const values=(id,i=5)=>[...depthCourse,...threebetContinuations].find(l=>l.id===id)
  .sections[i]?.chart.rows.map(([,x])=>x);

test('UTG ace shoves use the caller at BTN at each depth, not an assumed constant 35% equity',()=>{
  assert.deepEqual(values('ace-four',3),[33.08,32.97,33.34,31.95,33.03]);
  assert.deepEqual(values('ace-four',4),[50.57,56.62,55.86,58.55,56.49]);
});

test('BB always shoves A8o but often flats A9o, leaving K8o dominated more often than K9o',()=>{
  assert.deepEqual(values('three-button-price'),[24.36,40.81,35.75,25.84,29.78,44.08]);
  const hands=nodes['c12-BB-BTN'].hands;
  assert.equal(hands.A8o.freq.at(-1),1);
  assert.equal(hands.A9o.freq.at(-1),.34);
});

test('a fixed ten-percent share of 33 in BTN shoves rescues KJo but not A9o after a 35bb 3bet',()=>{
  assert.deepEqual(values('three-pair-split'),[-1.142,-.309,-.421,.455]);
});

test('40bb HJ can realize more of T9s than ATo despite the lower simulated all-in equity',()=>{
  assert.deepEqual(values('three-hijack-price'),[44.08,31.25,34.99,32.45]);
  assert.equal(nodes['br-d40-HJ-SB-2-R7.8-F'].hands.T9s.ev[0],.005);
});
