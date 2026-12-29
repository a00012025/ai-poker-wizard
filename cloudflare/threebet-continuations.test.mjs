import test from 'node:test';
import assert from 'node:assert/strict';
import {threebetContinuations} from './study/content/preflop/threebet-continuations.js';
import nodes from './study/data.js';
import {gap} from './study/frequency.js';

const section=(id,i)=>threebetContinuations.find(l=>l.id===id).sections[i].chart;
const series=(id,i)=>section(id,i).rows.map(([,v])=>v);

test('against JJ the two BB calls converge after removing aces and kings from the smaller raise',()=>{
  assert.deepEqual(series('three-hijack-sizes',5),[46.91,60.53,61.09,61.09]);
});

test('KJ faces the same preflop range but loses to AK on K72 and beats it on J72',()=>{
  assert.deepEqual(series('three-lojack',5),[70.1,78.3,68.52,65.11]);
});

test('a front-door spade draw separates KQs from KQo, and a single ace of spades removes both a draw card and clean runouts',()=>{
  assert.deepEqual(series('three-facing-twenty-one',5),[64.6,75.98,60.88,60.87]);
  assert.deepEqual(series('three-facing-twenty-one',6),[47.27,41.21,17.98,13.43]);
});

test('the same LJ 4bet range works when complete and rejects a missing A8s or an unavailable action',async()=>{
  const {onFlop}=await import('./study/content/preflop/flop-showdown.js');
  const id='br-d100-LJ-CO-2-R8-F-F-F';
  const evaluate=key=>onFlop(key,'R21','Kc9s2s','KsQs');
  // Independently enumerated over legal 4bet combinations and all 990 runouts per pair.
  assert.equal(evaluate(id),75.47);
  const {A8s,...partial}=nodes[id].hands;
  assert.equal(A8s.freq[nodes[id].actions.findIndex(a=>a.code==='R21')],.195);
  const complete=nodes[id];
  nodes[id]={...complete,hands:partial};
  try{
    assert.throws(()=>evaluate(id),/Incomplete preflop range/);
  }finally{
    nodes[id]=complete;
  }
  assert.throws(()=>evaluate('d100-LJ-HJ-2'),/Incomplete preflop range/);
});

test('each comparison opens on a reachable featured hand, after the intended raises only',()=>{
  const routes=[
    ['K8o','BTN',12,'F-F-F-F-F-R2-F-RAI'],
    ['33','BTN',35,'F-F-F-F-F-R2.2-F-R8.8'],
    ['JTs','BTN',50,'F-F-F-F-F-R2.3-F-RAI'],
    ['T9s','HJ',40,'F-F-F-R2.3-F-F-R7.8-F'],
    ['JJ','HJ',40,'F-F-F-R2.3-F-F-F-R14'],
    ['KJs','LJ',100,'F-F-R2.3-R8-F-F-F-F'],
    ['KQo','HJ',100,'F-F-R2.3-R8-F-F-F-F-R21'],
  ];
  assert.deepEqual(threebetContinuations.map(l=>{
    const n=nodes[l.nodeIds[0]];
    assert.ok(n.hands[l.focus]?.reach>0,l.id);
    for(const id of l.nodeIds){
      const x=nodes[id];
      assert.equal(x.mode,'ChipEV',id);
      assert.equal(x.street,'preflop',id);
      assert.ok(x.stacks.every(v=>v===x.depth),id);
      assert.ok(!x.line[0].split('-').includes('C'),id);
    }
    for(const {chart} of l.sections){
      assert.ok(chart.insight&&chart.rows.every(([label,v])=>label&&Number.isFinite(v)),l.id);
      if(Array.isArray(chart.colors))assert.equal(chart.colors.length,chart.rows.length,l.id);
    }
    return [l.focus,n.actor,n.depth,n.line[0]];
  }),routes);
});

test('a growing minraise range lowers the conditional call rate while K8o loses the price to call',()=>{
  const id='three-button-price';
  assert.deepEqual(series(id,0),[1.4,10.4,14.2,25.2]);
  assert.deepEqual(series(id,1),[59.1,46.9,43.6,39.8]);
  assert.deepEqual(series(id,2),[37.21,37.21,39.22,37.05]);
  assert.deepEqual(series(id,3),[0,-.551,-1.558,-2.019]);
});

test('at 35bb the button can shove 33 after a raise but cannot call off with 33',()=>{
  const id='three-pair-split';
  assert.deepEqual(series(id,0),[7,11.6,14.5,2.1]);
  assert.deepEqual(series(id,1),[-.111,.12,0,-.104]);
  assert.deepEqual(series(id,2),[-.258,.013,.124,-1.111,-.852]);
  assert.deepEqual(series(id,3),[-2.579,-1.613,7.132]);
  const examples=threebetContinuations.find(l=>l.id===id).nodeIds.map(k=>nodes[k]);
  for(const depth of [30,35,50]){
    const responses=examples.filter(n=>n.actor==='BTN'&&n.depth===depth);
    assert.deepEqual(responses.map(n=>n.actions.some(a=>a.code==='C'&&a.jam)).sort(),[false,true]);
  }
});

test('terminal call EV uses the fold baseline and differs from independent matchup estimates',()=>{
  const id='three-jack-ten';
  assert.deepEqual(series(id,0),[.174,1.918,.93,-.024]);
  assert.deepEqual(series(id,1),[12,1.92,6.9,5.46]);
  assert.deepEqual(series(id,2),[32.64,43.82,40.24,29.52]);
  assert.deepEqual(series(id,3),[42.83,46.21,47.36]);
});

test('the smaller 40bb 3-bet helps T9s while ATo loses value, with a legal unused 4-bet',()=>{
  const id='three-hijack-price';
  assert.deepEqual(series(id,0),[32.8,31.25,33.82]);
  assert.deepEqual(series(id,1),[.002,.212,.043,0]);
  assert.deepEqual(series(id,2),[4.51,7.74,0,3.6]);
  assert.deepEqual(series(id,3),[.408,-.095,.412]);
});

test('two sizes at the same BB decision move HJ calls into both folds and all-ins',()=>{
  const id='three-hijack-sizes';
  assert.deepEqual(series(id,0),[45.08,15.66,10.27,17.52]);
  assert.deepEqual(series(id,1),[.72,11.28,3.06,8.94]);
  assert.deepEqual(series(id,2),[.515,-.089,.183,-.497]);
  assert.deepEqual(series(id,3),[-.001,.763,-.254,-.551]);
  const lines=threebetContinuations.find(l=>l.id===id).nodeIds.map(k=>nodes[k]);
  assert.equal(lines.filter(n=>n.parent==='c40-BB-HJ').length,2);
  const bb=lines.find(n=>n.parent==='br-c40-BB-HJ-R14');
  const call=bb.actions.findIndex(a=>a.code==='C'&&a.jam);
  for(const h of ['99','TT','AKo','AQo'])assert.equal(bb.hands[h].freq[call],1,h);
});

test('the LJ comparison keeps all three 100bb prices equal while reversing KJs and JTs trends',()=>{
  const id='three-lojack';
  assert.deepEqual(series(id,0),[72.5,46.5,26.5]);
  assert.deepEqual(series(id,1),[7.68,3.36,6.36,2.64]);
  assert.deepEqual(series(id,2),[.963,1.397,.378,.32]);
  assert.deepEqual(series(id,3),[-.367,-.172,0,-.001]);
});

test('the 21bb 4-bet returns to the correct position, with only the earlier 3-bet weights',()=>{
  const lesson=threebetContinuations.find(l=>l.id==='three-facing-twenty-one');
  assert.ok(lesson);
  assert.deepEqual(lesson.nodeIds.slice(0,3).map(id=>{
    const n=nodes[id];
    assert.equal(n.line[0],nodes[n.parent].line[0]+'-R21');
    return [n.actor,n.pot,n.depth];
  }),[['HJ',31.5,100],['CO',31.5,100],['BTN',31.5,100]]);
  assert.deepEqual(series(lesson.id,0),[7.68,.98,3.36,.76]);
  assert.deepEqual(series(lesson.id,1),[42.46,34.76,34.79,33.07,42.23]);
  assert.deepEqual(series(lesson.id,2),[29.21,34.21,37.56,37.81,37.83]);
  assert.deepEqual(series(lesson.id,3),[-.701,1.784,-.388,1.261]);
  const facing=lesson.nodeIds.filter(id=>nodes[id].actor==='BTN'&&nodes[id].line[0].endsWith('-R21'));
  assert.deepEqual(facing.map(id=>gap(id,'KQo','C','F')),[-.256,-.001,.025]);
});
