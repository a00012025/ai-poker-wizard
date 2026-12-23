import test from 'node:test';
import assert from 'node:assert/strict';
import {payout} from './study/content/pko/payout.js';
import {finalLessons} from './study/content/final/final-lessons.js';
import {shortFinal} from './study/content/final/short-final.js';

import {bubble} from './study/content/icm/bubble.js';
import {bubbleStrategy} from './study/content/icm/bubble-strategy.js';
import {lateCourse} from './study/content/icm/late-course.js';
import {pct} from './study/frequency.js';
import nodes from './study/data.js';

const lessons=[...payout,...finalLessons,...shortFinal,...bubble,...bubbleStrategy,...lateCourse];
function check(id,charts) {
  const lesson=lessons.find(x=>x.id===id);
  for(const [index,expected] of Object.entries(charts)){
    const chart=lesson.sections[index]?.chart;
    assert.ok(chart?.insight&&Object.hasOwn(chart,'colors'),id+' section '+index);
    if(Array.isArray(chart.colors))assert.equal(chart.colors.length,chart.rows.length,id);
    assert.deepEqual(chart.rows.map(([,v])=>v),expected,id+' section '+index);
  }
}

test('a hypothetical immediate bounty changes call odds, but the opening decision uses solved EV',()=>{
  check('pko-target',{0:[46.2,42.4],2:[-.01656,.00349,.01694]});
});
test('the BB moves more than just former shoves to calls and QQ sits near the new small-raise boundary',()=>{
  check('bubble-pairs',{2:[12.85,4.13,6.06],3:[-.02976,-.00652,.00091,.06236]});
});
test('payout shape changes equal-stack all-in thresholds without repricing a preflop flat as a shove',()=>{
  check('icm-price',{2:[50,55.56,62.5,66.67],3:[.0162,-.00188,.10245,.05265]});
});
test('a checked limp, a called open and a called isolation reach different stack-to-pot ratios',()=>{
  check('ft-blinds',{1:[9.67,2.55,1.53],2:[0,6,5.97,5.51],3:[.01605,-.02293,-.00355]});
});

test('the short blind can win only the main pot when both blinds call the covering BTN',()=>{
  check('ft-cover',{2:[22,31.5,31,10]});
});
test('BB shoving over a small open faces the calling subset, not the open-shove range',()=>{
  // The BTN shove uses all 169 solver frequencies, including mixed hands
  // previously reconstructed from a rounded summary of the opening grid.
  check('ft-defend',{2:[33.51,34.96,35.2,46.6],3:[47.23,54.79,57.07,68.84]});
});
test('BTN 4bet weights retain the earlier opening mix and a king blocks part of the call range',()=>{
  check('ft-four',{2:[.29,10.6,4.37,1.58,0],3:[16.39,13.17,22.04,21.19,12.61]});
});
test('the same suited connector changes equity with the shover and 22 sits on the short-blind call boundary',()=>{
  check('ft-short',{2:[46.47,51.43,41.12,42.64],3:[-.0002,.11798,.26128,.42515]});
});
test('K5o has different continuing options when the BTN mixes open sizes',()=>{
  check('ft-tables',{3:[0,92.2,100]});
});

test('15bb 98s blocks two calling pairs where 76s blocks none, despite comparable showdown equity',()=>{
  check('ft-size',{2:[.00454,-.02021,-.02847],3:[99.42,102.42,104.84]});
});
test('15bb ATo sits above the A9o boundary while its showdown equity falls again at 20bb',()=>{
  check('ft-catch',{2:[53.89,58.08,52.28,55.11]});
});
test('TT changes its called equity across stack depths while 66 and A5s affect the response differently',()=>{
  check('ft-resteal',{2:[35.91,39.41,45.16],3:[21.95,20.04]});
});
test('holding AA, BTN sees different effective BB all-in combinations after the two 4bet sizes',()=>{
  check('ft-five',{3:[25.84,19.94]});
});
test('BB calls more often with 77 and ATo when a mixed stack BTN jams despite the narrower jam range',()=>{
  check('ft-between',{3:[0,97.8,0,100]});
});

test('equal-stack pressure and a 2bb ChipEV baseline use the same BTN hand from 25% to 15.2% left, plus UTG as control',()=>{
  const {focus,nodeIds}=lessons.find(l=>l.id==='bubble-clock');
  assert.equal(focus,'K5o');
  const openers=nodeIds.slice(0,6),responses=nodeIds.slice(6);
  assert.deepEqual(openers.map(id=>pct(id,a=>a.code==='R2',focus)),[0,0,0,.3,30.5,0]);
  assert.deepEqual(responses.map(id=>nodes[id].parent),openers);
  assert.deepEqual(responses.map(id=>pct(id,a=>a.code==='C','96o')),[100,0,0,59.8,100,0]);
});
test('falling BB pressure does not make the TT shove a closer substitute for flatting at 32bb effective',()=>{
  check('bubble-two-blinds',{2:[.06435,-.0004,-.02209,-.02589]});
});
test('A5s faces lower equity but higher call EV when it switches from the covering BTN to the short SB',()=>{
  // The two opening ranges now use every hand's exact shove frequency.
  check('bubble-blind-switch',{2:[58.57,52.96],3:[-.17833,.09695]});
});
test('the later opener plays more hands overall but not more 55 or K6s',()=>{
  check('bubble-button',{2:[37.7,0,100,50.8]});
});

test('SB can retain value after a complete while BB 44 and A5s respond in opposite directions',()=>{
  check('bubble-complete',{2:[5.72,3.89,5.09,7.78],3:[100,40.1,0,99.7]});
});
test('BB shove weights against CO isolate the small-pair exception to the low aggregate shove rate',()=>{
  check('bubble-cutoff',{2:[1.27,1.21,0,1.25]});
});
test('the larger 15bb opening branch adds just over eight nominal KQo calls for BB',()=>{
  const {focus,nodeIds}=lessons.find(l=>l.id==='bubble-steal');
  assert.equal(focus,'76s');
  assert.deepEqual(nodeIds.filter(id=>id.endsWith('-BB-BTN-jam')).slice(-2).map(id=>pct(id,a=>a.code==='C','KQo')),[0,67.9]);
});

test('sixteen players left, equal-stack LJ separates a near-indifferent 55 from 44 and 66',()=>{
  check('late-lj',{2:[-.0059,.0001,.01516,.01409]});
});
test('when BB flats the same offsuit ace range, kicker changes one matchup and barely affects the stronger one',()=>{
  check('late-utg',{2:[27.83,72.17,26.97,27.33]});
});
test('BB adds TT to the 8bb HJ defense but moves 76s to calls after the bubble',()=>{
  check('late-hj',{2:[.44,5.94,1.47,.02]});
});
test('at the final table BB 55 and 66 sit between two different shoving regions versus LJ',()=>{
  check('late-flat',{2:[.01158,-.0037,-.00871,.05236]});
});
test('BB call decisions at 16 and eight players track the changing SB jam mix, equity and risk',()=>{
  check('late-call',{2:[4.68,6,12,5.99],3:[49.83,49.46,47.12,46.65]});
});
