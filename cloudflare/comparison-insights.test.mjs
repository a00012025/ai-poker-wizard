import test from 'node:test';
import assert from 'node:assert/strict';
import nodes from './study/data.js';
import {pairAnalysis,pairText} from './study/ranges.js';
import {movement,switchingHand} from './study/comparison-insights.js';

const state={opener:'LJ',defender:'BB',level:'2',metric:'raise',axis:'opener',depth:30};

test('the selected LJ reversal is explained through jams and the actual 77 EV gap',()=>{
  const analysis=pairAnalysis(state);
  assert.deepEqual(analysis.rows.map(r=>r.key),['UTG','UTG+1','LJ','HJ','CO','BTN','SB']);
  const {left,right,flow,combo}=analysis;
  assert.equal(left.key,'LJ');
  assert.equal(right.key,'HJ');
  assert.equal(flow.secondary,'shove');
  assert.ok(flow.delta<-.94&&flow.other>2.16&&flow.reversal);
  assert.equal(combo.name,'77');
  assert.ok(Math.abs(combo.loss[0]-.041)<.0001);
  assert.equal(combo.loss[1],0);
  assert.deepEqual(combo.rates.map(r=>+r.raise.toFixed(1)),[88.6,21.6]);
  const text=pairText('pair/30/LJ/BB/2/opener/raise/ATo'.split('/'));
  assert.match(text,/77.*88\.6%.*21\.6%/);
  assert.match(text,/0\.041bb/);
});

test('changing the axis or decision rebuilds the data rather than narrating the same example',()=>{
  const d=pairAnalysis({...state,axis:'defender',metric:'flat'});
  assert.deepEqual(d.rows.map(r=>r.key),['HJ','CO','BTN','SB','BB']);
  assert.equal(d.flow.primary,'flat');
  const deep=pairAnalysis({...state,axis:'depth'});
  assert.ok(deep.rows.some(r=>r.key===80));
  assert.ok(deep.rows.every(r=>r.n.actor==='BB'&&r.n.line[0].startsWith('F-F-R')));
  assert.ok(deep.rows.every(r=>!r.n.line[0].includes('RAI')));
  const allin=pairAnalysis({...state,level:'3jam',metric:'fold'});
  assert.equal(allin.flow.primary,'fold');
  assert.ok(allin.rows.every(r=>r.n.actor===r.key));
  assert.equal(allin.flow.secondary,'flat');
  assert.equal(pairAnalysis({...state,opener:'UTG',defender:'UTG+1'}).left,undefined);
});

test('an unavailable action has no measured EV gap, and an unobserved combo is never invented',()=>{
  const bare=nodes['c5-BTN'],open=nodes['c10-BTN'];
  const result=switchingHand(bare,open,'shove','raise');
  assert.equal(result.loss[0],null);
  assert.equal(switchingHand(bare,{...open,hands:{}},'shove','raise'),null);
  const split=movement({flat:60,raise:20,shove:10,fold:10},{flat:50,raise:33,shove:8,fold:9},'raise');
  assert.equal(split.secondary,'flat');
  assert.equal(split.reversal,false);
});

test('the 12-to-14bb A5s transition and payout effect are drawn from the selected series',async()=>{
  const {ladderText}=await import('./study/ladder.js');
  const {payoutText}=await import('./study/payout-lab.js');
  assert.match(ladderText('ladder/UTG+1/12/A5s'.split('/')),/12bb → 14bb.*直接推.*開池/);
  assert.match(payoutText('payout/first/SB/A5s/raise/p25'.split('/')),/整個範圍.*21\.1.*A5s.*75\.4/);
});

test('the blind branch separates aggregate action frequency from hand preferences',async()=>{
  const {branchInsight}=await import('./study/extra.js');
  const text=branchInsight(nodes['bc30-C-R3.5'],'A5s');
  assert.match(text,/A5s.*跟注.*100%/);
  assert.notEqual(text,branchInsight(nodes['bc30-C-R3.5'],'AA'));
});

test('a raise reversal keeps both raise sizes in view and identifies an absent size',()=>{
  const x=pairAnalysis({...state,depth:14,opener:'CO',axis:'depth'});
  assert.equal(x.flow.secondary,'shove');
  assert.ok(x.flow.reversal);
  const unavailable=pairAnalysis({...state,level:'3'});
  assert.ok(unavailable.unavailable);
  assert.match(unavailable.headline,/沒有|未提供/);
});

test('when the tree excludes calls, the suggested comparisons must actually be available',()=>{
  const a=pairAnalysis({...state,depth:7,opener:'UTG',defender:'LJ',metric:'flat'});
  assert.equal(a.unavailable,true);
  assert.doesNotMatch(a.detail,/跟注/);
  assert.deepEqual(a.choices.sort(),['fold','shove']);
  assert.match(a.detail,/棄牌/);
  assert.match(pairText('pair/7/UTG/LJ/2/opener/flat/AA'.split('/')),/未提供/);
});
