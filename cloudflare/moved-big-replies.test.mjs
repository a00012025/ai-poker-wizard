import test from 'node:test';
import assert from 'node:assert/strict';
import {lessonStudy} from './study/lesson-study.js';
import {movedBigGroups} from './study/content/preflop/moved-big-lessons.js';
import nodes from './study/data.js';

function read(name,first,holding,extra=[]){
  const id='moved-big-'+name,l=movedBigGroups.flatMap(g=>g.list).find(a=>a.id===id);
  assert.ok(l,'Missing lesson '+id);
  const controls=lessonStudy(l).controls;
  assert.equal(controls.nodeIds[0],first);
  assert.equal(controls.holding,holding);
  assert.ok(nodes[first].hands[l.focus]);
  for(const id of extra)assert.ok(controls.nodeIds.includes(id),id);
  return l.sections.map(s=>s.chart);
}
const rows=(c,i)=>c[i].rows.map(r=>r[1]);
const early=['UTG+1-F-R2-F-F-F-F','LJ-F-F-R2-F-F-F','HJ-F-F-F-R2-F-F'].map(x=>'response-8026-'+x+'-RAI-RAI');
const late=['response-8026-CO-jam','response-8026-BTN-jam'];

test('KQs as the opener pays 13 for a main and a side pot, not BB’s 14, with distinct hurdles',()=>{
  const c=read('return-king',early[1],'KsQs',early);
  for(const i of early){
    assert.deepEqual([nodes[i].pot,nodes[i].actions.map(a=>a.code)],[28,['F','C']]);
  }
  assert.deepEqual(rows(c,0),[15-2,3*10+1,2*(15-10),35-15]);
  assert.deepEqual(rows(c,1),[29.14,28.59,29.63,0,99.95,100]);
  assert.deepEqual(rows(c,2),[24,15.22,24,20,24,32]);
  assert.deepEqual(rows(c,3),[38.03,38.46,39.86]);
  assert.deepEqual(rows(c,4),[29.67,29.53,29.08]);
  assert.deepEqual(rows(c,5),[-.10169,.0978,.66397,-1.54404,-1.26644,-.7055]);
  assert.deepEqual(rows(c,6),[-.28545,-.01823,.88187,-.51743,-.44381,.03684]);
  assert.deepEqual(c[1].colors,Array(6).fill('call'));
});
test('BB AJo beats ATs vs the initial opening range but trails against all three actual calls',()=>{
  const c=read('return-jack',early[0],'AsQd',early);
  assert.deepEqual(rows(c,0),[0,69.14,100,100,100,100]);
  assert.deepEqual(rows(c,1),[-.00364,.41549,1.60532,-1.98637,-1.81361,-.45717]);
  assert.deepEqual(rows(c,2),[52.91,51.44,31.35,33.82]);
  assert.deepEqual(rows(c,3),[3,6,6,3,21.22,21.22]);
  assert.deepEqual(rows(c,4),[25.9,30.48,26.12,30.62,42.99,34.94]);
  assert.deepEqual(rows(c,5),[28.24,27.64,27.72,27.51,29.09,29.56]);
  assert.deepEqual(rows(c,6),[31.35,33.82,32.91,35.49,35.63,37.46]);
  assert.deepEqual(c[5].colors,Array(6).fill('call'));
});
test('The button calls fewer combos yet a larger share, leaving more overpairs per call against 55',()=>{
  const c=read('return-fives',late[0],'6s6d',late);
  assert.deepEqual(rows(c,0),[.88,1.28,3.86,2.08,6,6]);
  assert.deepEqual(rows(c,1),[-.69377,.12577,2.12826,3.15897,3.26457,4.23809]);
  assert.deepEqual(rows(c,2),[31.02,37.7,31.33,37.6]);
  assert.deepEqual(rows(c,3),[78.23,63.73,36,36]);
  assert.deepEqual(rows(c,4),[46.02,56.48,35.02,31.86]);
  assert.deepEqual(rows(c,5),[47.38,51.63]);
  assert.deepEqual(rows(c,6),[-.42394,1.87207,.07767,.63613]);
});

const us='response-8011-UTG-R2-F-F-F-F-F-R7-',ss='response-8011-SB-R2-F-F-F-F-F-R7-';
const up=[us+'RAI',us+'R14'],small=[ss+'RAI-F',ss+'R14-F'],behind='response-8011-cold-BB';
const opened=['response-8011-BTN-F-F-F-F-F-R2-R6p5-RAI','response-8011-CO-F-F-F-F-R2-R6-F-R32'];
const raised=['response-8011-SB-F-F-F-F-F-R2-R6p5-RAI-F','response-8011-BTN-F-F-F-F-R2-R6-F-R32-F'];

test('22bb UTG and 34bb BB face a 44bb pot, but the 12bb refund depends on SB folding',()=>{
  const c=read('last-tens',behind,'TsTd',[up[0],'cold-8011-cold-SB','as30-BTN','cold-8011-UTG-SB']);
  for(const id of [up[0],behind])assert.equal(nodes[id].pot,44);
  assert.deepEqual(rows(c,0),[20,12,52,33,0,77]);
  assert.deepEqual(rows(c,1),[38.46,41.81,39.71,42.86,46.23,44.81]);
  assert.deepEqual(rows(c,2),[1.739,2.6,.648,1.5]);
  assert.deepEqual(rows(c,3),[-.93501,-.54072,-1.16467,-1.16232]);
  assert.deepEqual(rows(c,4),[3*22+1,2*(34-22),4*24+1,3*(32-24),2*(34-32)]);
  assert.deepEqual(rows(c,5),[5.41,6,.75,1.88]);
  assert.deepEqual(rows(c,6),[3.09446,4.64474,2.4253,3.92301]);
});

test('UTG folds about as often to 14 or 34 but SB can flat or jam after the smaller cold 4bet',()=>{
  const c=read('last-king',up[1],'JsJd',[...up,...small]);
  assert.deepEqual(rows(c,0),[83.38,.31,16.31,83.39,16.61]);
  assert.deepEqual(rows(c,1),[.32952,.50667,3.09446,1.0027,1.22186,2.4253]);
  assert.deepEqual(rows(c,2),[51.53,7.1,41.37,55.12,44.88]);
  assert.deepEqual(rows(c,3),[7,31,20,27,71]);
  assert.deepEqual(rows(c,4),[68.8,27.68,84.23,40.93,59.06,100]);
  assert.deepEqual(rows(c,5),[86.67,86.68,48.23,51.63]);
  assert.deepEqual(c[0].colors,['fold','call','jam','fold','call']);
  assert.deepEqual(c[2].colors,['fold','call','jam','fold','call']);
});

test('AJo removes the hands that can still call, not just the ones in the initial 3bet',()=>{
  const c=read('last-jack',raised[1],'AsJd',[...opened,...raised]);
  assert.deepEqual(rows(c,0),[11.18,10.8,48.84,52.1]);
  assert.deepEqual(rows(c,1),[.63886,-1.10668,2.22896,-1.10805,2.28888,-.20333]);
  assert.deepEqual(rows(c,2),[46.78,45.46,46.34,45.46]);
  assert.deepEqual(rows(c,3),[5.32,0,.96,0,0,0]);
  assert.deepEqual(rows(c,4),[60.18,23.41,31.27,17.13]);
  assert.deepEqual(rows(c,5),[38.34,31.49,41.72,35.14,42.47,36.59]);
  assert.deepEqual(rows(c,6),[26,67.5,27.5,71]);
});


test('KQs after 14 calls the last 20 at 28.17%, KJs is the exception among reported hands',()=>{
  const id='response-8011-BB-last',c=read('last-kicker',id,'KsQs',[small[1],'cold-8011-UTG-BB']);
  assert.equal(nodes[id].parent,small[1]);
  assert.deepEqual(rows(c,0),[20,2*34+2+1,2]);
  assert.deepEqual(rows(c,1),[51.98,2.48,18.11,24.15]);
  assert.deepEqual(rows(c,2),[100,10.33,100,100]);
  assert.deepEqual(rows(c,3),[5.97,3,2.99,6]);
  assert.deepEqual(rows(c,4),[46.27,35.6,35.45,32.12]);
  assert.deepEqual(rows(c,5),[28.17,29.93,27.98,31.05,29.9]);
  assert.deepEqual(rows(c,6),[.63585,1.24956,-.02999,-.13643,.00597,2.04313,.00222,1.23028]);
  assert.deepEqual(c[1].colors,Array(4).fill('raise'));
  assert.deepEqual(c[2].colors,Array(4).fill('call'));
});
