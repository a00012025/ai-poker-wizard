import test from 'node:test';
import assert from 'node:assert/strict';
import {reraises} from './study/content/preflop/reraises.js';
import {depthCourse} from './study/content/preflop/depth-course.js';
import {threebetContinuations} from './study/content/preflop/threebet-continuations.js';
import {readJam} from './study/jam-pressure.js';
import nodes from './study/data.js';

const article=id=>[...reraises,...depthCourse,...threebetContinuations].find(l=>l.id===id);
const values=(id,i=4)=>article(id).sections[i]?.chart.rows.map(([,x])=>x);

test('taking ATo out of CO 3bets changes both the numerator and denominator of folds to an A5s shove',()=>{
  assert.deepEqual(values('five-blocker'),[43.72,45.23,42.62,39.74]);
  const action=nodes['d30-UTG-CO-4jam'].hands.ATo;
  assert.equal(action.reach,6.12);
  assert.equal(action.freq[0],1);
});

test('JTs after flatting needs a higher share against a BB squeeze because the other blind contributes only half a blind',()=>{
  assert.deepEqual(values('jack-ten'),[43.53,38.88,43.87,40.78]);
});

test('AKo prefers a fold from a pocket pair but a call from KJo after the small HJ 4bet',()=>{
  assert.deepEqual(values('four-small'),[13.931,-22.344,20.357,7.801,15.109,-24.312]);
});

test('AJo and JTs, not the extra AQo, drive much of the LJ caller’s equity against SB',()=>{
  const l=article('different-shoves');
  assert.deepEqual(values(l.id),[44.52,50.9,51.05,47.65]);
  const scene=readJam(l.jamStudy.split('/'));
  assert.deepEqual(scene.remove,['AJo','JTs']);
  assert.equal(scene.hero,'AQo');
  assert.equal(scene.link.id,'d30-LJ-SB-2');
  assert.ok(scene.precise);
});

test('even with similar top-hand counts, AQo sees a larger share of AA to QQ and AK versus UTG',()=>{
  assert.deepEqual(values('facing-four'),[58.06,36.4]);
});

test('80bb AKo appears less often as a 4bet jam in absolute terms yet more often conditional on the shove',()=>{
  assert.deepEqual(values('deep-queen'),[18.3,38.33,10.06]);
});

test('swapping physical AQo weight into AJo blocks different counts for JTs and KQs',()=>{
  const l=article('three-jack-ten');
  assert.deepEqual(values(l.id,5),[47.31,45.8,47.01,46.58,46.7,47.34]);
  const scene=readJam(l.jamStudy.split('/'));
  assert.deepEqual(scene.remove,['AQo']);
  assert.equal(scene.hero,'KQs');
  assert.equal(scene.link.id,'c50-BB-BTN');
  assert.ok(scene.precise);
  assert.ok(Math.abs(scene.base.mass-scene.after.mass-4.095)<1e-6);
});
