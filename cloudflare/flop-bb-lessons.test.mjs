import assert from 'node:assert/strict';
import test from 'node:test';
import {flopBbLessons} from './study/content/flop/flop-bb-lessons.js';
import {actorChart,equityPath,lessonEquity} from './study/equity-lines.js';
import {familyBoards,familyCompare} from './study/family-compare.js';
import {suitDecision} from './study/suit-decisions.js';
import {replyFlow} from './study/reply-flow.js';
import {lessonExample} from './study/learning.js';
import {jointDeal} from './study/deal-mass.js';
import nodes from './study/data.js';

const lesson=key=>flopBbLessons.find(l=>l.id==='bb-flop-'+key);
const numbers=key=>lesson(key).sections.map(s=>s.chart.rows.map(([,x])=>x));
const cases=[
  ['price','BTN','aceDry','Ad6s2h','QJo','QsJd'],
  ['flush','BTN','mono','Ks7s2s','54s','5s4s'],
  ['diamond','BTN','pairLow','Jh8h8d','Q7s','Qd7d'],
  ['sevens','LJ','trips','KhKdKc','77','7d7c'],
  ['heart','SB','small','9h7h3d','Q6s','Qh6h'],
  ['gaps','SB','gap1','Th8d7c','QJo','QhJs'],
  ['club','SB','run','7d6c5c','JTs','JcTc'],
];

test('each deep link follows BB as the caller and preserves the exact suit combination',()=>{
  assert.equal(flopBbLessons.length,cases.length);
  const boards=new Set();
  for(const [key,opener,family,board,hand,combo] of cases){
    const l=lesson(key),role=opener==='SB'?'ip':'oop',spot='c30-'+opener;
    const id=spot+'-'+board+(role==='ip'?'-X':'');
    assert.deepEqual(l.flopStudy,{axis:'board',spot,family,role,hand,combo},key);
    const {current}=familyCompare(l.flopStudy);
    assert.deepEqual([current.id,current.actor,current.pick.status],[id,'BB','ready']);
    assert.deepEqual([l.nodeIds[0],l.spectrum,l.focus],[id,id,hand]);
    assert.deepEqual(l.sections.flatMap(s=>s.followCombo||[]),[combo]);
    assert.equal(equityPath(...lessonEquity(l)),actorChart(id,hand,combo));
    assert.equal(l.nodeIds.length,new Set(l.nodeIds).size);
    const example=lessonExample(l,l.nodeIds.map(ref=>nodes[ref]));
    for(const ref of l.nodeIds){
      const n=nodes[ref];
      assert.equal(n.mode,'ChipEV',ref);
      assert.equal(n.depth,30,ref);
      assert.ok(n.hands[example(n)]?.reach>0,ref);
      if(!n.board)continue;
      assert.match(n.line[0],/-C$/);
      assert.equal(n.street,'flop');
      boards.add(n.board);
    }
    for(const {paragraphs,chart} of l.sections){
      assert.ok(chart.insight&&paragraphs[chart.after]);
      if(Array.isArray(chart.colors))assert.equal(chart.rows.length,chart.colors.length);
    }
  }
  assert.deepEqual(boards,new Set(familyBoards.map(b=>b.board)));
});

test('QJ faces 1.9 into 5.7 or 2 into 8, then changes sides when SB checks',()=>{
  assert.deepEqual(numbers('price'),[
    [19.3,19.3,31.25],
    [34.1,29.7,33.8],
    [-.045,-.1036,.3871,.0954,-.0345],
    [1.7,56.6,0,75.5],
  ]);
  assert.deepEqual(['c30-BTN-Ad6s2h-XB','c30-LJ-Ad6s2h-XB','c30-SB-Ad6s2h-B'].map(id=>
    suitDecision(id,'QsJd').freq.slice(0,2)),[[1,0],[1,0],[0,.989]]);
});

test('raise frequencies include both sizes and made-flush counts condition on the preceding action',()=>{
  assert.deepEqual(numbers('flush'),[
    [57,.2,26.4,0],[-.0057,-.0234,.0087,-.0199],
    [4.91,7.16,2.63,4.51],[34.5,7.4,73.4,49.2],
  ]);
  const lower=(id,seat)=>jointDeal(id).find(p=>p.pos===seat).rows
    .filter(r=>r.combo==='4s3s'||r.combo==='5s3s').map(r=>r.combo).sort();
  assert.deepEqual(lower('c30-BTN-Ks7s2s-XB','BTN'),[]);
  assert.deepEqual(lower('c30-SB-Ks7s2s-X','SB'),['4s3s','5s3s']);
});

test('a rare lead can trail checking in EV, and two suits remove different weighted eights',()=>{
  assert.deepEqual(numbers('diamond'),[
    [.76,8.3,.08,.1],[-.0135,-.1537,-.0298,-.1857],
    [9.94,9.76,6.25,5.55],[12.2,50.3,.2,88],
  ]);
  assert.equal(suitDecision('c30-SB-QhQd6h-X','Qd7d'),null);
});

test('a preflop jam removes sevens against BTN, while the checked SB range includes better full houses',()=>{
  assert.equal(suitDecision('c30-BTN-KhKdKc','7d7c'),null);
  for(const board of ['KhKdKc','QhQd6h']){
    assert.equal(suitDecision('c30-SB-'+board+'-X','7d7c').equity,.663);
  }
  assert.deepEqual(numbers('sevens'),[
    [0,11.4,100,42.8,13],[8.27,3.66,14.18,12.71],
    [76.8,99.9,66.2,0],[.0876,.3751,-.0586,-.2613],
  ]);
});

test('the higher heart draw is counted against all compatible holdings, not just draws',()=>{
  assert.deepEqual(numbers('heart'),[
    [1.8,0,0,.2],[94.5,37.6,100,1.9],[2.77,4.63,2.29,5.32],[.0456,-.0381,.0391,-.0493],
  ]);
});

test('QJ removes some J9 on T87 but no T8 on J97, then only one Q supplies a heart on KT5',()=>{
  assert.deepEqual(numbers('gaps'),[
    [-.0482,-.0702,-.0592,-.0883],[5.54,4.16,5.16,5.16],
    [24.1,30,41.6,27.1],[5.51,6.18],
    // Remove the turn card from both the flush numerator and the checked range.
    // The 9h and Ah exclude different flushes, even for the same QJ.
    [4.54,5.21,3.94,4.21],
  ]);
});

test('765 separates the preflop class, exact lead and the responses to 2bb after SB checks',()=>{
  assert.deepEqual(numbers('club'),[
    [5.91,26.2,100],[100,99.4,37.7,79.8],
    [23.37,57.43,19.2],[52.98,29.17,44.42,21.71,45.32,20.36],
  ]);
  const reply=nodes['c30-SB-7d6c5c-XB'];
  assert.deepEqual([reply.actor,reply.line[1]],['SB','X-R2']);
  const example=lesson('club');
  const flow=replyFlow(example.spectrum,'BB',example.sections.find(s=>s.followCombo).followCombo);
  assert.deepEqual([flow.id,flow.rate],['c30-SB-7d6c5c-XB',.365]);
  const bb=nodes[example.spectrum];
  const paid=reply.pot-bb.pot,behind=bb.depth-3.5;
  const call=behind-paid,final=bb.pot+2*behind;
  assert.deepEqual([call,final,+(100*call/final).toFixed(2)],[24.5,61,40.16]);
  const facingJam=c=>replyFlow(example.spectrum,'BB',c).actions.find(a=>a.code==='RAI');
  assert.ok(facingJam('JcTc').equity*final>call&&facingJam('JdTd').equity*final<call);
  assert.deepEqual(['AdKs','AcKd','7s7h','9d8d','8c7s'].map(c=>
    suitDecision(flow.id,c).freq.slice(0,2)),[[.921,0],[0,.659],[0,1],[0,.987],[0,0]]);
});
