import test from 'node:test';
import assert from 'node:assert/strict';
import {flopBlindLessons} from './study/content/flop/flop-blind-lessons.js';
import {actorChart,equityPath,lessonEquity} from './study/equity-lines.js';
import {familyBoards,familyCompare} from './study/family-compare.js';
import {focusHand,lessonExample,lessonSequence} from './study/learning.js';
import {suitDecision} from './study/suit-decisions.js';
import nodes from './study/data.js';

const lesson=key=>flopBlindLessons.find(l=>l.id==='blind-flop-'+key);
const charts=key=>lesson(key).sections.map(s=>s.chart.rows.map(([,value])=>value));

test('the first table and both comparison tools use the actual hand, seat and preceding check',()=>{
  const cases=[
    ['ace','iso','aceDry','Ad6s2h','oop','A3o','As3c'],
    ['spade','iso','mono','Ks7s2s','oop','A2o','As2c'],
    ['tens','iso','small','9h7h3d','ip','TT','TsTc'],
    ['pair','iso','pairLow','Jh8h8d','oop','98s','9c8c'],
    ['straight','iso','gap1','Th8d7c','oop','J9o','Jc9s'],
    ['jam','c30-SB','run','7d6c5c','oop','TT','TsTh'],
    ['kings','iso','trips','KhKdKc','ip','AA','AhAd'],
  ];
  assert.equal(flopBlindLessons.length,cases.length);
  const all=new Set();
  for(const [key,spot,family,board,role,hand,combo] of cases){
    const l=lesson(key),id=spot+'-'+board+(role==='ip'?'-X':'');
    assert.deepEqual(l.flopStudy,{axis:'board',spot,family,role,hand,combo},key);
    const {current}=familyCompare(l.flopStudy);
    assert.equal(current.id,id,key);
    assert.equal(current.actor,role==='oop'?'SB':'BB',key);
    assert.equal(current.pick.status,'ready',key);
    assert.deepEqual([l.nodeIds[0],l.spectrum,l.focus],[id,id,hand]);
    assert.deepEqual(l.sections.flatMap(s=>s.followCombo||[]),[combo]);
    assert.equal(equityPath(...lessonEquity(l)),actorChart(id,hand,combo),key);
    for(const ref of l.nodeIds){
      const {hands,mode,depth}=nodes[ref];
      assert.equal(mode,'ChipEV');
      assert.equal(depth,30);
      assert.ok(hands[focusHand(l,hands)]?.reach>0,key+' '+ref);
      all.add(ref);
    }
    for(const {chart,paragraphs} of l.sections){
      assert.ok(chart.insight&&paragraphs[chart.after],key);
      if(Array.isArray(chart.colors))assert.equal(chart.colors.length,chart.rows.length);
    }
  }
  const ids=familyBoards.flatMap(({board})=>['limp','iso','c30-SB']
    .flatMap(k=>[k+'-'+board,k+'-'+board+'-X']));
  assert.deepEqual(all,new Set([...ids,'c30-SB-Ad6s2h-B','c30-SB-Ah6d4h-vs-R2',
    'iso-KhTd5h-X-vs-R2','c30-SB-KhTd5h-X-vs-R2']));
});

test('the hand on A62 has different incentives to lead into equal pots, and BB rates require a check',()=>{
  assert.deepEqual(charts('ace'),[
    [73.3,0,99.8,50.7,0,97.9],
    [3.97,0,0,10.31,6.67,1.13],
    [52.75,99.98,35.28,48.79,96.66,47.42],
    [-.1249,.1608,-.0693,.0249],
    [98.8,99.6,4,50.1],
  ]);
});

test('A3o checks the isolation line. Only the direct open yields a 2bb bet and BB response',()=>{
  const l=lesson('ace');
  const example=lessonExample(l,lessonSequence(l).map(k=>nodes[k]));
  for(const [id,board,rate,hand] of [['c30-SB-Ad6s2h-B','Ad6s2h',.21,'QJo'],['c30-SB-Ah6d4h-vs-R2','Ah6d4h',.589,'87s']]){
    assert.ok(l.nodeIds.includes(id),id);
    assert.deepEqual(nodes[id].line,['F-F-F-F-F-F-R3.5-C','R2','']);
    assert.equal(nodes[id].actor,'BB');
    assert.equal(nodes[id].board,board);
    assert.equal(example(nodes[id]),hand);
    for(const [spot,p] of [[nodes[id].parent,rate],['iso-'+board,0]]){
      const j=nodes[spot].actions.findIndex(a=>a.code==='R2');
      assert.equal(suitDecision(spot,'As3c').freq[j],p);
    }
  }
  const chart=l.sections[4].chart;
  assert.deepEqual(chart.colors,['call','call','raise','raise']);
  assert.match(chart.rows[2][0],/8♠️7♠️/);
  assert.match(chart.rows[3][0],/8❤️7❤️/);
  assert.doesNotMatch(l.rule,/過牌後先跟注/);
});

test('an ace of spades blocks both made flushes and draws on K72, without counting the same hand twice',()=>{
  assert.deepEqual(charts('spade'),[
    [28.32,9.82,58.56,7.9,32.68,47.7],
    [4.04,5.39,8.83,1.75,5.72,7.12],
    [.74,1.94,36.18,40.36],
    [26.9,31.2,7.2,51.1,60.7,81.6],
  ]);
});

test('the checked-back limp has no tens to play, and the remaining top pairs are conditional on SB checking',()=>{
  assert.deepEqual(charts('tens'),[
    [0,0,6,6,2.76,6],
    [13.67,8.41,9.05,7.33],
    [19.6,99.3,100,65.9],
    [-.3522,-.1478,.4596,.3598],
  ]);
});

test('a larger fraction of Qx can coexist with fewer AQ and KQ in the limp caller range',()=>{
  assert.deepEqual(charts('pair'),[
    [14.2,82.4,73.6],
    [7.82,8.95,11.95,7.1,8.19,9.98],
    [.38,2.67,2.19,2.31],
    [46.17,1.44,70.1,7.61,48.55,47.93],
  ]);
});

test('J9 and T8 swap the nut straight and top two, both strongest straights concentrate after a check',()=>{
  assert.deepEqual(charts('straight'),[
    [1.49,1.89,3.55,.66,1.96,2.62],
    [10.1,70.1,68.4,21.3],
    [3.55,4.91,3.8,5.05],
    [.0892,-.0464,.0025,-.3601],
  ]);
});

test('BB has no 98 in the isolation line, but the shove comes from the SB opening line',()=>{
  assert.deepEqual(charts('jam'),[
    [1.66,2.38,3.77,0,1.62,2.34],
    [75.1,0,0,56.2],
    [8.95,7.17,5.81,4,3.98,2.7],
    [.1352,.1406,.1044,.0827,-1.3958,-2.6581],
  ]);
});

test('full houses require pocket pairs on KKK and fixing AA removes different SB hands than fixing AQ',()=>{
  assert.deepEqual(charts('kings'),[
    [29.09,0,0,52.03,41.99,32.86],
    [10.29,15.66,7.54,7.58],
    [-1.0664,.9687,.0111,-.0562],
    [15.1,100,88.5,46.2],
    [87.45,69.73,.36,0,97.41,98.54],
  ]);
});

test('AA on KT5 uses direct SB responses after check and a quarter pot, not a lead',()=>{
  const l=lesson('kings');
  const focus=lessonExample(l,lessonSequence(l).map(k=>nodes[k]));
  for(const [table,rate,suited] of [['iso',.544,2.364],['c30-SB',.702,0]]){
    const id=table+'-KhTd5h-X',reply=id+'-vs-R2';
    assert.ok(l.nodeIds.includes(reply));
    assert.equal(nodes[reply].actor,'SB');
    assert.equal(nodes[reply].line[1],'X-R2');
    assert.equal(focus(nodes[reply]),'QJo');
    assert.equal(nodes[reply].hands.QJs?.reach??0,suited);
    const i=nodes[id].actions.findIndex(a=>a.code==='R2');
    assert.equal(suitDecision(id,'AhAd').freq[i],rate);
  }
});
