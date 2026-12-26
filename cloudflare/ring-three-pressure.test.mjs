import test from 'node:test';
import assert from 'node:assert/strict';
import {ringThreeGroups} from './study/content/flop/ring-three-groups.js';
import {riverData} from './study/river-study.js';

const cases=ringThreeGroups.flatMap(g=>g.list);
const lesson=(depth,seat)=>cases.find(({matchup:m})=>m.depth===depth&&m.opener===seat&&m.defender==='BB');
const values=(l,i)=>l.sections.at(i).chart.rows.map(row=>row[1]);

test('25bb BB on unpaired low boards keeps calls fixed at the flop before removing turn blockers',()=>{
  for(const [seat,expected] of [
    ['UTG',[57.6,18.39,54.39,8.32]],
    ['UTG+1',[67.31,56.82,53.12,46.29,60.57,65.87]],
    ['LJ',[55.63,25.78,59.5,23.23]]
  ]){
    const l=lesson(25,seat);
    assert.ok(l,seat);
    assert.deepEqual(values(l,-2),expected,seat);
  }
});

test('25bb holding the six of hearts can beat the ace flush once, taking it out removes that river',()=>{
  const l=lesson(25,'LJ');
  assert.ok(l);
  const {games}=riverData(l.sections.at(-1).riverStudy);
  assert.deepEqual(games.map(group=>group[0].filter(r=>r[1]>0).map(r=>r[0])),[['9h'],[]]);
});

test('25bb in position distinguishes an opportunity to act from a first bet per hundred deals',()=>{
  for(const [seat,opportunities,turn] of [
    ['HJ',[28.45,58.88,16.75,62.28,80.11,49.89],[3.41,0,96.59]],
    ['CO',[2.66,47.2,1.26,61,66.26,40.42],[50,39.77,75]],
    ['BTN',[3.64,43.1,1.57,39.03,57.39,22.4],[92.05,0,39.77,3.41]]
  ]){
    const l=lesson(25,seat);
    assert.ok(l,seat);
    assert.equal(l.matchup.role,'ip');
    assert.deepEqual(values(l,2),opportunities,seat);
    assert.deepEqual(values(l,-1),turn,seat);
  }
});

test('25bb SB top two on a diamond queen beats AA more often than QJ of hearts',()=>{
  const l=cases.find(({matchup:m})=>m.depth===25&&m.opener==='UTG'&&m.defender==='SB');
  assert.ok(l);
  assert.deepEqual(values(l,-2),[57.68,37.31,87.52,80.55]);
  assert.deepEqual(values(l,-1),[72.73,4.55,81.82]);
  const {games}=riverData(l.sections.at(-1).riverStudy);
  assert.deepEqual(games.map(g=>g[0].find(r=>r[0]==='6s')[1]),[1,-1]);
  assert.equal(games[0][2].find(r=>r[0]==='6s')[1],-1);
});

test('CO on A86 keeps the flop fixed across depths and AK changes sides of the all-in price',()=>{
  const l=lesson(17,'CO');
  assert.ok(l);
  assert.deepEqual(l.nodeIds.slice(2),lesson(25,'CO').nodeIds.slice(0,2));
  assert.deepEqual(l.nodeIds.map(id=>l.focusByNode?.[id]??l.focus),['A8s','AKs','A8s','AKs']);
  assert.deepEqual(values(l,1),[18.6,7.3,10.45,12.98]);
  assert.deepEqual(values(l,-2),[18.31,24.6]);
  assert.equal(values(l,3)[0],80.35);
  assert.deepEqual(values(l,-1),[90.91,6.82,0]);
});

test('BTN eights after a third-pot flop bet need nine outs at 17bb and twelve at 25bb',()=>{
  const l=lesson(17,'BTN');
  assert.ok(l);
  assert.deepEqual(l.nodeIds.slice(2),lesson(25,'BTN').nodeIds.slice(0,2));
  assert.deepEqual(values(l,1),[16.95,32.56,11.91,28.15]);
  assert.deepEqual(values(l,-2),[18.31,27.18]);
  const {games}=riverData(l.sections.at(-1).riverStudy);
  assert.deepEqual(games.map(g=>g.map(rs=>rs.filter(row=>row[1]===1).length)),[[17,8,0],[10,7,0]]);
  assert.equal(games[1][1].find(r=>r[0]==='8h')[1],-1);
});

test('17bb big blind on J52: AKs rarely takes this line, then ten winning rivers clear only one call price',()=>{
  const l=lesson(17,'UTG');
  assert.ok(l);
  assert.equal(l.matchup.role,'oop');
  assert.deepEqual(l.nodeIds.map(id=>l.focusByNode?.[id]??l.focus),['QJs','AKs','QJs','AKs']);
  assert.deepEqual(values(l,0),[.5,99.5,100,0]);
  assert.deepEqual(l.sections[0].chart.colors,['raise','jam','raise','jam']);
  assert.deepEqual(values(l,1),[11.17,44.86,8.4,31.42]);
  assert.deepEqual(values(l,-2),[20.66,23.3]);
  assert.deepEqual(values(l,-1),[22.73,11.36,22.73,9.09]);
  const {games}=riverData(l.sections.at(-1).riverStudy);
  assert.deepEqual(games.map(g=>g.map(rs=>rs.filter(row=>row[1]===1).length)),[[10,3,10,4],[18,12,18,10]]);
  assert.deepEqual(games.map(g=>g[1].find(r=>r[0]==='3h')[1]),[0,1]);
});

test('17bb small blind on 777: three shared eights leave AQ just short of the river price against 66',()=>{
  const l=cases.find(({matchup:m})=>m.depth===17&&m.opener==='UTG'&&m.defender==='SB');
  assert.ok(l);
  assert.equal(l.matchup.role,'oop');
  assert.deepEqual(l.nodeIds.map(id=>l.focusByNode?.[id]??l.focus),['66','AQs','66','AQs']);
  assert.deepEqual(values(l,0),[1,99,100,0]);
  assert.deepEqual(l.sections[0].chart.colors,['raise','jam','raise','jam']);
  assert.deepEqual(values(l,1),[28.48,49.09,35.86,44.35]);
  assert.deepEqual(values(l,-3),[19.91,24.04]);
  assert.deepEqual(values(l,-2),[15.09,31.62,12.22,25.24]);
  assert.deepEqual(values(l,-1),[19.32,15.91,1.14,87.5]);
  const {games}=riverData(l.sections.at(-1).riverStudy);
  assert.deepEqual(games[0].map(rs=>rs.find(r=>r[0]==='8s')[1]),[0,-1,-1,0]);
  assert.deepEqual(games[0].map(rs=>rs.find(r=>r[0]==='7s')[1]),[1,1,0,1]);
});
