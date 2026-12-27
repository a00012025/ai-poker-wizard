import test from 'node:test';
import assert from 'node:assert/strict';
import {lessonStudy} from './study/lesson-study.js';
import {movedBigGroups} from './study/content/preflop/moved-big-lessons.js';

const pick=k=>movedBigGroups.flatMap(g=>g.list).find(l=>l.id==='moved-big-'+k);
const values=(k,i)=>pick(k).sections[i].chart.rows.map(([,v])=>v);

test('A7s shadows the 16bb player, not the seat. A5s does not shove against either short stack',()=>{
  const c=lessonStudy(pick('sixteen')).controls;
  assert.equal(c.nodeIds[0],'ft-8049-UTG-BB-R2');
  assert.equal(c.holding,'As7s');
  assert.deepEqual(values('sixteen',0),[17.18,19.5,17.02,20.29]);
  assert.deepEqual(values('sixteen',1),[0,100,99.99,0]);
  assert.deepEqual(values('sixteen',2),[-.12445,.04475,.04743,-.40571]);
  assert.deepEqual(values('sixteen',3),[-.03164,-.02639,-.01938,-.31788]);
  assert.deepEqual(values('sixteen',4),[44.83,99.69,99.99,0]);
});
test('Effects of reversing cover are negligible with 22bb effective LJ but 77 changes against HJ',()=>{
  const c=lessonStudy(pick('twenty-two')).controls;
  assert.equal(c.nodeIds[0],'ft-8049-LJ-BB-R2');
  assert.equal(c.holding,'7s7d');
  assert.deepEqual(values('twenty-two',0),[23.78,23.73,28.05,28.47]);
  assert.deepEqual(values('twenty-two',1),[6.02,5.95,7.78,2.38]);
  assert.deepEqual(values('twenty-two',2),[.08509,.08239,.06315,-.01462]);
  assert.deepEqual(values('twenty-two',3),[.00559,.00901,.00379,-.00816]);
  assert.deepEqual(values('twenty-two',4),[46.89,75.73,97.86,42.49]);
  assert.deepEqual(values('twenty-two',5),[-.00032,.0021,.00653,-.00215]);
});
test('BTN 2.1bb means 1.1bb more into 5.7bb. The deep version keeps small pairs in jams',()=>{
  const c=lessonStudy(pick('two-point-one')).controls;
  assert.equal(c.nodeIds[0],'ft-8049-BTN-BB-R2p1');
  assert.equal(c.holding,'As8d');
  assert.deepEqual(values('two-point-one',0),[47.44,51.4]);
  assert.deepEqual(values('two-point-one',1),[5.09,18.38,11.5,7.2]);
  assert.deepEqual(values('two-point-one',2),[54.24,54.78]);
  assert.deepEqual(values('two-point-one',3),[.12364,-.11619,.35088,-.05332,.58509,.10719]);
  assert.deepEqual(values('two-point-one',4),[.06014,-.12005,.00983,-.39011,.04398,-.17211]);
  assert.deepEqual(values('two-point-one',5),[69.95,99.98,100,100]);
});

test('52bb: HJ face-off leaves AJs in calls while J8s can reraise. KJo is an equity counterexample',()=>{
  const c=lessonStudy(pick('jack-eight')).controls;
  assert.equal(c.nodeIds[0],'ft-7802-HJ-BB-R2');
  assert.equal(c.holding,'Js8s');
  assert.deepEqual(values('jack-eight',0),[61.77,2.93,0,0]);
  assert.deepEqual(values('jack-eight',1),[29.8,75.4,30.24,73.96,32.08,72.25]);
  assert.deepEqual(values('jack-eight',2),[.00463,-.01565,-.09222,-.1938]);
  assert.deepEqual(values('jack-eight',3),[0,0,77.84,87.71,100,100]);
  assert.deepEqual(values('jack-eight',4),[-.20149,-.18002,-.26411,-.1938,-.15336,.2727]);
  assert.deepEqual(values('jack-eight',5),[.2,.18,0,61.77,4.23,0]);
});
test('BB covers the table. LJ 31bb and BTN 34bb elicit very different shoves',()=>{
  const c=lessonStudy(pick('cover')).controls;
  assert.equal(c.nodeIds[0],'ft-7802-BTN-BB-R2');
  assert.equal(c.holding,'8s8d');
  assert.deepEqual(values('cover',0),[10,11,269,6,8,52293]);
  assert.deepEqual(values('cover',1),[24.27,36.21,48.1]);
  assert.deepEqual(values('cover',2),[54.47,58.43,60.54]);
  assert.deepEqual(values('cover',3),[-.11919,-.36633,.07019]);
  assert.deepEqual(values('cover',4),[-.00024,-.7399,-2.25613]);
  assert.deepEqual(values('cover',5),[-.07751,.06264,.47211,.60912]);
});
