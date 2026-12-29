import test from 'node:test';
import assert from 'node:assert/strict';
import {deepReraises} from './study/content/preflop/deep-reraises.js';
import nodes from './study/data.js';
import {opposition} from './study/opposition.js';

const lesson=id=>deepReraises.find(l=>l.id===id);
const chartValues=id=>lesson(id).sections.map(s=>s.chart.rows.map(([,v])=>v));

test('the hand example starts in the right seat and the earlier choices remain available',()=>{
  const routes=[
    ['AQo','BTN',60,'F-F-F-F-R2.3-R7.5-F-F-RAI'],
    ['QJo','BTN',80,'F-F-F-F-F-R2.3-F-R10.2'],
    ['TT','UTG+1',100,'R2.3-R8-F-F-F-F-F-F-RAI'],
    ['KTs','BB',100,'F-F-F-R2.3-F-F-F-R11.5-R24'],
    ['AKo','HJ',100,'F-F-F-R2.3-F-F-F-R11.5-R24-R40'],
  ];
  assert.deepEqual(deepReraises.map(l=>{
    const root=nodes[l.nodeIds[0]];
    assert.ok(root.hands[l.focus].reach>0,l.id);
    for(const id of l.nodeIds){
      const n=nodes[id];
      assert.equal(n.mode,'ChipEV',id);
      assert.equal(n.street,'preflop',id);
      assert.ok(n.stacks.every(d=>d===root.depth),id);
      if(n.line[0].split('-').filter(c=>c.startsWith('R')).length<2)continue;
      assert.ok(l.nodeIds.includes(n.parent),id+' missing previous action');
      const prev=nodes[n.parent];
      const action=n.line[0].split('-')[prev.line[0].split('-').length];
      assert.ok(prev.actions.find(a=>a.code===action)?.freq>0,id+' off path');
    }
    for(const {chart} of l.sections){
      assert.ok(chart.insight&&chart.rows.every(([name,value])=>name&&Number.isFinite(value)),l.id);
      if(Array.isArray(chart.colors))assert.equal(chart.colors.length,chart.rows.length,l.id);
    }
    return [l.focus,root.actor,root.depth,root.line[0]];
  }),routes);
});

test('the 60bb AQo comparison uses 7.5bb in both games and the correct 4bet sizes',()=>{
  assert.deepEqual(chartValues('deep-button-aq'),[
    [33,29,50.2,86.5],
    [6.82,9.42,0,4.62],
    [42.86,41.91,45.41,44.91,48.07],
    [-1.055,.054,-.942,-.01],
    [41.37,50.7,44.58,49.49],
  ]);
  assert.equal(lesson('deep-button-aq').sections[2].chart.colors,null,'pot share does not show call frequency');
});

test('QJo can jam even though KQo blocks more calls and earns more from jamming',()=>{
  assert.deepEqual(chartValues('deep-button-qj'),[
    [12,4.86,3.33,1.62],
    [31.95,31.23,30.85,31.97],
    [.748,-3.777,.262,-4.966],
    [0,-.175,-.446,-.228],
    [-.484,-.691,-.812,-.647],
  ]);
  const n=nodes['d80-BTN-BB-4jam'];
  const folded=['QJo','KJo','KQo'].map(h=>opposition(n,h).find(g=>g.code==='F').kept.find(r=>r.name==='KQo').w);
  assert.deepEqual(folded.map(x=>+x.toFixed(2)),[6.48,6.48,5.04]);
  const text=lesson('deep-button-qj').sections[1].paragraphs.join(' ');
  for(const x of folded)assert.ok(text.includes(x.toFixed(2)+' 組'));
});

test('the 100bb early pair exception separates simulated matchups from the call EV',()=>{
  assert.deepEqual(chartValues('deep-early-tens'),[
    [6,0,2.55,5.1,2.02],
    [-1.974,.262,.009,-.001],
    [55.24,56.88,52.69,54.19],
    [-1.38,-.628,-.009,4.117,4.253,4.614],
    [.262,-.294,-.001,.739],
  ]);
});

test('HJ facing the 100bb UTG shove has a nonzero fold baseline in the call comparison',()=>{
  const {chart}=lesson('deep-early-tens').sections[3];
  const {hands,actions}=nodes['br-x-MTTGeneral-100.0-R2.3-F-F-R8-F-F-F-F-RAI'];
  assert.deepEqual(actions.map(a=>a.code),['F','C']);
  const [fold,call]=hands.AKo.ev;
  assert.deepEqual([fold,call],[.033,-.595]);
  const loss=+(fold-call).toFixed(3);
  assert.ok(chart.insight.includes(loss+'bb'));
  assert.equal(chart.rows.find(([label])=>label==='HJ AKo')[1],-loss);
});

test('a 100bb five-bet to 40bb has a different price and reach from a shove',()=>{
  assert.deepEqual(chartValues('deep-blind-forty'),[
    [5.52,12,1.35,5.19],
    [3.06,4.08,.42,2.82],
    [3.8,1.36,.61,8.58],
    [-.876,-7.134,.582,-3.725],
    [22.26,30.01,29.69,31.24],
    [-14.324,-.563,-1.351,3.638,4.908,17.478],
    [30.88,29.11,29.69,55.39,19.01,31.8],
  ]);
  const responses=lesson('deep-blind-forty').nodeIds.map(id=>nodes[id])
    .filter(n=>n.line[0].endsWith('R24-R40'));
  assert.deepEqual(responses.map(n=>{
    const g=opposition(n,'KTs');
    return [n.actor,...[g.find(a=>a.code==='F').share,g.find(a=>a.code==='C').eq].map(x=>Math.round(x*1000)/10)];
  }),[['UTG',29.5,27.6],['HJ',28,34.7]]);
});

test('at 24, 40 and 100bb the big blind can fold A5s after the five-bet while TT calls the last 60bb',()=>{
  const l=lesson('deep-blind-forty'),id='after100-HJ-BB-jam-BB';
  const n=nodes[id],hj=nodes[n.parent],bb=nodes[hj.parent];
  assert.equal(n.line[0],'F-F-F-R2.3-F-F-F-R11.5-R24-R40-RAI');
  assert.equal(n.actor,'BB');
  assert.equal(n.pot,141.5);
  assert.deepEqual(n.actions.map(a=>a.code),['F','C']);
  assert.equal(n.actions[1].jam,true);
  const hands=['KTs','A5s','A4s','TT','JJ','AKs'];
  assert.deepEqual(hands.map(h=>n.hands[h].reach),[.84,.124,.2,.798,.648,2.1]);
  const raise=bb.actions.findIndex(a=>a.code==='R40');
  for(const h of hands)assert.ok(bb.hands[h].freq[raise]>0,h);
  assert.deepEqual(hands.map(h=>n.hands[h].freq[1]),[0,0,0,1,1,1]);
  assert.deepEqual(n.hands.A5s.ev,[.025,-.538]);
  assert.equal(((60+n.hands.A5s.ev[1]-n.hands.A5s.ev[0])/201.5*100).toFixed(2),'29.50');
  assert.deepEqual(opposition(hj,'TT').at(-1).kept.map(x=>x.name).sort(),['AA','AKo','AKs','JJ','KK']);
  assert.ok(l.nodeIds.includes(id));
  assert.equal(hj.hands[l.focusByNode[n.parent]]?.freq.at(-1),1);
  assert.equal(l.focusByNode[id],'A5s');
  const [ev,showdown]=l.sections.slice(-2).map(s=>s.chart);
  assert.equal(ev.unit,'bb');
  assert.equal(ev.colors,'call');
  assert.deepEqual(ev.rows.map(([h])=>h),hands);
  assert.equal(showdown.unit,'%');
  assert.doesNotMatch(l.sections[4].chart.insight,/只算到 HJ 推完/);
});

test('at 100bb the response to a five-bet distinguishes a call from a six-bet',()=>{
  assert.deepEqual(chartValues('deep-opener-returns'),[
    [2.61,5.27,2.73,8.2],
    [-.001,-.482,6.115,6.114],
    [-.004,.615,.726,-.001],
    [37.72,37.71,44.9,25.32,30.32],
    [12.72,9.65,61.67,56.77,37.45,41.08],
  ]);
  assert.equal(lesson('deep-opener-returns').sections[3].chart.colors,null,'pot share does not show call frequency');
  const lines=lesson('deep-opener-returns').nodeIds.map(id=>nodes[id])
    .filter(n=>n.line[0].split('-').filter(c=>c.startsWith('R')).length===4);
  assert.deepEqual(lines.map(n=>[n.actor,n.pot,n.actions.find(a=>a.code==='C').jam]),[
    ['HJ',65.5,false],['UTG',65.5,false],['HJ',125.5,true],['UTG',125.5,true],
  ]);
});

// Check published comparisons against the weighted ranges with the named hero
// removed. Keep the checks independent of paragraph order or exact phrasing.
function example(id,...facts){
  const text=lesson('deep-'+id).sections.flatMap(s=>s.paragraphs);
  assert.ok(text.some(p=>facts.every(f=>p.includes(f))),[id,...facts].join(' '));
}
const branch=(id,i,hero,code)=>opposition(nodes[lesson('deep-'+id).nodeIds[i]],hero).find(g=>g.code===code);
const pc=(x,d=1)=>(100*x).toFixed(d)+'%';

test('removing two broadways from CO changes the equity of the same AQo',()=>{
  const g=branch('button-aq',6,'AQo','RAI');
  const equity=filtered=>{
    const live=g.kept.filter(r=>!filtered.includes(r.name));
    return live.reduce((a,r)=>a+r.w*r.eq,0)/live.reduce((a,r)=>a+r.w,0);
  };
  example('button-aq','KJs','AQo',...[[],['KJs'],['KJs','AQo']].map(ex=>pc(equity(ex),2)));
});
test('the QJo bluff has a positive call share and folds pay only the old pot',()=>{
  const bb=branch('button-qj',3,'QJo','C');
  const original=nodes[lesson('deep-button-qj').nodeIds[0]];
  const loss=original.depth-2.3-bb.eq*(2*original.depth+1.5);
  example('button-qj','QJo',loss.toFixed(2)+'bb',pc(loss/(loss+original.pot)),pc(1-bb.share));
});
test('a one-in-a-hundred substitution replaces a draw from the whole existing jam',()=>{
  const id=lesson('deep-early-tens').nodeIds[0],n=nodes[id];
  const call=n.hands.TT.ev[n.actions.findIndex(a=>a.code==='C')]-n.hands.TT.ev[0];
  const aces=branch('early-tens',1,'TT','R21').kept.find(row=>row.name==='AA');
  const atRisk=92,againstAces=aces.eq*(n.pot+atRisk)-atRisk;
  example('early-tens','TT','AA',pc(aces.eq),(.99*call+.01*againstAces).toFixed(2)+'bb');
});
test('weak calls are measured relative to calls, not all four-bets or all deals',()=>{
  const share=i=>{
    const g=branch('blind-forty',i,'KTs','C');
    return g.kept.filter(t=>t.eq>=.4).reduce((a,t)=>a+t.w,0)/g.weight;
  };
  example('blind-forty','40%','KTs',pc(share(6)),pc(share(7)));
  const hj=nodes['br-c100-BB-HJ-R11.5-R24-R40'];
  const K9s=hj.hands.K9s;
  assert.equal(K9s.reach,.64);
  assert.equal(K9s.freq[hj.actions.findIndex(a=>a.code==='C')],.4375);
  const kept=branch('blind-forty',7,'KTs','C').kept.find(t=>t.name==='K9s');
  assert.equal(kept.w.toFixed(2),'0.21');
  example('blind-forty','K9s',kept.w.toFixed(2)+' 組');
});
test('replacing a king leaves more AK and doubles the available kings',()=>{
  const rows=h=>{
    const g=branch('opener-returns',7,h,'RAI');
    return ['AKo','KK'].map(v=>g.kept.find(t=>t.name===v).w.toFixed(2)+' 組');
  };
  example('opener-returns','AKo','AQo','KK',...rows('AKo'),...rows('AQo'));
});
