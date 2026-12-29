import test from 'node:test';
import assert from 'node:assert/strict';
import nodes from './study/data.js';
import {deepFiveReturn} from './study/content/preflop/deep-five-return.js';
import {lessonStudy} from './study/lesson-study.js';
import {handClass} from './study/hand-classes.js';
import {opposition} from './study/opposition.js';

function charts(slug){
  const l=deepFiveReturn.find(x=>x.id==='deep-five-return-'+slug);
  assert.ok(l,slug);
  return l.sections.map(s=>s.chart.rows.map(([,v])=>v));
}
test('follow each live 5bet, including the different price in late position and no SB money twice',()=>{
  const used=new Set();
  for(const l of deepFiveReturn){
    const {nodeIds,holding,examples}=lessonStudy(l).controls;
    assert.equal(handClass(holding),examples[0]);
    for(const [i,id] of nodeIds.entries()){
      const n=nodes[id];
      assert.ok(n.hands[examples[i]]?.reach>0,l.id+' '+id);
      if(!id.startsWith('deep5-'))continue;
      used.add(id);
      assert.ok(nodeIds.includes(n.parent));
      assert.ok(nodeIds.includes(nodes[n.parent].parent));
      assert.equal(n.actor,nodes[nodes[n.parent].parent].actor);
    }
    for(const {chart:g} of l.sections){
      if(Array.isArray(g.colors))assert.equal(g.rows.length,g.colors.length);
      for(const [label,v] of g.rows)assert.ok(label&&Number.isFinite(v));
    }
  }
  for(const seat of ['UTG','LJ','HJ','CO','BTN']){
    const four=['CO','BTN'].includes(seat)?23.1:23;
    for(const action of ['R40','RAI']){
      const id='deep5-d100-'+seat+'-SB-'+action;
      assert.ok(used.has(id),id);
      const n=nodes[id];
      assert.equal(n.pot+(action==='R40'?40:100)-four,action==='R40'?82:202);
    }
  }
  for(const d of [60,100])for(const seat of ['CO','BTN']){
    const id='deep5-d'+d+'-UTG+1-'+seat+'-RAI';
    assert.ok(used.has(id),id);
    const n=nodes[id];
    assert.equal(n.pot+(d===60?43.1:79),2*d+2.5);
  }
});
test('UTG sees no small pair in the all-in and can call TT more often than QQ',()=>{
  const [weight,calls,all,compare,delta]=charts('queens');
  assert.deepEqual(weight,[.39,.33,.24]);
  assert.deepEqual(calls,[100,47.27,35]);
  assert.deepEqual(all,[1.05,2.55,3.32,1.284]);
  assert.deepEqual(compare,[39.2,38.98,38.67]);
  assert.deepEqual(delta,[.209,.005,0,2.389,2.438,2.191,2.517,10.14,21.198]);
});
test('40bb still allows a countershove, and an AA in SB changes the number of AKo calls',()=>{
  const [call,change,shoves,counts,net]=charts('forty');
  assert.deepEqual(call,[1.82,1.248,.372]);
  assert.deepEqual(change,[-2.029,-.384,.021]);
  assert.deepEqual(shoves,[0,0,77.3]);
  assert.deepEqual(counts,[5.017,6.761,8.998]);
  assert.deepEqual(net,[0,.011,.643]);
});
test('AQs and AQo meet the same legal shoves in BTN but only one can call',()=>{
  const [reach,actual,weighted,implied,flat]=charts('suited');
  assert.deepEqual(reach,[.72,.72]);
  assert.deepEqual(actual,[-.535,5.816]);
  assert.deepEqual(weighted,[30.369,30.369]);
  assert.deepEqual(implied,[37.8,40.95]);
  assert.deepEqual(flat,[2.695,7.68]);
});
test('100bb SB 對 CO 也會推極少量 A7s，移到 BTN 後要比小同花 A 在全下範圍裡的占比',()=>{
  const groups=['CO','BTN'].map(seat=>{
    const reply=nodes['deep5-d100-'+seat+'-SB-RAI'];
    return opposition(nodes[reply.parent],'AQo').find(g=>g.code==='RAI');
  });
  const rows=groups.map(g=>{
    const sum=re=>g.kept.filter(k=>re.test(k.name)).reduce((s,k)=>s+k.w,0);
    return [+sum(/^A7s$/).toFixed(3),+(100*sum(/^A[4-8]s$/)/g.weight).toFixed(1),+(100*sum(/^AK/)/g.weight).toFixed(1)];
  });
  assert.deepEqual(rows,[[.063,5.1,44.9],[1.323,17.2,37.8]]);
  const text=deepFiveReturn.find(l=>l.id==='deep-five-return-suited').sections[1].paragraphs.join('');
  for(const clue of ['A7s','0.063 組','1.323 組','5.1%','17.2%','44.9%','37.8%'])assert.ok(text.includes(clue),clue);
});
test('late 40bb raises have different low pair decisions than direct jams or free boards',()=>{
  const [scores,raise,whatIf,actual,jam]=charts('low');
  assert.deepEqual(scores,[.099,.404,.819,2.206,2.463,4.061]);
  assert.deepEqual(raise,[0,0,0,0,0,23.85]);
  assert.deepEqual(whatIf,[6.606,5.971,5.738]);
  assert.deepEqual(actual,[-.031,-.237,-.31]);
  assert.deepEqual(jam,[-17.626,-17.672,-13.249]);
});
test('the UTG+1 price rises with stack size and adds 79bb only once',()=>{
  const [price,calls,value,cost,queen]=charts('nines');
  assert.deepEqual(price,[35.18,39.01]);
  assert.deepEqual(calls,[.66,1.116,.39,.75]);
  assert.deepEqual(value,[.192,.341,-1.533,-1.649]);
  assert.deepEqual(cost,[1.134,1.304,.345,.261]);
  assert.deepEqual(queen,[7.849,9.29,.005,-.001]);
});
test('replace the previous QQ+ AKs exercise with observed conditional replies and preserve blocker mass',()=>{
  const [calls,weight,fold,eq,net,answer]=charts('observed');
  assert.deepEqual(calls,[100,100,56.39,31.11]);
  assert.deepEqual(weight,[17.091,10.916,11.874]);
  assert.deepEqual(fold,[48.22,56.3,54.06]);
  assert.deepEqual(eq,[33.17,31.75,36.56]);
  assert.deepEqual(net,[2.328,5.628,8.771]);
  assert.deepEqual(answer,[-2.448,-.002,.111]);
});
