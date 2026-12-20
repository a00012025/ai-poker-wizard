import test from 'node:test';
import assert from 'node:assert/strict';
import {jamLessons} from './study/jam-lessons.js';
import {readJam} from './study/jam-pressure.js';
import {pairIds} from './study/preflop-index.js';
import {classes} from './study/hand-classes.js';
import nodes from './study/data.js';
import {opposition} from './study/opposition.js';
const lesson=slug=>jamLessons.find(l=>l.id==='jam-'+slug);
const rows=(slug,i)=>lesson(slug).sections[i].chart.rows.map(r=>r[1]);
const node=(d,o,s,k='2')=>nodes[pairIds(d,o,s,k)[0]];
const f=(n,c,h)=>n.hands[h].freq[n.actions.findIndex(a=>a.code===c)];
const call=n=>n.ev[1]-n.ev[0];
const round=(v,i=2)=>+v.toFixed(i);

test('every lesson opens at the exact opener holding under discussion, with two decisions',()=>{
  assert.equal(jamLessons.length,6);
  for(const lesson of jamLessons){
    const scene=readJam(lesson.jamStudy.split('/'));
    assert.equal(scene.hero,lesson.focus);
    assert.ok(lesson.nodeIds.includes(scene.link.id));
    assert.ok(lesson.nodeIds.includes(scene.link.reply));
    assert.deepEqual(lesson.sections.map(s=>s.chart.rows.length>1),[true,true,true,true]);
    for(const id of lesson.nodeIds)assert.ok(nodes[id],id);
  }
});

test('the two sides of the trap do not include QJs when BTN jams',()=>{
  const n=node(30,'CO','BTN');
  const actual=classes.filter(h=>f(n,'RAI',h)>0).sort();
  assert.deepEqual(actual,['88','99','AKo','AQo','JTs','KJs','KQo','KTs','QTs']);
  assert.deepEqual(rows('jack',0),[100,62.5,100,60.5,84]);
  assert.deepEqual(rows('jack',1),[7.56,5.45,1.65,3]);
  assert.deepEqual(rows('jack',2),[44.64,44.72,56.73,40.88]);
  assert.deepEqual(rows('jack',3),[-.005,-.005,1.819]);
  assert.equal(f(n,'C','QJs'),1);
  const answer=node(30,'CO','BTN','3jam');
  assert.deepEqual(['AJo','ATo','AJs'].map(h=>round(call(answer.hands[h]),3)),rows('jack',3));
});
test('the two seats continue nearly as often but split their ranges differently',()=>{
  assert.deepEqual(rows('seats',0),[20.8,12.66,2.77,8.09,2.95,6.7]);
  assert.deepEqual(rows('seats',1),[100,100,0,100,31,28]);
  assert.deepEqual(rows('seats',2),[.736,.73,.515,.577,1.006,1.006]);
  const n=node(30,'CO','BTN','3jam');
  assert.deepEqual(['QJs','JTs','KJs'].map(h=>round(100*opposition(n,h).find(a=>a.code==='C').eq)),[37.35,37.56,38.39]);
  assert.deepEqual(rows('seats',3),[-.005,2.127]);
});
test('the jack moves across the boundary while the hijack breaks the shove trend',()=>{
  assert.deepEqual(rows('opener',0),[2.31,4.35,6.95,6.7,11.51]);
  assert.deepEqual(rows('opener',1),[0,44.8,98.6,100,100]);
  assert.deepEqual(rows('opener',2),[-1.873,-.001,1.793,2.127,6.408]);
  const n=node(30,'LJ','SB','3jam');
  assert.deepEqual(['AJo','ATs','KJs','77'].map(h=>round(call(n.hands[h]),3)),rows('opener',3));
});
test('the boundary moves with depth and 35bb is an extremely low-probability branch',()=>{
  const a=node(20,'CO','BTN'),b=node(25,'CO','BTN');
  assert.equal(a.actions.filter(a=>a.code.startsWith('R')&&!a.jam).length,0);
  assert.ok(b.actions.some(a=>a.code==='R5.6'));
  assert.deepEqual(rows('depth',0),[12.22,7.39,2.95,.02]);
  assert.deepEqual(rows('depth',1),[100,76,0,100,75.5,0]);
  assert.deepEqual(rows('depth',2),[42.35,43.62,44.64]);
  assert.deepEqual(rows('depth',3),[2.694,1.318,-.005]);
});
test('a fold in the prior history and a hand that never took the open cannot be priced as a fold',()=>{
  assert.equal(f(nodes['c14-CO'],'RAI','AJo'),1);
  assert.equal(readJam('jam/14/CO/BTN/AJo'.split('/')),null);
  assert.deepEqual(rows('prior',0),[100,100,50,0]);
  assert.deepEqual(rows('prior',1),[0,100,100,100]);
  assert.deepEqual(rows('prior',2),[100,100,84,100,100]);
  assert.deepEqual(rows('prior',3),[3.471,2.694,1.318]);
});
test('55 does not interpolate between 44 and 66 and the EV gaps are small',()=>{
  const b=node(30,'CO','SB','3jam'),d=node(30,'CO','SB');
  assert.deepEqual(rows('fives',0),[15.5,57.5,86.5,0,100,100]);
  assert.deepEqual(rows('fives',1),[38.72,40.11,42.99]);
  assert.deepEqual(rows('fives',2),[0,100,100]);
  assert.deepEqual(rows('fives',3),[.573,.573,.57]);
  assert.deepEqual(['44','55','66'].map(h=>round(100*opposition(b,h).find(g=>g.code==='C').eq)),rows('fives',1));
  assert.equal(f(d,'R7.5','55'),.345);
});
