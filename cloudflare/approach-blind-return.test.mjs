import test from 'node:test';
import assert from 'node:assert/strict';
import {approachBlindReturn} from './study/content/icm/approach-blind-return.js';
import {approachState,inspectApproach} from './study/approach-model.js';
import nodes from './study/data.js';
import {opposition} from './study/opposition.js';

const lesson=key=>approachBlindReturn.find(l=>l.id==='approach-blind-return-'+key);
const figures=key=>lesson(key).sections.map(s=>s.chart.rows.map(([,v])=>v));
const round=(v,d=2)=>+v.toFixed(d);
const offered=(n,hero,code)=>opposition(n,hero).find(g=>g.code===code);

test('blind return links select the hand and compare only identical prices in the same seats',()=>{
  assert.equal(approachBlindReturn.length,7);
  for(const [key,path,line,steps] of [
    ['tens','equal/SB-reply-limp-3/250/TT/jam/chip','C-R3',['chip','250','152']],
    ['queen','near/SB-reply-limp-3/152/Q5o/raise/180','C-R3',['180','160','152']],
    ['short','far/SB-reply-limp-10-jam/250/Q8s/call/chip','C-R10',['chip','250','180','160','152']],
    ['connectors','equal/SB-reply-4.5-9/160/54s/jam/180','R4.5-R9',['180','160']],
    ['aces','near/SB-reply-5-10/160/A5o/jam/180','R5-R10',['180','160']],
    ['four','far/SB-reply-2-4/180/43s/jam/250','R2-R4',['chip','250','180']],
    ['catch','near/SB-reply-5-34-jam/160/44/call/180','R5-R34',['180','160']],
  ]){
    const l=lesson(key);
    assert.equal(l.approachStudy,'approach/'+path);
    const state=approachState(l.approachStudy.split('/'));
    const {current,reference,primary}=inspectApproach(state);
    assert.equal(l.nodeIds[0],current.id);
    assert.deepEqual(l.pressurePreset,{track:state.track,remaining:+state.step,hero:6,villain:7});
    assert.equal(l.focus,state.hand);
    for(const p of [current,reference])assert.ok(p.node.hands[l.focus].reach>0);
    assert.deepEqual(primary.map(p=>p.step),steps);
    for(const {node,id} of primary){
      assert.ok(l.nodeIds.includes(id),id);
      assert.equal(node.actor,'SB');
      assert.equal(node.line[0],'F-F-F-F-F-F-'+line);
      assert.deepEqual(node.stacks,current.node.stacks);
      const bb=nodes[node.parent];
      assert.equal(bb.actor,'BB');
      assert.equal(bb.actions.find(a=>a.code===line.split('-')[1]).jam,['short','catch'].includes(key));
    }
    for(const id of l.nodeIds)assert.ok(nodes[id],id);
  }
});

test('TT protects against overcards and gets calls from lower pairs, but those calls shrink even at the same price',()=>{
  const [arrivals,pushes,bbJam,called,edge]=figures('tens');
  assert.deepEqual(arrivals,[.94,4.42,3.56,6,5.29]);
  assert.deepEqual(pushes,[89.48,0,.03,100,0]);
  assert.deepEqual(bbJam,[21.89,99.95,65.42,99.93]);
  assert.deepEqual(called,[6,4.08,6,2.81]);
  assert.deepEqual(edge,[.04959,-.16414,-.25543,-.13736]);
  const at250=nodes['bi25-C-R3-R30'],at152=nodes['bi15-C-R3-R30'];
  for(const h of ['KQo','QJs']){
    assert.equal(at250.hands[h].freq[0],1);
    assert.equal(nodes['bi25-C-R3-R8.5'].hands[h].freq[0],0);
  }
  for(const [h,w,eq] of [['TT',4,.5288],['JJ',2,.628]]){
    const qjs=offered(nodes['bi25-C-R3-R8.5'],h,'R30').kept.find(x=>x.name==='QJs');
    assert.deepEqual([round(qjs.w),qjs.eq],[w,eq]);
  }
  assert.equal(at250.hands['88'].reach,6);
  assert.equal(at152.hands['88'].reach,3.906);
  assert.equal(at152.hands['88'].freq[1],.7202);
  assert.deepEqual(nodes[at152.parent].hands.TT.freq,[0,1,0,0]);
});

test('Q5o re-raises more often but its weighted count barely changes from 160 to 152',()=>{
  const [freq,siblings,ev,weights,pressure]=figures('queen');
  assert.deepEqual(freq,[.55,.03,38.66,62.76,81.66]);
  assert.deepEqual(siblings,[81.66,23.55,21,.02]);
  assert.deepEqual(ev,[-.00557,.00077,-.41996]);
  assert.deepEqual(weights,[2.03,5.25,5.33]);
  assert.deepEqual(pressure,[11.52,9.45,12.71,13.34]);
  const n=nodes['ai30-limp-iso'],bb=nodes[n.parent];
  assert.equal(n.hands.Q5o.reach,6.5292);
  for(const [h,eq] of [['Q5o',46.02],['Q6o',46.74],['Q7o',47.14]]){
    const raise=offered(bb,h,'R3');
    assert.equal(round(100*raise.eq),eq);
    assert.equal(raise.kept.find(x=>x.name==='AQo').w,9);
    assert.equal(raise.kept.find(x=>x.name==='QQ').w,3);
  }
});

test('Q8s at 10bb uses three distinct continuations and stops arriving after 250',()=>{
  const [limp,eq,choices,showdown,calls]=figures('short');
  assert.deepEqual(limp,[26.18,.92,.07,.04,.08]);
  assert.deepEqual(eq,[52.24,50.24,47.52]);
  assert.deepEqual(choices,[92.89,81.77,100]);
  assert.deepEqual(showdown,[45,50.86,68.11]);
  assert.deepEqual(calls,[32.23,29.92,23.85,20.03,18.65]);
  const n=nodes['fu-9572-SB-C-R10'];
  const bb=nodes[n.parent];
  assert.equal(n.hands.Q8s.reach,.1196);
  assert.equal(bb.hands.AA.freq[1],.9997);
  assert.equal(bb.hands.AJo.freq[2],.9981);
  assert.equal(bb.hands['22'].freq[3],1);
  assert.equal(round(offered(bb,'74s','R10').eq*100),42.32);
  assert.equal(n.hands.Q8s.ev[1],.0484);
  assert.equal(n.hands['74s'].ev[1],-.66702);
  for(const table of ['9524','11588','11601']){
    assert.equal(nodes['t'+table+'-SB'].hands.Q8s.freq[3],1);
    assert.equal(nodes['fu-'+table+'-SB-C-R10'].hands.Q8s,undefined);
  }
});

test('54s and 53s select different parts of the blind range despite sharing a five',()=>{
  const [jam,weights,smallAce,edge,callers]=figures('connectors');
  assert.deepEqual(jam,[0,0,98.83,99.99,0]);
  assert.deepEqual(weights,[.59,1.17,3.57,.14]);
  assert.deepEqual(smallAce,[8.67,6.5,1.13,1.5]);
  assert.deepEqual(edge,[.0156,.0102]);
  assert.deepEqual(callers,[6,3.95,4,9.97]);
  const n=nodes['fu-11594-SB-R4.5-R9'];
  assert.equal(n.hands['53s'].freq[1],.9534);
  const bb=nodes[n.parent];
  assert.deepEqual(['R9','R30'].map(k=>round(100*offered(bb,'54s',k).eq)),[38.59,44.52]);
  assert.equal(nodes['fu-11594-SB-R4.5-R30'].hands['54s'].ev[1],-3.20985);
  const reply=nodes['bi15-R3.5-R8-R30'];
  assert.deepEqual(Object.keys(reply.hands).filter(h=>reply.hands[h].freq[1]).sort(),['AA','AKo','AKs','KK']);
  assert.equal(nodes[reply.parent].hands['54s'].freq.at(-1),0);
});

test('A5o and A6o have comparable equity versus the 3-bet, not comparable 4-bets',()=>{
  const [push,eq,kept,folds,removal,called,reply,small]=figures('aces');
  assert.equal(folds.length,4);
  assert.ok(removal[0]<removal[2]&&removal[1]<removal[3]);
  assert.ok(called[0]>called[2]&&called[1]>called[3]);
  assert.deepEqual(push,[97.07,87.43,1.93,.94]);
  assert.deepEqual(eq,[42.8,42.66,42.78,42.76]);
  assert.deepEqual(kept,[6.26,6.26,6.4,4.98]);
  assert.deepEqual(reply,[15.3,100,100,97.79]);
  assert.deepEqual(small,[86.12,26.65,99.45,99.21]);
  const n=nodes['fu-11623-SB-R5-R10'];
  assert.deepEqual(n.actions.map(a=>a.code),['F','C','R34']);
  assert.equal(n.hands.A6o.ev[2],-.00884);
  assert.deepEqual(['A4o','A7o'].map(h=>[n.hands[h].reach,n.hands[h].freq[2]]),[[.1308,.9995],[.1152,.999]]);
  assert.equal(nodes['bi25a-R3-R7.5-R34'].hands.K4o.freq[0],1);
  for(const h of ['A5o','A6o'])assert.deepEqual(nodes['fu-11623-SB-R5-R34'].hands[h].freq,[1,0]);
});

test('43s has more opportunities to push against 4bb but never calls the direct shove',()=>{
  const [flat,range,edge,facing,pressure]=figures('four');
  assert.deepEqual(flat,[74.17,30.23,1.05,.12,3.86]);
  assert.deepEqual(range,[5.22,11.95,4.76,11.95]);
  assert.deepEqual(edge,[-.01158,.02189]);
  assert.deepEqual(facing,[-.56243,-1.0384,-1.35608,-1.8832]);
  assert.deepEqual(pressure,[4.3,9.71,16.14,19.7]);
  assert.deepEqual(nodes['t9524-BB-SB'].hands.AKo.freq,[0,0,.9997,.0003]);
  assert.equal(nodes['fu-11601-SB-R2.25-R4.5'].hands['76s'].ev[2],-.00705);
  for(const [table,w,jam] of [[9572,39.5,.0006],[9524,136.56,.9972]]){
    const node=nodes['fu-'+table+'-SB-R2-R4'];
    assert.equal(round(offered(nodes[node.parent],'43s','R4').weight),w);
    assert.equal(node.hands['43s'].freq[2],jam);
    assert.deepEqual(nodes['fu-'+table+'-SB-R2-R10'].hands['43s'].freq,[1,0]);
  }
});

test('44 loses the most equity when the two underpairs are excluded, AJs loses the KJo shoves it dominates',()=>{
  const [reach,equity,rivals,removed,margin]=figures('catch');
  assert.deepEqual(reach,[.6,.55,0,0,0]);
  assert.deepEqual(equity,[62.16,64.12,51.96,42.57]);
  assert.deepEqual(rivals,[3.52,.01,8.04,9]);
  assert.deepEqual(removed,[64.12,50.67,42.57,35.17]);
  assert.deepEqual(margin,[.94308,1.22579,-.02303,-2.28381]);
  const n=nodes['fu-11623-SB-R5-R34'];
  for(const h of ['77','88','99'])assert.equal(n.hands[h],undefined);
  assert.equal(n.pot,40);
  assert.equal(nodes['fu-10246-SB-R5-R34'].hands.AJs.freq[1],.7052);
  assert.deepEqual(n.hands['44'].freq,[.0003,.9997]);
  assert.deepEqual(n.hands.AJs.freq,[.9989,.0011]);
  for(const [h,e] of [['44',.5067],['AJs',.35172]]){
    const jam=offered(nodes[n.parent],h,'R34');
    const small=jam.kept.filter(x=>['22','33'].includes(x.name));
    const rest=(jam.won-small.reduce((s,x)=>s+x.w*x.eq,0))/(jam.weight-small.reduce((s,x)=>s+x.w,0));
    assert.equal(round(rest,5),e);
  }
});
