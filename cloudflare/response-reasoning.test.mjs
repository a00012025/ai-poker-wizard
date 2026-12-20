import test from 'node:test';
import assert from 'node:assert/strict';
import {smallBlind} from './study/content/preflop/small-blind.js';
import {denial} from './study/content/preflop/denial.js';
import {reraises} from './study/content/preflop/reraises.js';
import {threebetContinuations} from './study/content/preflop/threebet-continuations.js';
import {defense} from './study/content/preflop/defense.js';
import nodes from './study/data.js';
import {focusHand} from './study/learning.js';

const group=[...smallBlind,...denial,...reraises,...threebetContinuations,...defense];
const lesson=id=>group.find(l=>l.id===id);
function comparison(id,index=3){
  const chart=lesson(id).sections[index]?.chart;
  assert.ok(chart?.insight,id);
  return chart.rows.map(([,v])=>v);
}

test('the smaller SB raise keeps the cutoff’s 44, suited broadways and KJo that fold to a shove',()=>{
  assert.deepEqual(comparison('sb-aces'),[5.28,4,4,4.8]);
  assert.deepEqual(comparison('sb-six'),[-.441,.014,-.241,3.19]);
});

test('ATo faces extra live KQ and smaller pairs when CO shoves over the small raise',()=>{
  assert.deepEqual(comparison('sb-ten'),[0,11.32,0,15.33]);
});

test('the SB jam changes which J-high broadways it contains and whether the opener can call AJ',()=>{
  assert.deepEqual(comparison('sb-jack'),[100,0,100,54,0,100]);
  assert.deepEqual(comparison('sb-queen'),[-.025,3.732,-1.873,2.127]);
});

test('cold calls expose each blind to a different squeeze, conditional on everyone in between folding',()=>{
  assert.deepEqual(comparison('utg-flat'),[11.5,100,0,100,3,100]);
  assert.deepEqual(comparison('jack-ten'),[89.6,98.4,100,38.4]);
});

test('count what survives the smaller raise after removing an ace and a queen, and compare A5s against ATo with the same fold baseline',()=>{
  assert.deepEqual(comparison('small-blind-reraise'),[9,8.71,6.28,6.26,9,9]);
  assert.deepEqual(comparison('five-blocker'),[.316,-.938,-.009]);
});

test('facing an all-in changes which parts of the small 3bet can continue',()=>{
  assert.deepEqual(comparison('hijack-three'),[100,0,0,16,16.2]);
  assert.deepEqual(comparison('four-small'),[1.617,-.325,1.638,-2.156,.237,-4.867]);
  assert.deepEqual(comparison('facing-four'),[-1.399,0,.149,-2.269,-.718,-.342]);
});

test('the edge of a call depends on both seat and depth, even when most hands on the boundary mix',()=>{
  assert.deepEqual(comparison('different-shoves'),[-.017,.001,-.347,-.001,-.235,.001]);
  assert.deepEqual(comparison('position-depth'),[100,0,0,100,100,0]);
  assert.deepEqual(comparison('ace-depth'),[2.698,.259,.583,.007,2.315,1.966]);
});

test('a second caller hurts deuces but JTs earns more in the three-way pot',()=>{
  assert.deepEqual(comparison('defend-deuces'),[.604,-.466,1.836,.251,.748,.974]);
});

test('the actual responses to a re-raise use the minraise line and the corresponding seat',()=>{
  assert.deepEqual(comparison('tiny-open'),[.927,-.001,-.061,.72,0,-.002]);
  assert.deepEqual(comparison('defend-switch'),[.042,-1.099,-.041,-1.622,.024,-.156]);
  assert.deepEqual(comparison('sb-trap'),[100,100,100,0,85.5,0]);
  assert.deepEqual(comparison('defend-connectors'),[1.558,1.044,.988,-2.378]);
});

test('count hands newly induced to play for stacks rather than every hand that shoves over a raise',()=>{
  assert.deepEqual(comparison('deny-ten',4),[6,5.67,0,5.91,0,1.84]);
  assert.deepEqual(comparison('deny-gap'),[0,1.24,0,3.84,4,2.64]);
});

test('a narrow call despite a wide open can include more lower pairs and suited broadways',()=>{
  assert.deepEqual(comparison('deny-six',4),[0,4.83,2.4,6,0,4]);
  assert.deepEqual(comparison('deny-wheel'),[.8,1.6,3.19,2.39]);
});

test('a limp raise keeps KJo, and 66 facing a squeeze can call only when closing the action',()=>{
  assert.deepEqual(comparison('deny-limp',4),[1.847,-1.13,-.097,-5.275]);
  assert.deepEqual(comparison('deny-squeeze',4),[-.427,.329,.011,.486,-.832,.002]);
});

test('the value of pushing from BB differs from calling off after a smaller raise',()=>{
  assert.deepEqual(comparison('three-button-price',4),[.017,-.041,.001,0,-.023,-.053]);
  assert.deepEqual(comparison('three-pair-split',4),[-1.142,1.317,-.421,1.474]);
  assert.deepEqual(comparison('three-jack-ten',4),[6,1.71,6,0,6,4.65]);
});

test('the price of a 4bet jam and what calls it can change even at the same position',()=>{
  assert.deepEqual(comparison('three-hijack-price',4),[.064,-.264,-.32,-1.81]);
  assert.deepEqual(comparison('three-hijack-sizes',4),[1.02,4.98,1.62,4.38,3.07,8.95]);
});

test('KJs blocks three offsuit combos per domination target, not every 3bet folds to 21bb',()=>{
  assert.deepEqual(comparison('three-lojack',4),[5.76,2.51,4.77,1.55]);
  assert.deepEqual(comparison('three-facing-twenty-one',4),[99.5,21,63.1,0]);
});

test('switching from a preflop decision to its reply selects a reachable example for the new actor',()=>{
  for(const l of [...threebetContinuations,...smallBlind,...denial]){
    for(const id of l.nodeIds){
      const {hands}=nodes[id];
      assert.ok(hands[focusHand(l,hands)]?.reach>0,l.id+' '+id);
    }
  }
});
