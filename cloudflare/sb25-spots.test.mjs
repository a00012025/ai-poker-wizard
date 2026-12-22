import test from 'node:test';
import assert from 'node:assert/strict';
import {topics} from './study/content/flop/index.js';
import {readerData} from './study/reader.js';
import nodes from './study/data.js';
import {reportFor} from './study/links.js';
import {sample} from './study/content/flop/short-report-study.js';

const lessons=topics.flatMap(t=>t.list);
function pick(slug){
  const named=lessons.filter(l=>l.id==='sb25-'+slug);
  assert.equal(named.length,1,slug);
  return named[0];
}
const charts=slug=>pick(slug).sections.map(s=>s.chart.rows.map(([,value])=>value));

test('top set blocks both suited 54 combinations on 542 only when the last five shares a suit with the board four',()=>{
  const [sets,portion,blocked,exposed,top,depth]=charts('top-set');
  assert.deepEqual(sets,[3.48,0,0,4.905,9]);
  assert.deepEqual(portion,[2.75,6.56,2.31,3.37]);
  assert.deepEqual(blocked,[0,.43,.43]);
  // Two fours win once. Clubs win 45 more times, replacing two
  // straight-on-board ties. Both hands have C(45,2) possible runouts.
  assert.deepEqual(exposed,[1+45+30/2,1+32/2].map(loss=>+(100*(1-loss/990)).toFixed(2)));
  assert.deepEqual(top,[35.45,43.42,44.05]);
  assert.deepEqual(depth,[35.45,35.45,60.27,70.61]);
});

test('on 876 the only extra two-pair-or-better CO hand class is offsuit T9, which reverses the bottom straight',()=>{
  const [nuts,byClass,strong,whole,depth]=charts('bottom-straight');
  assert.deepEqual(nuts,[4,3.02,11.14,0]);
  assert.deepEqual(byClass,[78.46,63.69,.45]);
  assert.deepEqual(strong,[55.04,40.13,55.04]);
  assert.deepEqual(whole,[86.1,84.07,55.04,40.13]);
  assert.deepEqual(depth,[39.9,40.13,36.87,35.13]);
});

test('88 and 99 remove different 3bet-folds against HJ and CO when the price stays 6.6bb',()=>{
  const replies=pick('eights').nodeIds.map(id=>nodes[id]).filter(n=>n.actor==='SB'&&n.pot===33.6);
  assert.equal(replies.length,2);
  for(const decision of replies){
    assert.equal(Object.keys(decision.hands).length,decision.mass.filter(x=>x>0).length);
    assert.equal(decision.hands.A8o.freq[0],1);
  }
  const [reraise,ev,folded,share,called,without,sets]=charts('eights');
  assert.deepEqual(reraise,[100,0,6.5,43.5]);
  assert.deepEqual(ev,[.047,-.209,-.006,.001]);
  assert.deepEqual(folded,[4.488,.816,2.244,1.632]);
  assert.deepEqual(share,[30.09,25.46,30.83,34.08]);
  assert.deepEqual(called,[40.06,42.35,40.73,40.99]);
  assert.deepEqual(without,[12.56,12.2,26.93,26.93]);
  assert.deepEqual(sets,[3.93,.93,1.95,3.06]);
});

test('nines full blocks half of offsuit A9 on one AA9 holding and loses to quads more often against the strong KK9 range',()=>{
  const [raised,quads,trips,blocked,alone,tail,all]=charts('boats');
  assert.deepEqual(raised,[49.2,97.6,6.4]);
  assert.deepEqual(quads,[.492,.976,.064]);
  assert.deepEqual(trips,[3.412,1.164,.86]);
  assert.deepEqual(blocked,[.374,.748,.748]);
  // One remaining ace wins on 44 runouts. Excluding that ace and the
  // last nine, at least one eight wins on 123, another pair on 60.
  assert.deepEqual(alone,[0,0,+((1-(44+123+60)/990)*100).toFixed(2)]);
  assert.deepEqual(tail,[61.47,41.91,71.72]);
  assert.deepEqual(all,[84.35,89.04,91.57]);
});

for(const [slug,role,peer,item,comparison,wagers] of [
  ['top-set','ip','5h4d2c','7c5h4d',[71.89,65.51,44.53,95.23],[67.27,44.06,32.49,39.46]],
  ['bottom-straight','oop','Th9h8d','9h8d7h',[7.16,11.7,5.77,3.41],[38.13,2.24,30.35,60.59]],
  ['eights','oop','7h6h2d','9h6h2d',[3.44,1.87,6.05,14.43],[92.07,89.01,.78,10.94]],
  ['boats','oop','KhKd6h','AhKhKd',[60.2,32.87,68.09,35.3],[12.04,98.19,83.86,.64]]
]){
  test(slug+' uses both matched flops from the right side of the report for the last two charts',()=>{
    const {matchup}=pick(slug);
    assert.equal(matchup.role,role);
    const pair=sample(matchup);
    assert.deepEqual([pair.peer.board,pair.item.board],[peer,item]);
    assert.deepEqual(charts(slug).slice(-2),[comparison,wagers]);
  });
}

for(const [slug,actor,hand,pot,opener] of [
  ['top-set','CO','55','SRP','CO'],
  ['bottom-straight','SB','54s','SRP','HJ'],
  ['eights','HJ','88','3bet','HJ'],
  ['boats','HJ','99','3bet','HJ'],
]){
  test(slug+' opens on the seat actually holding the hand and links through the correct BB fold',()=>{
    const lesson=pick(slug);
    const {lesson:{nodeIds,examples}}=readerData(lesson);
    const report=reportFor(lesson.nodeIds[0]);
    assert.equal(nodes[nodeIds[0]].actor,actor);
    assert.equal(examples[0],hand);
    const opening=nodes['d25-'+opener+'-SB-2'].line[0];
    assert.equal(report.line,opening+(pot==='SRP'?'-C-F':'-R6.6-F-C'));
    assert.equal(report.potBb,pot==='SRP'?6.2:15.2);
    assert.equal(lesson.matchup.pot,pot);
    assert.equal(lesson.matchup.opener,opener);
    nodeIds.forEach((id,i)=>assert.ok(nodes[id].hands[examples[i]]?.reach>0,id));
  });
}
