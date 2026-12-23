import test from 'node:test';
import assert from 'node:assert/strict';
import nodes from './study/data.js';
import {actionKind} from './study/strategy-profile.js';
import {approachCases,approachState,approachPath,inspectApproach,conditionalMix} from './study/approach-model.js';

const resolve=path=>approachState(path.split('/'));

test('holding all eight stacks and the 2bb price constant reveals an exchange hidden by a 0.3 point net change',()=>{
  const state=resolve('approach/near/HJ/250/33/raise/chip');
  assert.deepEqual(state.points.map(p=>p.step),['chip','750','500','250','180','160','152','100']);
  assert.equal(state.current.id,'i25a-HJ');
  assert.equal(state.reference.id,'s17657-HJ');
  const d=inspectApproach(state);
  assert.deepEqual(d.primary.map(p=>p.step),['chip','250','180','160','152']);
  assert.deepEqual(d.primary.map(p=>+(100*p.total).toFixed(1)),[29.2,28.9,32.1,35.2,38.9]);
  assert.deepEqual(d.primary.map(p=>+(100*p.rate).toFixed(1)),[86.3,0,67.6,100,100]);
  assert.equal(+d.overlap.lost.toFixed(2),29.77);
  assert.equal(+d.overlap.added.toFixed(2),25.34);
  assert.ok(d.overlap.rows.find(x=>x.hand==='A5o').after>11.99);
  assert.equal(d.current.opponent,'BB');
  assert.equal(d.priceChange,false);
  assert.equal(d.reference.rp,0);
});

test('one blind hand can turn from a raise to a jam and then to a call, without changing the price',()=>{
  const s=resolve('approach/near/BB-CO/160/JTs/jam/250');
  const d=inspectApproach(s);
  assert.deepEqual(d.primary.map(p=>+(100*p.rate).toFixed(1)),[0,100,100,0,.3]);
  assert.equal(d.current.opponent,'CO');
  assert.equal(d.current.rp,d.current.table.rp[60]);
  assert.notEqual(d.current.rp,d.current.table.rp[39]);
  assert.equal(d.priceChange,false);
  assert.equal(inspectApproach(resolve('approach/near/BB-CO/152/JTs/jam/250')).priceChange,true);
});

test('prefer the native 2bb ChipEV opener and its matched blind, three-bet and four-bet responses',()=>{
  const start=resolve('approach/equal/BTN/250/22/raise/chip');
  assert.equal(start.reference.id,'f7979-BTN');
  const bb=inspectApproach(resolve('approach/equal/BB-BTN/250/AQo/call/chip'));
  assert.equal(bb.priceChange,bb.reference.node.line[0]!==bb.current.node.line[0]||
    bb.reference.node.actions.some((a,i)=>!a.jam&&a.code!==bb.current.node.actions[i]?.code));
  assert.equal(bb.reference.id,'ap-7979-BTN-BB-R2');
  assert.equal(bb.priceChange,false);
  for(const seat of ['UTG','UTG+1','LJ','HJ','CO','BTN','SB']){
    const s=resolve('approach/equal/BB-'+seat+'/250/AQo/call/chip');
    assert.equal(s.reference.id,'ap-7979-'+seat+'-BB-R'+(seat==='SB'?3:2));
  }
  const limp=resolve('approach/equal/BB-limp/250/22/call/chip');
  assert.equal(limp.reference.id,'ap-7979-SB-BB-C');
  const reraised=inspectApproach(resolve('approach/equal/BTN-BB3/250/76s/call/chip'));
  assert.equal(reraised.reference.id,'ap-7979-BTN-BB-R2-R7.5');
  assert.equal(reraised.reference.node.parent,bb.reference.id);
  assert.equal(reraised.priceChange,false);
  for(const suffix of ['','-jam']){
    const end=resolve('approach/equal/BB-BTN4'+suffix+'/250/AKs/call/chip');
    assert.equal(inspectApproach(end).priceChange,false);
    assert.equal(end.reference.node.parent,reraised.reference.id);
    assert.equal(end.current.node.parent,reraised.current.id);
    assert.equal(end.current.id,'ap-9648-BTN-BB-R2-R7.5-'+(suffix?'R30':'R15'));
  }
  const missing=resolve('approach/near/BTN-BB3-jam/160/AQo/call/chip');
  assert.equal(missing,null);
});

test('do not turn an unobserved choice into a fold or show unnormalised class mass as a conditional percentage',()=>{
  const sample={actions:[{code:'F'},{code:'C'},{code:'R8'}],hands:{K9s:{freq:[.38,.4,.17],reach:3.8},JJ:{freq:[0,0,0],reach:0}}};
  const a=conditionalMix(sample,'K9s');
  assert.equal(+a.freq[0].toFixed(3),.4);
  assert.equal(a.scaled,true);
  assert.equal(conditionalMix(sample,'JJ'),null);
  assert.equal(conditionalMix(sample,'22'),null);
  assert.deepEqual(sample.hands.K9s.freq,[.38,.4,.17]);
});

test('every published stage comparison resolves to an exact table, actor and hand without a payment-model crossover',()=>{
  const cases=approachCases();
  assert.ok(cases.length>=200);
  for(const path of cases){
    const s=resolve(path);
    assert.equal(approachPath(s),path);
    if(s.points.length===1){
      assert.ok(s.defence||s.extra);
      assert.equal(s.ref,'only');
      assert.equal(s.reference,undefined);
    }else assert.notEqual(s.current.id,s.reference.id);
    for(const point of [s.current,s.reference].filter(Boolean)){
      const h=point.node.hands[s.hand];
      assert.ok(h?.reach>0&&h.freq.some(x=>x>0),path+' '+point.id);
      assert.ok(point.node.actions.some(a=>actionKind(a)===s.metric),path+' '+s.metric);
    }
    for(const p of s.points){
      assert.deepEqual(nodes[p.id].stacks,nodes[s.current.id].stacks);
      assert.equal(nodes[p.id].actor,nodes[s.current.id].actor);
      assert.equal(nodes[p.id].mode,p.step==='chip'?'ChipEV':'ICM');
      if(p.table)assert.equal(nodes[p.id].stage,p.table.stage);
    }
  }
  for(const bit of ['near/HJ/252/33/raise/chip','far/HJ/250/33/jam/250','equal/XX/250/33/jam/chip','near/HJ/250/3A/raise/chip','near/HJ/250/33/raise/chip/no','near/HJ/250/33/__proto__/chip']){
    assert.equal(resolve('approach/'+bit),null);
  }
});

test('a four-bet size outside the menu is absent even though the player can still jam',()=>{
  const d=inspectApproach(resolve('approach/equal/BTN-BB3/180/AA/raise/250'));
  assert.equal(d.current.total,null);
  assert.equal(d.current.rate,null);
  assert.equal(d.current.count,null);
  assert.equal(d.current.mix.freq.length,3);
  assert.ok(d.reference.total>0);
  const jam=inspectApproach(resolve('approach/equal/BTN-BB3/180/AA/jam/250'));
  assert.ok(jam.current.total>0);
  assert.equal(jam.current.rate,0);
});
