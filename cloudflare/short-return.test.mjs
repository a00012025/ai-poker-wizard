import test from 'node:test';
import assert from 'node:assert/strict';
import nodes from './study/data.js';
import {shortReturnTopics} from './study/content/preflop/short-return-topics.js';
import {readJam} from './study/jam-pressure.js';
import {handClass} from './study/hand-classes.js';
import {lessonStudy} from './study/lesson-study.js';

const lessons=shortReturnTopics.flatMap(t=>t.list);
function lesson(key){
  const l=lessons.find(x=>x.id==='short-return-'+key);
  assert.ok(l,key);
  return l;
}
function charts(key){
  return lesson(key).sections.filter(s=>s.chart).map(s=>s.chart.rows.map(([,v])=>v));
}
test('each opener returns after the listed 3bet, with both cards and all comparison hands still in play',()=>{
  for(const l of lessons){
    const {nodeIds,examples,holding}=lessonStudy(l).controls;
    assert.equal(handClass(holding),l.focus,l.id);
    assert.equal(examples[0],l.focus,l.id);
    assert.equal(new Set(nodeIds).size,nodeIds.length);
    const n=nodes[nodeIds[0]];
    assert.equal(n.mode,'ChipEV');
    assert.equal(n.actor,nodes[nodes[n.parent].parent].actor);
    const raises=n.line[0].split('-').filter(c=>c.startsWith('R'));
    assert.equal(raises.length,l.id==='short-return-five-last'?3:2,l.id);
    for(const [i,id] of nodeIds.entries()){
      assert.ok(nodes[id].hands[examples[i]]?.reach>0,l.id+' '+id+' '+examples[i]);
    }
    if(!l.replayFrom&&n.line[0].includes('RAI')){
      const s=readJam(l.jamStudy.split('/'));
      assert.equal(s.link.reply,nodeIds[0]);
      assert.equal(s.hero,l.focus);
    }
    for(const {chart:g} of l.sections){
      if(!g)continue;
      for(const [name,v] of g.rows)assert.ok(name&&Number.isFinite(v),l.id);
      if(Array.isArray(g.colors))assert.equal(g.colors.length,g.rows.length);
    }
  }
});

test('10bb rarely opened pairs keep the second decision separate from the initial entry',()=>{
  const l=lesson('deuces');
  assert.equal(l.nodeIds[0],'br-d10-HJ-CO-2-RAI-F-F-F');
  const [opened,edge,blocks,pairs]=charts('deuces');
  assert.deepEqual(opened,[.936,.036]);
  assert.deepEqual(edge,[1.04,1.321,1.514]);
  assert.deepEqual(blocks,[5.7,.24,0,11.64]);
  assert.deepEqual(pairs,[30.76,25.76]);
});
test('10bb UTG owes 8bb in every seat but the final pot changes at the blinds',()=>{
  const [prices,paid,over,next]=charts('fives');
  assert.deepEqual(prices,[35.56,35.56,36.36,37.21]);
  assert.deepEqual(paid,[.927,1.036,1.065,1.618]);
  assert.deepEqual(over,[39.09,37.73,35.77,24.97]);
  assert.deepEqual(next,[1.635,1.618,2.172,3.317]);
});

test('12bb, 24 AK/AQ combinations need six different shove denominators',()=>{
  const [opens,edge,shares,weak,showdown]=charts('twelve-ten');
  assert.deepEqual(opens,[1.184,4,2.104]);
  assert.deepEqual(edge,[.53,.903,1.254,1.155,1.849,2.03]);
  assert.deepEqual(shares,[27.25,24.68,23.67,24.71,21.01,20.26]);
  assert.deepEqual(weak,[3,3.225,6.705,11.835,13.98,24.255]);
  assert.deepEqual(showdown,[42.47,43.75,44.71,47.18]);
});

test('12bb AJs has better equity but earns less against a blind than BTN at HJ',()=>{
  const [edge,prices,aces,opening]=charts('twelve-jack');
  assert.deepEqual(edge,[3.327,3.976,3.821,4.833]);
  assert.deepEqual(prices,[50.29,52.74,54.2,58.17]);
  assert.deepEqual(aces,[0,7.92,9,9]);
  assert.deepEqual(opening,[.36,.864]);
});

test('14bb UTG ATs versus four jams keeps the near tie separate from opponent hand composition',()=>{
  const [edge,pct,aces,bigBlind,kicker]=charts('fourteen-ten');
  assert.deepEqual(edge,[-.002,.035,.414,.72]);
  assert.deepEqual(pct,[52.98,100,100,100]);
  assert.deepEqual(aces,[3,0,0,0,2.79,7.11,6.435,0]);
  assert.deepEqual(bigBlind,[4.185,3,2.175]);
  assert.deepEqual(kicker,[-.82,-1.095,-.002,.978,-.1,-.178,.72,.907]);
  const a=nodes[lesson('fourteen-ten').nodeIds[0]];
  assert.equal(a.hands.ATs.reach,2.416);
  assert.equal(a.pot,18.5);
});
test('the 36 dominating aces remain intact against six mids and the A9s line changes',()=>{
  const [edge,shares,weak,kicker,arrived]=charts('fourteen-middle');
  assert.deepEqual(edge,[.188,.964,1.117,1.617,1.796,2.275]);
  assert.deepEqual(shares,[36.4,34.13,33.2,30,31.12,27.55]);
  assert.deepEqual(weak,[3,4.05,3.03,10.425,12.21,19.185]);
  assert.deepEqual(kicker,[-.595,-.123,.039,.495,.597,.987]);
  assert.deepEqual(arrived,[2.184,.28,4]);
});
test('ATs gains chips versus SB from 12 to 14 at BTN even with declining equity',()=>{
  const [edge,prices,mass,reach]=charts('fourteen-blinds');
  assert.deepEqual(edge,[4.313,3.299,5.318,5.119]);
  assert.deepEqual(prices,[54.38,51.86,57.73,58.15]);
  assert.deepEqual(mass,[27.04,22.27,31.73,33.56]);
  assert.deepEqual(reach,[1.56,4]);
});

test('17bb, small differences in 77 mix remain distinct from a costly call versus UTG+1',()=>{
  const [edge,calls,low,neighbor,other]=charts('sevens-front');
  assert.deepEqual(edge,[-.619,.003,.204,.004]);
  assert.deepEqual(calls,[0,86,100,96.5]);
  assert.deepEqual(low,[.63,1.17,3.3,8.88]);
  assert.deepEqual(neighbor,[-.609,-.619,-.002,-.542,.004,1.507]);
  assert.deepEqual(other,[0,.498,.742]);
});

test('17bb bump from the big blind is mainly in lower pairs, not an invitation to call all pairs',()=>{
  const [edge,shoves,lower,higher,fives]=charts('sevens-middle');
  assert.deepEqual(edge,[1.043,1.689,2.15,1.567,2.009,2.45]);
  assert.deepEqual(shoves,[9.43,10.28,9.42,10.72,11.18,11.3]);
  assert.deepEqual(lower,[8.388,10.884,29.676,8.22,11.67,30]);
  assert.deepEqual(higher,[35.688,34.428,36,34.71,34.2,36]);
  assert.deepEqual(fives,[-.611,0,-.001,0,.518,.479]);
});

test('17bb late opens, stronger pairs and weaker aces in the SB jam use separate weights',()=>{
  const [edge,shares,pairs,aces]=charts('sevens-blind');
  assert.deepEqual(edge,[2.842,4.221]);
  assert.deepEqual(shares,[11.85,9.84,16.39,11.28]);
  assert.deepEqual(pairs,[5.004,0,6,4.41]);
  assert.deepEqual(aces,[0,46.32]);
});

test('20bb ATs: small blind and CO are thin calls, LJ and big blind go opposite ways',()=>{
  const [edge,price,high,middle,kicker]=charts('twenty');
  assert.deepEqual(edge,[-.72,.061,.041,4.635]);
  assert.deepEqual(price,[42.35,42.86,42.35,43.37]);
  assert.deepEqual(high,[42.78,33.41,35.41,17.67]);
  assert.deepEqual(middle,[0,7.92,5.535,.78]);
  assert.deepEqual(kicker,[-2.027,.74,-.949,1.212,-1.204,1.255,2.675,6.12]);
});
test('25bb UTG counts all six UTG+1 all-in classes, leaving the 6.1bb action out of the denominator',()=>{
  const [edge,classes,share,other]=charts('quarter-front');
  assert.deepEqual(edge,[-2.689,-1.629,-1.652]);
  assert.deepEqual(classes,[3.6,3,2.896,1.728,.516,.264]);
  assert.deepEqual(share,[54.98,45.82,45.3]);
  assert.deepEqual(other,[-1.52,-2.759,-.002,-.001,.005,-.201]);
});
test('25bb UTG+1, two very similar 3bet jam frequencies do not substitute for the hands actually jammed',()=>{
  const [edge,weight,better,low,implied]=charts('quarter-blind');
  assert.deepEqual(edge,[-1.377,-.236,-.002,.778]);
  assert.deepEqual(weight,[20.631,39.405,39.42,68.662]);
  assert.deepEqual(better,[9.225,15.57,12.735,24.042]);
  assert.deepEqual(low,[0,1.155,3.795,6.516]);
  assert.deepEqual(implied,[41,43.17,44.46,45.1]);
});

test('17bb UTG KQs keeps the 5bb branch separate from each later all-in response',()=>{
  const [flat,push,aa,opponent,others]=charts('five-queen');
  assert.deepEqual(flat,[.012,.2,.294]);
  assert.deepEqual(push,[-.856,-.017,-.007]);
  assert.deepEqual(aa,[31.45,31.23,29.54]);
  assert.deepEqual(opponent,[17.23,21.66,20.78]);
  assert.deepEqual(others,[.702,.53,.655]);
});
test('AJo and KTs in the 17bb last decision use 12bb to contest 36.5bb',()=>{
  const [edge,frequency,eq,lower]=charts('five-last');
  assert.deepEqual(edge,[-.378,-.053,0,.436,.548,.741]);
  assert.deepEqual(frequency,[0,0,69.36,100,100,100]);
  assert.deepEqual(eq,[26.12,41.14,25.9,30.23,42.99,35.67]);
  assert.deepEqual(lower,[-1.276,-1.008,-.941,-.721,-.503,-.342]);
  assert.equal(lesson('five-last').replayFrom,'br-d17-UTG-UTG+1-2-R5-F-F-F-F-F-F-RAI');
});

test('a nearly empty 5bb response cannot reproduce the solved KQs EV by assuming only kings can call',async()=>{
  const {default:rare}=await import('./study/content/preflop/rare-responses.json',{with:{type:'json'}});
  const id='br-d20-HJ-BTN-3-RAI',r=rare[id];
  assert.ok(!lesson('five-rare').nodeIds.includes(id));
  assert.ok(lesson('five-rare').nodeIds.includes(r.parent));
  assert.deepEqual(Object.keys(r.hands),['KK']);
  assert.deepEqual(r.hands.KK,{reach:.024,freq:[0,1],ev:[0,14.551]});
  const [entries,weights,solved,cost,needed]=charts('five-rare');
  assert.deepEqual(entries,[63,27,18]);
  assert.equal(lesson('five-rare').sections[0].chart.unit,' 次');
  assert.deepEqual(weights,[.06,.024,.036,.024]);
  assert.deepEqual(solved,[.694,.578,.542,.382,.878,.884]);
  assert.deepEqual(cost,[-9.9265,-12.0925]);
  assert.deepEqual(needed,[42.14,44.43]);
});

test('KQs reverses when the same HJ makes it 6.1bb, with the 6.3bb opener kept separate',()=>{
  const [shove,edge,rate,ajo,other]=charts('queen-hijack');
  assert.deepEqual(shove,[0,100,49.5]);
  assert.deepEqual(edge,[-.056,.052,0]);
  assert.deepEqual(rate,[3.15,3.17,3.21]);
  assert.deepEqual(ajo,[-1.232,-.002,-.604]);
  assert.deepEqual(other,[-.154,.005,-.001]);
});
test('do not condition HJ calls on the initial raise twice or replace either flat EV with zero',()=>{
  const [folds,share,eq,estimate,needed]=charts('queen-price');
  assert.deepEqual(folds,[41.28,38.14]);
  assert.deepEqual(share,[35.39,26.06]);
  assert.deepEqual(eq,[31.89,33.86]);
  assert.deepEqual(estimate,[.801,.91]);
  assert.deepEqual(needed,[41.79,38.4]);
  assert.ok(estimate[1]<.951 && .951<1.003);
  const replies=lesson('queen-price').nodeIds.filter(id=>id.endsWith('-RAI'));
  assert.deepEqual(replies.map(id=>Object.keys(nodes[id].hands).length),[19,18]);
});

test('UTG with ATs, pocket nines arrive as folds, calls and open jams on different paths',()=>{
  const [flat,edge,nines,call,other]=charts('ten-early');
  assert.deepEqual(flat,[.293,.296,.396]);
  assert.deepEqual(edge,[.001,-.269,-.241]);
  assert.deepEqual(nines,[5.484,1.368,1.02]);
  assert.deepEqual(call,[0,.377,1.555]);
  assert.deepEqual(other,[-.326,-.171,-.001]);
});
test('a larger 6.3bb 3bet gives the opener a different price, even when ATs remains a pure call',()=>{
  const [flat,better,ajo,edge,neighbours]=charts('ten-six');
  assert.deepEqual(flat,[.252,.427,.65]);
  assert.deepEqual(better,[32.2,24.76,22.56]);
  assert.deepEqual(ajo,[-.702,-.234,-.139]);
  assert.deepEqual(edge,[-.241,-.405,-.304]);
  assert.deepEqual(neighbours,[.001,-.13,.004,-.001,.069,.002]);
});
test('a rare late 3bet can fold all A9o and still give the ATo opener a profitable flat',()=>{
  const [value,rare,part,fold,off]=charts('ten-late');
  assert.deepEqual(value,[.497,.2,1.034,.904,1.127,1.087,1.675,1.609]);
  assert.deepEqual(rare,[2.41,.54,.15,.65]);
  assert.deepEqual(part,[0,4.39,11.2,6.01]);
  assert.deepEqual(fold,[-1.359,-.845,-.389]);
  assert.deepEqual(off,[-.451,-.002,.063,.616]);
});

test('the short-stack comparisons select the right hand on every return and actually chart that decision',async()=>{
  const {pairIds}=await import('./study/preflop-index.js');
  const assignments=[
    [10,'22',{HJ:'CO BTN'}],
    [10,'55',{UTG:'UTG+1 CO SB','UTG+1':'BB',LJ:'CO'}],
    [10,'77',{'UTG+1':'LJ'}],
    [12,'ATs',{UTG:'UTG+1 CO','UTG+1':'BTN BB',LJ:'CO BB',BTN:'SB'}],
    [12,'AJs',{HJ:'CO BTN BB',CO:'BB'}],
    [14,'ATs',{UTG:'UTG+1 CO BTN BB','UTG+1':'LJ BTN',LJ:'CO BTN',HJ:'CO BTN',CO:'SB BB',BTN:'SB'}],
    [17,'77',{UTG:'UTG+1 CO BTN BB','UTG+1':'LJ BTN BB',LJ:'CO BTN BB',HJ:'CO BTN BB',CO:'SB',BTN:'SB'}],
    [20,'ATs',{'UTG+1':'LJ SB',LJ:'CO',BTN:'BB'}],
    [25,'ATs',{UTG:'UTG+1 CO BTN','UTG+1':'LJ BTN BB',HJ:'BTN'}],
    [17,'KQs',{UTG:'UTG+1 LJ HJ CO BTN'},'3'],
    [20,'KQs',{HJ:'BTN'},'3'],
    [25,'KQs',{UTG:'HJ','UTG+1':'HJ',LJ:'HJ'},'3'],
    [25,'ATs',{UTG:'UTG+1 LJ CO','UTG+1':'LJ CO BTN',LJ:'CO',HJ:'CO BTN',CO:'BTN'},'3']
  ];
  const controls=lessons.map(l=>[l,lessonStudy(l).controls]);
  for(const [depth,h,targets,kind='3jam'] of assignments){
    for(const [opener,seats] of Object.entries(targets)){
      for(const seat of seats.split(' ')){
        const [id]=pairIds(depth,opener,seat,kind),[fold,call,jam]=nodes[id].hands[h].ev;
        const deltas=([call-fold,jam-call,jam-fold]).map(x=>+x.toFixed(3));
        assert.ok(controls.some(([l,c])=>c.examples[c.nodeIds.indexOf(id)]===h&&l.sections.some(
          s=>s.chart?.unit==='bb'&&s.chart.rows.some(([,v])=>deltas.includes(v))
        )),id+' '+h);
      }
    }
  }
});

test('17bb: do not add the runout and composition confidence margins or turn them into action rates',async()=>{
  const {default:studies}=await import('./study/content/preflop/short-return-folds.json',{with:{type:'json'}});
  const pct=q=>+(100*q).toFixed(2);
  for(const [h,slug] of [['77','seven-folds'],['ATs','ace-folds']]){
    const lessonData=lesson(slug),rows=charts(slug);
    for(const [i,seat] of ['UTG','UTG+1','LJ','HJ'].entries()){
      const s=studies[seat],r=s.hands[h],last=r.steps.at(-1);
      assert.ok(lessonData.nodeIds.includes(s.decision));
      assert.equal(last.folds,6);
      assert.equal(s.pot,35.5);
      const [fold,call]=nodes[s.decision].hands[h].ev;
      const values=[r.base,last.composition,last.runout,last.equity,(15+call-fold)/35.5];
      for(const [j,q] of values.entries()){
        const fig=lessonData.sections[j].chart;
        assert.equal(rows[j][i],pct(q),[seat,h,j].join('/'));
        assert.equal(fig.unit,j===1||j===2?' 個百分點':'%');
        assert.equal(fig.colors,null);
      }
    }
  }
});

test('25bb: the six observed folds change HJ relative hand weights and the equity when called',async()=>{
  const l=lesson('queen-folds'),[kings,tens,falls,equities,cost,edge]=charts('queen-folds');
  const {default:data}=await import('./study/content/preflop/short-return-queen.json',{with:{type:'json'}});
  assert.deepEqual(kings,[100,61.4,0,0,52,0,0,0]);
  assert.deepEqual(tens,[100,100,0,0,73.5,19,30.85,0]);
  for(const [i,seat] of ['UTG','LJ'].entries()){
    const s=data[seat],q=s.hands.KQs;
    for(const id of [...s.folds,s.raise,s.reply])assert.ok(l.nodeIds.includes(id));
    assert.deepEqual(s.folds.map(id=>nodes[id].actor),[
      ...i?['UTG','UTG+1']:['UTG+1','LJ'],'CO','BTN','SB','BB'
    ]);
    const n=nodes[nodes[s.reply].parent];
    const [f,c,j]=n.hands.KQs.ev;
    const called=(nodes[s.reply].pot+18.9)*q.equityVsCalls-22.9;
    assert.equal(falls[2*i+1],+(100*q.foldKnown).toFixed(2));
    assert.equal(equities[2*i+1],+(100*q.equityVsCalls).toFixed(2));
    assert.equal(cost[i],+(q.foldKnown*n.pot+(1-q.foldKnown)*called).toFixed(3));
    assert.equal(edge[i],+(j-c).toFixed(3));
    assert.ok(l.sections[2].chart.colors);
    assert.equal(l.sections[3].chart.colors,null);
    assert.ok(j>f);
  }
});
