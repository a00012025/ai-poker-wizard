import test from 'node:test';
import assert from 'node:assert/strict';
import {approachFour} from './study/content/icm/approach-four.js';
import {approachState,inspectApproach} from './study/approach-model.js';
import nodes from './study/data.js';
import {opposition} from './study/opposition.js';

const round=(v,d=2)=>+v.toFixed(d);
const lesson=k=>approachFour.find(l=>l.id==='approach-four-'+k);
const figures=k=>lesson(k).sections.map(s=>s.chart.rows.map(([,v])=>v));
const path=(track,step,ref,hand,small=false)=>[
  'approach',track,small?'BB-BTN4':'BB-BTN4-jam',step,hand,small?'jam':'call',ref,
];

test('the three study links open the BB holding at the exact quoted price, with chip and 25% controls',()=>{
  assert.equal(approachFour.length,3);
  for(const [key,args,sizes,final] of [
    ['jacks',['equal','160','180','JJ'],[7.5,7.5,8,8,10],30],
    ['blockers',['near','180','250','A5o',true],[8,8,8],16],
    ['short',['far','152','160','K5o'],[5,5,4.5,4.5,4.5],15],
  ]){
    const l=lesson(key),parts=l.approachStudy.split('/');
    assert.deepEqual(parts,path(...args));
    const {primary,current,reference,track}=inspectApproach(approachState(parts));
    assert.equal(l.nodeIds[0],current.id);
    assert.equal(l.focus,args[3]);
    assert.deepEqual(l.pressurePreset,{track,remaining:+args[1],hero:7,villain:5});
    for(const p of [current,reference])assert.ok(p.node.hands[l.focus]?.reach>0);
    assert.deepEqual(primary.map(p=>p.step),['chip','250','180','160','152'].slice(0,sizes.length));
    for(const [i,{node:n,id}] of primary.entries()){
      assert.ok(l.nodeIds.includes(id),id);
      assert.equal(n.mode,i?'ICM':'ChipEV');
      assert.equal(n.actor,'BB');
      assert.deepEqual(n.stacks,current.node.stacks);
      const last=!i&&final!==15&&!args[4]?'RAI':'R'+final;
      assert.equal(n.line[0],'F-F-F-F-F-R2-F-R'+sizes[i]+'-'+last);
      assert.equal(n.pot,1.5+sizes[i]+final);
      assert.ok(nodes[n.parent].actions.some(a=>a.code===last&&a.jam===!args[4]));
    }
    for(const id of l.nodeIds)assert.ok(nodes[id],id);
  }
});

test('JJ always calls after making it 8bb, but the 10bb branch has no JJ response to publish',()=>{
  const [calls,reach,held,margin,pools]=figures('jacks');
  assert.deepEqual(calls,[55.57,39.11,32.23,29.21,31.54]);
  assert.deepEqual(reach,[6,6,5.18,.55,0]);
  assert.deepEqual(held,[17.02,22.12,26.72,15.44]);
  assert.deepEqual(margin,[.26907,.00456,-.00001,-.00652]);
  assert.deepEqual(pools,[130.94,38.28,111.99,35.35]);
  for(const [k,arrived,ev,win,shares] of [
    ['10237',5.1774,2.33346,62.64,[2.96,3.26]],
    ['11594',.5538,1.84294,63.09,[4.78,6]],
  ]){
    const n=nodes['ap-'+k+'-BTN-BB-R2-R8-R30'],b=nodes[n.parent];
    assert.equal(round(6*nodes[b.parent].hands.JJ.freq[2],4),arrived);
    assert.equal(n.hands.JJ.reach,arrived);
    assert.deepEqual(n.hands.JJ.freq,[0,1]);
    assert.equal(n.hands.JJ.ev[1],ev);
    const [,call,shove]=opposition(b,'JJ');
    assert.equal(round(shove.eq*100),win);
    assert.deepEqual(['TT','QQ'].map(h=>round(call.kept.find(x=>x.name===h).w)),shares);
    assert.equal(shove.kept.find(x=>x.name==='AKo').w,12);
  }
  assert.equal(nodes['ap-11564-BTN-BB-R2-R10-R30'].hands.JJ,undefined);
  assert.deepEqual(nodes['i15-BB-BTN'].hands.JJ.freq,[0,1,0,0]);
  const tt=nodes['ap-11594-BTN-BB-R2-R8-R30'].hands.TT;
  assert.equal(tt.reach,.0648);
  assert.equal(tt.ev[1],1.61451);
});

test('8 to 16 preserves a reshove option, 8 to 32 removes it and 10 to 16 is absent',()=>{
  const [calls,mix,kings,,,margin,allIn]=figures('blockers');
  assert.equal(lesson('blockers').sections[0].chart.unit,'%');
  assert.deepEqual(calls,[15.49,.26,.14]);
  assert.deepEqual(mix,[28.88,97.8,78.76,35.03]);
  assert.deepEqual(kings,[.82,5.45,.41,2.73]);
  assert.deepEqual(margin,[-.01205,.00617,.01252,-.01273]);
  assert.deepEqual(allIn,[54.78,38.37,32.12,32.77,32.36]);
  assert.equal(nodes['s17657-BTN-BB3'].actions[2].freq,.000526);
  for(const [mode,combos,evs,kk] of [
    ['9765',[.55,1.81],[-1.2758,-2.69095],.8208],
    ['10246',[3.33,.37],[-2.53217,-3.28381],5.4528],
  ]){
    const [small,big]=['16','32'].map(size=>nodes['ap-'+mode+'-BTN-BB-R2-R8-R'+size]);
    assert.equal(small.parent,big.parent);
    assert.equal(small.pot+8,33.5);
    assert.equal(big.pot+24,65.5);
    const parent=nodes[small.parent];
    assert.equal(round(6*parent.hands.KK.freq[2],4),kk);
    for(const [i,h] of ['A5o','K5o'].entries()){
      const x=small.hands[h],y=big.hands[h];
      assert.equal(x.reach,y.reach);
      assert.equal(round(x.reach*x.freq[2]),combos[i]);
      assert.deepEqual(y.freq,[1,0]);
      assert.equal(y.ev[1],evs[i]);
      const kings=opposition(parent,h).find(g=>g.code==='R16').kept.find(k=>k.name==='KK');
      assert.equal(round(kings.w,4),kk/(i?2:1));
      assert.equal(kings.eq,i ? .0672 : .2988);
    }
  }
  const transfer=nodes['ap-10246-BTN-BB-R2-R8-R16'].hands.K6o;
  assert.equal(transfer.freq[2],.9985);
  assert.equal(transfer.ev[2],.0434);
  for(const k of ['t11623','t11617']){
    assert.deepEqual(nodes[k+'-BTN-BB3'].actions.map(a=>a.code),['F','C','R32']);
    assert.equal(nodes[k+'-BB-BTN'].hands.A5o.freq[1],1);
  }
});

test('15bb combinations are weighted after card removal, not priced like a chip call or an unconditional shove',()=>{
  const [rate,win,composition,kickers,margin]=figures('short');
  assert.deepEqual(rate,[68.29,55.5,46.28,38.08,33.74]);
  assert.deepEqual(win,[29.67,31.1,33.68,35.35,40.41]);
  assert.deepEqual(composition,[3,.57,1.05,5.29]);
  assert.deepEqual(kickers,[30.61,73.03,74.2,28.31,73.88]);
  assert.deepEqual(margin,[-1.82374,-.73048,1.18109]);
  const point=inspectApproach(approachState(lesson('short').approachStudy.split('/')));
  assert.deepEqual(point.primary.map(p=>round(100*p.rp)),[0,5.89,11.78,16.38,17.55]);
  assert.deepEqual(point.primary.map(p=>p.node.hands.K5o.freq[1]),[0,0,0,0,0]);
  assert.equal(10.5/(point.current.node.pot+10.5),1/3);
  const d=point.current.node;
  for(const [hand,reach,call,eq,seven] of [
    ['K5o',1.5324,0,40.41,10.01],['A8o',2.0448,0,47.27,7.5],['AJs',.224,1,59.78,10.01],
  ]){
    assert.equal(d.hands[hand].reach,reach);
    assert.equal(d.hands[hand].freq[1],call);
    const g=opposition(nodes[d.parent],hand).find(g=>g.code==='R15');
    assert.equal(round(100*g.eq),eq);
    assert.equal(round(g.kept.find(x=>x.name==='87o').w),seven);
    assert.equal(g.kept.find(x=>x.name==='AKo').w,9);
  }
  assert.equal(nodes['t11601-BB-BTN'].hands.AJs.freq[3],.944);
  assert.equal(d.hands.TT.reach,.3534);
  assert.equal(d.hands.TT.ev[1],1.29891);
});

test('offsuit AJ isolates the kicker in the showdown calculation but has no BB call decision',()=>{
  const l=lesson('short');
  const d=nodes[l.nodeIds[0]],parent=nodes[d.parent],bb=nodes[parent.parent];
  assert.equal(bb.hands.AJo.freq[3],1);
  assert.equal(d.hands.AJo,undefined);
  const g=opposition(parent,'AJo').find(x=>x.code==='R15');
  const aj=g.kept.find(x=>x.name==='A9o');
  assert.equal(round(100*aj.eq),73.03);
  assert.equal(round(aj.w),8.37);
});
