import test from 'node:test';
import assert from 'node:assert/strict';
import {core,neighbors} from './study/catalog.js';
import {readingPage,readerData} from './study/reader.js';
import {articleText} from './study/documents.js';

function source(id){
  const lesson=core.find(l=>l.id===id);
  return {view:readingPage(lesson),md:articleText(neighbors(lesson)),data:readerData(lesson).pots?.[0]};
}

test('A 36bb small blind can only offer 34bb. Two shorter calls release another 2bb and the folded blind still pays',()=>{
  const {view,md,data}=source('core-chip-squeeze');
  assert.match(view,/data-contested>90bb/);
  assert.equal(data.price,34);
  assert.deepEqual(data.seats.map(p=>p.seat),['BB','CO','BTN']);
  assert.equal(data.variants.length,8);
  assert.ok(md.includes('BB 棄牌、CO 跟注、BTN 跟注 | 90bb | 74bb（CO、BTN、SB）＋16bb（BTN、SB） | SB 收回 2bb'));
  assert.ok(md.includes('BB 跟注、CO 跟注、BTN 跟注 | 125bb | 97bb（CO、BTN、SB、BB）＋24bb（BTN、SB、BB）＋4bb（SB、BB）'));
  assert.ok(md.includes('BB 棄牌、CO 棄牌、BTN 棄牌 | 8bb | 8bb（SB） | SB 收回 32bb'));
});

test('With a 4bb BB and both blinds still to act, a BTN shove pays a different main pot when SB also calls',()=>{
  const {view,md,data}=source('core-chip-short-rfi');
  assert.match(view,/data-contested>9\.5bb/);
  assert.equal(data.price,12);
  assert.ok(md.includes('SB 棄牌、BB 跟注 | 9.5bb | 9.5bb（BTN、BB） | BTN 收回 8bb'));
  assert.ok(md.includes('SB 跟注、BB 跟注 | 29bb | 13bb（BTN、SB、BB）＋16bb（BTN、SB）'));
});

test('An already all-in SB never gets a second choice, even if the BB isolates and HJ folds',()=>{
  const {view,md,data}=source('core-coverage-eights');
  assert.equal(data.variants.length,2);
  assert.match(view,/data-contested>41bb/);
  assert.doesNotMatch(view,/data-pot-call="SB"/);
  assert.ok(md.includes('HJ 棄牌 | 23bb | 23bb（SB、BB） | BB 收回 5bb'));
  assert.ok(md.includes('HJ 跟注 | 41bb | 31bb（HJ、SB、BB）＋10bb（HJ、BB）'));
});
