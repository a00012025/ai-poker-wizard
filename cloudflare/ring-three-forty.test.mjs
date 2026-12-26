import test from 'node:test';
import assert from 'node:assert/strict';
import {ringThreeGroups} from './study/content/flop/ring-three-groups.js';
import {chartColor} from './study/chart-color.js';
import {actionColors} from './study/action-colors.js';
import {riverData} from './study/river-study.js';

const lessons=ringThreeGroups.flatMap(g=>g.list);
const spot=opener=>lessons.find(({matchup:m})=>m.depth===40&&m.opener===opener&&m.defender==='BB');
const values=(l,i)=>l.sections.at(i).chart.rows.map(r=>r[1]);
const colors=(l,i)=>{
  const chart=l.sections.at(i).chart;
  return chart.rows.map((_,idx)=>chartColor(chart,idx));
};

test('UTG 35 to 40bb: distinguish folds and shoves, and award Qd to the diamond royal only',()=>{
  const l=spot('UTG');
  assert.ok(l);
  assert.deepEqual(values(l,0),[69.5,30.5,20,80,76.5,23.5,8.5,91.5]);
  const {fold,call,jam}=actionColors;
  assert.deepEqual(colors(l,0),[fold,call,call,jam,fold,call,call,jam]);
  assert.deepEqual(values(l,1),[5.745,6.6,5.115,6.255]);
  assert.deepEqual(values(l,3),[15.65,37.58,29.65,15.63,37.42,31.66]);
  const {games}=riverData(l.sections.at(-1).riverStudy);
  assert.deepEqual(games.map(g=>g[0].find(r=>r[0]==='Qd')[1]),[1,-1]);
});

test('UTG+1 small pairs vs the blind on 653, a heart five gives 98s a straight flush instead of losing to a full house',()=>{
  const l=spot('UTG+1');
  assert.ok(l);
  const {call,raise,fold}=actionColors;
  assert.deepEqual(values(l,0),[99.5,.5,85.4,14.6]);
  assert.deepEqual(colors(l,0),[call,raise,call,raise]);
  assert.deepEqual(values(l,1),[100,0,68,32,63.8,36.2,42.2,57.8]);
  assert.deepEqual(colors(l,1),[fold,call,fold,call,fold,call,fold,call]);
  assert.deepEqual(values(l,-2),[23.84,21.36,27.31,24.71]);
  const {games}=riverData(l.sections.at(-1).riverStudy);
  assert.deepEqual(games.map(g=>g.map(rs=>rs.find(r=>r[0]==='5h')[1])),[[1,1,1,1],[-1,-1,-1,1]]);
});

test('LJ on 6435: 87s has disappeared at 40bb but Kd7d can still freeroll the blind’s 77',()=>{
  const l=spot('LJ');
  assert.ok(l);
  const {call,fold,jam}=actionColors;
  assert.deepEqual(values(l,0),[86,14,71.5,28.5,100,0,100,0]);
  assert.deepEqual(colors(l,0),[fold,call,call,jam,fold,call,call,jam]);
  assert.deepEqual(values(l,3),[.28,1,1.67,0,1,1.44]);
  assert.deepEqual(values(l,-1),[95.45,97.73,39.77,75]);
  const {games}=riverData(l.sections.at(-1).riverStudy);
  assert.deepEqual(games[0].map(rs=>rs.find(r=>r[0]==='7h')[1]),[-1,0,0,0]);
  assert.deepEqual(games[0][2].filter(r=>r[1]===1),[]);
});

test('CO on 986: the ten of hearts blocks more flushes, but the jack of hearts can still beat one',()=>{
  const l=spot('CO');
  assert.ok(l);
  const {call,raise}=actionColors;
  assert.deepEqual(values(l,0),[57,43,98.6,1.4,100,0,79,21]);
  assert.deepEqual(colors(l,0),Array(4).fill([call,raise]).flat());
  assert.deepEqual(values(l,3),[10.762,10.064,9.656,8.741]);
  assert.deepEqual(values(l,-2),[1.27,0,1.41,0]);
  const {games}=riverData(l.sections.at(-1).riverStudy);
  assert.deepEqual(games.map(g=>g.map(rs=>rs.filter(r=>r[1]===1).length)),[[6,0,0,34],[0,0,0,34]]);
  assert.equal(games[0][0].find(r=>r[0]==='7h')[1],-1);
});

test('BTN on 9766: the spade seven removes the only remaining 76s, without blocking 66 or T8s',()=>{
  const l=spot('BTN');
  assert.ok(l);
  const {fold,call,jam}=actionColors;
  assert.deepEqual(values(l,0),[100,0,92,8]);
  assert.deepEqual(values(l,1),[55,45,100,0,0,100,68,32]);
  assert.deepEqual(colors(l,1),[fold,call,call,jam,fold,call,call,jam]);
  assert.deepEqual(values(l,3),[1,0,2,.68,2,1,3,.68]);
  assert.deepEqual(values(l,4),[78.16,70.16,78.28,69.86]);
  const {games}=riverData(l.sections.at(-1).riverStudy);
  assert.deepEqual(games[0].map(rs=>rs.find(r=>r[0]==='6d')[1]),[-1,-1,-1,1]);
});
