import test from 'node:test';
import assert from 'node:assert/strict';
import {cold} from './study/content/preflop/cold.js';
import {coldCourse} from './study/content/preflop/cold-course.js';

const book=[...cold,...coldCourse];
const values=(id,i)=>book.find(l=>l.id===id).sections[i].chart.rows.map(([,x])=>x);

test('the 10bb illustration leaves the two-blind open in the pot but does not give BB the closing call EV',()=>{
  assert.deepEqual(values('three-jack',4),[.508,1.437,-.661,.309]);
});

test('small blind aces reverse TT showdown equity between 5.5bb and 20bb. A shove from UTG is a different branch',()=>{
  assert.deepEqual(values('cold-tens',4),[47.18,55.59,61.05]);
  assert.deepEqual(values('cold-tens',5),[30.63,28.88,37.47,38.77]);
});

test('removing 22 to 55 puts 66 below 19/43 against both middle opens but not against CO',()=>{
  assert.deepEqual(values('cold-sixes',4),[45.57,42.92,48.83,43.69,49.73,45.84]);
});

test('A5s passes AQo against CO calls without 77 to JJ only on the line where BB has already folded',()=>{
  assert.deepEqual(values('cold-wheel',4),[30.73,29.74,31.21,26.11]);
  assert.deepEqual(values('cold-wheel',5),[.076,-.068]);
});

test('the AA trap removes twice as many weighted calls for TT as for AKo, reversing their showdown order',()=>{
  assert.deepEqual(values('cold-flat',5),[53.88,65.07,54.61,62.24]);
});
