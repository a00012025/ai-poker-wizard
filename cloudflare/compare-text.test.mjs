import test from 'node:test';
import assert from 'node:assert/strict';
import {ladderText} from './study/ladder.js';
import {payoutText} from './study/payout-lab.js';

test('depth chart keeps both depth and position slices with the selected hand or range',()=>{
  const path='ladder/BTN/17/all';
  const doc=ladderText(path.split('/'));
  assert.ok(doc.includes('https://ai-poker-wizard.app/study/'+path));
  assert.match(doc,/10bb[^\n]*37\.6%/);
  assert.match(doc,/UTG\+1[^\n]*17bb[^\n]*0\.0%/);
  const boundary=ladderText(['ladder','UTG+1','10','K2o']);
  assert.doesNotMatch(boundary,/近似/);
  assert.match(boundary,/UTG\+1 10bb[^\n]*2bb[^\n]*-0\.255bb[^\n]*-0\.898bb/);
});
test('six payout models preserve current node and all responses',()=>{
  const path='payout/first/SB/A5s/raise/p25';
  const doc=payoutText(path.split('/'));
  assert.ok(doc.includes('https://ai-poker-wizard.app/study/'+path));
  assert.match(doc,/PKO[^\n]*99\.2%/);
  assert.match(doc,/ICM[^\n]*23\.8%/);
  assert.match(payoutText('payout/defend/BTN/all/pass/i25'.split('/')),/2\.1bb[^\n]*65\.9%/);
  assert.match(payoutText('payout/limp/SB/AA/pass/ift'.split('/')),/過牌/);
});
test('invalid path components are rejected before interpolation',()=>{
  for(const s of ['ladder/BB/17/all','ladder/BTN/16/all','ladder/SB/017/AA','ladder/SB/17/no','ladder/SB/17/AA/foo'])
    assert.equal(ladderText(s.split('/')),null);
  for(const s of ['payout/first/UTG/AA/pass/i15','payout/limp/BTN/AA/pass/i25','payout/first/BTN/AA/raise/toString','payout/defend/UTG/toString/pass/i15'])
    assert.equal(payoutText(s.split('/')),null);
});

test('sharing a hand available only in the payout grid identifies approximate values',()=>{
  const path='payout/first/SB/K2o/raise/p25';
  const doc=payoutText(path.split('/'));
  assert.match(doc,/近似/);
  assert.ok(doc.includes('/study/'+path+')'));
});

test('the ladder distinguishes unavailable small opens from hands that never small open',()=>{
  const doc=ladderText('ladder/BTN/5/AA'.split('/'));
  assert.match(doc,/BTN 5bb[^\n]*小開 無此選項/);
  assert.match(doc,/BTN 6bb[^\n]*小開 [\d.]+%/);
});
