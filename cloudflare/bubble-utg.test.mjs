import {exampleId} from './study/course/library.js';
import assert from 'node:assert/strict';
import test from 'node:test';
import nodes from './study/data.js';
import {articleById} from './study/catalog.js';
import {readerData} from './study/reader.js';
import {studyText} from './study/documents.js';
import {approachState} from './study/approach-model.js';
import {figure} from './study/figures.js';

const tables=[9572,9524,11588,11601];
const sizes=[5,4.5,5,5];
const source=(i,jam=false)=>'fu-'+tables[i]+'-UTG-BB-R'+(jam?15:sizes[i]);
const get=key=>articleById.get('bubble-utg-'+key)?.lesson;
const series=(key,i)=>get(key).sections[i].chart.rows.map(([,v])=>v);
const round=x=>+x.toFixed(2);

test('each UTG and BB lesson loads the quoted decision and physical cards at the right stage of the same tournament',()=>{
  for(const [key,hand,first,remaining,hero,villain] of [
    ['small','T9s',source(3),152,0,7],
    ['shove','ATs',source(3,true),152,0,7],
    ['sixes','66','t9572-BB-UTG',250,7,0],
    ['return','ATo',source(3)+'-R15',152,7,0],
  ]){
    const l=get(key);
    assert.ok(l,key);
    const d=readerData(l),a=approachState(l.approachStudy.split('/'));
    assert.equal(d.lesson.nodeIds[0],first);
    assert.equal(a.current.id,first);
    assert.equal(a.hand,hand);
    assert.equal(d.lesson.focus,hand);
    assert.deepEqual(l.pressurePreset,{track:'far',hero,villain,remaining});
    assert.equal(l.nodeIds.length,new Set(l.nodeIds).size);
    for(const i of tables.keys()){
      const reply=source(i,['sixes','shove'].includes(key)),bb=nodes[reply].parent,open=nodes[bb].parent;
      if(key==='small'||key==='return'){
        const returned=reply+'-R15';
        assert.ok(l.nodeIds.includes(returned));
        assert.equal(nodes[returned].parent,reply);
        assert.equal(nodes[returned].pot+15-sizes[i],31.5);
      }
      for(const id of [reply,bb,open]){
        assert.ok(l.nodeIds.includes(id),id);
        assert.deepEqual(nodes[id].stacks,[45,50,35,25,40,20,10,15]);
      }
      assert.equal(nodes[reply].pot,3.5+(['small','return'].includes(key)?sizes[i]:15));
      assert.equal(nodes[open].actor,'UTG');
      assert.equal(nodes[bb].actor,'BB');
      assert.equal(nodes[reply].actor,'UTG');
    }
    const md=studyText('/study/lesson/'+exampleId(l.id));
    assert.ok(md.includes('/study/'+l.approachStudy));
    for(const s of l.sections){
      const c=s.chart;
      assert.equal(typeof Object.getOwnPropertyDescriptor(c,'rows').get,'function');
      assert.ok(c.insight&&c.after<s.paragraphs.length);
      assert.ok(c.rows.every(([x,y])=>x&&Number.isFinite(y)));
      const html=figure(l,c);
      assert.ok(md.includes(c.insight)&&html.includes(c.insight));
      assert.doesNotMatch(html,/undefined|NaN/);
    }
  }
});

test('the small 3bet decision keeps its upstream opening weight and excludes the 4.5bb price from the 5bb comparison',()=>{
  assert.deepEqual(series('small',0),[100,1.87,9.52,98.99,100]);
  for(const i of tables.keys()){
    assert.equal(nodes[source(i)].hands.T9s.reach,[.0748,.3808,3.9596,4][i]);
    assert.equal(nodes[source(i,true)].hands.T9s.freq[0],1);
  }
  assert.deepEqual(series('small',1),[0,99.92,99.91]);
  assert.equal(nodes[source(1)].hands.T9s.freq[2],.197);
  assert.deepEqual(series('small',2),[45.81,47.88,35.63]);
  assert.deepEqual(series('small',3),[12.86,22.15,40.46,40.85]);
  // A price exercise pays 13 extra into 8.5. When called, the final
  // pot is 31.5; using 15 as the risk would count the 2bb open twice.
  const thresholds=series('small',4);
  assert.deepEqual(thresholds,[60.47,51.29,41.47]);
  for(const [i,equity] of [0,.1286,.2215].entries()){
    const fold=thresholds[i]/100;
    assert.ok(Math.abs(fold*8.5+(1-fold)*(31.5*equity-13))<.0011);
  }
  assert.deepEqual(series('small',5),[48.58,46.23,15.47,23.73]);
  assert.deepEqual(series('small',6),[93.64,.15,0,99.91]);
  assert.deepEqual(series('small',7),[39.5,36.33,39.05]);
  const {KQo,T9s,TT}=nodes[source(3)].hands;
  assert.ok(KQo.ev[1]<0&&KQo.ev[2]<0);
  assert.ok(T9s.ev[2]>T9s.ev[1]&&TT.ev[2]<TT.ev[1]);
});

test('paying 13 more can buy more combinations even as the call rate drops, as the original open becomes wider',()=>{
  assert.deepEqual(series('shove',0),[43.05,37.39,32.22,26.89]);
  const mass=tables.map((_,i)=>{
    const reply=nodes[source(i,true)];
    assert.deepEqual(reply.actions.map(a=>a.code),['F','C']);
    return round(Object.values(reply.hands).reduce((sum,{reach,freq})=>sum+reach*freq[1]/(freq[0]+freq[1]),0));
  });
  assert.deepEqual(mass,[98.37,102.59,99.9,90.25]);
  assert.deepEqual(series('shove',1),mass);
  assert.deepEqual(series('shove',2),[23,93.55,46.68,100,1.26,0]);
  assert.deepEqual(series('shove',3),[13.35,8.22,0,9.15]);
  assert.deepEqual(series('shove',4),[68.09,67.87,31.16,49.97,30.25,25.74]);
  assert.deepEqual(series('shove',5),[42.26,45.27,39.5,42.74]);
  for(const i of tables.keys())assert.equal(nodes[source(i,true)].hands.KQo.freq[0],1);
  assert.equal(nodes[source(3,true)].hands.KQs.freq[1],.7885);
});

test('BB holds sixes and blocks far more UTG open-folds than open-calls; sevens block calls instead',()=>{
  assert.deepEqual(series('sixes',0),[97.02,0,93.7]);
  assert.deepEqual(series('sixes',1),[.00469,-.05475,.05124]);
  assert.deepEqual(series('sixes',2),[.19,0,5.87,.48,6,6]);
  const group=nodes[source(0,true)].hands;
  const callWith=h=>{
    let total=0,paid=0;
    for(const [hand,{freq,reach}] of Object.entries(group)){
      const mass=reach*(hand===h?1/6:hand.includes(h[0])?.5:1);
      total+=mass;
      paid+=mass*freq[1]/(freq[0]+freq[1]);
    }
    return round(100*paid/total);
  };
  assert.deepEqual(series('sixes',3),['55','66','77'].map(callWith));
  assert.deepEqual(series('sixes',3),[43.46,44.21,42.15]);
  assert.deepEqual(series('sixes',4),[36.26,36.49,38,42.23]);
  assert.deepEqual(series('sixes',5),[100,93.7,98.85,99.99,0]);
  const {77:sevens,88:eights}=nodes[source(3,true)].hands;
  assert.deepEqual([sevens.freq[1],eights.freq[1]],[.5322,1]);
});

test('the same 10bb call gains showdown equity but becomes negative in prize EV; AJo was never offered at the bubble',()=>{
  const ids=tables.map((_,i)=>source(i)+'-R15');
  assert.deepEqual(series('return',0),[2.62,6.2,6.36,12]);
  assert.deepEqual(ids.map(id=>nodes[id].hands.ATo.reach),[.3144,.744,.7632,1.44]);
  assert.deepEqual(series('return',1),[36.8,41.45,44.12,47.88]);
  assert.deepEqual(series('return',2),[7.21,29.43,17.6,7.01]);
  assert.deepEqual(series('return',3),[.09548,-.17456,-.31115]);
  assert.deepEqual(series('return',3),[0,2,3].map(i=>nodes[ids[i]].hands.ATo.ev[1]));
  assert.deepEqual(series('return',4),[45.71,47.88,52.83,58.05]);
  assert.deepEqual(series('return',5),[45.14,21.92,32.94]);
  const last=nodes[ids[3]].hands;
  assert.ok(last.AJs.ev[1]>0&&last.ATo.ev[1]<0);
  assert.equal(last.AJo,undefined);
  assert.equal(nodes['t11601-BB-UTG'].hands.AJo.freq[3],1);
  assert.equal(last.A2s.freq[0],1);
  const before=nodes['t11601-BB-UTG'].hands.A2s;
  assert.equal(before.reach,4.0004);
  assert.equal(round(100*before.freq[3]/before.freq.reduce((a,b)=>a+b)),58.66);
});

test('AA occupies almost nine tenths of BB calls once UTG pushes T9s; tiny omitted hands remain unassigned',()=>{
  const child=nodes[source(3)+'-R15'],b=nodes['t11601-BB-UTG'];
  let call=0,fold=0,omitted=0;
  for(const [h,d] of Object.entries(b.hands)){
    const rec=child.hands[h];
    if(!rec){omitted+=d.reach*d.freq[2];continue}
    // 99 keeps three of six, ATo/A9o nine of twelve after T9s.
    const factor=h==='99'?.5:['ATo','A9o'].includes(h)?.75:1;
    call+=rec.reach*factor*rec.freq[1];
    fold+=rec.reach*factor*rec.freq[0];
  }
  assert.equal(round(100*fold/(call+fold)),series('small',5)[1]);
  assert.equal(round(600/call),89.35);
  assert.ok(omitted>.04&&omitted<.05);
  assert.deepEqual([child.hands.ATo.freq[0],child.hands.A9o.freq[0]],[1,1]);
});
