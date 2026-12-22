import test from 'node:test';
import assert from 'node:assert/strict';
import {blinds} from './study/content/preflop/blinds.js';
import {blindContinuations} from './study/content/preflop/blind-continuations.js';
import {preflop} from './study/content/preflop/preflop.js';
import nodes from './study/data.js';

const lessons=[...blinds,...blindContinuations,...preflop];
function values(id,index){
  return lessons.find(l=>l.id===id).sections[index]?.chart.rows.map(([,v])=>v);
}

test('BB jams after the 8bb limp but K2o also pays an immediate shove, so the trap adds nothing there',()=>{
  for(const h of ['J2o','Q2o','Q3o','K2o']){
    assert.equal(nodes['c8-BB-limp'].hands[h].freq.at(-1),1);
    assert.equal(nodes['c8-BB-SB'].hands[h].freq[1],h==='K2o'?1:0);
  }
  assert.deepEqual(values('blind-entry',3),[5.030,5.096,5.031,0]);
});

test('denial in the 10bb blind war is measured from the folding BB, not the shoving SB',()=>{
  for(const h of ['76s','J8o','T8o']){
    assert.equal(nodes['c10-BB-limp'].hands[h].freq[0],1);
    assert.equal(nodes['c10-BB-SB'].hands[h].freq[0],1);
  }
  assert.deepEqual(values('blind-war',4),[40.49,36.2,36.04,26.92,37.41,25.82]);
});

test('54s and T9s have similar equity against 22 but the second has two overcards to 66',()=>{
  assert.deepEqual(values('blind-switch',3),[48.67,81.03,46.36,49.24,52.1,66.06]);
});

test('ATo removes an ace from the low Ax bluffs but none of the big pairs against both limp raises',()=>{
  assert.deepEqual(values('limp-deep',3),[4.51,0,4.54,0,7.12,11.35]);
});

test('removing just 66–88 from callers collapses most of the 50bb showdown gap',()=>{
  assert.deepEqual(values('blind-middle-pairs',4),[38.85,45.75,39.97,43.8,41.14,41.42]);
});

test('mix two percent of all jams into the 100bb AQo call using the full 201bb pot',()=>{
  assert.deepEqual(values('blind-ace-queen',4),[-1.298,.238,.101,-2.439]);
});

test('removing the same AQo from BB jams changes KJo and KQo equity in opposite directions',()=>{
  assert.deepEqual(values('blind-seventeen',4),[31.07,30.07,29.07,31.25]);
});
