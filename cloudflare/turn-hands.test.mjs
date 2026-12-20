import test from 'node:test';
import assert from 'node:assert/strict';
import nodes from './study/data.js';
import deals from './study/deals.json' with {type:'json'};
import decisions from './study/suit-decisions.json' with {type:'json'};
import {handClass} from './study/hand-classes.js';
import {turnHand} from './study/turn-hands.js';

const called='c30-BTN-7d6c5c9c',ip=called+'-X',raised='xr-9c-X';
const near=(a,b)=>assert.ok(Number.isFinite(a)&&Math.abs(a-b)<1e-12,a+' ≠ '+b);

test('K7s equity weights each suit by the legal BB pairings, but EV and strategy stay on the original BTN class',()=>{
  const result=turnHand(raised,'K7s');
  assert.equal(result.status,'ready');
  assert.equal(result.actor,'BTN');
  assert.equal(result.combo,'');
  const {BB,BTN}=deals[raised].players;
  const other=JSON.parse(BB.rows);
  let points=0,pairs=0;
  for(const [combo,reach,equity] of JSON.parse(BTN.rows)){
    if(handClass(combo)!=='K7s')continue;
    for(const [cards,weight] of other){
      if(cards.includes(combo.slice(0,2))||cards.includes(combo.slice(2)))continue;
      pairs+=reach*weight;
      points+=reach*weight*equity;
    }
  }
  near(result.mass,.818656069655);
  near(result.equity,points/pairs);
  near(result.equity,.5234906937495387);
  assert.equal(result.check,.5555);
  assert.equal(result.bet,.4445);
  assert.deepEqual(result.actions[2],{code:'R6.55',jam:false,freq:.42653,ev:13.94678});
});

test('one club combo keeps its precise equity and line, reversing the cards does not duplicate it',()=>{
  const r=turnHand(raised,'K7s','7cKc');
  assert.deepEqual(r,turnHand(raised,'K7s','Kc7c'));
  assert.equal(r.combo,'Kc7c');
  assert.deepEqual([...r.combos].sort(),['Kc7c','Kh7h','Ks7s']);
  near(r.mass,.334656042475);
  assert.equal(r.equity,.983243555);
  assert.equal(r.bet,.007);
  assert.deepEqual(r.actions[2],{code:'R6.55',jam:false,freq:.005,ev:29.46136});
  const checked=turnHand('xx-9c-X','K7s','Kc7c');
  assert.equal(checked.status,'thin');
  near(checked.mass,.0010000000475);
  near(checked.equity,.987098992);
  assert.equal(checked.bet,null);
});

test('88 includes all six physical hands in the deal but only three in its published action mix',()=>{
  const hand=turnHand(ip,'88');
  assert.equal(hand.combos.length,6);
  assert.equal(new Set(hand.combos).size,6);
  near(hand.mass,.20700001472088);
  near(hand.strategyMass,.2020000144834);
  near(hand.equity,.8132335422048035);
  assert.equal(hand.bet,.9034);
  const one=turnHand(ip,'88','8d8h');
  assert.equal(one.combo,'8h8d');
  assert.equal(one.bet,.965);
  assert.deepEqual(one.actions[2],{code:'R3.15',jam:false,freq:.941,ev:9.21049});
  const thin=turnHand(ip,'88','8s8c');
  assert.ok(hand.combos.includes(thin.combo));
  assert.equal(thin.status,'thin');
  assert.equal(thin.strategyMass,0);
  near(thin.mass,.00200000009499);
  near(thin.equity,.842615157);
  assert.equal(thin.check,null);
  assert.deepEqual(thin.actions,[]);
});

test('the reporting cutoff applies to each holding, even if the class exceeds half a percent in total',()=>{
  const allThin=turnHand(ip,'KQs');
  assert.equal(allThin.status,'thin');
  assert.equal(allThin.combos.length,3);
  near(allThin.mass,.00600000028497);
  near(allThin.equity,.433877479279357);
  assert.equal(allThin.bet,null);
  const atCut=turnHand('limp-Ad6s2h-vs-R1-C-9c','TT','TsTh');
  assert.equal(atCut.status,'ready');
  assert.equal(atCut.strategyMass,.005);
  assert.equal(atCut.bet,1);
});

test('a board collision differs from a legal combo or an entire class filtered out earlier',()=>{
  const blocked=turnHand('xx-9c-X','A9o','Ad9c');
  const missing=turnHand(called,'QTs','QhTh');
  const empty=turnHand(raised,'88');
  assert.equal(blocked.status,'blocked');
  assert.equal(missing.status,'absent');
  assert.ok(missing.combos.includes('QcTc'));
  assert.equal(empty.status,'absent');
  assert.deepEqual(empty.combos,[]);
  for(const outcome of [blocked,missing,empty]){
    assert.equal(outcome.mass,0);
    assert.equal(outcome.strategyMass,0);
    assert.equal(outcome.equity,null);
    assert.equal(outcome.bet,null);
    assert.deepEqual(outcome.actions,[]);
  }
  const live=turnHand('xx-2h-X','A9o','Ad9c');
  assert.equal(live.status,'ready');
  assert.equal(live.actions[2].freq,.435);
  assert.equal(live.actions[5].freq,.435);
});

test('a pure check is a real zero with EVs, and rounding cannot produce a probability above 100%',()=>{
  const bb=turnHand(called,'87s','8c7c');
  assert.equal(bb.actor,'BB');
  assert.equal(bb.status,'ready');
  assert.equal(bb.equity,1);
  assert.equal(bb.bet,0);
  assert.equal(bb.check,1);
  assert.deepEqual(bb.actions.at(-1),{code:'RAI',jam:true,freq:0,ev:17.544});
  const ip=turnHand('c30-BTN-Ad6s2h6c-X','Q6s');
  near(ip.actions.reduce((sum,a)=>sum+a.freq,0),1.00001);
  assert.equal(ip.bet,1);
});

test('a pending deal has no known mass and cannot borrow from a neighbouring line',t=>{
  const saved=deals[ip];
  t.after(()=>{deals[ip]=saved});
  deals[ip]=undefined;
  const r=turnHand(ip,'88');
  assert.equal(r.status,'unavailable');
  assert.equal(r.mass,null);
  assert.equal(r.equity,null);
  assert.equal(r.bet,null);
});

test('a pending suit strategy retains a known deal without pretending the reach was too low',t=>{
  const saved=decisions[raised];
  t.after(()=>{decisions[raised]=saved});
  decisions[raised]=undefined;
  const r=turnHand(raised,'K7s','Kc7c');
  assert.equal(r.status,'unavailable');
  near(r.mass,.334656042475);
  near(r.equity,.983243555);
  assert.equal(r.strategyMass,null);
  assert.equal(r.bet,null);
});

test('only turn openers and their checked-to decisions accept a matching physical holding',()=>{
  for(const [id,n] of Object.entries(nodes)){
    if(n.street!=='turn')continue;
    const result=turnHand(id,'AA');
    if(n.line[2]&&n.line[2]!=='X')assert.equal(result,null,id);
    else assert.equal(result.actor,n.actor,id);
  }
  for(const args of [['constructor','AA'],['c30-BTN-7d6c5c','88'],[ip,'AA','AdAd'],
    [ip,'A9s','Ad9h'],[ip,'88','8s8x'],[ip,'23o'],[ip,'all'],[ip,'88',null]]){
    assert.equal(turnHand(...args),null);
  }
});

test('the fourth king removes every Kx while aces have the best possible kicker at both decisions',()=>{
  const id='c30-BTN-KhKdKc-X-vs-R1p9-C-Ks';
  for(const seat of [id,id+'-X']){
    assert.equal(turnHand(seat,'AKs')?.status,'blocked');
    assert.equal(turnHand(seat,'KQo')?.status,'blocked');
    // BB no longer has AQo but BTN does. In contrast to AK, it
    // is absent due to earlier actions, not physically impossible.
    assert.equal(turnHand(seat,'AQo').status,seat===id?'absent':'ready');
    const hands=turnHand(seat,'A2o');
    assert.equal(hands.status,'ready');
    assert.ok(hands.equity>=.5);
    assert.ok(hands.equity<1);
    assert.ok(hands.combos.every(c=>!c.includes('K')));
  }
});
