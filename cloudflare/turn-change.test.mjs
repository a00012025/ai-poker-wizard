import test from 'node:test';
import assert from 'node:assert/strict';
import {turnChange} from './study/turn-change.js';

const stem='c30-BTN-7d6c5c-vs-R1p9-C-';
const low=stem+'2h-X',club=stem+'9c-X';
const near=(a,b,e=1e-12)=>assert.ok(Math.abs(a-b)<e,a+' ≠ '+b);
const percent=v=>+(100*v).toFixed(2);

test('overlapping frequencies use each player’s own starting mass, independent of legal opponent mass',()=>{
  const pair=turnChange(low,club);
  // With both bets made by BTN, pairing each hand with its legal BB
  // opponents instead would give 46.55%, 48.83% and 95.22% in common.
  const {a,b,increase,decrease,shared}=pair;
  assert.deepEqual([a.solver,b.solver,shared,increase,decrease,a.excess,b.excess].map(percent),
    [46.03,48.36,95.73,26.93,24.08,2.58,2.06]);
  near(a.coverage,.999977,.000001);
  assert.ok(b.coverage<1&&b.coverage>.99997);
  const ace=pair.rows.find(h=>h.combo==='Ac2c');
  near(ace.overlap,.002586488189379035);
  near(ace.delta,ace.overlap*.995);
  const pairDraw=pair.rows.find(h=>h.combo==='8s5s');
  near(pairDraw.delta,-pairDraw.overlap);
  // No strategy is imputed for the blocked end of a pair.
  const dead=pair.rows.find(h=>h.combo.includes('9c'));
  assert.ok(dead.a.mass>0);
  assert.equal(dead.b,null);
  assert.equal(dead.overlap,0);
  assert.equal(dead.delta,0);
});

test('changing flop action can make the shared range bet less even when the whole seat bets more',()=>{
  const first='hj-Ad6s2h-X-X-9c-X',later='hj-Ad6s2h-X-vs-R1p35-C-9c-X';
  const {a,b,shared,increase,decrease}=turnChange(first,later);
  assert.deepEqual([shared,increase-decrease,b.excess-a.excess].map(percent),[68.13,-11.23,12.6]);
  assert.ok(b.solver>a.solver);
});

for(const [first,second]of [[low,club],['xr-2h-X','xx-2h-X'],['limp-Ad6s2h-X-X-9c','limp-Ad6s2h-vs-R1-C-9c']]){
  test('reversing '+first+' and '+second+' preserves every contribution and reports uncovered ranges',()=>{
    const ab=turnChange(first,second),ba=turnChange(second,first);
    near(ab.shared,ba.shared);
    near(ab.increase,ba.decrease);
    near(ab.decrease,ba.increase);
    for(const v of [ab,ba]){
      near(v.b.measured-v.a.measured,v.increase-v.decrease+v.b.excess-v.a.excess);
      const unknown=2-v.a.coverage-v.b.coverage;
      assert.ok(unknown>0);
      for(const s of [v.a,v.b])assert.ok(Math.abs(s.measured-s.solver)<=1-s.coverage+.00001);
    }
  });
}

test('a missing seat, changing two variables or comparing an unrelated node never creates a counterfactual',()=>{
  for(const peer of [low,stem+'9c','xx-9c-X','hj-Ad6s2h-X-X-9c-X','c30-BTN-7d6c5c','unknown']){
    assert.equal(turnChange(low,peer),null,peer);
  }
  assert.equal(turnChange(null,club),null);
});
