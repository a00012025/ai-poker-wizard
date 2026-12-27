import test from 'node:test';
import assert from 'node:assert/strict';
import nodes from './study/data.js';
import {movedFieldTopics} from './study/content/preflop/moved-field-topics.js';

function values(slug,id){
  const lesson=movedFieldTopics.flatMap(g=>g.list).find(x=>x.id==='moved-field-'+slug);
  assert.ok(lesson,slug);
  assert.equal(lesson.nodeIds[0],id);
  for(const key of lesson.nodeIds){
    const {stacks,mode,hands}=nodes[key];
    assert.equal(stacks.reduce((sum,s)=>sum+s)/8,key.includes('8051')?30:40,key);
    assert.equal(mode,'ChipEV',key);
    assert.ok(hands[lesson.focusByNode?.[key]??lesson.focus],key);
  }
  return lesson.sections.map(s=>s.chart.rows.map(([,v])=>v));
}

test('88 raises more often even as its equity against UTG opens dwindles, a very different trend from jamming',()=>{
  const r=values('eight-size','ft-8051-UTG-LJ-R2');
  assert.deepEqual(r[0],[11.33,14.25,99.24]);
  assert.deepEqual(r[1],[52.24,51.21,50.39]);
  assert.deepEqual(r[2],[6,2.9106,.0012]);
  assert.deepEqual(r[3],[.36281,.3614,-1.27011,.32489,.32721,.28091]);
  assert.deepEqual(r[4],[26.61,11.33,.09,46.81,14.25,20.47,17.75,99.24,61.93]);
  assert.deepEqual(r[5],[81.85,0,22.12,0,0,0]);
});

test('KQo and KQs have the same KJo/QJo removal but very different 15bb jam incentives',()=>{
  const r=values('king-queen','ft-7949-UTG+1-HJ-R2');
  assert.deepEqual(r[0],[-.00105,-.18984,.00074,.49074,.41928,.64108]);
  assert.deepEqual(r[1],[25.14,25.41,73.88,74.19]);
  assert.deepEqual(r[2],[17.51,18,15.78,18,17.91,18]);
  assert.deepEqual(r[3],[73.79,93.07,0,0,0,0]);
  assert.deepEqual(r[4],[.01975,.02009,-.18604,.10721,.10733,-.08578]);
  assert.deepEqual(r[5],[36.59,0,42.74,0,51.16,0]);
});

test('55 fares better facing a HJ jam than 2bb, but 44 alone cannot use the heads-up price',()=>{
  const r=values('small-fives','ft-7949-HJ-CO-R2');
  assert.deepEqual(r[0],[100,95.25,94.26,15.66]);
  assert.deepEqual(r[1],[97.89,68.51,24.56,31.34,0]);
  assert.deepEqual(r[2],[45.66,50.11,46.7,55.38,48.17,58.3]);
  assert.deepEqual(r[3],[.98,4.11,5.87,.69]);
  assert.deepEqual(r[4],[-.40648,-.00476,1.00408,1.43779,1.8328,2.28797]);
  assert.deepEqual(r[5],[95.13,4.87,41.94,58.06]);
  assert.deepEqual(r[6],[100,100,94.44,100,50.01,100,100,93.36]);
});

test('KJs can flat more on BTN against wider opens, but the jam and smaller raise are not interchangeable',()=>{
  const r=values('jack-on-button','ft-7949-LJ-BTN-R2');
  assert.deepEqual(r[0],[98.34,84.63,99.99,99.87,44.24]);
  assert.deepEqual(r[1],[0,11,27]);
  assert.deepEqual(r[2],[73.87,74.2,73.35,30.17]);
  assert.deepEqual(r[3],[.62435,.41507,.68864,.74894,.6646,.75012]);
  assert.deepEqual(r[4],[.62435,.68864,1.05299,.96262]);
  assert.deepEqual(r[5],[70.23,99.84,100,92.72,44.01]);
  assert.deepEqual(r[6],[50.52,100,99.99,99.63,43.38]);
  assert.deepEqual(r[7],[45.19,52.33,51.82,51.21]);
});

test('QTs and KTs remove the same number of top combinations but differ facing a 16bb open',()=>{
  const r=values('queen-ten','ft-8037-UTG-HJ-R2');
  assert.deepEqual(r[0],[95.69,89.59,70.91,0,0]);
  assert.deepEqual(r[1],[89.83,79.6,72.91,100,100]);
  assert.deepEqual(r[2],[21,22,28,15]);
  assert.deepEqual(r[3],[30.23,41.14,39.32,31.38]);
  assert.deepEqual(r[4],[-.11805,.05372,.12246,.30753,.2548,.39701]);
  assert.deepEqual(r[5],[91.58,84.36,97.89,99.98,100]);
  assert.deepEqual(r[6],[3.93,71.17,99.99,99.94,100]);
});

test('TT can shove 58bb or 52bb on a 64bb CO and blocks half the ATo combinations',()=>{
  const r=values('tens-behind','ft-8037-UTG+1-LJ-R2');
  assert.deepEqual(r[0],[89.97,2.32,0,0]);
  assert.deepEqual(r[1],[68.76,2.86,0,.11]);
  assert.deepEqual(r[2],[1.97616,1.97648,1.97771,1.8188,1.81975,1.81955]);
  assert.deepEqual(r[3],[69.35,55.59,56.88,55.24]);
  assert.deepEqual(r[4],[53.48,1.08,36.02,93.21]);
  assert.deepEqual(r[5],[1.95135,.96626,2.3396,2.16575]);
  assert.deepEqual(r[6],[64.41,40.55,40.57,55.25]);
});

test('a 22 flat is sensitive to which seat calls, not just whether LJ is deep enough to pay off a set',()=>{
  const r=values('deuces','ft-8037-LJ-CO-R2');
  assert.deepEqual(r[0],[0,.01,100]);
  assert.deepEqual(r[1],[43.5,43.56,43.44]);
  assert.deepEqual(r[2],[11.76,12.23,6.25,12.2]);
  assert.deepEqual(r[3],[10.51,9.9,20]);
  assert.deepEqual(r[4],[-.02802,.00014,.13137,-.13469,-.01485,.06289,-.06643,-.0079,.09255]);
  assert.deepEqual(r[5],[18.42,18.47,81.27,50.71,65.78,66.1]);
  assert.deepEqual(r[6],[-.01485,.05897,.2962,.06289,.1943,.46867]);
});

test('A2s can choose very different sizes for near-ties when the price and opener move together',()=>{
  const r=values('wheel-ace','ft-8049-CO-BTN-R2p1');
  assert.deepEqual(r[0],[.08,25.15,98.29]);
  assert.deepEqual(r[1],[.16744,.1589,.26191,.26027,.24774,.24986]);
  assert.deepEqual(r[2],[2.1,6,3,6,0,6]);
  assert.deepEqual(r[3],[48.37,50.27,48.55,50.42,48.05,49.81]);
  assert.deepEqual(r[4],[34.62,48.93,34.08,47.96,33.24,36.54]);
  assert.deepEqual(r[5],[61.87,52.02,69.1,.07,94.64,40.15]);
  assert.deepEqual(r[6],[.00374,-.75051,.15158,-.45209,.24986,-.6021]);
});
