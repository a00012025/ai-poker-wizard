import test from 'node:test';
import assert from 'node:assert/strict';
import {approachBack} from './study/approach-back.js';
import nodes from './study/data.js';
import tables from './study/icm.json' with {type:'json'};
import {pair} from './study/pressure-pair.js';
import {opposition} from './study/opposition.js';
import {lessonExample} from './study/learning.js';

const round=(v,d=2)=>+v.toFixed(d);
function lesson(key){
  const l=approachBack.find(l=>l.id==='approach-back-'+key);
  assert.ok(l,key);
  return l;
}
const series=key=>lesson(key).sections.map(({chart})=>chart.rows.map(([,v])=>v));

test('the three paths keep a fixed eight-player table and identify exactly which price changed',()=>{
  for(const [key,track,remaining,focus,stages,sizes] of [
    ['connectors','equal',160,'76s',['c30','i25','t10237','t11594','i15'],[8.2,7.5,8,8,10]],
    ['sixteen','near',180,'QQ',['s17657','i25a','t10246','t11623','t11617'],[8,8,8,10,10]],
    ['short','far',152,'Q9o',['s17636','t9572','t9524','t11588','t11601'],[5,5,4.5,4.5,4.5]],
  ]){
    const l=lesson(key),t=tables.find(t=>t.track===track&&t.remaining===remaining);
    assert.deepEqual(l.pressurePreset,{track,remaining,hero:5,villain:7});
    assert.equal(l.focus,focus);
    const main=nodes[l.nodeIds[0]];
    assert.equal(main.actor,'BTN');
    assert.ok(main.hands[focus]?.reach>0);
    for(const [i,k] of stages.entries()){
      const id=k+'-BTN-BB3',n=nodes[id],open=k==='c30'?2.1:2;
      assert.ok(l.nodeIds.includes(id),id);
      assert.deepEqual(n.stacks,t.stacks);
      assert.equal(n.mode,i?'ICM':'ChipEV');
      assert.equal(n.line[0],'F-F-F-F-F-R'+open+'-F-R'+sizes[i]);
      assert.equal(n.pot,round(open+sizes[i]+1.5));
      assert.ok(nodes[n.parent].actions.some(a=>a.code==='R'+sizes[i]&&!a.jam));
    }
    for(const id of l.nodeIds)assert.ok(nodes[id],id);
  }
});

test('at 30bb the 76s call spikes while the 8bb three-bet loses JJ but picks up K5o',()=>{
  const [calls,split,reraises,margins,last]=series('connectors');
  assert.deepEqual(calls,[0,3.48,10.06,93.76,52.6]);
  assert.deepEqual(split,[16.96,27.08,21.81,14.17]);
  assert.deepEqual(reraises,[5.18,.55,.43,2.87]);
  assert.deepEqual(margins,[-.00211,.0031,-.00056,.00108]);
  assert.deepEqual(last,[.97,58.69,52.6,100]);
  const estimates=['98s','76s'].map(h=>opposition(nodes['i15-BB-BTN'],h).find(g=>g.code==='R10'));
  assert.deepEqual(estimates.map(g=>round(g.eq*100,1)),[46.5,44]);
  for(const g of estimates)assert.ok(Math.abs(g.baseShare-nodes['i15-BB-BTN'].actions[2].freq)<.001);
  for(const [k,risk] of [['t10237',12.67],['t11594',13.89]])
    assert.equal(round(pair(tables.find(t=>t.id===k),5,7).rp*100),risk);
  for(const [k,edge] of [['t10237',.02453],['t11594',-.01061]]){
    const n=nodes[k+'-BTN-BB3'];
    assert.equal(n.hands['76s'].reach,4);
    assert.equal(round(n.hands.KQs.ev[2]-n.hands.KQs.ev[1],5),edge);
    assert.equal(nodes[n.parent].hands.AKo.freq[2],1);
  }
});

test('a rare size and an unavailable size are different, and KK and QQ swap roles at 16bb',()=>{
  const [small,pairs,ace,,late]=series('sixteen');
  assert.deepEqual(small,[.05,7.26,5.72]);
  assert.deepEqual(pairs,[13.68,90.88,99.97,2.12]);
  assert.deepEqual(ace,[-.04738,.00095,-.10793]);
  assert.deepEqual(late,[0,100,78.38,48.8]);
  const n=nodes['t10246-BTN-BB3'];
  assert.equal(round(n.hands.KK.ev[2]-n.hands.KK.ev[1],5),-.00038);
  assert.equal(n.hands.AKs.freq[2],1);
  for(const k of ['t11623','t11617']){
    const later=nodes[k+'-BTN-BB3'];
    assert.deepEqual(later.actions.map(a=>a.code),['F','C','R32']);
    assert.equal(later.hands.A9o.freq[0],1);
  }
});

test('the two 32bb BB replies are actual ChipEV siblings, with an all-in call distinct from a shove',()=>{
  const l=lesson('sixteen'),ids=['s17657-BB-BTN4','s17657-BB-BTN4-jam'];
  assert.deepEqual(series('sixteen')[3],[40.73,15.49,43.78,45.22,54.78]);
  for(const id of ids){
    const n=nodes[id];
    assert.ok(l.nodeIds.includes(id));
    assert.equal(n.mode,'ChipEV');
    assert.equal(n.parent,'s17657-BTN-BB3');
    assert.equal(n.actor,'BB');
    assert.equal(n.hands.A9o.reach,.2844);
  }
  const [small,full]=ids.map(id=>nodes[id]);
  assert.equal(small.pot+8,33.5);
  assert.equal(full.pot+24,65.5);
  assert.equal(small.hands.A9o.freq[1],.8002);
  assert.equal(full.hands.A9o.freq[0],1);
  assert.deepEqual(small.hands.KQs.freq,[0,.6996,.3004]);
});

test('Q9o is filtered by the 2bb opening action before its conditional shove rate is applied',()=>{
  const [jam,counts,edge,,bb]=series('short');
  assert.deepEqual(jam,[0,0,3.59,5.39,99.01]);
  assert.deepEqual(counts,[10.35,.56,1.22,1.21]);
  assert.deepEqual(edge,[-.00852,.01349,.01655,-.02623]);
  assert.deepEqual(bb,[6.41,1.29,3.52,1.3]);
  for(const [i,k] of ['t11588','t11601'].entries()){
    const opening=nodes[k+'-BTN'].hands.Q9o,arrived=12*opening.freq[1];
    const back=nodes[k+'-BTN-BB3'];
    assert.equal(round(arrived,4),back.hands.Q9o.reach);
    assert.equal(round(arrived*back.hands.Q9o.freq[2]),counts[2*i+1]);
    assert.equal(back.pot+2.5,15-4.5);
  }
});

test('BB is held at 4.5bb when counting all hands that would shove, without pricing a chance to face that raise',()=>{
  const totals=series('short')[3];
  assert.deepEqual(totals,[377.24,142.5,534.8,157.53]);
  for(const [i,k] of ['t11588','t11601'].entries()){
    const n=nodes[k+'-BTN-BB3'];
    // Range masses are rounded to hundredths and some mixes to grid increments.
    const reach=n.mass.reduce((sum,mass)=>sum+mass,0)/100;
    const push=opposition(n,'Q9o').find(a=>a.code==='R15').raw;
    assert.ok(Math.abs(reach-totals[2*i])<.05);
    assert.ok(Math.abs(push-totals[2*i+1])<.3);
  }
});

test('the 15bb call price, conditional equities and direction of risk each use their own denominator',()=>{
  const n=nodes['ai15-4bet'];
  assert.ok(lesson('short').nodeIds.includes('ai15-4bet'));
  const l=lesson('short'),example=lessonExample(l,l.nodeIds.map(id=>nodes[id]));
  assert.equal(example(n),'K8o');
  assert.equal(example(nodes[n.parent]),'Q9o');
  assert.equal(n.parent,'t11601-BTN-BB3');
  assert.equal(10.5/(n.pot+10.5),1/3);
  assert.equal(n.hands.K8o.freq[0],1);
  assert.equal(round(n.hands.K8o.reach/2),.49);
  assert.equal(round(n.hands.QQ.reach/2),.65);
  assert.equal(n.hands.AA.freq[1],1);
  assert.deepEqual(series('short')[5],[51.21,19.91,71.31,28.99]);
  for(const [hand,chance] of [['Q9o',33.95],['88',36.68]]){
    const call=opposition(n,hand).find(a=>a.code==='C');
    assert.equal(round(100*call.share),chance);
    assert.ok(Math.abs(call.baseShare-n.actions[1].freq)<.0001);
  }
  const prices=['t11588','t11601'].map(k=>tables.find(t=>t.id===k));
  assert.deepEqual(prices.map(t=>round(pair(t,5,7).rp*100)),[9.44,6.36]);
  assert.deepEqual(prices.map(t=>round(pair(t,7,5).rp*100)),[16.38,17.55]);
});

test('the three transfer decisions distinguish close EV, a different price and pre-filtered reach',()=>{
  const equal=nodes['i15-BTN-BB3'].hands;
  for(const [hand,diff] of [['KJs',.00949],['KQs',-.00098]])
    assert.equal(round(equal[hand].ev[2]-equal[hand].ev[1],5),diff);
  const near=nodes['t11617-BTN-BB3'].hands;
  assert.equal(round(near.AKs.ev[2]-near.AKs.ev[1],5),.48957);
  assert.equal(round(near.A9o.ev[2]-near.A9o.ev[0],5),-.06718);
  const {K5o,K8o}=nodes['t11601-BTN-BB3'].hands;
  assert.deepEqual([K5o,K8o].map(h=>[round(h.reach),h.freq[2]]),[[3.93,.9981],[12,.0204]]);
});
