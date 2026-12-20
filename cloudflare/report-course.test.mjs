import {test} from 'node:test';
import assert from 'node:assert/strict';
import {reportCourse} from './study/content/flop/report-course.js';
import {pathFor} from './study/links.js';
import {families} from './study/flops.js';
import matches from './study/matchups.json' with {type:'json'};
import samples from './study/flops-data.json' with {type:'json'};
import nodes from './study/data.js';

const lesson=id=>reportCourse.find(l=>l.id==='report-'+id);
const chart=(id,index)=>lesson(id).sections[index].chart;
const values=(id,index)=>chart(id,index).rows.map(r=>r[1]);
const round=n=>+n.toFixed(2);

test('each comparison opens the actual preflop caller and the intended side of the flop report',()=>{
  const cases=[
    ['first-size',20,'SRP','UTG','BB','ip','aceDry',99.89],
    ['low-pair',80,'SRP','LJ','SB','ip','pairLow',75.45],
    ['weights',50,'3bet','UTG','BB','oop','broad',90.92],
    ['bvb',30,'3bet','SB','BB','oop','aceDry',23.22],
    ['sb-three',30,'3bet','CO','SB','oop','jack',55.05],
    ['four-open',80,'4bet','UTG','HJ','oop','aceWet',74.35],
    ['four-lead',80,'4bet','LJ','SB','oop','jack',33.49]
  ];
  assert.equal(reportCourse.length,cases.length);
  for(const [id,depth,pot,opener,defender,role,family,rate] of cases){
    const l=lesson(id);
    assert.deepEqual(l.matchup,{depth,pot,opener,defender,role,family});
    const m=matches.find(m=>m.depth===depth&&m.pot===pot&&m.opener===opener&&m.defender===defender);
    assert.equal(m[role].groups[family].bet,rate,id);
    assert.equal(l.nodeIds[0],pathFor(m),id);
    assert.ok(nodes[l.nodeIds[0]].hands[l.focus],id);
    for(const n of l.nodeIds)assert.equal(nodes[n].mode,'ChipEV',n);
  }
});

test('the size breakdown uses the entire range, separates checking and keeps the threshold at 40% pot',()=>{
  for(const [id,section,small,large,total] of [
    ['first-size',1,[28.41,55.24],[71.48,44.37],[99.89,99.61]],
    ['low-pair',2,[41.65,56.83],[33.8,0.6],[75.45,57.43]],
    ['weights',2,[62.74,14.69],[28.18,40.36],[90.92,55.05]],
    ['sb-three',1,[46.86,25.05],[8.19,53.49],[55.05,78.54]],
    ['four-open',1,[70.38,71.16],[3.97,22.26],[74.35,93.42]],
    ['four-lead',2,[22,7.82],[10.29,10.41],[32.29,18.23]]
  ]){
    const row=values(id,section);
    assert.deepEqual(row,[...small,...large],id);
    assert.deepEqual([round(row[0]+row[2]),round(row[1]+row[3])],total,id);
    assert.equal(chart(id,section).colors,'raise');
  }
});

test('the 50bb BB reversal counts physical flops, without weighting families equally or counting overlaps',()=>{
  const pair=['UTG','BTN'].map(opener=>matches.find(m=>m.depth===50&&m.pot==='3bet'&&m.defender==='BB'&&m.opener===opener).oop.groups);
  const groups=samples['30-BTN-ip'].groups;
  const ids=Object.keys(families);
  assert.equal(ids.reduce((n,key)=>n+groups[key].count,0),22100);
  assert.equal(ids.filter(k=>pair[1][k].bet>pair[0][k].bet).length,9);
  const weighted=k=>(pair[1][k].bet-pair[0][k].bet)*groups[k].count/22100;
  assert.equal(round(ids.reduce((s,k)=>s+weighted(k),0)),-3.35);
  assert.deepEqual(values('weights',1),['broad','jack','small','trips'].map(k=>round(weighted(k))));
  assert.deepEqual(values('weights',1),[-6.82,-3.85,2.82,0.08]);
});

test('blind battle separates leading, betting when checked to, and the composition of each preflop branch',()=>{
  assert.deepEqual(values('bvb',0),[23.22,0.01]);
  assert.deepEqual(values('bvb',1),[98.77,97.59,98.06,96.14]);
  assert.deepEqual(values('bvb',2),[0,6,6,1.42]);
  assert.deepEqual(chart('bvb',2).colors,['raise','raise','call','call']);
});

test('preflop hand weights include previous decisions, even when the last call frequency is 100%',()=>{
  assert.deepEqual(values('four-open',2),[0.66,2.28,4.32,5.76]);
  assert.deepEqual(values('four-open',3),[4.03,2.64,0.02,1.12]);
  assert.deepEqual(values('four-lead',1),[4.38,1.33,2.5,3.9]);
});

test('the exact 765 example keeps its own hand weights separate from the all-straights family mean',()=>{
  const n=nodes['f80-lj-sb-7d6c5c'];
  const rows=values('four-lead',3);
  assert.equal(n.actions[0].code,'X');
  assert.deepEqual(rows,['76s','QQ','98s','AKo'].map(h=>round(100*(1-n.hands[h].freq[0]))));
  assert.ok(lesson('four-lead').nodeIds.includes('f80-lj-sb-7d6c5c'));
});
