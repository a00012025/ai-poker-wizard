import test from 'node:test';
import assert from 'node:assert/strict';
import nodes from './study/data.js';
import {movedFieldTopics} from './study/content/preflop/moved-field-topics.js';

function values(slug,id){
  const lesson=movedFieldTopics.flatMap(g=>g.list).find(x=>x.id==='moved-field-'+slug);
  assert.ok(lesson,slug);
  assert.equal(lesson.nodeIds[0],id);
  for(const key of lesson.nodeIds){
    assert.deepEqual(nodes[key].stacks.slice(-2),[26,17],key);
    assert.equal(nodes[key].mode,'ChipEV');
  }
  return lesson.sections.map(s=>s.chart.rows.map(([,v])=>v));
}

test('the same four opens on two rearrangements of 30bb average chips cap CO at different bets',()=>{
  const r=values('trap','ft-8014-UTG-CO-R2');
  assert.deepEqual(r[0],[99.43,58.99,52.22,5.2]);
  assert.deepEqual(r[1],[8.90363,8.84444,6.54049,6.67268]);
  assert.deepEqual(r[2],[92.72,71.98,79.01,80.09]);
  assert.deepEqual(r[3],[-.05919,-.00057,-.00129,.00227]);
  assert.deepEqual(r[4],[26,35,29,26]);
  assert.deepEqual(r[5],[97.12,.14,.08,90.75]);
  assert.deepEqual(r[6],[12.53261,12.62726,10.46168]);
});

test('an offsuit ace-jack switches from calls to jams before suited ace-jack does',()=>{
  const r=values('jack-kicker','ft-8014-LJ-BTN-R2');
  assert.deepEqual(r[0],[31.02,2.82,66.16,99.23,.77,0]);
  assert.deepEqual(r[1],[.79177,.79213,1.44947,1.40429]);
  assert.deepEqual(r[2],[0,35.28,66.16,100]);
  assert.deepEqual(r[3],[9,14.48,19.59,27]);
  assert.deepEqual(r[4],[26.12,30.37,72.67,73.88]);
  assert.deepEqual(r[5],[93.7,0,19.31,98.96]);
  assert.deepEqual(r[6],[.00302,-.20208,-.00105,.06419]);
});

test('a 15bb cutoff splits its opens so T9s can flat a min-open and fold to the shove',()=>{
  const r=values('ten-nine','ft-8014-CO-BTN-R2');
  assert.deepEqual(r[0],[17.78,12.25]);
  assert.deepEqual(r[1],[100,0,0,100,0,100,100,0]);
  assert.deepEqual(r[2],[41.27,44.82,38.65,42.39,37.16,41.89]);
  assert.deepEqual(r[3],[-.69761,-1.63734,-2.02508]);
  assert.deepEqual(r[4],[.28337,.31577,.03803,-.07657,-.00827,-.42468]);
  assert.deepEqual(r[5],[.38328,.45492,.06614,.05347]);
});

test('UTG changes which early jacks may jam all their chips and leaves queens choosing another size',()=>{
  const r=values('jacks','ft-8014-UTG-LJ-R2');
  assert.deepEqual(r[0],[29,35,26]);
  assert.deepEqual(r[1],[27,39.15,51.56]);
  assert.deepEqual(r[2],[-.00405,-.00298,-.00154]);
  assert.deepEqual(r[3],[56.92,69.7,56.81,56.89]);
  assert.deepEqual(r[4],[-.28414,-.21341,-.21881]);
  assert.deepEqual(r[5],[77.42,100,100]);
  assert.deepEqual(r[6],[.00378,.02147,.06056]);
});

test('suited kings facing UTG+1 reverse the apparent order of a medium three-bet',()=>{
  const r=values('king-ten','ft-8014-UTG+1-LJ-R2');
  assert.deepEqual(r[0],[0,67.61,94.97]);
  assert.deepEqual(r[1],[.38082,.33184,.20446,.20408,.15814,.15858]);
  assert.deepEqual(r[2],[75.05,74.97,31.4,61.54]);
  assert.deepEqual(r[3],[49.64,47.37,43.9,43.41]);
  assert.deepEqual(r[4],[0,69.35,91.28]);
  assert.deepEqual(r[5],[96.9,77.98,16.09,21.78]);
  assert.deepEqual(r[6],[.31278,.23979,.41714,.13618,.30885,.34007,.34817,.38547]);
});

test('different 30bb tables let AKs flat from a covering HJ, but a 25bb HJ only reraises',()=>{
  const lesson=movedFieldTopics.flatMap(g=>g.list).find(x=>x.id==='moved-field-king-flat');
  assert.ok(lesson);
  assert.equal(lesson.nodeIds[0],'od-8011-UTG+1-HJ');
  assert.ok(lesson.nodeIds.includes('od-8011-UTG+1-BTN'));
  assert.ok(lesson.nodeIds.includes('od-8026-UTG+1-HJ'));
  assert.deepEqual(nodes[lesson.nodeIds[0]].stacks,[22,26,28,38,24,32,36,34]);
  assert.deepEqual(nodes['od-8026-UTG+1-HJ'].stacks,[45,50,35,25,40,20,10,15]);
  const r=lesson.sections.map(s=>s.chart.rows.map(x=>x[1]));
  assert.deepEqual(r[0],[75.93,24.07,0,12.86,87.14,0]);
  assert.deepEqual(r[1],[3.31567,3.31322,3.07077,3.77011,3.77184,3.53736]);
  assert.deepEqual(r[2],[7.9,92.1,100,0,98.89,1.11,0,99.1]);
  assert.deepEqual(r[3],[5.97,.03,.71,8.29]);
  assert.deepEqual(r[4],[53.47,57.66,51.04,55.59]);
  assert.deepEqual(r[5],[62.95,61.07,62.66,60.81]);
  assert.deepEqual(r[6],[0,100,0,0,16.1,83.9]);
  assert.deepEqual(r[7],[-.24245,-.23448,-.17293,.00159]);
  assert.deepEqual(r[8],[75.93,.03,12.86,0,0,0,0,0]);
});
