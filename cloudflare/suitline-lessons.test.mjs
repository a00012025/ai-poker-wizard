import test from 'node:test';
import assert from 'node:assert/strict';
import {suitlineLessons} from './study/content/flop/suitline-lessons.js';
import {actorChart,equityPath,lessonEquity} from './study/equity-lines.js';
import {suitDecision,suitDecisions} from './study/suit-decisions.js';
import nodes from './study/data.js';

const lesson=key=>suitlineLessons.find(l=>l.id==='suitline-'+key);
const charts=key=>lesson(key).sections.map(s=>s.chart.rows.map(([,v])=>v));

test('the equity chart and decision both open on the featured cards in the right seat',()=>{
  const cases=[
    ['spade-ten','c30-BTN-Ks7s2s-XB','BB','KTo','KcTs'],
    ['seven-club','c30-BTN-7d6c5c-XB','BB','A7o','As7c'],
    ['ace-kicker','c30-LJ-Ad6s2h9c-X','LJ','A7s','As7s'],
    ['middle-set','c30-BTN-Ad6s2h9c-X','BTN','66','6h6d'],
    ['queen-eight','xr-call','BTN','Q8s','Qc8c'],
    ['five-diamond','xr-Kd-X','BTN','95s','9d5d'],
    ['ace-flush','xr-9c-X','BTN','A3s','Ac3c'],
  ];
  assert.equal(suitlineLessons.length,cases.length);
  const insights=new Set();
  for(const [key,id,seat,hand,combo] of cases){
    const l=lesson(key);
    assert.deepEqual([l.nodeIds[0],l.spectrum,l.focus,nodes[id].actor],[id,id,hand,seat]);
    assert.deepEqual(l.sections.flatMap(s=>s.followCombo||[]),[combo]);
    const target=actorChart(id,hand,combo);
    assert.ok(target&&suitDecision(id,combo)?.reach>0,key);
    assert.equal(equityPath(...lessonEquity(l)),target,key);
    for(const k of l.nodeIds){
      const n=nodes[k];
      assert.equal(n.mode,'ChipEV',k);
      assert.equal(n.depth,30,k);
      assert.ok(suitDecisions(k).length,k);
    }
    for(const {chart,paragraphs} of l.sections){
      assert.ok(chart.insight&&!insights.has(chart.insight)&&paragraphs[chart.after],key);
      insights.add(chart.insight);
      if(Array.isArray(chart.colors))assert.equal(chart.colors.length,chart.rows.length);
    }
  }
});

test('three KT combinations with the spade account for most raises, not all nine',()=>{
  assert.deepEqual(charts('spade-ten'),[
    [78.9,65.5,82.4,82.4],
    [51.2,2.8,18.9],
    [.002,-.003,-.052,-.779],
    [-.502,1.423,2.875],
  ]);
});

test('the BB top pair can push against BTN and call against LJ at almost equal equity',()=>{
  assert.deepEqual(charts('seven-club'),[
    [99.8,0,7.5,.1],
    [6.5,12.1,7.4,12.7],
    [.0945,-.4445,-.0042,-.9686],
    [.625,.453,.184],
  ]);
  assert.equal(suitDecision('c30-BTN-7d6c5c9c','As7c'),null);
});

test('the A7 kicker comparison follows only the check-call line, with card removal',()=>{
  assert.deepEqual(charts('ace-kicker'),[
    [21.4,38.9,100,0],
    [29.7,99.9,29.6,99.7],
    [3.6,7.9,5,8.8],
    [.346,-.035,.008,.013],
  ]);
});

test('middle set and aces leave very different amounts of top pair for BB',()=>{
  assert.deepEqual(charts('middle-set'),[
    [85.6,80.4,97.8,98.4],
    [99.8,0,54.3,97.3],
    [15.5,32.4,5.1,10.5],
    [-.246,.283,-.023,.287],
  ]);
});

test('a card collision, a zero check rate and an underweight positive call are distinct',()=>{
  assert.deepEqual(charts('queen-eight'),[
    [28.1,19.8,68.3,30.9],
    [99,0,1,100],
    [.00281,.198],
    [96.6,77.4,69.1],
  ]);
  assert.equal(suitDecision('c30-BTN-7d6c5c-X','Qc8c').freq[0],0);
  assert.equal(suitDecision('xx-9c-X','Qc8c'),null);
  assert.equal(suitDecision('xr-9c-X','Qc8c'),null);
  assert.equal(suitDecision('xr-9c-X','9c8c'),null);
  assert.ok(suitDecision('xr-call','9c8c').reach>.6);
  assert.ok(Math.abs(suitDecision('xr-9c-X','Qs8s').reach-.198)<1e-7);
});

test('on the diamond king a previous check-raise changes both the pot and the checked range',()=>{
  assert.deepEqual(charts('five-diamond'),[
    [76.5,12.5,100,0],
    [65.3,54.7,60.5],
    [2.5,14.8,7.6,15.7],
    [.215,-.631,.2,-.101],
  ]);
});

test('two ace-high club flushes block different hands after the same flop raise',()=>{
  assert.deepEqual(charts('ace-flush'),[
    [44.6,11,100,100],
    [.2,.1,75.5,26],
    [13.5,19.2,9.8,7.3],
    [-.075,.093,-.163],
  ]);
  // A straight flush is legal on either board with the 9 of clubs, but
  // only BB's call retains the hand. The raised pot cannot include it.
  assert.ok(suitDecision('c30-BTN-7d6c5c9c','8c7c')?.reach>0);
  assert.equal(suitDecision('xr-9c','8c7c'),null);
  assert.deepEqual(suitDecisions('xr-9c-X','A3s').map(r=>r.combo),['Ac3c']);
  assert.deepEqual(suitDecisions('xr-9c-X','ATs').map(r=>r.combo),['AcTc']);
});

test('the same two club hands reverse check preference on the diamond king after a raise',()=>{
  const l=lesson('ace-flush');
  const check=(id,c)=>suitDecision(id,c).freq[nodes[id].actions.findIndex(a=>a.code==='X')];
  for(const id of ['xr-9c-X','xr-Kd-X']){
    assert.ok(l.nodeIds.includes(id),id);
    assert.equal(nodes[id].actor,'BTN');
    assert.equal(nodes[id].line[1],'X-R1.9-R7.1-C');
  }
  assert.deepEqual(['Ac3c','AcTc'].map(c=>check('xr-9c-X',c)),[.755,.26]);
  assert.deepEqual(['Ac3c','AcTc'].map(c=>check('xr-Kd-X',c)),[.156,1]);
});
