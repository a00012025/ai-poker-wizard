import test from 'node:test';
import assert from 'node:assert/strict';
import {lessonStudy} from './study/lesson-study.js';
import {movedBigGroups} from './study/content/preflop/moved-big-lessons.js';

const pick=k=>movedBigGroups.flatMap(g=>g.list).find(l=>l.id==='moved-big-'+k);
const values=(k,i)=>pick(k).sections[i].chart.rows.map(([,v])=>v);

import nodes from './study/data.js';

const seats=['UTG','UTG+1','LJ','HJ','CO','BTN'];
const bbs=seats.map((p,i)=>(i>0&&i<4?'fu':'cold')+'-8026-'+p+'-BB');

test('15bb BB shoving over SB 10 has two distinct pots if the opener calls, KQs crosses at HJ',()=>{
  const l=pick('isolate-king'),c=lessonStudy(l).controls;
  assert.equal(c.nodeIds[0],bbs[2]);
  assert.equal(c.holding,'KsQs');
  for(const id of bbs){
    const n=nodes[id];
    assert.ok(c.nodeIds.includes(id)&&c.nodeIds.includes(n.parent));
    assert.deepEqual([n.actor,n.depth,n.pot,nodes[n.parent].depth],['BB',15,14,10]);
    assert.deepEqual(n.actions.map(a=>a.code),['F','RAI']);
  }
  const paid=1,ante=1,opening=2,small=10,big=15;
  assert.deepEqual(values('isolate-king',0),[small-paid,2*small+ante+opening,big-paid,3*small+ante,2*(big-small)]);
  assert.deepEqual(values('isolate-king',1),[10.43,12.47,13.43,15.32,18.91,28.07]);
  assert.deepEqual(values('isolate-king',2),[24,.59,24,6.82,24,15,24,24]);
  assert.deepEqual(values('isolate-king',3),[39.13,40.33,41.38,41.69,43.1,44.77,49.25]);
  assert.deepEqual(values('isolate-king',4),[-.40564,-.18611,-.07219,.3706,.63417,1.16408]);
  assert.deepEqual(values('isolate-king',5),[-.21579,-.11196,.56916,-.53904,-.2589,.25033]);
  assert.deepEqual(l.sections[1].chart.colors,Array(6).fill('jam'));
});

test('AJo picks up A9 and A8 in SB shoves, but the two heads-up rankings do not settle ATs vs AJo',()=>{
  const k='isolate-jack',l=pick(k),c=lessonStudy(l).controls;
  assert.equal(c.nodeIds[0],bbs[1]);
  assert.equal(c.holding,'AsJd');
  for(const p of seats.slice(0,4))assert.ok(c.nodeIds.includes('s17636-'+p));
  assert.deepEqual(values(k,0),[0,60.16,100,100]);
  assert.deepEqual(values(k,1),[24,12,24,27,24,28.93,24,36]);
  assert.deepEqual(values(k,2),[42.68,42.68,46.15,43.02,47.49,44.33,50.11,46.39]);
  assert.deepEqual(values(k,3),[46.15,44.61,52.91,51.44]);
  assert.deepEqual(values(k,4),[-.55891,.01455,-.62583,.08988,.36931,.90725,.95211,1.44626]);
  assert.deepEqual(values(k,5),[.41684,1.02335,-.49738,.0465,-.61452,.0092]);
  assert.deepEqual(l.sections[0].chart.colors,Array(4).fill('jam'));
  assert.equal(l.sections[2].chart.colors,null);
});

test('SB gives 55 more equity vs BTN, but BTN splits off 15bb opens and leaves more overpairs per 2bb open',()=>{
  const k='isolate-fives',l=pick(k),c=lessonStudy(l).controls;
  assert.equal(c.nodeIds[0],bbs[5]);
  assert.equal(c.holding,'5s5d');
  for(const p of ['CO','BTN'])assert.ok(c.nodeIds.includes('s17636-'+p));
  assert.deepEqual(values(k,0),[-.5362,-.37962,-.0129,.11751,.46406,.68804]);
  assert.deepEqual(values(k,1),[6.17,15.43,24,24,30,30]);
  assert.deepEqual(values(k,2),[19.02,10.53,12.76,24.66]);
  assert.deepEqual(values(k,3),[14.66,0,64.3,34.61,100,100,100,.43,100,100]);
  assert.deepEqual(values(k,4),[12.33,8.35,12.26,18.15]);
  assert.deepEqual(values(k,5),[.37412,.20147,1.81833,1.21051,2.73663,1.81094,-.68382,.28536]);
  assert.deepEqual(l.sections[2].chart.colors,['raise','jam','raise','jam']);
  assert.deepEqual(l.sections[4].chart.colors,['jam','jam','raise','raise']);
});
