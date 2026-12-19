import test from 'node:test';
import assert from 'node:assert/strict';
import {boardText} from './study/board.js';

test('sharing retains exact flop order but reports weighted family data',()=>{
  const doc=boardText(['board','6c7d5c']);
  assert.ok(doc.includes('https://ai-poker-wizard.app/study/board/6c7d5c'));
  assert.ok(doc.includes('/lesson/family-run.md'));
  assert.ok(doc.includes('/flop/30/BTN/ip/families/run/bet.md'));
  assert.match(doc,/67\.52%/);
  assert.match(doc,/720/);
});
test('a wheel straight and a suited wheel take different classification paths',()=>{
  assert.match(boardText(['board','As3d2h']),/A.*1/);
  assert.match(boardText(['board','As3s2s']),/family-mono\.md/);
});
test('three cards must be distinct, legal and the entire path',()=>{
  for(const s of ['board/AsAsAh','board/As7s6c4','board/As6c7d/','board/As2c1s','board/As6c7d\n','other/As6c7d','board'])
    assert.equal(boardText(s.split('/')),null);
});
