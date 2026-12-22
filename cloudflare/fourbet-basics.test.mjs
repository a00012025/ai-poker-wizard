import test from 'node:test';
import assert from 'node:assert/strict';
import {core} from './study/catalog.js';
import nodes from './study/data.js';
import {lessonStudy} from './study/lesson-study.js';

const get=id=>core.find(l=>l.id==='core-'+id);
const values=l=>l.sections.map(s=>s.chart.rows.map(([,v])=>v));

test('One CO opens three pot types at 80bb. The 50bb comparison leaves 99 a different choice before the flop',()=>{
  const l=get('fourbet');
  assert.ok(l);
  const {nodeIds,dealStudy}=l;
  assert.deepEqual(dealStudy,{id:'f80-co-btn-Ks7d2h',combo:'9s9c'});
  const {examples}=lessonStudy(l).controls;
  assert.deepEqual([...new Set(examples)],['99']);
  assert.ok(nodeIds.every(id=>nodes[id].hands['99']?.reach>0));
  const [price,branches,kings,depth,defence]=values(l);
  assert.deepEqual(price,[10.94,3.89,1.33]);
  assert.deepEqual(branches,[26.8,2.96,91.39]);
  assert.deepEqual(kings,[25.24,.88,90.13]);
  assert.deepEqual(depth,[9.6,89.2,51.5,1.5]);
  assert.deepEqual(defence,[23.6,100,100,100]);
});

test('A spade changes the opponent combinations left and equity on a call, not just the suit name',()=>{
  const l=get('fourbet-aces');
  assert.ok(l);
  const [sizes,flushes,onCall,decision,,margin]=values(l);
  assert.deepEqual(sizes,[8.1,77.1,58.4,38.2]);
  assert.deepEqual(flushes,[2.76,4.74,3.6,4.74]);
  assert.deepEqual(onCall,[85.69,64.62,65.98,44.72]);
  assert.deepEqual(decision,[35.6,5.2,73.9,81.2]);
  assert.deepEqual(margin,[.034,.012,-.066,-.09]);
  assert.equal(l.dealStudy.combo,'AsAh');
  const reply=nodes[l.nodeIds.find(x=>nodes[x].actor==='BTN'&&nodes[x].board==='Ks7s2s')];
  assert.equal(reply.parent,l.dealStudy.id);
  assert.equal(reply.pot,48.95);
});

test('after the tiny bet AcJs can overtake spade QQ with the ace, but a second king leaves fewer winning rivers',()=>{
  const runouts=values(get('fourbet-aces'))[4];
  assert.deepEqual(runouts,[95.45,22.73,100,100]);
});
