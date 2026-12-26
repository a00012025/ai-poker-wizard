import assert from 'node:assert/strict';
import test from 'node:test';
import {premium} from './study/content/final/seat-evidence.js';
import {pressureTable} from './study/pressure.js';
import nodes from './study/data.js';
import {articleById} from './study/catalog.js';
import {rate} from './study/third-weights.js';
import {gap} from './study/frequency.js';
import fields from './study/bubble-fields.json' with {type:'json'};
import {actionOverlap} from './study/action-overlap.js';
import {openFolds} from './study/preflop-joint.js';

test('fold equity and showdown equity change in opposite directions for the two cutoff examples',()=>{
  const {lesson}=articleById.get('bubble-four-steal');
  const ids=['br-t11618-CO-R4','br-t11618-CO-R4-F','bub-11618-CO-BB-R4'];
  const chip=['BTN','SB','BB'].map(p=>'ft-7965-CO-'+p+'-RAI');
  for(const id of [...ids,...chip]){
    assert.ok(lesson.nodeIds.includes(id));
    assert.equal(nodes[id].pot,6.5);
    assert.deepEqual(nodes[id].stacks,nodes['t11618-CO'].stacks);
  }
  const [[,ace],[,connected]]=lesson.sections[0].chart.rows;
  assert.deepEqual([ace,connected],[29.42,34.53]);
  for(const [hand,exact] of [['As9d',.49944229502295],['9s8s',.459158151585]]){
    assert.ok(Math.abs(openFolds(hand,ids)[2]-exact)<1e-9);
  }
  const series=lesson.sections.map(s=>s.chart.rows.map(r=>r[1]));
  assert.deepEqual(series[1],[92.8,91.41,80.37,77.49,49.94,45.92]);
  assert.deepEqual(series[2],[7.2,8.59,12.43,13.92,30.42,31.57]);
  assert.deepEqual(series[3],[54.53,40.68]);
  assert.deepEqual(series[4],[9.35,49.94,8.19,45.92]);
  assert.deepEqual(series[5],[43.7,44.16,52.18,54.19]);
});

test('the two 19 percent opens share about 190 combinations, not the same 252',()=>{
  const {lesson}=articleById.get('bubble-two-nineteens');
  const {from,to,hand}=lesson.sections.find(s=>s.openingOverlap).openingOverlap;
  assert.deepEqual([from,to,hand],['c30-UTG','t11618-CO','A9o']);
  assert.ok([from,to,'f7965-CO'].every(k=>lesson.nodeIds.includes(k)));
  const common=actionOverlap(nodes[from],nodes[to],'open');
  for(const [key,expected] of Object.entries({before:252.18,after:251.90,common:190})){
    assert.ok(Math.abs(common[key]-expected)<.02,key);
  }
  for(const [name,before,after] of [['A9o',0,12],['98s',4,0],['A2s',0,4]]){
    const row=common.rows.find(r=>r.hand===name);
    assert.deepEqual([row.before,row.after],[before,after]);
  }
  const counted=common.rows.filter(r=>/^A.o$/.test(r.hand));
  assert.equal(counted.reduce((v,r)=>v+r.before,0),48);
  assert.ok(Math.abs(counted.reduce((v,r)=>v+r.after,0)-105.8964)<.001);
});

test('the bubble comparison keeps both seat swaps and both directions of each premium',()=>{
  for(const [key,stacks,sbBB,bbSB,coBB,bbCO] of [
    [11600,[50,18,22,24,16,12,14,4],1.61,20.22,1.32,20.23],
    [11618,[24,18,22,50,4,12,14,16],15.61,9.04,19.66,1.37],
  ]){
    const t=pressureTable({id:'t'+key});
    assert.equal(t?.remaining,152);
    assert.equal(t.field,1000);
    assert.deepEqual(t.stacks,stacks);
    assert.deepEqual(fields[t.id].stacks,stacks);
    assert.equal(fields[t.id].outside,t.remaining-stacks.length);
    assert.deepEqual([premium(key,6,7),premium(key,7,6),premium(key,4,7),premium(key,7,4)],
      [sbBB,bbSB,coBB,bbCO]);
  }
});

test('the off-table short stacks and the on-table all-in prices are different comparisons',()=>{
  const {lesson}=articleById.get('bubble-outside-four');
  const first=fields.t11600,second=fields.t11618;
  assert.deepEqual([first.shorter[7],second.shorter[4]],[5,4]);
  assert.deepEqual([first.underThree,second.underThree],[1,0]);
  assert.deepEqual(first.shortest,[2.8,3.5,3.83,3.94,4.12]);
  assert.equal(second.shortest[0],3.32);
  assert.ok(second.shortest[3]<4.125&&second.shortest[4]>=4.125);
  for(const id of ['br-ai20-BTN-F','br-as20-BTN-F','f17530-SB']){
    assert.ok(lesson.nodeIds.includes(id));
    assert.equal(nodes[id].actor,'SB');
    assert.deepEqual(nodes[id].stacks,first.stacks);
    assert.equal(nodes[id].line[0],'F-F-F-F-F-F');
  }
  assert.equal(rate('br-ai20-BTN-F','R4','72o'),100);
  assert.equal(rate('f17530-SB','R4','72o'),0);
  assert.equal(rate('f17530-SB','R4','54o'),100);
  assert.equal(rate('br-as20-BTN-F','R4','54o'),0);
});

test('the four-blind lesson compares the two actual cutoff prices on the same eight stacks',()=>{
  const small='br-ai20-CO-R2-F-F',big='br-ai20-CO-R14-F-F';
  const {lesson}=articleById.get('bubble-four-blinds');
  assert.equal(lesson.nodeIds[0],small);
  assert.equal(lesson.focus,'Q9s');
  assert.equal(nodes[small].pot+1,5.5);
  assert.equal(nodes[big].pot-(14-4)+3,9.5);
  for(const id of [small,big,small.replace('ai20','as20'),big.replace('ai20','as20')]){
    assert.ok(lesson.nodeIds.includes(id));
    assert.equal(nodes[id].actor,'BB');
    assert.deepEqual(nodes[id].stacks,pressureTable({id:'t11600'}).stacks);
  }
  assert.equal(rate(small,'F'),69.13);
  assert.equal(rate(small,'C','Q9s'),100);
  assert.equal(rate(small,'R4','A9o'),100);
  assert.equal(rate(big,'C','Q9s'),0);
  assert.equal(gap(small,'Q9s','R4','C'),-0.19369);
  assert.equal(gap(big,'Q9s','C','F'),-0.44505);
});

test('moving the same chips from cash value to bubble pressure keeps each open size separate',()=>{
  const {lesson}=articleById.get('bubble-cutoff-four');
  assert.equal(lesson.nodeIds[0],'ai20-CO');
  const [chip,icm]=['as20-CO','ai20-CO'];
  assert.ok(lesson.nodeIds.includes(chip));
  assert.deepEqual(nodes[chip].stacks,nodes[icm].stacks);
  assert.deepEqual([chip,icm].map(id=>rate(id,'R2')),[16.43,32.51]);
  assert.deepEqual([chip,icm].map(id=>rate(id,'R14')),[14.34,17.73]);
  assert.deepEqual(['AA','88','66','K4s','J9o'].map(h=>rate(icm,'R14',h)),[0,93.66,100,99.9,0]);
});
