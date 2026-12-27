import test from 'node:test';
import assert from 'node:assert/strict';
import {secondShot} from './study/content/flop/ring-single-barrel.js';
import {raiseNow} from './study/content/flop/ring-single-raise.js';
import {spot,delayedBet,leadAndRespond,shoveCall} from './study/content/flop/ring-single-study.js';

test('a turn call must average both unseen AQ suits before deciding, then remove the shown club',()=>{
  const m={pot:'SRP',depth:35,opener:'UTG',defender:'HJ'};
  const keep=({combo})=>['AcQc','QcAc','AdQd','QdAd'].includes(combo);
  const result=secondShot(m,'UTG','KhTd4c','Jc9c',2,keep,7,()=>true);
  assert.equal(result.barrel,100);
  // On 8c, 9 clean wins versus AcQc and 17 versus AdQd, out of 44 rivers.
  // Hero cannot identify the ace and fold only against the better draw.
  const turn=card=>result.cards.find(x=>x.card===card);
  assert.equal(turn('8c').equity,29.55);
  assert.equal(turn('8c').value,.357);
  assert.equal(turn('Qc').equity,93.18);
  assert.equal(result.defend,17.78);
  assert.equal(result.once,.758);
  assert.equal(result.twice,.013);
  const noBarrel=secondShot(m,'UTG','KhTd4c','Jc9c',2,keep,7,()=>false);
  assert.equal(noBarrel.twice,result.once);
  assert.equal(noBarrel.defend,null);
});

test('a flop raise counts the entire wager only when called, and refunds the excess when the lead folds',()=>{
  const m={pot:'SRP',depth:35,opener:'UTG',defender:'CO'};
  const play=(hand,action,first)=>raiseNow(m,'UTG','AhKhQh',hand,2.3,8,()=>action,first);
  const aces=r=>r.hand==='AA';
  const drop=play('JhTh','fold',aces);
  assert.deepEqual([drop.flat,drop.raise,drop.delta,drop.fold],[9.2,9.2,0,100]);
  const call=play('JhTh','call',aces),jam=play('JhTh','jam',aces);
  assert.deepEqual([call.raise,call.call,call.callEq],[14.9,100,100]);
  assert.deepEqual([jam.raise,jam.jam,jam.jamEq,jam.price],[39.7,100,100,34.21]);
  const lose=play('9s9d','jam',r=>r.category===8);
  assert.deepEqual([lose.flat,lose.raise,lose.jamGain],[-2.3,-8,-24.8]);
});

test('a delayed bet chooses once per visible turn and weights turns by unblocked opponents',()=>{
  const m=spot(60,'UTG+1','CO','king','ip');
  const x=delayedBet(m,'UTG+1','Kc7h2c','6d6s',5,()=>true,
    r=>r.hand==='AA'&&r.combo.includes('Ad')&&r.combo.includes('As')||
       r.hand==='55'&&r.combo.includes('5d')&&r.combo.includes('5s'));
  // Both AA and 55 open 100%. On either six hero wins 42 of 44 against
  // AA and all 44 against 55. Ad/As remove AA, leaving 42 wins against 55.
  assert.equal(x.cards.length,47);
  assert.equal(x.cards.find(r=>r.card==='6c').gain,4.773);
  assert.equal(x.cards.find(r=>r.card==='Qh').gain,0);
  assert.equal(x.cards.find(r=>r.card==='5s').gain,-4.545);
  assert.equal(x.bet,6.67); // 6 of 90 (opponent,turn) pairs
  assert.equal(x.gain,.313);
});

test('a flop lead can gain more with the weaker draw even after folding to a raise',()=>{
  const m=spot(100,'UTG+1','SB','pairLow');
  const tryHand=(h,stay,reraise)=>leadAndRespond(m,'UTG+1','7h6h6d',h,2,10,stay,reraise);
  const always=()=>true,never=()=>false;
  // If everyone raises, hero can call against the full range. If no
  // one raises, the first bet stands. Raises take priority over flats.
  const none=tryHand('5h3h',always,never);
  assert.equal(none.gain,none.flat);
  assert.equal(none.raised,0);
  const all=tryHand('5h3h',never,always);
  assert.equal(all.raised,100);
  assert.equal(all.price,30.08);
  assert.equal(all.gain,.087);
  const stay=r=>r.category>=2;
  const raises=r=>r.category>=3||r.combo[1]==='h'&&r.combo[3]==='h';
  const weak=tryHand('5h3h',stay,raises),strong=tryHand('5h4h',stay,raises);
  assert.deepEqual([weak.flat,weak.raised,weak.equity,weak.gain],[1.479,11.94,25.87,1.152]);
  assert.deepEqual([strong.flat,strong.raised,strong.equity,strong.gain],[1.345,11.98,34.64,1.051]);
});

test('a rare shove keeps its 0.005 reach until after conditioning, even when the displayed percentage is zero',()=>{
  const m=spot(40,'HJ','CO','pairLow');
  const play=p=>shoveCall(m,'CO','Ah8d8c','As8s',5,r=>r.hand==='AA'?1:r.hand==='87s'?p:0);
  const trap=play(0);
  const total=115.62+11.988*.13514; // QJo keeps the published reach and call rate.
  assert.ok(Math.abs(trap.frequency-.005/total)<1e-12);
  assert.ok(Math.abs(trap.equity-44/990)<1e-10);
  assert.ok(Math.abs(trap.gain-(82.5*44/990-32.7))<1e-10);
  assert.ok(Math.abs(trap.average-trap.gain*.005/total)<1e-12);
  assert.ok(play(.0035).gain<0);
  assert.ok(play(.004).gain>0);
  assert.throws(()=>play(1.1),RangeError);
});

test('a check-shove can reach the whole effective stack but leaves no legal re-shove',()=>{
  const m=spot(14,'BTN','SB','run');
  const play=(size,reply,bet=2)=>raiseNow(m,'BTN','KdQcJh','JsTc',bet,size,()=>reply,
    r=>r.combo==='AsTs'||r.combo==='TsAs');
  // Against AsTs, JsTc wins 24 of 990 runouts and splits 129 more.
  const x=play(12,'call');
  assert.deepEqual([x.flat,x.raise,x.callEq,x.call],[-1.106,-9.318,8.94,100]);
  assert.equal(play(12,'fold').raise,8);
  assert.equal(play(12,'call',8).raise,x.raise);
  assert.throws(()=>play(11,'call',8),RangeError);
  assert.throws(()=>play(12,'call',12),RangeError);
  assert.throws(()=>play(12.1,'fold'),RangeError);
  assert.throws(()=>play(12,'jam'),RangeError);
});

test('after a 2.1bb open the last 27.9bb exactly fills a 30bb stack in both 6.7bb and 6.2bb pots',()=>{
  for(const [seat,pot] of [['UTG+1',6.7],['SB',6.2]]){
    const m=spot(30,'UTG',seat,'run');
    const play=(to,a)=>raiseNow(m,seat,'KdQhTc','AsAc',2,to,()=>a,()=>true);
    assert.equal(play(27.9,'fold').raise,pot+2);
    assert.throws(()=>play(27.9,'jam'),RangeError);
    assert.throws(()=>play(27.901,'call'),RangeError);
    assert.throws(()=>shoveCall(m,seat,'KdQhTc','AsAc',27.9,()=>1),RangeError);
  }
});

test('a lead can face the remaining 27.9bb, including an all-in below a full raise',()=>{
  const m=spot(30,'UTG','UTG+1','run');
  const price=(bet,to)=>leadAndRespond(m,'UTG+1','KdQhTc','AsAc',bet,to,()=>false,()=>true).price;
  assert.equal(price(2,27.9),41.44);
  assert.equal(price(16,27.9),19.04);
  assert.throws(()=>price(16,27.89),RangeError);
});
