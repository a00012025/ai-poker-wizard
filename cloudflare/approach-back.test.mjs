import test from 'node:test';
import assert from 'node:assert/strict';
import {approachBack} from './study/content/icm/approach-back.js';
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
const samePrice='ap-7979-BTN-BB-R2-R7.5';
const to16='ap-10246-BTN-BB-R2-R8-R16',to32='ap-10246-BTN-BB-R2-R8-R32';

test('the three paths keep a fixed eight-player table and identify exactly which price changed',()=>{
  for(const [key,track,remaining,focus,stages,sizes] of [
    ['connectors','equal',160,'76s',[samePrice,'i25','t10237','t11594','i15'],[7.5,7.5,8,8,10]],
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
      const id=k===samePrice?k:k+'-BTN-BB3',n=nodes[id],open=2;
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

test('two 7.5bb reraises have the same call price and legal sizes, unlike the 2.1bb baseline',()=>{
  const ids=lesson('connectors').nodeIds;
  for(const id of [samePrice,'i25-BTN-BB3','c30-BTN-BB3'])assert.ok(ids.includes(id),id);
  const [chip,icm,old]=[samePrice,'i25-BTN-BB3','c30-BTN-BB3'].map(id=>nodes[id]);
  for(const n of [chip,icm]){
    assert.equal(n.hands['76s'].reach,4);
    assert.deepEqual(n.actions.map(a=>a.jam?'jam':a.code),['F','C','R15','jam']);
    assert.equal(n.pot+5.5,16.5);
  }
  assert.equal(chip.hands['76s'].ev[1],.08526);
  assert.equal(icm.hands['76s'].ev[1],-.00763);
  assert.equal(old.line[0],'F-F-F-F-F-R2.1-F-R8.2');
  assert.equal(old.hands['76s'].freq[1],0);
  assert.equal(round(old.hands['76s'].ev[1]-old.hands['76s'].ev[0],3),-.028);
});

test('at 30bb the 76s call spikes while the 8bb three-bet loses JJ but picks up K5o',()=>{
  const [calls,split,reraises,margins,,last]=series('connectors');
  assert.deepEqual(calls,[99.99,3.48,10.06,93.76,52.6]);
  assert.deepEqual(split,[16.96,27.08,21.81,14.17]);
  assert.deepEqual(reraises,[5.18,.55,.43,2.87]);
  assert.deepEqual(margins,[-.00211,.0031,-.00056,.00108]);
  assert.deepEqual(last,[.97,58.69,52.6,100]);
  const defender=nodes['i15-BB-BTN'];
  assert.equal(Object.keys(defender.hands).length,169);
  const estimates=['98s','76s'].map(h=>opposition(defender,h).find(g=>g.code==='R10'));
  assert.deepEqual(estimates.map(g=>round(g.eq*100)),[46.62,44.12]);
  assert.deepEqual(estimates.map(g=>round(g.weight)),[110.16,107.72]);
  for(const g of estimates)assert.ok(Math.abs(g.baseShare-defender.actions[2].freq)<.00001);
  assert.deepEqual(['98s','76s','QJs'].map(h=>nodes['i15-BTN-BB3'].hands[h].ev[1]),[-.01115,-.00215,.05599]);
  for(const [k,risk] of [['t10237',12.67],['t11594',13.89]])
    assert.equal(round(pair(tables.find(t=>t.id===k),5,7).rp*100),risk);
  for(const [k,edge,weak,total,eq] of [['t10237',.02453,11.75,13.6,41.27],['t11594',-.01061,.96,12.17,41.68]]){
    const n=nodes[k+'-BTN-BB3'];
    assert.equal(n.hands['76s'].reach,4);
    assert.equal(round(n.hands.KQs.ev[2]-n.hands.KQs.ev[1],5),edge);
    const bb=nodes[n.parent],h=bb.hands.K2o;
    assert.equal(round(h.reach*h.freq[2]),weak);
    const kings=[...'23456'].map(r=>bb.hands['K'+r+'o']);
    assert.equal(round(kings.reduce((sum,v)=>sum+v.reach*v.freq[2],0)),total);
    assert.equal(round(100*opposition(bb,'76s').find(g=>g.code==='R8').eq),eq);
    for(const key of ['AA','KK','AKo'])assert.equal(bb.hands[key].freq[2],1);
  }
});

test('76s keeps more equity once called than KQs, but leaves every calling combo in BB’s range',()=>{
  const id='ap-11594-BTN-BB-R2-R8-R30',n=nodes[id];
  assert.ok(lesson('connectors').nodeIds.includes(id));
  assert.equal(n.parent,'t11594-BTN-BB3');
  assert.deepEqual(series('connectors')[4],[24.43,25.96,30.87,31.68]);
  const [kq,low]=['KQs','76s'].map(h=>opposition(n,h).find(g=>g.code==='C'));
  assert.equal(round(kq.weight),27.37);
  assert.equal(round(low.weight),38.28);
  assert.equal(low.raw,low.weight);
  assert.equal(n.hands.AKo.freq[1],1);
  assert.equal(n.hands.K5o.freq[0],1);
  const btn=nodes[n.parent];
  assert.equal(btn.hands['76s'].freq[2],0);
  assert.equal(btn.hands['76s'].ev[2],-.23832);
});

test('a rare size and an unavailable size are different, and KK and QQ swap roles at 16bb',()=>{
  const [small,pairs,ace,,,late]=series('sixteen');
  assert.deepEqual(small,[.05,7.26,5.72]);
  assert.deepEqual(pairs,[13.68,90.88,99.97,2.12]);
  assert.deepEqual(ace,[-.04738,.00095,-.10793]);
  assert.deepEqual(late,[0,100,78.38,48.8]);
  const n=nodes['t10246-BTN-BB3'];
  assert.equal(round(n.hands.KK.ev[2]-n.hands.KK.ev[1],5),-.00038);
  assert.equal(n.hands.AKs.freq[2],1);
  assert.deepEqual(n.hands.QQ.freq,[0,.4794,.0212,.4995]);
  for(const key of ['AA','KK','AKs','AKo'])assert.equal(nodes[n.parent].hands[key].freq[2],1);
  for(const k of ['t11623','t11617']){
    const later=nodes[k+'-BTN-BB3'];
    assert.deepEqual(later.actions.map(a=>a.code),['F','C','R32']);
    assert.equal(later.hands.A9o.freq[0],1);
    assert.equal(later.hands.KK.freq[2],1);
    assert.equal(later.hands.AA.freq[1],1);
    assert.ok(Math.abs(later.hands.QQ.ev[2]-later.hands.QQ.ev[1])<.004);
  }
});

test('at 180 left the smaller 4bet induces 76o to push, even though the same hand folds to 32bb',()=>{
  const l=lesson('sixteen');
  assert.deepEqual(series('sixteen')[4],[56.36,51.31,68.05,65.5]);
  const [small,big]=[to16,to32].map(id=>{
    assert.ok(l.nodeIds.includes(id));
    const n=nodes[id];
    assert.equal(n.parent,'t10246-BTN-BB3');
    assert.equal(n.stage,'BUBBLE180PT');
    assert.equal(n.actor,'BB');
    assert.equal(n.hands['76o'].reach,1.4988);
    return n;
  });
  assert.equal(small.pot+8,33.5);
  assert.equal(big.pot+24,65.5);
  assert.deepEqual(small.actions.map(a=>a.freq),[.60229,.00135,.39636]);
  assert.equal(big.actions[1].freq,.321202);
  assert.equal(nodes['t10246-BB-BTN'].hands['76o'].freq[2],.1249);
  assert.equal(small.hands['76o'].freq[2],.9979);
  assert.equal(big.hands['76o'].freq[0],1);
  assert.equal(small.hands.AKo.freq[2],1);
  assert.equal(big.hands.AKo.freq[1],1);
  const ranges=['QQ','KK'].map(h=>opposition(small,h).find(g=>g.code==='R32'));
  assert.deepEqual(ranges.map(g=>g.kept.find(h=>h.name==='AKo').w),[12,6]);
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
  const opening88=nodes['t9524-BTN'];
  assert.ok(lesson('short').nodeIds.includes('t9524-BTN'));
  assert.deepEqual(opening88.actions.map(a=>a.code),['F','R2','R14.9','R15']);
  assert.deepEqual(opening88.hands['88'].freq,[0,.0001,.4657,.5342]);
  assert.equal(nodes['t9524-BTN-BB3'].hands['88'],undefined);
  for(const [i,k] of ['t11588','t11601'].entries()){
    const opening=nodes[k+'-BTN'].hands.Q9o,arrived=12*opening.freq[1];
    const back=nodes[k+'-BTN-BB3'];
    assert.equal(round(arrived,4),back.hands.Q9o.reach);
    assert.equal(round(arrived*back.hands.Q9o.freq[2]),counts[2*i+1]);
    assert.ok(back.hands['88'].reach>5.99);
    assert.equal(round(back.hands['88'].freq[i?1:2]*100),i?99.92:99.67);
    assert.equal(back.pot+2.5,15-4.5);
  }
});

test('BB is held at 4.5bb when counting all hands that would shove, without pricing a chance to face that raise',()=>{
  const totals=series('short')[3];
  assert.deepEqual(totals,[377.18,142.47,534.77,157.50]);
  for(const [i,k] of ['t11588','t11601'].entries()){
    const n=nodes[k+'-BTN-BB3'];
    const opening=nodes[k+'-BTN'].actions.find(a=>a.code==='R2').freq*1326;
    const reach=Object.values(n.hands).reduce((sum,h)=>sum+h.reach,0);
    const push=opposition(n,'Q9o').find(a=>a.code==='R15').raw;
    assert.equal(round(reach),totals[2*i]);
    assert.equal(round(push),totals[2*i+1]);
    assert.ok(Math.abs(opening-reach)<.07);
    assert.ok(Math.abs(push/reach-n.actions[2].freq)<.00004);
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
  const at160='ap-11588-BTN-BB-R2-R4.5-R15';
  assert.ok(l.nodeIds.includes(at160));
  assert.equal(nodes[at160].parent,'t11588-BTN-BB3');
  assert.deepEqual([nodes[at160],n].map(t=>round(t.actions[1].freq*100)),[38.08,33.74]);
  const previous=opposition(nodes[at160],'Q9o').find(g=>g.code==='C');
  assert.equal(round(previous.share*100),37.99);
  assert.equal(round(previous.eq*100,1),22.7);
  assert.deepEqual(series('short')[5],[51.2,19.92,71.3,29]);
  for(const [hand,chance,removeCall,removeFold] of [['Q9o',33.96,.6492,1.6255],['88',36.69,0,4.5616]]){
    const [fold,call]=opposition(n,hand);
    assert.equal(round(100*call.share),chance);
    assert.equal(round(call.raw-call.weight,4),removeCall);
    assert.equal(round(fold.raw-fold.weight,4),removeFold);
    assert.equal(round(call.raw,4),19.1694);
    assert.equal(round(fold.raw,4),37.638);
    assert.ok(call.share>call.baseShare);
    assert.ok(Math.abs(call.baseShare-n.actions[1].freq)<.00001);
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
