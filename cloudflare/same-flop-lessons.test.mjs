import test from 'node:test';
import assert from 'node:assert/strict';
import {sameFlopLessons} from './study/content/flop/same-flop-lessons.js';
import {actorChart,equityPath,lessonEquity} from './study/equity-lines.js';
import {familyBoards,familyCompare} from './study/family-compare.js';
import nodes from './study/data.js';

const lesson=key=>sameFlopLessons.find(l=>l.id==='same-flop-'+key);
const charts=key=>lesson(key).sections.map(s=>s.chart.rows.map(([,value])=>value));

test('the table, suit, equity and comparison all open on the featured flop and acting seat',()=>{
  const cases=[
    ['jack','LJ','jack','Jd5h3h','ip','A8s','Ad8d'],
    ['pair','BTN','pairLow','Jh8h8d','ip','A9s','Ad9d'],
    ['spade','LJ','mono','Ks7s2s','ip','66','6h6c'],
    ['gaps','BTN','gap2','Jh9d7c','ip','A3s','Ac3c'],
    ['trips','BB3','trips','KhKdKc','oop','AA','AsAh'],
    ['lead','LJ','run','7d6c5c','oop','A2o','Ac2h'],
    ['size','BTN','aceWet','Ah6d4h','ip','88','8s8c'],
  ];
  assert.equal(sameFlopLessons.length,cases.length);
  const boards=new Set();
  for(const [key,line,family,board,role,hand,combo] of cases){
    const l=lesson(key),spot='c30-'+line,id=spot+'-'+board+(role==='ip'?'-X':'');
    assert.deepEqual(l.flopStudy,{axis:'board',spot,family,role,hand,combo},key);
    const {current}=familyCompare(l.flopStudy);
    assert.equal(current.id,id,key);
    assert.equal(current.pick.status,'ready',key);
    assert.equal(current.actor,role==='oop'?'BB':line,key);
    assert.deepEqual([l.nodeIds[0],l.spectrum,l.focus],[id,id,hand]);
    assert.deepEqual(l.sections.flatMap(s=>s.followCombo||[]),[combo]);
    assert.equal(equityPath(...lessonEquity(l)),actorChart(id,hand,combo),key);
    for(const ref of l.nodeIds){
      const n=nodes[ref];
      assert.equal(n.mode,'ChipEV',ref);
      assert.equal(n.depth,30,ref);
      assert.ok(['','X'].includes(n.line[1]),ref);
      boards.add(n.board);
    }
    for(const {chart,paragraphs} of l.sections){
      assert.ok(chart.insight&&paragraphs[chart.after],key);
      if(Array.isArray(chart.colors))assert.equal(chart.colors.length,chart.rows.length);
    }
  }
  assert.deepEqual(boards,new Set(familyBoards.map(b=>b.board)));
});

test('J53 separates the openers with Ad8d, while both check this hand on 973',()=>{
  assert.deepEqual(charts('jack'),[
    [68.25,99.99,60.95,59.93],
    [3.05,5.85,5.08,9.57],
    [.7,100,60.9,100],
    [-.0033,.0268,-.227,-.0612],
  ]);
});

test('the J88 comparison removes blocked eights and weights the remainder by BB checks',()=>{
  assert.deepEqual(charts('pair'),[
    [72.47,73.58,70.98],
    [98,37.2,48.8,100],
    [9.53,9.64,9.04,8.97],
    [.0104,-.0004,.0051,.0106],
  ]);
});

test('one spade changes which sixes bet, and the blind has a different size menu after a 3bet',()=>{
  assert.deepEqual(charts('spade'),[
    [89.77,99.97,90.03,83.52],
    [48.8,65.7,46.3,63.4],
    [28.1,81.6,54.9,73.2],
    [8.87,46.74,69.89,30.25],
  ]);
});

test('both straights on T87 count, while J97 only allows T8',()=>{
  assert.deepEqual(charts('gaps'),[
    [70.06,94.52,69.32,78.71],
    [16,4,16,20,4,32],
    [2.81,1.36,3.16,6.12],
    [2.7,99.6,69.7,99.9],
  ]);
});

test('KKK full houses and the last king are different parts of the two 3bet ranges',()=>{
  assert.deepEqual(charts('trips'),[
    [24.38,93.45],
    [5.94,7.76,21.36,29.43],
    [18.1,94.1,1.8,0],
    [-.1317,.0501,-2.3735,-1.4035],
  ]);
});

test('on 765 the same blind hand can move opposite to the aggregate lead rate',()=>{
  assert.deepEqual(charts('lead'),[
    [30.32,19.62,85.08],
    [4.22,3.25,4.46],
    [3.5,90.3,0,1],
    [53.9,3.1,100],
  ]);
});

test('large bets use the full range including checks, and reverse on KT5',()=>{
  assert.deepEqual(charts('size'),[
    [99.98,99.1,57.04,17.21],
    [7.48,13,7.28,12.83],
    [96.7,10.4,90.4,13.5],
    [5.26,36.31,3.2,77.8],
  ]);
});
