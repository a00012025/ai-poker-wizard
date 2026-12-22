import test from 'node:test';
import assert from 'node:assert/strict';
import {preflop} from './study/content/preflop/preflop.js';
import nodes from './study/data.js';

function values(id){
  return preflop.find(l=>l.id===id).sections[4]?.chart.rows.map(([,v])=>v);
}

test('once the action gets to the small blind, a 44 open needs both mutually compatible blind hands to fold',()=>{
  const lesson=preflop.find(l=>l.id==='first-in');
  for(const opener of ['UTG','HJ','CO','BTN']){
    assert.ok(lesson.nodeIds.includes('d30-'+opener+'-SB-2'));
    assert.ok(lesson.nodeIds.includes('c30-BB-'+opener));
  }
  assert.deepEqual(values('first-in'),[18.38,16.37,13.52,10.18]);
});

test('removing TT, JJ and A9o from small BTN 3bets helps Q9o but hurts QJo',()=>{
  assert.deepEqual(values('queen-nine'),[33.48,35.43,38.06,36.71]);
});

test('the small BTN open induces three suited kings that fold to a direct jam and pay AA more than JTs',()=>{
  for(const h of ['K4s','K3s','K2s']){
    assert.equal(nodes['d10-BTN-BB-2'].hands[h].freq.at(-1),1);
    assert.equal(nodes['c10-BB-BTN'].hands[h].freq[0],1);
  }
  assert.deepEqual(values('short-button'),[8.11,-.1,8.17,-.06,8.28,-.1]);
});

test('66 faces similar fold equity but a progressively weaker calling range from these four openers',()=>{
  assert.deepEqual(values('six-six'),[33.91,37.82,41.38,45.41]);
});

test('excluding all QJo still leaves the LJ shove above the BB KJo break-even price',()=>{
  assert.deepEqual(values('call-ten'),[41.96,41.9,43.38,42.39]);
});
