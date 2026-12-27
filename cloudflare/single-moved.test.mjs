import test from 'node:test';
import assert from 'node:assert/strict';
import nodes from './study/data.js';
import {singleMovedTopics} from './study/content/preflop/single-moved-topics.js';
import {handClass} from './study/hand-classes.js';
import {lessonStudy} from './study/lesson-study.js';
import {showdownHands} from './study/runout.js';
import {boardText} from './study/notation.js';

const lessons=singleMovedTopics.flatMap(g=>g.list);
function charts(key){
  const l=lessons.find(l=>l.id==='single-moved-'+key);
  assert.ok(l,key);
  return l.sections.filter(s=>s.chart).map(s=>s.chart.rows.map(([,v])=>v));
}
test('each first-in comparison starts on the stated seat with a real opening hand',()=>{
  for(const topic of singleMovedTopics)assert.equal(topic.key,topic.list[0].id);
  for(const l of lessons){
    const {nodeIds,examples}=lessonStudy(l).controls;
    assert.equal(handClass(l.holding),l.focus,l.id);
    assert.equal(examples[0],l.focus,l.id);
    assert.equal(new Set(nodeIds).size,nodeIds.length);
    for(const [i,id] of nodeIds.entries()){
      const n=nodes[id];
      assert.equal(n.gametype,'MTTGeneral_8m');
      assert.equal(n.mode,'ChipEV');
      assert.ok(n.stacks.some(v=>v!==n.stacks[0]));
      assert.ok(n.hands[examples[i]]?.reach>0,l.id+' '+id+' '+examples[i]);
      const seat=n.positions.indexOf(n.actor);
      assert.equal(n.line[0],Array(seat).fill('F').join('-'));
      const jam=n.actions.find(a=>a.jam);
      if(jam.code!=='RAI')assert.equal(+jam.code.slice(1),Math.min(n.stacks[seat],Math.max(...n.stacks.slice(seat+1))));
    }
    for(const {chart:g} of l.sections){
      if(!g)continue;
      for(const [name,v] of g.rows)assert.ok(name&&Number.isFinite(v),l.id);
      if(Array.isArray(g.colors))assert.equal(g.colors.length,g.rows.length,l.id);
    }
  }
});
test('24bb cannot risk more than 11bb; blocker counts given a minraise and the price for A8o',()=>{
  const [cap,premium,aces,edge,ten]=charts('eleven');
  assert.deepEqual(cap,[7,8,6,9,5,10,11]);
  assert.deepEqual(premium,[-.07388,.0046,.00153,.07693]);
  assert.deepEqual(aces,[24.64,15.53]);
  assert.deepEqual(edge,[-.08192,.07361,.50389,.42808]);
  assert.deepEqual(ten,[-.04199,.10521,.04085]);
});
test('at 5bb only the button can afford the Q6o push, even if CO faces a 6bb BTN',()=>{
  const [opening,offsuit,suited,two,big]=charts('queen-six');
  assert.deepEqual(opening,[32.91,40.57,47.81,50.83]);
  assert.deepEqual(offsuit,[-.26933,-.11117,.00138]);
  assert.deepEqual(suited,[-.05624,.11296,.24434,.33225]);
  assert.deepEqual(two,[-.50031,-.21604,.03852,.15306]);
  assert.deepEqual(big,[34.78,37.04]);
});

test('A2o gains more moving to the LJ than K9o does and 98s can move the other way on two UTG+1 layouts',()=>{
  const figures=charts('weak-ace');
  assert.deepEqual(figures[0],[-0.19561,0.06195,0.00912,0.2253]);
  assert.deepEqual(figures[1],[-0.19427,-0.03532,-0.15121,0.02578]);
  assert.deepEqual(figures[2],[57.72,26.33,29.8,26.45,36.23,45.16]);
  assert.deepEqual(figures[3],[-0.14011,0.00017,0.31017,0.21131]);
});
test('One effective price of 9bb has three different K5o strategies and AA alone does not give the opening rate',()=>{
  const figures=charts('king-five');
  assert.deepEqual(figures[0],[100,0.07,0.13,1.67,10.4,100,0.14]);
  assert.deepEqual(figures[1],[0.00073,0.02214,0.1095,0.02116]);
  assert.deepEqual(figures[2],[3.39,59,0.02]);
  assert.deepEqual(figures[3],[-0.07031,-0.01022,0.02625]);
});
test('K5s improves from fold to raise to jam but in these BTN games K2s still benefits from raising to 2bb',()=>{
  const figures=charts('same-suit');
  assert.deepEqual(figures[0],[-0.16142,-0.08477,-0.10722,0.00349,0.14194,0.17229]);
  assert.deepEqual(figures[1],[-0.00026,0.0333,0.02669]);
  assert.deepEqual(figures[2],[-0.04572,0.0333,-0.02272,0.02669]);
  assert.deepEqual(figures[3],[-0.08082,0.0349,0.03501]);
});

test('A 12bb cutoff for pushing QJo is not even stable across positions',()=>{
  const figures=charts('queen-jack');
  assert.deepEqual(figures[0],[-0.00145,0.00031,0.00023,0.47651]);
  assert.deepEqual(figures[1],[-0.13269,-0.02646,-0.01895,0.52524]);
  assert.deepEqual(figures[2],[-0.14431,-0.00524,0.09411,0.40487]);
  assert.deepEqual(figures[3],[26.94,27.21,43,40.25,40.06,34.61]);
});
test('A2s and AJs trade the 2bb opening for a jam at different 13bb seats',()=>{
  const figures=charts('low-ace');
  assert.deepEqual(figures[0],[-0.05171,0.00333,0.33691]);
  assert.deepEqual(figures[1],[-0.11838,0.00046,0.41933]);
  assert.deepEqual(figures[2],[-0.03847,0.0471,-0.00826]);
  assert.deepEqual(figures[3],[-0.04381,-0.02846,0.00039]);
  assert.deepEqual(figures[4],[0.04848,0.07276,0.12679]);
});
test('In a 17bb opener a near-zero KJs difference persists even with 76 percent shoving',()=>{
  const figures=charts('king-jack');
  assert.deepEqual(figures[0],[35.96,0.01,75.89,0.01]);
  assert.deepEqual(figures[1],[0.00015,-0.09328,0.00007,-0.0425]);
  assert.deepEqual(figures[2],[-0.001,-0.01328,0.03478,-0.05588,0.0834]);
  assert.deepEqual(figures[3],[-0.01427,-0.02273,0.03125,-0.02725,0.07467]);
});

test('Capped HJ shoves can target 19bb even at 23; KJs and QTs differ at 15',()=>{
  const figures=charts('queen-ten');
  assert.deepEqual(figures[0],[15,17,18,19,20]);
  assert.deepEqual(figures[1],[0.00193,0.07495,0.02993,0.02144,-0.03091]);
  assert.deepEqual(figures[2],[-0.03315,0.00432,0.00002,0.06674,-0.00464]);
  assert.deepEqual(figures[3],[0.10381,0.13721,0.1127,0.08075,-0.01338]);
});
test('The 21bb LJ mixes 44 despite profit on 55 and the 20bb UTG still loses on a 55 shove',()=>{
  const figures=charts('fives');
  assert.deepEqual(figures[0],[-0.00891,0.00009]);
  assert.deepEqual(figures[1],[0.10638,0.09678,0.09162,0.17143]);
  assert.deepEqual(figures[2],[-0.01481,-0.02097,-0.02616,0.00055]);
  assert.deepEqual(figures[3],[-0.15529,-0.14208,-0.11571,-0.17459]);
});
test('Only one of the two 17bb cutoff games shoves T9s; change of blockers reverses on broadways',()=>{
  const figures=charts('connectors');
  assert.deepEqual(figures[0],[0.16659,0.21847]);
  assert.deepEqual(figures[1],[0.08076,0.21856]);
  assert.deepEqual(figures[2],[0.05014,-0.05047,-0.08583,0.00009,-0.24626]);
  assert.deepEqual(figures[3],[0.11248,0.02615,0.0012,0.0614,-0.09821]);
});
test('37bb button is capped independently by each blind and the 26bb push loses less than raising but more than folding',()=>{
  const figures=charts('deuces');
  assert.deepEqual(figures[0],[21,19,18,26,30]);
  assert.deepEqual(figures[1],[0.38334,0.43969,0.30164,-0.02183,-0.0679]);
  assert.deepEqual(figures[2],[0.17426,0.13354,-0.0908,-0.06696,0.02517]);
  assert.deepEqual(figures[3],[0.07417,0.22744,0.14828,-0.01853,-0.07669]);
});

test('the 55 example counts a flop with both fives once and excludes own later bets',()=>{
  const values=charts('fives').at(-1);
  const flop=50*49*48/6,hit=2*48*47/2+48;
  const target=2*flop/hit;
  assert.deepEqual(values,[5.5,13.5,+target.toFixed(3)]);
});

test('At the swapped 50bb tables an early decrease of 8.16 opens hides movement in both directions',()=>{
  const figures=charts('switch');
  assert.deepEqual(figures[0],[-0.00808,-0.1126,-0.12037]);
  assert.deepEqual(figures[1],[58.02,0,0]);
  assert.deepEqual(figures[2],[21.27,13.11]);
  assert.deepEqual(figures[3],[12.73,82.42,21.62,21.62]);
});
test('Across the two seats with 65bb behind the button, 76s switches with Q6s',()=>{
  const figures=charts('seven-six');
  assert.deepEqual(figures[0],[0,90.51]);
  assert.deepEqual(figures[1],[59.46,0.02]);
  assert.deepEqual(figures[2],[10.6,4.84]);
  assert.deepEqual(figures[3],[65.1,96.72,14.75,28.79]);
});
test('The only available LJ raise is 2.1bb and K6s loses on the deeper button configuration',()=>{
  const figures=charts('hundred');
  assert.deepEqual(figures[0],[0.00425,-0.02358]);
  assert.deepEqual(figures[1],[73.21,98.08]);
  assert.deepEqual(figures[2],[29.63,6.29]);
  assert.deepEqual(figures[3],[17.53,65.35,13.94,84.55]);
});
test('Do not read a singleton king of diamonds as a flush on a three-diamond flop',()=>{
  const figures=charts('four-flush');
  assert.deepEqual(figures[0],[-0.00244,0.00319]);
  assert.deepEqual(figures[1],[0.00008,-0.03583]);
  assert.deepEqual(figures[2],[7.2,12.17]);
  assert.deepEqual(figures[3],[100,28.99]);
});
test('Twin 29bb UTG+1 games and 25bb positions have different 98s and T8s bottom edges',()=>{
  const figures=charts('ten-eight');
  assert.deepEqual(figures[0],[28.2,36.75,76.79]);
  assert.deepEqual(figures[1],[-0.0145,0.00131,-0.00026,0.00806]);
  assert.deepEqual(figures[2],[5.76,8.15]);
  assert.deepEqual(figures[3],[39.7,46.36,16.36,73.33]);
});

test('Very similar average 25bb CO raises hide more than twenty entering and leaving combinations',()=>{
  const figures=charts('threes');
  assert.deepEqual(figures[0],[-0.00155,0.00019,0.00052,-0.00098,-0.00018,-0.00712]);
  assert.deepEqual(figures[1],[20.67,21.22]);
  assert.deepEqual(figures[2],[0.11135,-0.05252,0.14788,0.09834,0.06763,0.08221]);
  assert.deepEqual(figures[3],[85.51,16.77,8.79,0.1]);
});
test('A 2.1bb raise costs the same but the 45bb and 46bb tables do not have the same effective small blind',()=>{
  const figures=charts('button');
  assert.deepEqual(figures[0],[0.00023,-0.01142,0.21998,-0.11389,0.26135,0.18022,0.1413]);
  assert.deepEqual(figures[1],[-0.02263,-0.03997,0.05006,-0.10259,0.07068,0.02464,0.01748]);
  assert.deepEqual(figures[2],[5.15,97.27,65.3,96.72]);
});
test('Only the 4bb small blind pushes 83s with positive advantage over the limp',()=>{
  const figures=charts('eight-three');
  assert.deepEqual(figures[0],[0.04879,-0.07021,-0.03576,-0.06039]);
  assert.deepEqual(figures[1],[0.01758,0.00557,0.0197,0.01911]);
  assert.deepEqual(figures[2],[0.0146,-0.11351,-0.14432,-0.31731]);
  assert.deepEqual(figures[3],[10.02,9.6,6.51]);
});
test('The SB switches ATs from completing to raising as A2s exits the shove across ten tables',()=>{
  const figures=charts('ace-ten');
  assert.deepEqual(figures[0],[100,97.35,86.67,99.11,0.12,0,0]);
  assert.deepEqual(figures[1],[0.02514,0.00369,0.00471,0.00886,-0.00593,-0.05992,-0.07408]);
  assert.deepEqual(figures[2],[83.19,59.27,1.07]);
  assert.deepEqual(figures[3],[-0.00197,-0.00034,0.00441,0.01679,0.02558,0.02664]);
});
test('A 3.5bb frequency on the 42bb SB is not evidence of forbidding QTs raises',()=>{
  const figures=charts('jack-eight');
  assert.deepEqual(figures[0],[98.95,53.5,31.98,3.83]);
  assert.deepEqual(figures[1],[0.00661,0.00171,-0.00153,0.00002]);
  assert.deepEqual(figures[2],[0.00735,0.00127,-0.0097,-0.01474]);
  assert.deepEqual(figures[3],[-0.01013,-0.00917,0.00013,0.00011]);
});

test('Q6o on the three-spade board names the actual high card and only Q6s wins',()=>{
  const l=lessons.find(l=>l.id==='single-moved-queen-six');
  const board='Ks9s3h8d2s',BB='AhJd';
  const p=l.sections.flatMap(s=>s.paragraphs).find(p=>p.includes(boardText(board)));
  const off=showdownHands(board,{BTN:l.holding,BB});
  assert.equal(off.BTN.hand.category,0);
  assert.ok(off.BTN.value<off.BB.value);
  assert.match(p,new RegExp(off.BTN.hand.best[0]+' 高'));
  assert.ok(showdownHands(board,{BTN:'Qs6s',BB}).BTN.value>off.BB.value);
});
