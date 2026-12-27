import test from 'node:test';
import assert from 'node:assert/strict';
import {flopHjLessons} from './study/content/flop/flop-hj-lessons.js';
import {actorChart,equityPath,lessonEquity} from './study/equity-lines.js';
import {familyBoards,familyCompare} from './study/family-compare.js';
import {suitDecision} from './study/suit-decisions.js';
import nodes from './study/data.js';

const lesson=key=>flopHjLessons.find(l=>l.id==='hj-'+key);
const charts=key=>lesson(key).sections.map(s=>s.chart.rows.map(([,value])=>value));

test('the featured suit links to the correct decision and every flop has both full preflop routes',()=>{
  const examples=[
    ['ace','aceDry','Ad6s2h','ip','TT','ThTc'],
    ['spades','mono','Ks7s2s','ip','AQs','AsQs'],
    ['hearts','jack','Jd5h3h','ip','K8s','Kh8h'],
    ['pair','pairLow','Jh8h8d','ip','J8s','Jc8c'],
    ['kings','trips','KhKdKc','oop','K7s','Ks7s'],
    ['lead','gap1','Th8d7c','oop','KTs','KsTs'],
    ['straight','run','7d6c5c','ip','K7s','Kh7h'],
  ];
  assert.equal(flopHjLessons.length,examples.length);
  const seen=new Set(),reply='hj3-KhKdKc-X-vs-R3p8';
  for(const [key,family,board,role,hand,combo] of examples){
    const l=lesson(key),id='hj3-'+board+(role==='ip'?'-X':'');
    assert.deepEqual(l.flopStudy,{axis:'board',spot:'hj3',family,role,hand,combo},key);
    assert.deepEqual([l.nodeIds[0],l.spectrum,l.focus],[id,id,hand]);
    assert.deepEqual(l.sections.flatMap(s=>s.followCombo||[]),[combo]);
    const {current}=familyCompare(l.flopStudy);
    assert.deepEqual([current.id,current.actor,current.pick.status],[id,role==='ip'?'BTN':'HJ','ready']);
    assert.equal(equityPath(...lessonEquity(l)),actorChart(id,hand,combo),key);
    for(const ref of l.nodeIds){
      const n=nodes[ref],three=ref.startsWith('hj3-'),ip=ref.endsWith('-X');
      assert.equal(n.mode,'ChipEV',ref);
      assert.deepEqual(n.stacks,Array(8).fill(30),ref);
      assert.deepEqual([n.actor,n.pot],[ip?'BTN':'HJ',ref===reply?18.9:three?15.1:6.7],ref);
      assert.deepEqual(n.line,[three?'F-F-F-R2.1-F-R6.3-F-F-C':'F-F-F-R2.1-F-C-F-F',ref===reply?'X-R3.8':ip?'X':'',''],ref);
      seen.add(ref);
    }
    for(const {chart,paragraphs} of l.sections)assert.ok(chart.insight&&paragraphs[chart.after],key);
  }
  const expected=familyBoards.flatMap(({board})=>['hj-','hj3-'].flatMap(prefix=>[prefix+board,prefix+board+'-X']));
  assert.deepEqual(seen,new Set([...expected,reply]));
});

test('the tens reach both pools at low weight, and the missing JJ–KK are all-in preflop',()=>{
  assert.deepEqual(nodes['d30-HJ-BTN-2'].hands.TT.freq,[0,.156,.22,.624]);
  const opener=nodes['d30-HJ-BTN-3'].hands;
  for(const h of ['JJ','QQ','KK','AKs','AKo'])assert.deepEqual(opener[h].freq,[0,0,1],h);
  assert.equal(opener.AA.freq[1],.858);
  assert.deepEqual(charts('ace'),[
    [35.02,51.19,1.9,94.7],
    [7.28,0,25.04,21.84],
    [4.1,99.8,.3,99.5],
    [.1208,.0944,.0171,.015],
  ]);
});

test('monotone flush blockers remove checks in both pots, with the opposite effect on single-spade tens',()=>{
  assert.deepEqual(charts('spades'),[
    [56.12,99.65,49.1,78.3],
    [65.8,99.8,60.2,42.9,94],
    [19.9,7.29,14.57,6.3],
    [66,0,75.3,54.2],
  ]);
});

test('king high can have almost identical raw equity yet change betting, with both hearts removed before counting checks',()=>{
  assert.equal(suitDecision('hj3-Jd5h3h-X','Kh8h').reach,.098);
  assert.deepEqual(charts('hearts'),[
    [88.3,31.5,81,97],
    [54.7,27.2,54.9,28.3],
    [7.76,15.36,4.91,10.71],
    [-.021,-.0252,.0056,.1475],
  ]);
});

test('Jc8c on J88 blocks half the remaining eights, whereas neither card is a queen on QQ6',()=>{
  assert.equal(suitDecision('hj-Jh8h8d-X','AcKd'),null);
  assert.deepEqual(charts('pair'),[
    [52.67,16.39,38.51,3.42],
    [97,98.9,44.7,81.9],
    [11.81,11.99,11.22,6],
    [98.2,99.6,7.9,79],
  ]);
});

test('the lone king and full houses are disjoint and the same quads play differently by seat',()=>{
  // BTN reaches the KQ comparison only with the offsuit hand in this 3bet pot.
  assert.equal(suitDecision('hj3-KhKdKc-X','KsQs'),null);
  assert.equal(suitDecision('hj3-KhKdKc-X','KsQh').reach,.092);
  assert.deepEqual(charts('kings'),[
    [51.32,58.35,18.19,98.82],
    [7.48,8.2,26.22,37.45],
    [65.1,87.2,44.3,98.6,98.8],
    [-.0717,-.0731,.1938,.2344],
  ]);
});

test('a 3bet lead includes both pot-sized bets and shoves, with only T8 making a straight on J97',()=>{
  assert.deepEqual(charts('lead'),[
    [16.95,11.32,13.79,7.76],
    [4,0,2.83,.06],
    [64.1,0,55.4,63.3],
    [.1404,-2.3075,-.0084,.0491],
  ]);
});

test('a bottom pair becomes top pair at similar equity and the club draw changes the preferred sizing',()=>{
  assert.equal(suitDecision('hj3-Th8d7c-X','Kc7c'),null);
  assert.deepEqual(charts('straight'),[
    [4,2.2,43.8,100],
    [57.9,58.2,75.3],
    [55.8,4.7,100,66.8],
    [.1527,.1444,-.4642,-1.0064],
  ]);
});
