import assert from 'node:assert/strict';
import test from 'node:test';
import {articleById} from './study/catalog.js';
import {equityPath,lessonEquity} from './study/equity-lines.js';
import nodes from './study/data.js';

const get=slug=>articleById.get('ace-nine-'+slug)?.lesson;
const data=(slug,i)=>get(slug).sections[i].chart.rows.map(([,x])=>x);

test('T9 uses exactly the pot-sized wager after either player opens and counts only unblocked bets',()=>{
  const l=get('second');
  assert.ok(l);
  const args=lessonEquity(l);
  assert.ok(equityPath(...args));
  assert.deepEqual([nodes[args[0]].actor,nodes[args[0]].line[1],args[5]],['BB','X-R6.1','Ts9c']);
  assert.deepEqual(data('second',0),[.01,79.54,.01,.41]);
  assert.deepEqual(data('second',2),[38.17,38.18,29.78,55.97]);
  assert.deepEqual(data('second',3),[52.24,56.07,51.93,56.28]);
});

test('a turned straight draw can recoup the call where a better checkdown pair folds',()=>{
  assert.deepEqual(data('second',4),[45.37,39.41,48.75,40.86]);
  assert.deepEqual(data('second',5),[-.9606,3.5837,-.4422,4.3532]);
});

test('the same folded pair denies radically different equity to pocket deuces and fives',()=>{
  const l=get('under');
  assert.ok(l);
  assert.deepEqual(data('under',0),[22.63,18.53,16.08,6.78,3.15,1.72]);
  assert.deepEqual(data('under',1),[.05,100,.02,100,79.54,.01]);
  assert.deepEqual(data('under',2),[9.75,90.25,8.79,8.79]);
  assert.deepEqual(l.sections[3].denial.combos,['2s2c','5s5c']);
  assert.deepEqual(l.sections[3].denial.prices.map(id=>nodes[id].pot),[8.1,12.2]);
  assert.deepEqual(data('under',4),[17.41,14.2,23.11,15.17]);
});

test('the set comparison includes the counterfactual BB response to an unused AA size',()=>{
  const l=get('sets');
  assert.ok(l);
  assert.deepEqual(data('sets',0),[0,9.97,26.7]);
  assert.deepEqual(data('sets',1),[31.23,93.73,93.73]);
  assert.deepEqual(data('sets',2),[47.65,13.93,47.65]);
  assert.deepEqual(data('sets',3),[44.27,26.11,45.78,31.06,47.49,32.98]);
  assert.deepEqual(data('sets',5),[.5,.6,3.5]);
});
