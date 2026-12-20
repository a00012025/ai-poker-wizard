import test from 'node:test';
import assert from 'node:assert/strict';
import nodes from './study/data.js';
import {rangeText} from './study/range-text.js';

test('A9o at 30bb separates jam rate in A9o–A2o from their share of jams and compares ATo',()=>{
  const text=rangeText(nodes['c30-BB-BTN'],'A9o');
  assert.match(text,/全下 .*33\.96 .*35\.4% .*22\.0%/);
  assert.match(text,/A9o.*41\.5%.*ATo.*0\.0%/);
  assert.equal(text.split('\n').filter(s=>/^[AKQJT2-9] ( [0-9·]){13}$/.test(s)).length,13);
});

test('unreached cell stays blank, missing reach data does not imply uniform weights',()=>{
  const text=rangeText(nodes['c30-BTN-BB3'],'J2s');
  assert.match(text,/J2s .*未收錄/);
  assert.match(text,/^J .*·$/m);
  const tournament=rangeText({...nodes['t17636-UTG'],mass:undefined},'QJs');
  assert.match(tournament,/QJs .*100\.0%/);
  assert.doesNotMatch(tournament,/有效組合|NaN|undefined/);
});

test('QJs distinguishes measured spade equity from physical possibilities on next line',()=>{
  const measured=rangeText(nodes['c30-BTN-Ks7s2s'],'QJs');
  assert.match(measured,/Q♠️J♠️ .*95%.*同花/);
  assert.match(measured,/Q❤️J❤️ .*31%/);
  const checked=rangeText(nodes['c30-BTN-Ks7s2s-X'],'QQ');
  assert.match(checked,/Q❤️Q♠️ .*84%/);
  const deep=nodes['f80-lj-sb-7d6c5c-X'];
  assert.match(rangeText(deep,'QQ'),/Q❤️Q♠️ .*71%/);
  const physical=rangeText({...deep,url:'unpublished'},'QQ');
  assert.match(physical,/Q♠️Q❤️|Q❤️Q♠️/);
  assert.doesNotMatch(physical,/Q♠️Q❤️ .*%|Q❤️Q♠️ .*%|undefined/);
});
