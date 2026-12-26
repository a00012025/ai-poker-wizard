import assert from 'node:assert/strict';
import test from 'node:test';
import {articleById} from './study/catalog.js';
import nodes from './study/data.js';
import {actionOverlap} from './study/action-overlap.js';
import {rate} from './study/third-weights.js';
import {gap} from './study/frequency.js';
import {premium} from './study/content/final/seat-evidence.js';
import {chartColor} from './study/chart-color.js';
import {actionColors} from './study/action-colors.js';
import {openFolds} from './study/preflop-joint.js';

const from='ai20-BTN',to='t11618-BTN',bb='bub-11618-BTN-BB-R2';
const lesson=id=>articleById.get('bubble-button-'+id).lesson;

test('only the ICM pair has the narrower 12bb BTN fully nested in the wider one',()=>{
  const item=lesson('swap');
  assert.deepEqual(item.sections.find(s=>s.openingOverlap).openingOverlap,{from,to,hand:'98s'});
  for(const [icm,chip,stacks] of [
    [from,'as20-BTN',[50,18,22,24,16,12,14,4]],
    [to,'f7965-BTN',[24,18,22,50,4,12,14,16]],
  ]){
    for(const id of [icm,chip]){
      assert.ok(item.nodeIds.includes(id));
      assert.deepEqual(nodes[id].stacks,stacks);
    }
  }
  const overlap=actionOverlap(nodes[from],nodes[to],'open');
  assert.ok(Math.abs(overlap.common-361.8873)<.001);
  assert.equal(overlap.added,0);
  assert.ok(Math.abs(overlap.lost-231.6031)<.001);
  const chips=actionOverlap(nodes['as20-BTN'],nodes['f7965-BTN'],'open');
  assert.ok(chips.added>16&&chips.lost>39);
  assert.deepEqual([11600,11618].map(id=>[premium(id,5,7),premium(id,7,5)]),[[2.13,20.21],[16.42,5.9]]);
  assert.deepEqual(item.sections.slice(-1)[0].chart.rows.map(row=>row[1]),[103.73,40.12,44,27.49,78,72.1]);
});

test('K5s blocks specific blind raises even though K6s has higher showdown equity',()=>{
  const {sections,nodeIds}=lesson('five');
  assert.ok(nodeIds.includes(bb));
  assert.deepEqual(['K5s','K6s','K7s'].map(h=>rate(to,'R2',h)),[88.64,1.12,97.41]);
  assert.ok(Math.abs(gap(to,'K5s','R2','F')-gap(to,'K6s','R2','F')-.00363)<1e-8);
  const data=sections.map(s=>s.chart.rows.map(r=>r[1]));
  assert.deepEqual(data[1],[52.71,53.53,41.82,43.53]);
  assert.deepEqual(data[2],[40.14,39.58,14.03,14.33,11.58,11.75]);
  assert.deepEqual(data[3],['Q5o','Q6o','54o','64o','A5o','A6o'].map(h=>rate(bb,'R4.5',h)));
  assert.deepEqual(data[4],[.00117,-.00246,.00249]);
});

test('the two kicker examples use the same action colors for the big blind',()=>{
  const action=lesson('five').sections[2].chart,call=lesson('swap').sections[0].chart;
  assert.deepEqual(action.rows.map((_,i)=>chartColor(action,i)),
    ['fold','fold','raise','raise','jam','jam'].map(k=>actionColors[k]));
  assert.ok(call.rows.every((_,i)=>chartColor(call,i)===actionColors.call));
});

test('stealing with a specific hand accounts for both blinds and their card removal',()=>{
  for(const [part,cards,sizes,answer] of [
    ['five',['Ks5s','Ks6s'],['2','2'],[32.88,32.36]],
    ['tenth',['AsJd','AsJd'],['11.9','12'],[85.74,85.72]],
  ]){
    const article=lesson(part);
    const frequencies=sizes.map((size,i)=>{
      const choices=['br-t11618-BTN-R'+size,'bub-11618-BTN-BB-R'+size.replace('.','p')];
      for(const id of choices)assert.ok(article.nodeIds.includes(id),id);
      return +(100*openFolds(cards[i],choices)[1]).toFixed(2);
    });
    assert.deepEqual(frequencies,answer);
    const chart=article.sections.map(s=>s.chart).find(c=>
      c?.rows.length===2&&c.rows.every((row,i)=>row[1]===frequencies[i]));
    assert.ok(chart);
    assert.equal(chartColor(chart,1),actionColors.fold);
  }
});

test('the last tenth is a live raise, but its 43 hand classes also open jam',()=>{
  const article=lesson('tenth'),n=nodes[to];
  assert.deepEqual(n.actions.map(a=>[a.code,a.jam]),[['F',false],['R2',false],['R11.9',false],['R12',true]]);
  const pool=c=>Object.keys(n.hands).filter(h=>rate(to,c,h)>0);
  const opened=pool('R11.9');
  assert.equal(opened.length,43);
  assert.deepEqual(opened,pool('R12'));
  assert.equal(Math.max(...opened.map(h=>Math.abs(gap(to,h,'R12','R11.9')))),.00288);
  const more='bub-11618-BTN-BB-R11p9',all='bub-11618-BTN-BB-R12';
  assert.deepEqual([more,all].map(k=>nodes[k].pot),[14.4,14.5]);
  for(const id of [to,more,all])assert.ok(article.nodeIds.includes(id));
  const chart=article.sections.map(s=>s.chart.rows.map(r=>r[1]));
  assert.deepEqual(chart[1],[91.9,136.28]);
  assert.deepEqual(chart[2],[89.67,.45,9.88,89.56,10.44]);
  assert.deepEqual(chart[3],[41.3,60.91,97,90.43]);
  assert.deepEqual(chart[4],[.00047,.00064,.00258,.00288]);
  assert.deepEqual(chart[5],[.00184,-.01183,-.04656]);
});

test('the last 0.1bb still belongs to BTN after BB pushes',()=>{
  const id='br-t11618-BTN-R11p9-F-R12',n=nodes[id];
  assert.ok(lesson('tenth').nodeIds.includes(id));
  assert.equal(n.actor,'BTN');
  assert.equal(n.pot,25.4);
  assert.deepEqual(n.actions.map(a=>[a.code,a.freq]),[['F',0],['C',1]]);
  assert.equal(gap(id,'AJo','C','F'),6.74523);
  assert.equal(n.hands.AJo.reach,5.1);
  assert.equal(Object.keys(n.hands).length,40);
  assert.ok(Object.keys(n.hands).every(h=>rate(id,'C',h)===100));
});
