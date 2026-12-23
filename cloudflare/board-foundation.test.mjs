import assert from 'node:assert/strict';
import test from 'node:test';
import {boardLessons} from './study/content/core/board-lessons.js';
import nodes from './study/data.js';
import {jointDeal} from './study/deal-mass.js';
import {lessonStudy} from './study/lesson-study.js';
import {equityPath} from './study/equity-lines.js';
import {suitDecision} from './study/suit-decisions.js';
import reports from './study/matchups.json' with {type:'json'};

const article=slug=>boardLessons.find(l=>l.id==='core-board-'+slug);
const values=slug=>article(slug).sections.map(s=>s.chart.rows.map(([,value])=>value));

test('the flop seats and four-bet comparisons open the illustrated combo from both lesson and equity tools',()=>{
  assert.deepEqual([...new Set(boardLessons.map(l=>l.topic))],
    ['ip_blinds','blinds_ip','oop_field','ip_field','bvb','three_ip','three_oop','fourbet']);
  for(const lesson of boardLessons){
    const {id,combo}=lesson.dealStudy;
    const {actor}=nodes[id];
    const side=jointDeal(id).findIndex(p=>p.pos===actor);
    assert.ok(jointDeal(id)[side].rows.some(row=>row.combo===combo&&row.p>0),id);
    assert.ok(suitDecision(id,combo)?.reach>0,id);
    const {controls:{spectrum,examples}}=lessonStudy(lesson);
    const route=['equity',id,lesson.focus,80,'deal',side,combo];
    if(lesson.replyStudy){
      assert.equal(lesson.replyStudy.combo,combo);
      route.push(lesson.replyStudy.id);
    }
    assert.equal(equityPath(...spectrum),route.join('/'));
    assert.equal(lesson.sections[0].followCombo,combo);
    assert.equal(lesson.nodeIds[0],id);
    for(const [i,node] of lesson.nodeIds.entries()){
      assert.equal(nodes[node].mode,'ChipEV',node);
      assert.equal(nodes[node].board.length,6,node);
      assert.equal(jointDeal(node).length,2,node);
      assert.ok(nodes[node].hands[examples[i]].reach>0,node+' '+examples[i]);
    }
    if(lesson.matchup){
      const {depth,pot,opener,defender,role,family}=lesson.matchup;
      const report=reports.find(t=>t.depth===depth&&t.pot===pot&&t.opener===opener&&t.defender===defender);
      assert.equal(report[role].actor,actor,id);
      assert.ok(report[role].groups[family],id);
    }
    for(const {chart,paragraphs} of lesson.sections){
      assert.ok(chart.insight&&paragraphs[chart.after],lesson.id);
      assert.ok(chart.rows.every(([,value])=>Number.isFinite(value)),chart.label);
      if(Array.isArray(chart.colors))assert.equal(chart.colors.length,chart.rows.length,chart.label);
    }
  }
});

test('on J53, overpair density is deal-weighted and BB folds are conditional on clubs KT',()=>{
  const [overpairs,top,bets,folds]=values('density');
  assert.deepEqual(overpairs,[5.81,3.06]);
  assert.deepEqual(top,[18.05,11.82]);
  assert.deepEqual(bets,[100,20.3]);
  assert.deepEqual(folds,[34.31,24.97]);
});

test('higher depth reverses the paired-family trend on J88 even after fixing clubs AT',()=>{
  const [family,board,combo]=values('depth');
  assert.deepEqual(family,[74.55,72.59,70.66,62.28]);
  assert.deepEqual(board,[64.06,72.47,86.93]);
  assert.deepEqual(combo,[35.6,58.2,87.7]);
});

test('a 20bb BB lead compares the caller’s actual 18bb price with the bettor’s filtered equity',()=>{
  const [leads,jams,split,defend]=values('lead');
  assert.deepEqual(leads,[52.37,30.32,2.23]);
  assert.deepEqual(jams,[0,81.5,100]);
  assert.deepEqual(split,[70.56,43.76]);
  assert.deepEqual(defend,[32.7,43.37,58.1]);
});

test('97 leaves the LJ a greater supply of top pairs than J7, while T8o only opens on BTN',()=>{
  const [,pairs,topPairs,straight]=values('two-pair');
  assert.deepEqual(pairs,[75.3,4.1,30.3]);
  assert.deepEqual(topPairs,[14.7,22.01]);
  assert.deepEqual(straight,[5.56,1.61]);
});

test('the button’s preflop traps and field c-bets use the corresponding opener, not a blind call',()=>{
  const [bets,traps,checks,replies]=values('cold-call');
  assert.deepEqual(bets,[61.79,49.56,42.51,23.92,3.35]);
  assert.deepEqual(traps,[27.5,30.5,43.2,58,100]);
  assert.deepEqual(checks,[84.3,70.2,84.2]);
  assert.deepEqual(replies,[38.3,96.6,0.1]);
  // BTN has no AK in this stab, and holding QQ removes almost half of the remaining KQ.
  assert.deepEqual(values('cold-call')[4],[0,1.21,2.24,4.04]);
});

test('T87 checks keep sets but remove two tens from BTN top-pair combinations',()=>{
  const [,checks,targets,calls]=values('top-set');
  assert.deepEqual(checks,[31.6,72.6,20.6]);
  assert.deepEqual(targets,[12.1,5.01,13.92]);
  assert.deepEqual(calls,[1.9,99.7,2.8]);
});

test('the fold benefit of an IP stab counts which hands fold, not just their total share',()=>{
  const [,bets,folds,equity]=values('stab');
  assert.deepEqual(bets,[69.7,48,3.5]);
  assert.deepEqual(folds,[23.02,26.34,27.82]);
  assert.deepEqual(equity,[23.22,53.36,90.99]);
});

test('QJ with no club backdoor on rainbow K72 is not equivalent to spade QJ',()=>{
  const [,,calls]=values('price');
  assert.deepEqual(calls,[.1,71.6,99.1]);
});

test('on K72 the QJ equity ordering reverses when weaker suited Qx/Jx backdoors leave the HJ bet',()=>{
  // Hold QdJs then QcJc. Do not give every possible combination the same weight.
  const [,,,backdoors,cut]=values('price');
  assert.deepEqual(backdoors,[3,3.7,4.51]);
  assert.deepEqual(cut,[28.5,29.86,24.68,24.36]);
});

test('two blind pots of the same size reverse on paired boards when the raiser changes',()=>{
  const [jack,queen,tail]=values('blind-pairs');
  assert.deepEqual(jack,[7.61,48.55,47.93]);
  assert.deepEqual(queen,[46.17,1.44,70.1]);
  assert.deepEqual(tail,[11.87,1.22,11.72,8.97]);
});

test('a 765 quarter-pot bet contains made hands that are missing in the full-pot branch',()=>{
  const [,monsters,equity,jams]=values('blind-size');
  assert.deepEqual(monsters,[16.41,0]);
  assert.deepEqual(equity,[62.9,75.7]);
  assert.deepEqual(jams,[84.4,100,0]);
});

test('the 3bet IP comparison uses HJ’s checked range and each actual bet size',()=>{
  const [tails,small,checks,raised]=values('three-suits');
  assert.deepEqual(tails,[24.88,4.71,12.03,10.89]);
  assert.deepEqual(small,[13.6,68.95]);
  assert.deepEqual(checks,[11.8,44.3]);
  assert.deepEqual(raised,[57.68,34.33]);
});

test('T87 facing a 23.7bb lead all-in, the price sits between offsuit AK and AJ',()=>{
  const [price,,net]=values('three-price');
  assert.deepEqual(price,[37.25,37.92,41.78]);
  assert.deepEqual(net,[-.41793,2.41403]);
});

test('BB non-all-in 3bet misses T87 sets that went into 30bb jams',()=>{
  const [depths,sets,tail]=values('missed-sets');
  assert.deepEqual(depths,[86.93,71.73,69.86,61.56]);
  assert.deepEqual(sets,[0,4.68]);
  assert.deepEqual(tail,[9.81,5.33,0,10.64]);
});

test('80bb LJ vs SB 4bet: the preflop caller has more sets and leads on T87',()=>{
  const [,sets,lead,responses]=values('four-lead');
  assert.deepEqual(sets,[9.17,1.01]);
  assert.deepEqual(lead,[94.4,94.9,60.6]);
  assert.deepEqual(responses,[0,95.3,0]);
});

test('CO 4bet all-in EV includes the 44.5bb dead pot and keeps hand-specific fold rates',()=>{
  const [,,fold,equity,net]=values('four-jam');
  assert.deepEqual(fold,[33.97,41.52,40.63]);
  assert.deepEqual(equity,[47.82,45.83,30.58]);
  assert.deepEqual(net,[27.47,27.53,12.55]);
});

test('in the same CO 4bet pot, the jam adds to AT versus checking even though QQ has similar jam EV',()=>{
  const margin=values('four-jam')[5];
  assert.deepEqual(margin,[-.002,.63,-.074]);
});

test('A6 misses the same jam price that bare A9 clears, using unrounded deal equity',()=>{
  const boundary=values('lead')[4];
  assert.deepEqual(boundary,[43.27,43.37,44.3]);
});
