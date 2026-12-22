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

test('the Q62 example removes the actual Q, 6 and 2 and does not count two pair as inferior top pair',()=>{
  assert.deepEqual(values('defend'),[23.99,32,.01,16]);
});

test('a checked BB option is worth 1.239bb and does not vanish when calibrating required postflop equity',()=>{
  assert.deepEqual(values('free-flop'),[37.77,38.29,37.7,36.91]);
});

test('with all 30bb stacks the BB calls more but never jams at 15.2 percent, despite the same minraise',()=>{
  const lesson=preflop.find(l=>l.id==='icm-big-blind');
  for(const prefix of ['i25','t10237','t11594','i15']){
    for(const p of ['UTG','BTN']){
      const key=prefix+'-BB-'+p;
      assert.ok(lesson.nodeIds.includes(key)&&lesson.nodeIds.includes(prefix+'-'+p));
      assert.ok(nodes[key].stacks.every(d=>d===30));
      assert.equal(nodes[key].pot,4.5);
    }
  }
  assert.deepEqual(values('icm-big-blind'),[65.9,55,59.6,70.2,78]);
  assert.deepEqual(lesson.sections[5]?.chart.rows.map(([,v])=>v),[11.6,6.1,3.7,.8,0]);
});

test('the 8bb line counts both flats and reraises for KQo while the shove receives only 0.03 calls',()=>{
  assert.deepEqual(values('bounty-defense'),[6,3.22,6,6,12,.03]);
});

test('the same 77 to 99 group strengthens the 66 caller pool but weakens it against TT',()=>{
  assert.deepEqual(values('bounty-blinds'),[43.28,45.76,54.45,51.44]);
});
