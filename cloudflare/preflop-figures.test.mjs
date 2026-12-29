import test from 'node:test';
import assert from 'node:assert/strict';
import * as values from './study/frequency.js';
import nodes from './study/data.js';
import {preflop} from './study/content/preflop/preflop.js';
import {blinds} from './study/content/preflop/blinds.js';
import {squeeze} from './study/content/preflop/squeeze.js';
import {edges} from './study/content/edges/edges.js';
import {denial} from './study/content/preflop/denial.js';

test('action EV follows the action code and subtracts the local fold offset at five-digit precision',()=>{
  assert.equal(values.handEV('d80-CO-SB-4','JTs','C'),-.028);
  assert.equal(values.gap('d80-CO-SB-4','JTs','C','F'),.007);
  assert.equal(values.gap('i15-BB-SB','QQ','R8','C'),-.18918);
  assert.equal(values.gap('p25-BB-LJ','96o','C','F'),.00002);
});

test('combo counts preserve prior reach and full action precision until the last step',()=>{
  assert.equal(values.handCombos('i15-SB','AA','R3.5'),.28);
  assert.equal(values.handCombos('bc30-C-R3.5','TT','RAI'),.02);
  assert.equal(values.handCombos('d80-CO-SB-4','JTs','C'),1.38);
});

test('a size outside the selected solver menu cannot turn into a zero EV',()=>{
  assert.throws(()=>values.gap('c30-BB-BTN','66','R7.5','C'),/R7.5/);
});

const lessons=[...preflop,...blinds,...squeeze,...edges,...denial];
function figure(id,section=1){
  const article=lessons.find(l=>l.id===id);
  const {chart,paragraphs}=article.sections[section];
  assert.ok(chart?.insight,id);
  assert.ok((chart.after??0)<paragraphs.length,id);
  return chart;
}

for(const [id,section,unit,expected]of [
  ['first-in',1,'bb',{UTG:0,HJ:.092,CO:.129,BTN:.298}],
  ['defend',1,'bb',{UTG:.287,HJ:.424,CO:.545,BTN:.773}],
  ['queen-nine',1,'bb',{CO:-.012,BTN:.164}],
  ['six-six',1,'bb',{'66 對 HJ':0,'66 對 CO':.004,'66 對 BTN':.118,'AA 對 BTN':-1.308}],
  ['free-flop',1,'bb',{'棄牌':0,'跟注':-.089,'加到 9bb':-.035,'全下':-.698}],
  ['icm-big-blind',1,'%',{'Chip EV 8.2bb':7,'ICM 7.5bb':12.6,'Chip EV 推':11.6,'ICM 推':6.1}],
  ['bounty-defense',1,' GTOW EV',{UTG:.00058,LJ:.00002,CO:.02475,BTN:.02622}],
  ['bounty-blinds',1,' GTOW EV',{'22':-.00187,'66':-.00133,'99':-.06624,TT:-.07499}],
  ['blind-entry',1,'bb',{'過牌':5.261,'加到 2.5bb':5.26,'加到 3.5bb':4.788,'全下':4.337}],
  ['blind-switch',1,'bb',{'22':.107,'66':-.147,A9o:0}],
  ['limp-back',1,'bb',{K8o:-.344,JTs:2.311,TT:8.831}],
  ['limp-shove',1,'%',{'對兩張高牌':50.7,'對較大對子':18.2,'對全部跟注':39}],
  ['limp-deep',1,'bb',{AA:.564,TT:-.001,JTs:-.154}],
  ['raise-call',1,'bb',{KJo:-.185,JTs:1.36,'66':10.889}],
  ['blind-pressure',0,' GTOW EV',{'AQo 對 8bb':.23433,'AQo 對推':-.69647,'TT 對推':2.61122}],
  ['blind-bounty',1,' GTOW EV',{'22':.00412,'33':.00108,'44':-.00227,'55':-.012,'66':.00102}],
  ['blind-deep',1,'bb',{TT:-.193,AQo:.01,AKo:1.251}],
  ['squeeze-trap',1,'bb',{'LJ 66':-.803,'HJ 66':-.003,'HJ 77':-.057,'HJ 88':-.001}],
  ['squeeze-kicker',1,'bb',{'50bb 單挑':.001,'50bb 擠壓':.071,'30bb 擠壓':.095,'20bb 擠壓':.035}],
  ['edge-connectors',1,' 組',{'76s':2.12,'87s':1.54,JTs:1.38}],
  ['edge-tenth',1,' GTOW EV',{'15bb':.07835,'33.9bb':.07782,'34bb':.07795}],
  ['edge-queens',0,' 組',{AA:.28,KK:2.11,KJo:1.1}],
  ['edge-cover',0,'%',{HJ:79.7,CO:25.6,BTN:0}],
  ['edge-ace-king',1,' GTOW EV',{UTG:-.07089,'UTG+1':.06201,LJ:.04771,HJ:.04815}],
  ['deny-ten',2,'%',{'TT 擋棄牌':11,'TT 擋跟注':6.4,'AQo 擋棄牌':12.6,'AQo 擋跟注':18.9}],
  ['deny-six',2,'%',{'66 對 UTG':45.7,'66 對 CO':43,'TT 對 UTG':35,'TT 對 CO':30.4}],
  ['deny-limp',2,' 組',{'22':6,'66':3.17,TT:.02}],
  ['deny-squeeze',2,' 組',{'CO 遇 A5s':16,'CO 遇 66':0,'BTN 遇 A5s':12.44,'BTN 遇 66':4.1}],
]){
  test(id+' keeps the added comparison on the intended line, baseline and unit',()=>{
    const chart=figure(id,section);
    assert.equal(chart.unit,unit);
    assert.deepEqual(Object.fromEntries(chart.rows),expected);
  });
}

test('at 10bb the SB is dead money only when BTN shoves',()=>{
  const {rows}=figure('call-ten');
  assert.deepEqual(rows.map(r=>r[1]),[41.9,50.2,42.9,56.7]);
  for(const [i,seat]of ['BTN','SB'].entries()){
    const n=nodes['c10-BB-'+seat];
    const recovered=rows[2*i+1][1]/100*(n.pot+9)-9;
    assert.ok(Math.abs(recovered-n.hands.KJo.ev[1])<.011);
  }
});

test('a zero-equity shove risks only the uncommitted stack and the third row is an observed fold rate',()=>{
  const {rows}=figure('limp-shove',0);
  assert.deepEqual(rows.map(r=>r[1]),[92.2,84.1,68.9]);
});
