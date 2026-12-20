import assert from 'node:assert/strict';
import test from 'node:test';
import {turnText} from './study/turn-text.js';
import {turnShapeHTML} from './study/turn-shape-reading.js';

const run='c30-BTN-7d6c5c',nine=run+'9c',king=run+'Kd';
const first='c30-BTN-Ks7s2s-X-X-9c',called='c30-BTN-Ks7s2s-XB-C-9c';
const path=(a,b,axis='card',role='oop')=>['turns',a,role,axis,'all','vs',b];

test('a card comparison counts the original BB weights, separates collisions and links an exact two-card example',()=>{
  const text=turnText(path(nine,king));
  // 25–50 on 9c to 50–75 on Kd, top on 9c to bottom on Kd, Kd in hand.
  for(const value of ['14.88%','2.42%','2.23%','0.0012%'])assert.ok(text.includes(value),value);
  assert.match(text,/轉牌擋住/);
  assert.ok(text.includes('/Kd5d)')&&!text.includes('/'+king+'/K5s/80/joint/1/Kd5d)'));
  assert.ok(text.includes('34.4%')&&text.includes('15.1%'));
  assert.match(text,/A.*全範圍.*100%/);
  assert.match(text,/B.*整體分布/);
  assert.ok(text.includes('/equity/'+nine+'/')&&text.includes('/equity/'+king+'/'));
  assert.doesNotMatch(text.replace(/\]\(.*?\)/g,']'),/NaN|undefined|RAI|R1\.9|7d6c5c/);
});

test('the same board can lose a hand to the line but never to a new card',()=>{
  const doc=turnText(path(first,called,'line'));
  assert.ok(doc.includes('25.16%')&&doc.includes('10.70%'));
  assert.match(doc,/未到達/);
  assert.ok(doc.includes('/4c3c)')&&!doc.includes('/'+called+'/43s/80/joint/1/4c3c)'));
  assert.doesNotMatch(doc,/轉牌擋住/);
  assert.match(turnShapeHTML(first,called),/class="turn-flow"/);
  assert.doesNotMatch(turnText(path(first,called,'line').map(s=>s==='all'?'TT':s)),/## 追蹤/);
  assert.equal(turnShapeHTML(first,king),'');
});

test('exact boundaries and reversed hole-card order keep every legal A holding with its own weight',async()=>{
  const {alignHoldings}=await import('./study/turn-flow.js');
  const pairs=alignHoldings([
    {combo:'AhKs',p:.16,equity:.2499999},{combo:'ThJh',p:.24,equity:.25},
    {combo:'7s7c',p:.2,equity:.5},{combo:'9dAs',p:.3,equity:.75},
    {combo:'Qd7s',p:.1,equity:1.0000001},{combo:'Kc4d',p:0,equity:.4},
  ],[
    {combo:'KsAh',p:.5,equity:.5},{combo:'JcTc',p:.3,equity:.9},
    {combo:'7c7s',p:.1,equity:.749999},{combo:'7sQd',p:.1,equity:0},
  ],'9d');
  assert.deepEqual(pairs.map(row=>row.cells.map(cell=>cell.p)),[
    [0,0,.16,0,0,0],[0,0,0,0,0,.24],[0,0,.2,0,0,0],[.1,0,0,0,.3,0]]);
  assert.equal(pairs[0].cells[2].hands[0].b.combo,'KsAh');
  assert.equal(pairs[3].cells[0].hands[0].b.equity,0);
  assert.equal(pairs[3].cells[4].hands[0].b,null);
  assert.equal(pairs[1].cells[5].hands[0].b,null);
});

test('reversing the cards changes the denominator, and every origin still matches the existing legal range',async()=>{
  const {turnFlow}=await import('./study/turn-flow.js');
  const {turnBuckets}=await import('./study/turn-buckets.js');
  const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-12,a+' vs '+b);
  for(const [a,b] of [[nine,king],[king,nine],[first,called],[called+'-X',first+'-X']]){
    const flow=turnFlow(a,b);
    const acting=turnBuckets(a).find(s=>s.acting);
    assert.equal(flow.actor,acting.actor);
    for(const [i,row] of flow.origins.entries()){
      close(row.p,acting.byEquity[i].p);
      close(row.cells.reduce((s,c)=>s+c.p,0),row.p);
    }
    close(flow.origins.reduce((s,r)=>s+r.p,0),1);
  }
  const flow=turnFlow(nine,king);
  close(flow.origins[1].cells[2].p,.1488321048675542);
  close(flow.origins[3].cells[4].p,.00001215650437868372);
  close(turnFlow(king,nine).origins[2].cells[1].p,.14897958677251227);
  assert.equal(turnFlow(first,king),null);
  assert.equal(turnFlow(first,called+'-X'),null);
});

test('a readout close to the next band never puts a hand in the wrong interval',async()=>{
  const {turnFlow,holding,flowEquity}=await import('./study/turn-flow.js');
  const model=turnFlow(run+'2h','xx-2h');
  const hand=model.origins[1].cells.flatMap(c=>c.hands).find(h=>h.a.combo==='KcQc');
  assert.equal(hand.a.equity,.499746518);
  assert.equal(holding(model.rows[0],hand.a).equity,'49.97%');
  for(const boundary of [.25,.5,.75]){
    assert.equal(flowEquity(boundary),boundary*100+'.0%');
    assert.equal(flowEquity(boundary-1e-8),'＜'+boundary*100+'%');
  }
});

test('the selected pair removes hero cards before comparing the opponent’s made hands',async()=>{
  const {turnFlow,holding,explainHand}=await import('./study/turn-flow.js');
  for(const [a,b,combo,cut,x,y] of [[nine,king,'5d2d','兩對','34.4%','15.1%'],[first,called,'9d2d','三條','5.6%','9.0%']]){
    const model=turnFlow(a,b);
    const hand=model.origins.flatMap(o=>o.cells.flatMap(cell=>cell.hands)).find(h=>h.a.combo===combo);
    const values=[hand.a,hand.b].map((h,i)=>holding(model.rows[i],h));
    const note=explainHand(model,hand,values);
    for(const s of [cut,x,y,'BTN'])assert.ok(note.includes(s),s+' in '+note);
  }
});
