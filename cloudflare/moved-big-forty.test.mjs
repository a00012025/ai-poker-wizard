import test from 'node:test';
import assert from 'node:assert/strict';
import {lessonStudy} from './study/lesson-study.js';
import {movedBigGroups} from './study/content/preflop/moved-big-lessons.js';

const pick=k=>movedBigGroups.flatMap(g=>g.list).find(l=>l.id==='moved-big-'+k);
const values=(k,i)=>pick(k).sections[i].chart.rows.map(([,v])=>v);

test('BB 45 vs UTG 15/20/100: 88, QQ and AA take distinct lines',()=>{
  const c=lessonStudy(pick('utg-eights')).controls;
  assert.equal(c.nodeIds[0],'ft-8051-UTG-BB-R2');
  assert.equal(c.holding,'8s8d');
  assert.deepEqual(values('utg-eights',0),[16.15,17.29,17.68]);
  assert.deepEqual(values('utg-eights',1),[50.39,51.21,52.24]);
  assert.deepEqual(values('utg-eights',2),[.78608,.31192,-2.01881]);
  assert.deepEqual(values('utg-eights',3),[.02034,-.04287,-.14747]);
  assert.deepEqual(values('utg-eights',4),[99.2,40.2,0]);
  assert.deepEqual(values('utg-eights',5),[-.00286,-.00075,.58981]);
});
test('The same 15bb jam does not let 33 call every opener and UTG barely shoves at all',()=>{
  const c=lessonStudy(pick('threes')).controls;
  assert.equal(c.nodeIds[0],'ft-7949-HJ-BB-RAI');
  assert.equal(c.holding,'3s3d');
  assert.deepEqual(values('threes',0),[91,55354,122520]);
  assert.deepEqual(values('threes',1),[-.11178,-.1625,.92057]);
  assert.deepEqual(values('threes',2),[0,6,13.34,20.34]);
  assert.deepEqual(values('threes',3),[44.65,48.76,47.49]);
  assert.deepEqual(values('threes',4),[-.31806,.21154,-.55004,.09977]);
  assert.deepEqual(values('threes',5),[.02201,.27944]);
});
test('AQs changes between positions, even when 35bb faces a 45bb BB each time',()=>{
  const c=lessonStudy(pick('suited-queen')).controls;
  assert.equal(c.nodeIds[0],'ft-7949-UTG+1-BB-R2');
  assert.equal(c.holding,'AsQs');
  assert.deepEqual(values('suited-queen',0),[0,21.59,97.8]);
  assert.deepEqual(values('suited-queen',1),[20.47,27,36]);
  assert.deepEqual(values('suited-queen',2),[-.15879,-.00423,.02338]);
  assert.deepEqual(values('suited-queen',3),[.10554,-.15879,-.12511]);
  assert.deepEqual(values('suited-queen',4),[-.00423,-.09502,-.10326]);
  assert.deepEqual(values('suited-queen',5),[.22869,.02338]);
  assert.deepEqual(values('suited-queen',6),[.02159,-.06663,-.04828]);
});

test('CO at 30, 40 and 100bb: AQs raises but AQo may push. AJo is near-indifferent only between some actions',()=>{
  const c=lessonStudy(pick('cutoff-queen')).controls;
  assert.equal(c.nodeIds[0],'ft-8051-CO-BB-R2');
  assert.equal(c.holding,'AsQd');
  assert.deepEqual(values('cutoff-queen',0),[33.21,32.04,32.32]);
  assert.deepEqual(values('cutoff-queen',1),[60.68,60.14,60.28]);
  assert.deepEqual(values('cutoff-queen',2),[84.29,.01,0]);
  assert.deepEqual(values('cutoff-queen',3),[.00042,-.0595,-.23784]);
  assert.deepEqual(values('cutoff-queen',4),[.44211,.02865,.03539]);
  assert.deepEqual(values('cutoff-queen',5),[.00096,.00112,.00026]);
});
test('SB folds, but the size and composition of BTN R2 still affect BB defence',()=>{
  const c=lessonStudy(pick('small-blind')).controls;
  assert.equal(c.nodeIds[0],'ft-8051-BTN-BB-R2');
  assert.equal(c.holding,'9s5d');
  assert.deepEqual(values('small-blind',0),[34.78,5.18,39.76,2.08,42.17,.51]);
  assert.deepEqual(values('small-blind',1),[8.02,26.38,4.17,26.23,3.04,25.35]);
  assert.deepEqual(values('small-blind',2),[-.00985,.00423,.01516]);
  assert.deepEqual(values('small-blind',3),[.46913,.50942,.52663,.08725,.12655,.14588]);
  assert.deepEqual(values('small-blind',4),[7.51,42.16,84.06,92.21,7.7,0]);
  assert.deepEqual(values('small-blind',5),[-.00263,.00341,.00041,.00236,-.0001,-.01546]);
});
