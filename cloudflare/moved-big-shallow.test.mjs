import test from 'node:test';
import assert from 'node:assert/strict';
import nodes from './study/data.js';
import {lessonStudy} from './study/lesson-study.js';
import {priceToContinue} from './study/approach-returns.js';
import {shallowBlinds} from './study/content/preflop/moved-big-shallow.js';

const pick=k=>shallowBlinds.find(l=>l.id==='moved-big-'+k);
const values=(k,i)=>pick(k).sections[i].chart.rows.map(([,v])=>v);

test('4bb BB has already posted 1bb, and only contests 4bb of HJ’s 16bb raise',()=>{
  const l=pick('four'),c=lessonStudy(l).controls;
  assert.equal(c.nodeIds[0],'br-as20-HJ-R2-F-F-F');
  assert.equal(c.holding,'7s2d');
  assert.equal(c.examples[0],'72o');
  for(const [id,pot,cost,back,final] of [
    ['br-as20-HJ-R2-F-F-F',4.5,1,0,5.5],
    ['br-as20-UTG-R2-F-F-F-F-F-F',4.5,1,0,5.5],
    ['br-as20-HJ-R16-F-F-F',18.5,3,12,9.5],
  ]){
    const n=nodes[id],p=priceToContinue(n);
    assert.equal(n.actor,'BB');
    assert.equal(n.depth,4);
    assert.ok(c.nodeIds.includes(id)&&c.nodeIds.includes(n.parent));
    assert.deepEqual([n.pot,p.cost,p.refund,p.final],[pot,cost,back,final]);
  }
  assert.deepEqual(values('four',0),[90.5,9.5,81.48,18.52]);
  assert.deepEqual(values('four',1),[.01196,-.49848,.03228,-.4642]);
  assert.deepEqual(values('four',2),[-.01574,.00595,-.0043,-.00766]);
  assert.deepEqual(values('four',3),[100,0,51.16,48.84,3.15,96.85,0,100]);
  assert.deepEqual(values('four',4),[31.58,28.06,31.74]);
  assert.deepEqual(values('four',5),[-.15469,-.03808,.03844]);
  assert.deepEqual(l.sections[0].chart.colors,['call','jam','call','jam']);
});

test('Two 8bb shoves cost the same but only HJ pushes JTo and Q8s',()=>{
  const l=pick('eight'),c=lessonStudy(l).controls;
  assert.equal(c.nodeIds[0],'ft-7992-UTG+1-BB-RAI');
  assert.equal(c.holding,'QsTd');
  assert.deepEqual(values('eight',0),[40,38.88,41.19]);
  assert.deepEqual(values('eight',1),[24.08,31.3,25.26,29.89]);
  assert.deepEqual(values('eight',2),[45,45,0,12]);
  assert.deepEqual(values('eight',3),[-.19621,.20743,.36591,.74021,-.62588,-.32327,-.26388,-.03401]);
  assert.deepEqual(values('eight',4),[99.96,99.7,.04,0]);
});

test('A7s calls a HJ min-open that retains more weak Ax',()=>{
  const l=pick('seven'),c=lessonStudy(l).controls;
  assert.equal(c.nodeIds[0],'ft-7965-HJ-BB-R2');
  assert.equal(c.holding,'As7s');
  assert.deepEqual(values('seven',0),[16.95,18.58,21.46,14.72]);
  assert.deepEqual(values('seven',1),[99.96,99.99,100,0]);
  assert.deepEqual(values('seven',2),[29.29,21.42,6.11,12.19]);
  assert.deepEqual(values('seven',3),[.02006,.05889,.03896,-.13275]);
  assert.deepEqual(values('seven',4),[1.47,100,0,99.98,.62,57.91]);
  assert.deepEqual(values('seven',5),[.91958,2.68779,.35494]);
});
test('An almost unused shove retains its original precision even when a two-decimal rate rounds to zero',()=>{
  const l=pick('rare'),c=lessonStudy(l).controls;
  assert.equal(c.nodeIds[0],'ft-7965-UTG+1-BB-RAI');
  assert.equal(c.holding,'AsTd');
  assert.deepEqual(values('rare',0),[2,6,0]);
  assert.deepEqual(values('rare',1),[35,98,106552]);
  assert.deepEqual(values('rare',2),[.06271,.45997,2.68779]);
  assert.deepEqual(values('rare',3),[27,8]);
  assert.deepEqual(values('rare',4),[38.73,37.35,42.78,47.65]);
});
