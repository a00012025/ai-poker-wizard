import test from 'node:test';
import assert from 'node:assert/strict';
import {ringThreeGroups} from './study/content/flop/ring-three-groups.js';
import {riverData} from './study/river-study.js';

const lessons=ringThreeGroups.flatMap(g=>g.list);
const deep=opener=>lessons.find(({matchup:m})=>m.depth===60&&m.opener===opener&&m.defender==='BB');
const values=(l,i)=>l.sections.at(i).chart.rows.map(r=>r[1]);

test('UTG nines on AA9, the king completes more Ax boats and the turn shove price flips with smaller aces',()=>{
  const l=deep('UTG');
  assert.ok(l);
  assert.deepEqual(values(l,3),[77.07,53.54,76.14,83.61]);
  assert.deepEqual(values(l,-2),[2.02,17.53,33.34,38.31,41.83]);
  const {games}=riverData(l.sections.at(-1).riverStudy);
  assert.deepEqual(games[0].map(g=>g.filter(r=>r[1]===1).length),[1,1,37,0]);
  assert.deepEqual(games[0].map(g=>g.find(r=>r[0]==='9d')[1]),[1,1,1,-1]);
});

test('UTG+1 on AA4, adding heart draws to a half-pot bet helps KQ but not 87, only one smaller flush survives',()=>{
  const l=deep('UTG+1');
  assert.ok(l);
  assert.deepEqual(values(l,2),[24.82,33.96,23.03,23.06]);
  assert.deepEqual(values(l,3),[3.105,2.15,4.46,2.66]);
  assert.deepEqual(values(l,-2),[100,11.09]);
  const {games}=riverData(l.sections.at(-1).riverStudy);
  assert.deepEqual(games.map(group=>group.map(g=>g.filter(r=>r[1]===1).length)),[[1,35,1,1],[0,34,0,0]]);
  assert.deepEqual(games[0].map(g=>g.find(r=>r[0]==='Th')[1]),[1,1,1,1]);
});

test('LJ on KK4, adding ace-high bluffs separates A4s from A5s and the ace river still costs A5 the pot',()=>{
  const l=deep('LJ');
  assert.ok(l);
  assert.deepEqual(values(l,1),[2.9,50.61,1.47,63,72.92,45.94]);
  assert.deepEqual(values(l,2),[11.36,34.77,45.39,8.45,14.8,30.41]);
  assert.deepEqual(values(l,-2),[53.38,69.22,77.08,4.44,19.59,35.4]);
  const {games}=riverData(l.sections.at(-1).riverStudy);
  assert.deepEqual(games.map(group=>group[0].find(r=>r[0]==='Ad')[1]),[1,-1]);
  assert.deepEqual(games[1][0].filter(r=>r[1]===0).length,36);
});

test('CO on KKQ, nine of hearts is a better turn for JT than ace of hearts and retains an out against quads',()=>{
  const l=deep('CO');
  assert.ok(l);
  assert.deepEqual(values(l,1),[0,5.975,2,8,2.55,1.59]);
  assert.deepEqual(values(l,-3),[6.55,15.55,10.08,15.55,9.815]);
  assert.deepEqual(values(l,-2),[22.14,51,66.44,49.29,64.47]);
  const {games}=riverData(l.sections.at(-1).riverStudy);
  assert.deepEqual(games[0][0].filter(r=>r[1]===1).map(r=>r[0]),['8h']);
  assert.deepEqual(games.map(g=>g[2].find(r=>r[0]==='Kh')[1]),[1,-1]);
});

test('BTN K6s on KK66, all kings alone leave the new bet short of half until smaller boats call',()=>{
  const l=deep('BTN');
  assert.ok(l);
  assert.deepEqual(values(l,1),[5.97,55.44,3.31,27.95,68.81,19.24]);
  assert.deepEqual(values(l,-3),[9.908,.51,1.596]);
  assert.deepEqual(values(l,-2),[48.28,49.66,50.97,52.21]);
  const {games}=riverData(l.sections.at(-1).riverStudy);
  assert.deepEqual(games[0].map(rs=>rs.filter(r=>r[1]===0).length),[40,43,44,0]);
  assert.deepEqual(games[0].map(rs=>rs.find(r=>r[0]==='Ah')[1]),[-1,0,0,1]);
});
