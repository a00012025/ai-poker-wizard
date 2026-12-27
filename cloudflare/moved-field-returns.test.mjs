import test from 'node:test';
import assert from 'node:assert/strict';
import nodes from './study/data.js';
import {movedFieldTopics} from './study/content/preflop/moved-field-topics.js';
import {lessonStudy} from './study/lesson-study.js';
import {handClass} from './study/hand-classes.js';
import {jamShiftData} from './study/jam-shift-study.js';
import {shiftRows,initialRate} from './study/jam-shift-display.js';

function inspect(id,lead,hero,others){
  const lesson=movedFieldTopics.flatMap(t=>t.list).find(l=>l.id===id);
  assert.ok(lesson,id);
  const {nodeIds,holding,examples}=lessonStudy(lesson).controls;
  assert.equal(nodeIds[0],lead);
  assert.equal(handClass(holding),hero);
  for(const key of others)assert.ok(nodeIds.includes(key),key);
  for(const [i,key] of nodeIds.entries()){
    const n=nodes[key];
    assert.equal(n.mode,'ChipEV');
    assert.ok(n.stacks.every(d=>d===nodes[lead].depth));
    assert.ok(n.hands[examples[i]]?.reach>0,key+' '+examples[i]);
  }
  return lesson.sections.map(s=>{
    if(s.chart)return s.chart.rows.map(r=>r[1]);
    const {reader}=jamShiftData(s.jamShift),first=reader.hands[0];
    return shiftRows(reader,first,initialRate(first)).map(r=>+(r.eq*100).toFixed(2));
  });
}

const closed=seats=>seats.flatMap(s=>['BTN','BB'].map(x=>'d20-'+s+'-'+x+'-3jam'));
test('equal 18bb calls close for different pots and removing the button AKo moves 88 and KQs opposite ways',()=>{
  const ids=closed(['UTG','UTG+1']);
  const r=inspect('jam-early-two-pots',ids[0],'88',ids.slice(1));
  assert.deepEqual(r[0],[42.35,43.37]);
  assert.deepEqual(r[1],[.602,1.595,.204,-.007]);
  assert.deepEqual(r[2],[43.77,47.22,42.83,43.36]);
  assert.deepEqual(r[3],[.39,22.05,9.3,21.72]);
  assert.deepEqual(r[4],[80.96,49.43,51.16,70.78,55.24,29.76]);
  assert.deepEqual(r[5],[46.01,42.48]);
  assert.deepEqual(r[6],[42.06,44.76]);
  assert.deepEqual(r[7],[44.74,47.31,43.12,43.37]);
  assert.deepEqual(r[8],[1.015,1.633,.325,-.001]);
});

test('the split LJ calls have the same rounded EV and the HJ ace improves when BB includes A7o',()=>{
  const ids=closed(['LJ','HJ']);
  const r=inspect('jam-early-jack-price',ids[0],'AJo',ids.slice(1));
  assert.deepEqual(r[0],[74.5,52.5,100,100]);
  assert.deepEqual(r[1],[0,0,1.563,1.121]);
  assert.deepEqual(r[2],[42.35,43.37,46.03,46.07]);
  assert.deepEqual(r[3],[87.1,24,104.59,23.49,112.37,23.99,131.65,23.88]);
  assert.deepEqual(r[4],[3.15,6.06,9.25,11.36]);
  assert.deepEqual(r[5],[43.82,44.95]);
  assert.deepEqual(r[6],[0,.241,0,.859,1.563,1.257,1.121,1.172]);
  assert.deepEqual(r[7],[2.467,.913,3.263,.599,3.673,1.246,4.124,.755]);
});

const first=['UTG+1','LJ','HJ'],back=first.map(s=>'fu-7979-'+s+'-back');
const blind=first.map(s=>'od-7979-'+s+'-SB');
test('AQo calls or pushes over a 6.5bb small blind 3bet, while the same suited ranks prefer a call',()=>{
  const r=inspect('moved-field-queen-back',back[0],'AQo',[...back.slice(1),...blind]);
  assert.deepEqual(r[0],[53.91,.19,45.9,22.56,.02,77.42,.04,.08,99.88]);
  assert.deepEqual(r[1],[282.07,38.33,325.06,47.94,385.76,56.56]);
  assert.deepEqual(r[2],[6.75,2.32,7.51,3.29,8.5,4.16]);
  assert.deepEqual(r[3],[17.58,17.58,18.91,18.91,19.21,19.21]);
  assert.deepEqual(r[4],[51.08,53.53,52.65,54.97,54.5,56.65]);
  assert.deepEqual(r[5],[1.93795,1.93842,2.77784,2.77671,3.79388,3.93325]);
  assert.deepEqual(r[6],[.00047,-.34422,-.00113,-.28448,.13937,-.13451]);
  assert.deepEqual(r[7],[49.04,57.44,54.03,61.81,60.08,67.34]);
  assert.deepEqual(r[8],[-.38353,-.10814,-.00509]);
});

test('55 and 77 can realize value on misses, and a 30bb 3bet leaves at most 23.5bb more to win',()=>{
  const r=inspect('moved-field-five-back',back[2],'55',[...back.slice(0,2),...blind]);
  assert.deepEqual(r[0],[41.06,95.88,100]);
  assert.deepEqual(r[1],[-.00254,-.53568,.00211,-.26018,.20689,-.00597]);
  assert.deepEqual(r[2],[40.95,42.56,41.65,43.27,42.31,44.64]);
  assert.deepEqual(r[3],[12.23,6.25,0]);
  assert.deepEqual(r[4],[12.13,12.14,12.13,12.16,12.13,12.14]);
  assert.deepEqual(r[5],[.171,.175,.168,.183,.168,.173]);
  assert.deepEqual(r[6],[.20927,.35537,.74715]);
  assert.deepEqual(r[7],[18.73,81.78,19.04,18.17,55.25,56.62]);
  assert.deepEqual(r[8],[0,0,0,0,0,27.96]);
});

const reply=first.map(s=>'response-7979-SB-'+s);
test('6.5bb 3bet followed by the opener jam uses only the surviving small-blind hands and keeps the two-player estimate separate',()=>{
  const r=inspect('moved-field-queen-return',back[2],'AQo',[...back.slice(0,2),...reply,...blind]);
  assert.deepEqual(r[0],[0,1.974,4.928]);
  assert.deepEqual(r[1],[6.794,4.417,2.775]);
  assert.deepEqual(r[2],[49.433,39.394,50.433,39.394]);
  assert.deepEqual(r[3],[46.97,46.6,46.25,45.76,44.35,43.86]);
  assert.deepEqual(r[4],[35.27,38.81,38.06,41.46,42.17,45.23]);
  assert.deepEqual(r[5],[48.52,50.49,48.17,49.86,45.73,47.55]);
  assert.deepEqual(r[6],[3.623,3.93325,3.79388,4.628,4.87899,5.0135]);
  assert.deepEqual(r[7],[1.337,1.59387,1.59896,1.31,.73272,.74715]);
});

test('23.5bb call facing the original raiser uses the callers actual 3bet reach, then removes one opposing jam at a time',()=>{
  for(const [i,id] of reply.entries()){
    const n=nodes[id];
    assert.equal(n.actor,'SB');
    assert.equal(n.parent,back[i]);
    assert.equal(n.pot,38.5);
    assert.equal(n.line[0],nodes[back[i]].line[0]+'-RAI');
  }
  const r=inspect('moved-field-catch-seven',reply[0],'AJo',[...reply.slice(1),...back,...blind]);
  assert.deepEqual(r[0],[0,100,45.05,100,100,100]);
  assert.deepEqual(r[1],[7.338,.869,5.843,.79,6.571,2.252]);
  assert.deepEqual(r[2],[-.67911,1.82479,-.0229,1.52397,.74931,2.56892]);
  assert.deepEqual(r[3],[36.4,41.7,37.28,41.24,38.44,43.38]);
  assert.deepEqual(r[4],[40.78,35.66]);
  assert.deepEqual(r[5],[37.06,42.81]);
  assert.deepEqual(r[6],[.4188,.4672,.0416]);
  assert.deepEqual(r[7],[-.2397,.30212,.79824]);
  const lesson=movedFieldTopics.flatMap(t=>t.list).find(l=>l.id==='moved-field-catch-seven');
  const {reader}=jamShiftData(lesson.sections.find(s=>s.jamShift).jamShift);
  const swap=shiftRows(reader,reader.hands.find(h=>h.hand==='QQ'),0);
  assert.deepEqual(swap.map(row=>[row.hand,+(row.eq*100).toFixed(2)]),[['AJo',37.48],['77',44.01]]);
  for(const row of swap)assert.ok(lesson.resolution.includes((row.eq*100).toFixed(2)+'%'));
});
