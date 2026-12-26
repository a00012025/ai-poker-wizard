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

test('a newly complete SB opening retains its exact K2o mixes across all payout models',()=>{
  const path='payout/first/SB/K2o/raise/p25';
  const doc=payoutText(path.split('/'));
  assert.doesNotMatch(doc,/近似/);
  assert.match(doc,/ICM 泡沫[^\n]*98\.1%[^\n]*1\.9%/);
  assert.match(doc,/ICM 決賽桌[^\n]*80\.2%[^\n]*19\.8%/);
  assert.ok(doc.includes('/study/'+path+')'));
});

test('K2o keeps the tiny PKO BB raise and the larger bubble raise in the exact payout rows',()=>{
  const path='payout/defend/BTN/K2o/raise/p25';
  const doc=payoutText(path.split('/'));
  assert.match(doc,/ICM 泡沫[^\n]*61\.9%[^\n]*38\.1%/);
  assert.match(doc,/PKO 剩 25%[^\n]*棄牌 0\.0%[^\n]*跟注 99\.8%[^\n]*非全下加注 0\.2%[^\n]*直接推 0\.0%/);
  assert.doesNotMatch(doc,/近似/);
  assert.ok(doc.includes('/study/'+path+')'));
});

test('the ladder distinguishes unavailable small opens from hands that never small open',()=>{
  const doc=ladderText('ladder/BTN/5/AA'.split('/'));
  assert.match(doc,/BTN 5bb[^\n]*開池 無此行動/);
  assert.match(doc,/BTN 6bb[^\n]*開池 [\d.]+%/);
  assert.match(doc.split('\n')[0],/Multi Size/);
  assert.match(ladderText(['ladder','BTN','6','all']),/5bb → 6bb[^\n]+2bb/);
  assert.match(ladderText(['ladder','SB','8','all']),/7bb → 8bb[^\n]+limp[^\n]*無此行動 → 18\.7%/);
  assert.equal(ladderText('ladder/BTN/5/AA/single'.split('/')),null);
});

test('the pure-steal break-even example uses the new investment including only the unpaid part of SB',()=>{
  assert.match(ladderText(['ladder','BTN','25','all']),/20bb → 25bb[^\n]+2bb[^\n]+2\.1bb[^\n]+44\.4% → 45\.7%/);
  assert.match(ladderText(['ladder','SB','17','all']),/14bb → 17bb[^\n]+2bb[^\n]+2\.5bb[^\n]+37\.5% → 44\.4%/);
  // At 11 and 13bb SB always jams A9o. An unused small open is irrelevant to this decision.
  assert.doesNotMatch(ladderText(['ladder','SB','11','A9o','single']),/37\.5% → 44\.4%/);
});

test('single-size Markdown keeps one book of seven-seat ranges and shares a stable URL',()=>{
  const path='ladder/SB/11/A9o/single';
  const doc=ladderText(path.split('/'));
  assert.match(doc.split('\n')[0],/Single Size/);
  assert.ok(doc.includes('https://ai-poker-wizard.app/study/'+path+')'));
  assert.match(doc,/- SB 11bb[^\n]*直接推 100\.0%[^\n]*直接推 2\.43677bb/);
  assert.equal(doc.match(/^- \S+ 11bb/gm).length,8); // SB appears in both slices.
  assert.match(doc,/^- SB 10bb[^\n]*直接推 100\.0%[^\n]*直接推 2\.46472bb/m);
  assert.doesNotMatch(doc,/^- SB (12|14)bb/m);
  assert.equal(ladderText(['ladder','SB','11','A9o']),null);
  assert.equal(ladderText([...path.split('/'),'extra']),null);
});
