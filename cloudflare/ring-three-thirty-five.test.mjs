import test from 'node:test';
import assert from 'node:assert/strict';
import {ringThreeGroups} from './study/content/flop/ring-three-groups.js';
import {riverData} from './study/river-study.js';

const lessons=ringThreeGroups.flatMap(g=>g.list);
const spot=opener=>lessons.find(({matchup:m})=>m.depth===35&&m.opener===opener&&m.defender==='BB');
const values=(l,i)=>l.sections.at(i).chart.rows.map(r=>r[1]);

test('UTG on 753, the ace of hearts makes a narrow call against flushes that crosses zero around 3.5bb',()=>{
  const l=spot('UTG');
  assert.ok(l);
  assert.deepEqual(values(l,0),[1,0,8.85,4.125]);
  assert.deepEqual(values(l,2),[8.85,4.885,4.125,4.125]);
  assert.deepEqual(values(l,3),[31.75,35.47,33.45,2.43,12.34,5.58]);
  assert.deepEqual(values(l,-2),[32.45,31.75,31.05]);
  const {games}=riverData(l.sections.at(-1).riverStudy);
  assert.deepEqual(games[0].map(g=>g.filter(r=>r[1]===1).length),[42,43,0,33]);
  assert.deepEqual(games[0].map(g=>g.find(r=>r[0]==='9h')[1]),[-1,1,-1,1]);
});

test('UTG+1 on T98, adding three sets ranks JJ with a heart above AA, while one J of hearts removes a straight flush',()=>{
  const l=spot('UTG+1');
  assert.ok(l);
  assert.deepEqual(values(l,2),[5.057,.8,.8,3.057,0,1.6]);
  assert.deepEqual(values(l,-2),[27.74,32.68,16.49,33.35,20.34,39.49]);
  const {games}=riverData(l.sections.at(-1).riverStudy);
  assert.deepEqual(games[0].slice(0,2).map(rs=>rs.filter(r=>r[1]===1).map(r=>r[0])),[['7h'],['Qh']]);
  assert.deepEqual(games[0].map(g=>g.filter(r=>r[1]===1).length),[1,1,10,16]);
  assert.equal(games[0][3].find(r=>r[0]==='2h')[1],-1);
});

test('LJ on A83, the heart king removes all higher draws and adding A8s changes a close shove decision',()=>{
  const l=spot('LJ');
  assert.ok(l);
  assert.deepEqual(values(l,0),[0,5.535,1.68,7.85,5.64,3]);
  assert.deepEqual(values(l,2),[0,3.69,3.165,1.47]);
  assert.deepEqual(values(l,-2),[31.66,31.04,33.05,11.98,22.22,26.08]);
  const {games}=riverData(l.sections.at(-1).riverStudy);
  assert.deepEqual(games.map(group=>group.map(rs=>rs.filter(r=>r[1]===1).length)),[[10,11,4,0],[9,11,4,0]]);
  assert.deepEqual(games.map(group=>group[0].find(r=>r[0]==='Kc')[1]),[1,-1]);
});

test('HJ on K98, the smaller made flush can call against 99, 88 and the nut flush while JT cannot',()=>{
  const l=spot('HJ');
  assert.ok(l);
  assert.deepEqual(values(l,0),[1,3,.216,.474]);
  assert.deepEqual(values(l,-2),[4.44,30.22,54.11,8.69,32.67,54.9]);
  const {games}=riverData(l.sections.at(-1).riverStudy);
  assert.deepEqual(games[0].slice(0,2).map(g=>g.filter(r=>r[1]===-1).map(r=>r[0]).sort()),[['7h'],['5h','Th']]);
  assert.equal(games[0][2].find(r=>r[0]==='2h')[1],-1);
});

test('BTN on KJ5, ace of hearts wins the range comparison but loses one winning river against T9',()=>{
  const l=spot('BTN');
  assert.ok(l);
  assert.deepEqual(values(l,1),[68.06,59.37,9.31,5.36,98.83,98.81]);
  assert.deepEqual(values(l,2),[14.485,11.265,7.18]);
  assert.deepEqual(values(l,-2),[27,29.78,36.92,10.18,16.31,28.03]);
  const {games}=riverData(l.sections.at(-1).riverStudy);
  assert.deepEqual(games.map(group=>group.map(g=>g.filter(r=>r[1]===1).length)),[[6,7,40,34],[7,7,40,34]]);
  assert.deepEqual(games[0].slice(0,2).map(g=>g.find(r=>r[0]==='Qh')[1]),[-1,1]);
});

test('on KJ5 hearts, AdQh can still beat Ah8h with just one of 990 runouts',()=>{
  const l=spot('BTN');
  const hands=l.sections.flatMap(s=>s.chart.rows).filter(([label])=>label.includes('A🔷Q❤️')&&label.includes('A❤️8❤️'));
  assert.deepEqual(hands.map(([,v])=>v),[0.1]);
});
