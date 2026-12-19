import test from 'node:test';
import assert from 'node:assert/strict';
import {pairText,pairPreset} from './study/ranges.js';

const sample=['pair','30','BTN','BB','2','opener','shove','ATo'];

test('a locked hand is separate from the position matrix and carries EV across openers',()=>{
  const text=pairText(sample);
  assert.match(text,/^# .*BTN.*BB.*ATo/);
  assert.match(text,/BTN .*11\.62%/);
  assert.ok(text.includes('https://ai-poker-wizard.app/study/spot/c30-BB-UTG/ATo.md'));
  assert.ok(!text.includes('spot/d30-BTN-SB'));
  assert.match(text,/跟注.*2\.613.*0\.256/);
  assert.match(text,/全下.*100\.00%.*2\.869/);
});
test('depth keeps both seats and the non-all-in line while defender keeps depth',()=>{
  const text=pairText(sample.with(5,'depth').with(7,'72o'));
  assert.ok(text.includes('spot/d10-BTN-BB-2/72o.md'));
  assert.ok(!text.includes('spot/c10-BB-BTN'));
  const sb=pairText(sample.with(5,'defender'));
  assert.ok(sb.includes('spot/d30-BTN-SB-2/ATo.md'));
  assert.ok(!sb.includes('spot/c30-BB-UTG'));
  assert.ok(pairText(['pair','10','BTN','BB','2jam','opener','flat','ATo']).includes('spot/c10-BB-BTN'));
});
test('unreachable seating, branches, and invalid fields cannot be reflected',()=>{
  for(const p of [null,[],sample.slice(0,-1),[...sample,'extra'],sample.with(1,'030'),sample.with(2,'BB'),
    sample.with(3,'UTG'),sample.with(4,'2jam'),sample.with(5,'__proto__'),sample.with(6,'constructor'),
    sample.with(7,'<html>'),sample.with(7,'AK'),sample.with(4,'3jam').with(6,'raise')]){
    assert.equal(pairPreset(p),null);
    assert.equal(pairText(p),null);
  }
});

test('shared position comparisons describe playable actions without internal line codes',()=>{
  const text=pairText(sample).replace(/\(https:[^)]+\)/g,'');
  assert.doesNotMatch(text,/\b(?:RAI|R\d+|F-F|MTTMRonlyGeneral|MTTGeneral)\b/);
  assert.match(text,/BTN .*2\.1bb.*BB/);
});
