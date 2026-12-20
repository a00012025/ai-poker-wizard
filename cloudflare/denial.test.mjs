import test from 'node:test';
import assert from 'node:assert/strict';
import nodes from './study/data.js';
import {denial} from './study/content/preflop/denial.js';

const rows=(id,i)=>denial.find(l=>l.id===id).sections[i].chart.rows.map(r=>r[1]);
test('branch examples include the relevant decision and its exact continuation',()=>{
  for(const lesson of denial){
    const [key,...others]=lesson.nodeIds;
    assert.ok(nodes[key].hands[lesson.focus],key);
    assert.ok(others.some(k=>nodes[k].parent===key));
    for(const k of others)assert.ok(nodes[k].depth===30&&!nodes[k].board);
  }
});
test('TT has more equity when called but pays a higher cost than AQo for shoving against CO',()=>{
  const [tt,aq]=rows('deny-ten',0);
  assert.ok(Math.abs(tt-54.4)<.5&&Math.abs(aq-43.4)<.5);
  assert.deepEqual(rows('deny-ten',1),[-.127,.002]);
});
test('a tighter opening range reverses the TT and 66 jam incentives',()=>{
  assert.deepEqual(rows('deny-six',1),[-.887,-.003,.001,-.126]);
});
test('a five and a four block similar calls, yet jam vs call reverses',()=>{
  assert.deepEqual(rows('deny-wheel',1),[-.021,.007]);
});
test('shot at the pot and value of the alternative both matter',()=>{
  assert.deepEqual(rows('deny-limp',1),[-.061,.272]);
  assert.deepEqual(rows('deny-squeeze',1),[.014,-.131]);
  assert.deepEqual(rows('deny-gap',1),[-.023,-.002]);
});

test("small 3bet induces weighted lower pairs, and ignoring the blinds reverses the 66 shove result",()=>{
  assert.deepEqual(rows('deny-ten',3),[2.76,4.14,5.67,0]);
  assert.deepEqual(rows('deny-six',3),[.363,-.466,2.268,.546]);
});

test("the wheel aces and limp reraises use their own flat as the baseline",()=>{
  assert.deepEqual(rows('deny-wheel',2),[-.007,-.021,.007,-.007,.149]);
  assert.deepEqual(rows('deny-limp',3),[.48,.241,.501,-.188]);
});

test("after CO folds to a squeeze, BTN's A5s can call 8.8bb but not 30bb",()=>{
  const l=denial.find(x=>x.id==='deny-squeeze');
  assert.ok(l.nodeIds.includes('sq30-CO-BTN-BB-raise-F'));
  assert.deepEqual(rows(l.id,3),[.017,-2.79,.444,.329]);
});

test("both connectors compare BTN folds after 8.2bb and after a direct shove",()=>{
  const l=denial.find(x=>x.id==='deny-gap');
  assert.ok(l.nodeIds.includes('d30-BTN-BB-4jam'));
  assert.deepEqual(rows(l.id,2),[49,72,49.1,71.6]);
});
