import test from 'node:test';
import assert from 'node:assert/strict';
import nodes from './study/data.js';
import {actorChart,equityPath,lessonEquity} from './study/equity-lines.js';
import {replyEquity} from './study/reply-equity.js';
import {suitDecision} from './study/suit-decisions.js';
import {showdownRates} from './study/runout.js';
import {deepReplyLessons} from './study/content/flop/deep-reply-lessons.js';

const dry='f80-co-btn-Ad6s2h-B',dryTurn='f80-lj-sb-Ad6s2h-9c-B';
const flop='f80-co-btn-7d6c5c-B',jam='f80-co-btn-7d6c5c-9c-B',small='f80-lj-sb-7d6c5c-9c-B';
const cases=[
  ['kings',dry,'KsKc','KK','CO','BTN'],
  ['second-barrel',dryTurn,'KdJs','KJo','LJ','SB'],
  ['backdoors',flop,'AdKd','AKs','CO','BTN'],
  ['shove',jam,'AhJc','AJo','CO','BTN'],
  ['bluff-catch',jam,'KhKc','KK','CO','BTN'],
  ['rejam',small,'KhQc','KQo','LJ','SB'],
];
const article=key=>deepReplyLessons.find(l=>l.id==='deep-reply-'+key);
const figures=key=>article(key).sections.map(s=>s.chart.rows.map(([,v])=>v));

test('all eight 80bb response nodes are reachable through articles anchored to the preceding bet',()=>{
  assert.equal(deepReplyLessons.length,cases.length);
  const reached=new Set();
  for(const [key,id,combo,hand,hero,actor] of cases){
    const lesson=article(key),prior=nodes[id].parent;
    assert.deepEqual(lesson.replyStudy,{id,combo},key);
    const reply=replyEquity(id,combo);
    assert.deepEqual([reply.hero,reply.actor,reply.combo],[hero,actor,combo],key);
    assert.deepEqual([lesson.nodeIds[0],lesson.spectrum,lesson.focus],[prior,prior,hand],key);
    const path=actorChart(prior,hand,combo);
    assert.ok(path,key);
    assert.equal(equityPath(...lessonEquity(lesson)),path,key);
    assert.deepEqual(lesson.sections.flatMap(s=>s.followCombo||[]),[combo],key);
    for(const node of lesson.nodeIds){
      assert.equal(nodes[node].depth,80,key);
      if(node.endsWith('-B'))reached.add(node);
    }
    for(const {chart,paragraphs} of lesson.sections){
      assert.ok(chart.insight&&paragraphs[chart.after],key);
      if(Array.isArray(chart.colors))assert.equal(chart.colors.length,chart.rows.length,key);
    }
  }
  const responseNodes=[dry,dryTurn,flop,jam,small,'f80-co-btn-Ad6s2h-9c-B','f80-lj-sb-Ad6s2h-B','f80-lj-sb-7d6c5c-B'];
  assert.deepEqual(reached,new Set(responseNodes));
});

test('the stronger kings before the bet fare worse against calls and face more raises',()=>{
  assert.deepEqual(figures('kings'),[
    [58.9,66.2,54.2,39.8],
    [66.2,16.6,15.8,30.7],
    [99.7,7.6,99.7,.4],
    [.261,.227,.268,.673],
  ]);
});

test('a turn bluff can clear its zero-return fold threshold without gaining that much over checking',()=>{
  assert.deepEqual(figures('second-barrel'),[
    [21,10.2,14.8,3.9],
    [9.1,12.9,20,21.8],
    [57.1,88.8,31,87.4],
    [.149,.467,.054,.076],
  ]);
});

test('AK uses actual jam equity and the remaining price, not pooled raise equity',()=>{
  for(const [c,wins] of [['AdKd',277],['AhKh',235]]){
    const [equity]=showdownRates(nodes[flop].board,c,['TsTc']);
    assert.ok(Math.abs(equity*990-wins)<1e-8);
  }
  assert.deepEqual(figures('backdoors'),[
    [52.8,53.6,54.1,51.2],
    [2.4,18.5,19.1,11.3],
    [4.27,.17,-.75,39.31],
    [33.66,32.92,32.96],
  ]);
});

test('CO shoves combine weighted fold and call results and recover the solver values',()=>{
  assert.deepEqual(figures('shove'),[
    [28.4,38.3,20.4,25.5],
    [18.96,-10.59,25.57,-3.95],
    [8.41,8.38,21.6,21.62],
    [98.9,51.6,97.8,65.2],
  ]);
  const parent=nodes[jam].parent;
  const jamIndex=nodes[parent].actions.findIndex(a=>a.code==='RAI');
  for(const combo of ['AhJc','AcJh','AhQc','AcQh']){
    const {call,fold,raise}=replyEquity(jam,combo);
    assert.equal(raise.equity,null);
    const expected=66.7*fold.share+call.share*(162.5*call.equity-47.9);
    assert.ok(Math.abs(expected-suitDecision(parent,combo).ev[jamIndex])<.002,combo);
  }
});

test('BTN decisions compare action EVs at the call node even when displayed equities tie',()=>{
  for(const [c,wins] of [['AcQh',12.5],['AhQc',3.5]]){
    const [equity]=showdownRates(nodes[jam].board,c,['KhKc']);
    assert.ok(Math.abs(equity*44-wins)<1e-8);
  }
  assert.deepEqual(figures('bluff-catch'),[
    [99.3,98.1,99.5],
    [37.6,29.5,20.7],
    [.052,.05,-.03],
    [2.922,-15.026,-26.844],
  ]);
});

test('LJ can gain by betting even with a losing call against the small blind shove',()=>{
  // Moving the queen of clubs to LJ rules out SB's made flush but keeps its folding AQ.
  assert.equal(suitDecision(small,'AcQc').freq[1],1);
  assert.equal(suitDecision(small,'AhQh').freq[0],.91);
  assert.deepEqual(figures('rejam'),[
    [73.4,32.7,23.9,24.9],
    [32.2,27.9,14.3,17],
    [-6.47,-4.5,-7.92,.61],
    [.833,.023,.016,-.026],
  ]);
});
