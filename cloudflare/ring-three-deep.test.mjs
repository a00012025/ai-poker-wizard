import test from 'node:test';
import assert from 'node:assert/strict';
import {ringThreeGroups} from './study/content/flop/ring-three-groups.js';
import {riverData} from './study/river-study.js';

const lessons=ringThreeGroups.flatMap(g=>g.list);
const deep=opener=>lessons.find(({matchup:m})=>m.depth===100&&m.opener===opener&&m.defender==='BB');
const values=(l,i)=>l.sections.at(i).chart.rows.map(r=>r[1]);

test('UTG on A44, a king of hearts removes three flush draws but a queen of hearts still gives QQ a full house',()=>{
  const l=deep('UTG');
  assert.ok(l);
  assert.deepEqual(values(l,2),[5.033,3.108,.58,1.16,3.795,3.036]);
  assert.deepEqual(values(l,-3),[1.487,.54,2.027,1.236,.547,1.783]);
  assert.deepEqual(values(l,-2),[65.52,67.49,77.09,79.93]);
  const {games}=riverData(l.sections.at(-1).riverStudy);
  assert.deepEqual(games.map(group=>group.map(rs=>rs.filter(r=>r[1]===1).length)),[[12,2,11],[3,2,4]]);
  assert.deepEqual(games[0].map(rs=>rs.find(r=>r[0]==='4c')[1]),[0,-1,1]);
});

test('UTG+1 on Q222, one suit of jacks misses the shove price and two pass it',()=>{
  const l=deep('UTG+1');
  assert.ok(l);
  assert.deepEqual(values(l,1),[74.26,1.88,96.37,23.62]);
  assert.deepEqual(values(l,2),[3.27,3.27,3.78,1.89,3,1]);
  assert.deepEqual(values(l,-2),[31.62,35.55,39.03,49.66]);
  const {games}=riverData(l.sections.at(-1).riverStudy);
  assert.deepEqual(games[0].map(g=>g.find(r=>r[0]==='2s')[1]),[-1,0,1]);
  assert.deepEqual(games[0].map(rs=>rs.filter(r=>r[1]===0).length),[37,1,0]);
});

test('LJ on J335, the four of hearts beats KQ but loses to 76 and breaks a half-pot tie',()=>{
  const l=deep('LJ');
  assert.ok(l);
  assert.deepEqual(values(l,2),[5.155,11.635,1.9,.95,.69,.69]);
  assert.deepEqual(values(l,-3),[45.64,44.29,46.68,26.58]);
  assert.deepEqual(values(l,-2),[4.948,.411]);
  assert.deepEqual(values(l,-1),[25,25,25,22.73]);
  const {games}=riverData(l.sections.at(-1).riverStudy);
  assert.deepEqual(games[0].map(g=>g.find(r=>r[0]==='4h')[1]),[1,1,1,-1]);
  assert.deepEqual(games[1].map(g=>g.filter(r=>r[1]===1).length),[2,4,2,4]);
});

test('HJ on 822, 87 loses when called but gains against folds and an apparent 7h improvement is no good against 99',()=>{
  const l=deep('HJ');
  assert.ok(l);
  assert.deepEqual(values(l,3),[4.104,-2.257,1.847,3.074,-1.514,1.56]);
  assert.deepEqual(values(l,4),[11.13,33.95,40.72,24.86,46.79,51.69]);
  assert.deepEqual(values(l,5),[2.82,.94,5.64,2.82]);
  const {games}=riverData(l.sections.at(-1).riverStudy);
  assert.deepEqual(games[0].map(g=>g.find(r=>r[0]==='2h')[1]),[0,-1,-1,1]);
  assert.deepEqual(games[0][2].filter(r=>r[1]===1).map(r=>r[0]).sort(),['7c','7d','8c','8d']);
});

test('CO on T33, tens block most top pairs and the price comparison flips when Tx calls',()=>{
  const l=deep('CO');
  assert.ok(l);
  assert.deepEqual(values(l,2),[17.82,5.94,20.605,20.605,2.91,0]);
  assert.deepEqual(values(l,4),[1.505,1.409,1.966,3.881]);
  assert.deepEqual(values(l,-1),[2.27,2.27,97.73,93.18]);
  const {games}=riverData(l.sections.at(-1).riverStudy);
  assert.deepEqual(games[0].map(g=>g.find(r=>r[0]==='Jh')[1]),[-1,-1,-1,1]);
  assert.deepEqual(games[0].map(g=>g.find(r=>r[0]==='Td')[1]),[1,1,1,1]);
});
