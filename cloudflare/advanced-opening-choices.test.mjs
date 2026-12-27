import test from 'node:test';
import assert from 'node:assert/strict';
import {openingCourse} from './study/content/preflop/opening-course.js';
import nodes from './study/data.js';

function values(id){
  return openingCourse.find(l=>l.id===id).sections[4]?.chart.rows.map(([,v])=>v);
}

test('96o calls at three, folds at four, but the 98s hypothetical call is worth about the same as a fold',()=>{
  const rows=values('open-micro');
  assert.equal(nodes['c3-BB-UTG'].hands['96o'].freq[1],1);
  assert.equal(nodes['c4-BB-UTG'].hands['96o'].freq[1],0);
  assert.deepEqual(rows,[2.13,2.5,3.02,2.37]);
});

test('K9o and KJo both lose called equity when CO risks four more blinds',()=>{
  assert.deepEqual(values('open-rare'),[45.06,37.55,50.11,42.76]);
});

test('the apparent one-combo net gain masks over 22 departing combos at UTG+1',()=>{
  assert.deepEqual(values('open-early'),[-11.19,-11.46,5.28,18.48]);
});

test('KJo is a poor proxy for the new BB callers facing the BTN jam instead of CO',()=>{
  assert.deepEqual(values('open-jack-ten'),[40.19,41.62,45.61,31.94]);
});

test('the 40bb BB shoves only about 1.6 combos of 22 yet removing them moves the 33 call model by three points',()=>{
  assert.deepEqual(values('open-price'),[36.72,36.72,43.06,40.02]);
});

test('actual flat weights after blocking A9o add stronger aces at 100bb even though fewer BB hands 3bet',()=>{
  assert.deepEqual(values('open-middle'),[23.42,31.61,81.44,78.01]);
});

test('on 765r the BB flats all 98o, no 98s and just the three unblocked 84s when BTN holds 43s',()=>{
  assert.deepEqual(values('open-button'),[15,7.11,14.7]);
});

test('the 765 example leaves offsuit 87 in the BB flatting range as a draw, not a made straight',()=>{
  const range=nodes['c100-BB-BTN'],i=range.actions.findIndex(a=>a.code==='C');
  assert.equal(range.hands['87s'].freq[i],0);
  assert.equal(range.hands['87o'].freq[i],1);
  const {sections}=openingCourse.find(l=>l.id==='open-button');
  assert.ok(sections[3].paragraphs.some(p=>p.includes('87o')&&p.includes('87s')));
  assert.ok(sections[4].paragraphs.some(p=>p.includes('87o')));
});

test('the extra half blind belongs in the original 87s limp but not a fresh 3.5bb call',()=>{
  assert.deepEqual(values('open-complete'),[.171,-.5,-.032,.063]);
});

test('given KJo the posterior AA share uses each different SB continuing range as denominator',()=>{
  assert.deepEqual(values('open-blind-depth'),[.38,0,5.79,1.19]);
});
