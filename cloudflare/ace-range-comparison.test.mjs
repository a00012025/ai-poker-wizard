import test from 'node:test';
import assert from 'node:assert/strict';
import {articleById} from './study/catalog.js';
import nodes from './study/data.js';

const lesson=slug=>articleById.get('core-ace-'+slug)?.lesson;
const values=(slug,i)=>lesson(slug).sections[i].chart.rows.map(([,v])=>v);

test('the A63 comparison keeps the LJ and BTN opening ranges, prices and suit decision on the same flop',()=>{
  const item=lesson('mix');
  assert.ok(item);
  const {from,to,hand}=item.sections[1].rangeSwap;
  assert.equal(hand,'KQs');
  assert.deepEqual(item.dealStudy,{id:from,combo:'KdQd'});
  assert.deepEqual([from,to].map(k=>[nodes[k].depth,nodes[k].actor,nodes[k].pot,nodes[k].board]),
    [[80,'LJ',6.1,'Ah6d3c'],[80,'BTN',6.1,'Ah6d3c']]);
  assert.deepEqual(values('mix',0),[60.45,54.73]);
});

test('holding LJ weights fixed, KQo adds more combinations than the larger shift in A9o, and K7s goes the other way',()=>{
  assert.deepEqual(values('mix',2),[.46,2.6,3.05,-1.25,-2.18]);
  assert.deepEqual(values('mix',3),[30.37,95.33,80.58,49.42]);
});

test('the opening-range change contributes less on A72 than it does on A96, including fractions of hands',()=>{
  assert.deepEqual(values('mix',5),[86.67,97.03,97.63,74.45,86.67,89.69]);
});

test('the KTo and K9o example uses actual 2bb reactions in both seats',()=>{
  const item=lesson('mix');
  const [left,right]=item.nodeIds.filter(k=>k.endsWith('Ah6d3c-X-vs-R2'));
  assert.equal(nodes[left]?.parent,item.sections[1].rangeSwap.from);
  assert.equal(nodes[right]?.parent,item.sections[1].rangeSwap.to);
  assert.deepEqual(values('mix',4),[99.28,0,100,.15]);
});

test('the big blind moves from folding to calling the same offsuit king at the same price',()=>{
  const item=lesson('kicker');
  assert.ok(item);
  assert.deepEqual(item.dealStudy,{id:'srp80-lj-bb-Ah6d3c-X-vs-R2',combo:'KsTd'});
  assert.deepEqual(values('kicker',0),[34,45.5]);
  assert.deepEqual(values('kicker',1),[-.02737,.4094]);
  assert.deepEqual(values('kicker',3),[.00585,-.05854,-.28009,.6448,.41403,.10761]);
  assert.deepEqual(values('kicker',4),[.5,85.3,99.9]);
});

test('small-bet response shares distinguish what folds to K7 and what pays KQ after removing both cards',()=>{
  assert.deepEqual(values('kicker',5),[43.07,36.04,67.67,75.98]);
  assert.deepEqual(values('kicker',6),[28.84,40.06,21.34,29.65]);
});

test('the count of worse hands only uses bets still possible against the selected KTo suit',()=>{
  assert.deepEqual(values('kicker',2),[32.26,51.34]);
});

test('near-range A63 and A72 bets can hide a twenty-point change in the half-pot size',()=>{
  const item=lesson('protect');
  assert.ok(item);
  assert.deepEqual(item.dealStudy,{id:'srp50-btn-bb-Ah6d3c-X',combo:'7h7d'});
  assert.deepEqual(values('protect',0),[99.68,99.96,99.9,99.98]);
  assert.deepEqual(values('protect',1),[.87,20.72,1.02,19.62]);
  assert.deepEqual(values('protect',2),[.1,2.77,15.1,40.42,40.81,4.07]);
});

test('at one-third pot KK gets more folds but denies less equity than sevens',()=>{
  assert.deepEqual(values('protect',3),[41.02,39.18,3.7,18.89]);
  assert.deepEqual(values('protect',4),[.07,.093,.366,.451]);
  assert.deepEqual(values('protect',5),[0,.15,97.11,.89,62.81,98.85]);
  assert.deepEqual(values('protect',6),[40.81,11.9,40.42,43.5]);
});

test('the final A63 exercise compares K9o folds with real calls from pairs at the same price',()=>{
  const item=lesson('protect');
  const id=item.dealStudy.id+'-vs-R3p35';
  assert.ok(item.nodeIds.includes(id));
  const {actor,hands,actions}=nodes[id];
  assert.equal(actor,'BB');
  const [fold,call]=['F','C'].map(code=>actions.findIndex(a=>a.code===code));
  const k9=hands.K9o;
  const pct=n=>(n*100).toFixed(2)+'%';
  assert.ok(item.transfer.includes(pct(k9.freq[fold])));
  assert.ok(item.resolution.includes((k9.ev[fold]-k9.ev[call]).toFixed(5)+'bb'));
  for(const h of ['K6o','K3o']){
    assert.ok(hands[h].reach>0);
    assert.ok(item.resolution.split(h)[1]?.slice(0,20).includes(pct(hands[h].freq[call])),h);
  }
});
