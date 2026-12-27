import assert from 'node:assert/strict';
import test from 'node:test';
import {topics} from './study/content/preflop/index.js';
import {handClass} from './study/hand-classes.js';
import nodes from './study/data.js';
import {replay} from './study/notation.js';

const group=topics.find(t=>t.key==='jam-small-eight');

function charts(name,first,holding){
  const lesson=group?.list.find(l=>l.id==='jam-small-'+name);
  assert.ok(lesson,name);
  assert.equal(lesson.nodeIds[0],first);
  assert.equal(lesson.holding,holding);
  assert.equal(lesson.focus,handClass(holding));
  assert.ok(nodes[first].hands[lesson.focus]?.reach>0);
  for(const id of lesson.nodeIds){
    const node=nodes[id];
    assert.ok(node&&node.mode==='ChipEV'&&node.stacks.every(d=>d===node.depth),id);
    assert.equal(replay(node).next,node.actor);
    assert.ok(!node.board);
    if(!node.line[0].includes('RAI'))continue;
    assert.ok(lesson.nodeIds.includes(node.parent),node.parent);
    assert.deepEqual(node.actions.map(a=>a.code),['F','C']);
    assert.equal(node.pot,node.depth+2.5);
  }
  return lesson.sections.map(s=>s.chart.rows.map(([,x])=>x));
}

test('four suited BB hands straddle the final 4bb price vs HJ despite the same four combos',()=>{
  const c=charts('eight','c4-BB-HJ','8s3s');
  assert.deepEqual(c[0],[26.67,31.58,34.78]);
  assert.deepEqual(c[1],[.046,.015,-.063,.029]);
  assert.deepEqual(c[2],[32.06,31.74,30.92,31.88]);
  assert.deepEqual(c[3],[31.79,31.31,12.08,18.75]);
  assert.deepEqual(c[4],[.385,.4,.321,.377,-.284,-.351,-.397,-.284]);
});

test('with one more player behind at SB, the 2bb and 3bb calls use different costs',()=>{
  const c=charts('two','d2-HJ-SB-2jam','9h4h');
  assert.deepEqual(c[0],[25,31.25,18.18,26.67]);
  assert.deepEqual(c[1],[.179,.132,.075,.102,-.117,-.137,-.231,-.125]);
  assert.deepEqual(c[2],[.2,.148,.044,.116,-.125,-.177,-.238,-.118]);
  assert.deepEqual(c[3],[.075,.621,-.231,.321]);
  assert.deepEqual(c[4],[-.034,.216,-.426,-.063]);
});

test('moving the jam from HJ to LJ or moving the 3 from spades to diamonds changes the right BB price comparison',()=>{
  const c=charts('ten','c4-BB-LJ','Ts3d');
  assert.deepEqual(c[0],[.199,.478,-.226,.128,-.643,-.212]);
  assert.deepEqual(c[1],[.206,.435,-.2,.14,-.663,-.22]);
  assert.deepEqual(c[2],[29.2,32.93,29.47,33.05]);
  assert.deepEqual(c[3],[-.783,-.33,-.764,-.311]);
  assert.deepEqual(c[4],[-.289,-.329,-.382,-.26]);
});

test('six folds change the board more than the composition of the 4bb HJ jam',()=>{
  const c=charts('folds','c4-BB-HJ','8c3c');
  assert.deepEqual(c[0],[33.61,32,30.87]);
  assert.deepEqual(c[1],[16.11,14.36,7.16,8.64]);
  assert.deepEqual(c[2],[.03,-2.76,.12,-3.48]);
  assert.deepEqual(c[3],[50.32,47.82,50.32,47.39]);
  assert.deepEqual(c[4],[32.09,32.06,31.71,31.74,30.87,30.92,31.97,31.88]);
});

test('at 3bb moving from HJ to BTN changes the sign of 87s, while 33 improves',()=>{
  const c=charts('seven','d3-LJ-BTN-2jam','8h7h');
  assert.deepEqual(c[0],[.032,.01,-.009]);
  assert.deepEqual(c[1],[39.32,47.72]);
  assert.deepEqual(c[2],[-.066,-.062,-.051]);
  assert.deepEqual(c[3],[.09,-.021,-.009,-.051,-.176,-.005,-.355,.061]);
  assert.deepEqual(c[4],[-.049,-.003,.061]);
});

test('at 4bb JTo can call in CO vs HJ at almost zero EV, and BTN can call vs either shove',()=>{
  const c=charts('jack','d4-HJ-CO-2jam','JsTd');
  assert.deepEqual(c[0],[.366,.416,.211,.284,.002,.063,-.264,-.2]);
  assert.deepEqual(c[1],[-.067,-.021,.05]);
  assert.deepEqual(c[2],[28.82,40.06,44.17,34.61,35.06,17.75]);
  assert.deepEqual(c[3],[.124,.482,.143,.525,-.099,.253,-.098,.292]);
  assert.deepEqual(c[4],[-.018,-.038,.025,.038]);
});

test('remove JTo and QTo from the same HJ shove before comparing QJs and JTs',()=>{
  const c=charts('queen','d8-LJ-CO-2jam','QcJc');
  assert.deepEqual(c[0],[-.08,-.053,-.032,.198,.244]);
  assert.deepEqual(c[1],[8.96,9,0,8.96,0,0,9,9]);
  assert.deepEqual(c[2],[45.72,44.23,45.59,42.74,42.88,42.1]);
  assert.deepEqual(c[3],[.015,.029,.064,.092,.116,-.171,-.154,-.139,-.09,-.072]);
  assert.deepEqual(c[4],[-.185,-.115,-.033,-.002,.093]);
});

test('at 8bb SB can call 22 only against HJ despite facing seventy-two larger pairs in either shove',()=>{
  const c=charts('deuces','d8-LJ-SB-2jam','2s2h');
  assert.deepEqual(c[0],[.245,.26,.117,.147,-.043,.065,-.247,-.064]);
  assert.deepEqual(c[1],[22.29,18.7]);
  assert.deepEqual(c[2],[.041,.323,.036,.319,-.137,.174,-.139,.134,-.389,-.073,-.353,-.052]);
  assert.deepEqual(c[3],[39.83,39.57,39.58,39.7]);
  assert.deepEqual(c[4],[.001,.367,-.296,.123,-.56,-.242]);
});

test('the three CO flips cannot follow either total shove frequency or the share of higher pairs alone',()=>{
  const c=charts('fours','d9-HJ-CO-2jam','4s4c');
  assert.deepEqual(c[0],[.074,-.037,.049,-.021]);
  assert.deepEqual(c[1],[28.78,26.11,16.91,11.26]);
  assert.deepEqual(c[2],[16.28,16.79,14.48,13.26]);
  assert.deepEqual(c[3],[43.9,44.44,45.28,45.9]);
  assert.deepEqual(c[4],[-.314,.496,-.4,.429,-.446,.611,-.906,.819]);
  assert.deepEqual(c[5],[.192,.071,.197,.168]);
});

test('LJ shove: identical non-blind HU prices need not produce identical decisions',()=>{
  const c=charts('position','d12-LJ-HJ-2jam','4h4d');
  assert.deepEqual(c[0],[45.28,45.28,45.28,44.23,43.14]);
  assert.deepEqual(c[1],[-.511,-.377,-.227,.211,.683]);
  assert.deepEqual(c[2],[-.998,-.87,-.779,-.325,.152]);
  assert.deepEqual(c[3],[18.62,19.02]);
  assert.deepEqual(c[4],[-.158,-.065,.027,.458,.932,-.196,-.125,-.013,.423,.913]);
  assert.deepEqual(c[5],[-.139,-.001,.108,.574,1.078]);
});

test('the 14bb CO calls ATo 98.5% but only gains 0.003bb',()=>{
  const c=charts('ace','d14-LJ-CO-2jam','Ad9d');
  assert.deepEqual(c[0],[.076,.244,.415,.826,1.33,-.281,-.186,-.023,.431,.896]);
  assert.deepEqual(c[1],[32.08,50,31.1,27.33,55.37,67.11]);
  assert.deepEqual(c[2],[0,98.5,100,100,100]);
  assert.deepEqual(c[3],[-.102,.003,.223,.749,1.279]);
  assert.deepEqual(c[4],[-.038,.127,.321,-.32,-.154,.001,-.855,-.65,-.435,-1.35,-1.24,-1.044]);
});

test('HJ still shoves suited broadways at 17bb, even though A9o faces more dominating aces conditionally',()=>{
  const c=charts('kicker','d17-HJ-SB-2jam','As9h');
  assert.deepEqual(c[0],[.396,1.284,1.905,-.657,.486,.852]);
  assert.deepEqual(c[1],[14.87,16.43,22.41,24.29,31.26]);
  assert.deepEqual(c[2],[4,3.98,4.56,4.455,3.06,1.665]);
  assert.deepEqual(c[3],[45.14,48.23,49.13]);
  assert.deepEqual(c[4],[1.328,1.972,1.125,1.792,.817,1.461,.396,1.047,-.657,-.077]);
  assert.deepEqual(c[5],[-.2,.006,-.015,.265,.486,.852,.987,1.448]);
});

test('at 17bb, a hand that blocks 55 does not benefit from a 55 shove as much as 66 does',()=>{
  const c=charts('fives','d17-HJ-CO-2jam','5c5s');
  assert.deepEqual(c[0],[-.794,.257,1.471,-.633,.442,1.742]);
  assert.deepEqual(c[1],[3.3,.6,.55,.6,3.3,.1,3.3,.6]);
  assert.deepEqual(c[2],[47.5,51.42,51.16,51.85,55.24,52.29,56.08,52.68]);
  assert.deepEqual(c[3],[-.14,.961,2.266,.384,1.49,2.804]);
  assert.deepEqual(c[4],[-.199,.925,-.003,1.088,.502,1.516,1.018,1.954]);
});

test('two percentage points on LJ 66 add 0.12 combos, enough to move the illustrative BB 22 equity below price',()=>{
  const c=charts('rare','d17-LJ-BB-2jam','2d2c');
  assert.deepEqual(c[0],[.88,.72,.552,.36,.12]);
  assert.deepEqual(c[1],[.137,.515,.693,2.217,3.632]);
  assert.deepEqual(c[2],[46.16,44.95,47.4,46.14,47.72,46.45,57.23,58.3]);
  assert.deepEqual(c[3],[-.611,.823,-.446,1.005,-.273,1.212,.161,1.7,.693,2.217]);
  assert.deepEqual(c[4],[.004,.095,.317,.852,1.42]);
});

test('jam replies cover the price and position changes across all twelve depths, including the rare LJ 17bb shove',()=>{
  const ids=new Set(group.list.flatMap(l=>l.nodeIds));
  for(const depth of [2,3,4,5,6,7,8,9,10,12,14,17]){
    for(const opener of ['LJ','HJ']){
      const id='c'+depth+'-'+opener;
      const replies=[...ids].map(k=>nodes[k]).filter(n=>n.parent===id&&n.line[0].includes('RAI'));
      assert.deepEqual(replies.map(n=>n.actor).sort(),opener==='LJ'?['BB','BTN','CO','HJ','SB']:['BB','BTN','CO','SB'],id);
    }
  }
});

test('only the jam counts and frequencies and the ATo call frequency use action colours',()=>{
  const marked=[];
  for(const lesson of group.list){
    for(const section of lesson.sections){
      const chart=section.chart;
      if(chart.unit===' 組')assert.equal(chart.colors,'jam',lesson.id);
      if(chart.colors&&chart.unit==='%')marked.push([lesson.id,chart.colors]);
      assert.equal(new Set(chart.rows.map(([label])=>label)).size,chart.rows.length,lesson.id);
      for(const [label,value] of chart.rows){
        assert.ok(label.length&&Number.isFinite(value),lesson.id);
      }
    }
  }
  assert.deepEqual(marked,[['jam-small-fours','jam'],['jam-small-ace','call']]);
});
