import test from 'node:test';
import assert from 'node:assert/strict';
import spots from './study/selected-flops.json' with {type:'json'};
import {rangeSwap} from './study/range-swap.js';

const close=(a,b,eps=1e-7)=>assert.ok(Math.abs(a-b)<eps,a+' ≠ '+b);
const node=(p,d=80,b='Ah6d3c')=>spots['srp'+d+'-'+p+'-bb-'+b+'-X'];
const lj=node('lj'),btn=node('btn');

test('keep all 56 LJ weights and substitute all bet sizes of each BTN class before changing range',()=>{
  const {from,borrowedPct,to,rows}=rangeSwap(lj,btn);
  assert.deepEqual([from.count,to.count,rows.length],[56,114,56]);
  close(from.mass,266.624);
  close(to.mass,652.848);
  close(from.pct,71.39836217);
  close(borrowedPct,86.21832371);
  close(to.pct,86.66555687);
  const k=rows.find(r=>r.hand==='KQs'),ace=rows.find(r=>r.hand==='A9o');
  assert.deepEqual([k.fromMass,k.toMass,ace.fromMass,ace.toMass],[4,4,.576,9]);
  close(k.fromPct,30.375);
  close(k.toPct,95.325);
  close(ace.fromPct,6.222);
  close(ace.toPct,85.689);
  for(const [hand,pp] of [['KQs',.9744059],['A9o',.1716762],['KQo',1.1443081],['K7s',-.4673248],['QJo',-.8164756]]){
    close(rows.find(r=>r.hand===hand).pp,pp);
  }
});

test('contributions sum to the first change on each flop and stack, including the near-saturated 50bb boards',()=>{
  for(const [d,b,pct] of [[80,'As7d2c',97.0293],[80,'Ah9d6c',86.6678],[50,'Ah6d3c',99.9603],[50,'As7d2c',99.9815]]){
    const x=rangeSwap(node('lj',d,b),node('btn',d,b));
    close(x.borrowedPct,pct,.0001);
    close(x.rows.reduce((s,r)=>s+r.pp,0),x.borrowedPct-x.from.pct);
    assert.ok(x.rows.every(r=>r.fromPct<=100&&r.toPct<=100));
  }
  assert.equal(rangeSwap(node('utg+1'),btn).from.count,53);
  assert.equal(rangeSwap(node('hj'),btn).from.count,64);
});

test('a menu permutation does not change the sum, and a jam counts as a bet even when the other sizes are absent',()=>{
  const edit=(source,bet)=>{
    const n=structuredClone(source);
    n.actions=[{code:'RAI',jam:true,freq:bet},{code:'X',jam:false,freq:1-bet}];
    for(const hand of Object.values(n.hands))hand.freq=[bet,1-bet];
    return n;
  };
  const a=edit(lj,.1),b=edit(btn,.4);
  b.actions.reverse();
  for(const hand of Object.values(b.hands))hand.freq.reverse();
  const x=rangeSwap(a,b);
  close(x.from.pct,10);
  close(x.borrowedPct,40);
  close(x.to.pct,40);
});

test('reject an unmatched board, price, effective stack, check, opener or response menu',()=>{
  for(const invalid of [
    node('btn',80,'As7d2c'),node('btn',50),
    {...btn,pot:6.2}, {...btn,actor:'HJ'}, {...btn,mode:'ICM'},
    {...btn,line:[btn.line[0],'','']}, {...btn,line:[btn.line[0],'X-R2','']},
    {...btn,line:['F-F-F-F-F-R2.3-C-C','X','']},
    {...btn,actions:btn.actions.map(a=>a.code==='R2'?{...a,code:'R3'}:a)},
    {...btn,actions:btn.actions.map(a=>a.code==='RAI'?{...a,jam:false}:a)}
  ])assert.throws(()=>rangeSwap(lj,invalid),/range swap/i);
});

test('never treat a missing or malformed class as a check or discard unmatched source hands',()=>{
  assert.throws(()=>rangeSwap(btn,lj),/range swap/i);
  for(const alter of [
    n=>delete n.hands.K7s,n=>n.hands.A9o.reach=0,
    n=>n.hands.KQo.freq.pop(),n=>n.hands.A9o.freq[0]=NaN,
    n=>n.hands.KQs.freq[1]=.1,n=>n.actions[1].freq+=.02
  ]){
    const n=structuredClone(btn);
    alter(n);
    assert.throws(()=>rangeSwap(lj,n),/range swap/i);
  }
});
