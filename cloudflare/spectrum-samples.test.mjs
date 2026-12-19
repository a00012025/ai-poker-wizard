import assert from 'node:assert/strict';
import test from 'node:test';
import {equityInsight} from './study/spectrum.js';

for(const [id,key,combo,side,missing,other] of [
  ['c30-BTN-7d6c5c','88','',1,/BB.*88/,/BTN.*88.*擋掉/],
  // BTN reaches this decision with eight A7o combinations, but only BB has As7h.
  ['c30-BTN-Ad6s2h-XB','A7o','As7h',0,/BTN.*A♠️7❤️/,/BB.*A♠️7❤️.*擋掉/],
]){
  test(`the selected seat cannot borrow the other range's sample for ${combo||key}`,()=>{
    const note=equityInsight(id,key,80,side,combo);
    assert.match(note,missing);
    assert.match(note,/到達權重.*無法.*勝率/);
    assert.doesNotMatch(note,/擋掉|勝率 0%/);
    assert.match(equityInsight(id,key,80,1-side,combo),other);
  });
}
