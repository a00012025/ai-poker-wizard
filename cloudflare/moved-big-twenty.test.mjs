import test from 'node:test';
import assert from 'node:assert/strict';
import {lessonStudy} from './study/lesson-study.js';
import {movedBigGroups} from './study/content/preflop/moved-big-lessons.js';

const pick=k=>movedBigGroups.flatMap(g=>g.list).find(l=>l.id==='moved-big-'+k);
const values=(k,i)=>pick(k).sections[i].chart.rows.map(([,v])=>v);

test('14bb HJ shoves keep weak aces. 16bb LJ shoves remove them, and 2bb opens change 44',()=>{
  const c=lessonStudy(pick('fourteen')).controls;
  assert.equal(c.nodeIds[0],'ft-8003-UTG+1-BB-RAI');
  assert.equal(c.holding,'As8d');
  assert.deepEqual(values('fourteen',0),[44.07,44.07,44.78]);
  assert.deepEqual(values('fourteen',1),[6.1,11.56,3.55]);
  assert.deepEqual(values('fourteen',2),[25.31,38.93,14.4,.63,15.01,0]);
  assert.deepEqual(values('fourteen',3),[-.74574,.41098,-.58543,.20046,1.27083,.45883]);
  assert.deepEqual(values('fourteen',4),[.32857,.69834,.40911,.80625]);
  assert.deepEqual(values('fourteen',5),[-.04634,.10401,.03718,-.02819]);
});
test('88 changes its raise type with stack depth even at very similar UTG opening frequencies',()=>{
  const c=lessonStudy(pick('eights')).controls;
  assert.equal(c.nodeIds[0],'ft-8012-UTG-BB-R2');
  assert.equal(c.holding,'8s8d');
  assert.deepEqual(values('eights',0),[16.16,16.34,17.96,16.45]);
  assert.deepEqual(values('eights',1),[51.2,50.65,51.6,50.9]);
  assert.deepEqual(values('eights',2),[1.26998,1.61589,1.7015,1.34329,1.33824,1.26676]);
  assert.deepEqual(values('eights',3),[.12217,.12543,.03728]);
  assert.deepEqual(values('eights',4),[-.1589,-.04742,.05814]);
});

test('18bb BB sees the CO and BTN min-open in the reverse order of total entry frequency',()=>{
  const c=lessonStudy(pick('nine-six')).controls;
  assert.equal(c.nodeIds[0],'ft-8012-BTN-BB-R2');
  assert.equal(c.holding,'9s6d');
  assert.deepEqual(values('nine-six',0),[27.47,2.08,21.78,16.97]);
  assert.deepEqual(values('nine-six',1),[14.47,20.49,21.65,15.32]);
  assert.deepEqual(values('nine-six',2),[5.67,35.71,3.49,36]);
  assert.deepEqual(values('nine-six',3),[.09802,-.01695,.05541,.06556]);
  assert.deepEqual(values('nine-six',4),[-.11019,-.01695,.42591,1.17838]);
});
test('KJo has different break-even equity against BTN 18 and 23, and calling EV changes sign',()=>{
  const c=lessonStudy(pick('king-jack')).controls;
  assert.equal(c.nodeIds[0],'ft-8012-BTN-BB-R18');
  assert.equal(c.holding,'KsJd');
  assert.deepEqual(values('king-jack',0),[45.33,45.33,45.07,46.32]);
  assert.deepEqual(values('king-jack',1),[2.08,16.97,10.6,6.24]);
  assert.deepEqual(values('king-jack',2),[4.91,18,18,9.08]);
  assert.deepEqual(values('king-jack',3),[44.82,46.63,44.55,44.44]);
  assert.deepEqual(values('king-jack',4),[-.0107,.48811,1.5357,.64478,.78782]);
});
