import test from 'node:test';
import assert from 'node:assert/strict';
import {lessonStudy} from './study/lesson-study.js';
import {movedBigGroups} from './study/content/preflop/moved-big-lessons.js';

const pick=k=>movedBigGroups.flatMap(g=>g.list).find(l=>l.id==='moved-big-'+k);
const values=(k,i)=>pick(k).sections[i].chart.rows.map(([,v])=>v);

test('A8s reverses its shove direction compared to 22 within each of two tables sharing a 17bb BB',()=>{
  const c=lessonStudy(pick('ace-eight')).controls;
  assert.equal(c.nodeIds[0],'ft-8129-UTG-BB-R2');
  assert.equal(c.holding,'As8s');
  assert.deepEqual(values('ace-eight',0),[16.48,19.49,22.36,25.59]);
  assert.deepEqual(values('ace-eight',1),[99.97,62.97,0,.05]);
  assert.deepEqual(values('ace-eight',2),[12.14,16.05,18,23.79]);
  assert.deepEqual(values('ace-eight',3),[.05301,.00086,-.02991,-.04841]);
  assert.deepEqual(values('ace-eight',4),[-.01048,.00472,.05137,.20435]);
  assert.deepEqual(values('ace-eight',5),[.01479,-.00235,-.01142,.00242]);
});
test('Opening LJ with 28 to 29bb, the effective shove is capped and 77, 99 and KK separate',()=>{
  const c=lessonStudy(pick('sevens')).controls;
  assert.equal(c.nodeIds[0],'ft-7992-LJ-BB-R2');
  assert.equal(c.holding,'7s7d');
  assert.deepEqual(values('sevens',0),[13.74,11.11,1.04,1.2]);
  assert.deepEqual(values('sevens',1),[50.24,50.54,50.84,51.72]);
  assert.deepEqual(values('sevens',2),[.72735,.89692,-.14599,-.13559]);
  assert.deepEqual(values('sevens',3),[.13773,.00158,-.81837,-.84737]);
  assert.deepEqual(values('sevens',4),[.11897,.08971,.00082,.00248]);
});
test('17bb BB: T9s switches against a larger nominal jam. 26bb by CO has negligible reach',()=>{
  const c=lessonStudy(pick('ten-nine')).controls;
  assert.equal(c.nodeIds[0],'s17687-BB-CO-jam');
  assert.equal(c.holding,'Ts9s');
  assert.deepEqual(values('ten-nine',0),[44.44,45.07,45.07]);
  assert.deepEqual(values('ten-nine',1),[35.66,5.56,32.34,18]);
  assert.deepEqual(values('ten-nine',2),[41.72,46.07]);
  assert.deepEqual(values('ten-nine',3),[-1.27726,-.57459,-.85852,.35561,.09977,1.00506,.21154,-.16388]);
  assert.deepEqual(values('ten-nine',4),[320793,9,361499,48065]);
  assert.deepEqual(values('ten-nine',5),[98.41,.01,1.59,54.48,0,45.51]);
});
