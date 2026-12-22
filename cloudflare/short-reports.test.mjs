import assert from 'node:assert/strict';
import test from 'node:test';
import {articleById} from './study/catalog.js';
import nodes from './study/data.js';
import {classify} from './study/board.js';
import {reportFor,reportPreset} from './study/links.js';
import {lessonStudy} from './study/lesson-study.js';
import {boardText} from './study/notation.js';
import {distribution} from './study/report-outliers.js';
import {rankDraws} from './study/postcombo.js';
import {showdownRates} from './study/runout.js';
import {handClass} from './study/hand-classes.js';
import {count,equity,range} from './study/content/flop/short-report-study.js';

const lesson=slug=>articleById.get('short-report-'+slug)?.lesson;

test('a valid head-to-head deal cannot be used as a range example if the hero never took the stated line',()=>{
  const {matchup}=lesson('straight');
  // HJ shoves KQs but flats KQo. Changing suits must not borrow the shove range.
  assert.throws(()=>equity(matchup,'LJ','JhTh9d','KhQh'),/KQs/);
  assert.equal(equity(matchup,'LJ','JhTh9d','KsQd'),86.25);
  assert.throws(()=>equity(matchup,'LJ','JhTh9d','KsQd',r=>r.hand==='72o'),/empty/i);
});
const numbers=slug=>lesson(slug).sections.map(s=>s.chart.rows.map(([,v])=>v));
const scenes=[
  ['jacks','UTG+1','HJ','oop','pairHigh','AJo','JdJc6h','AhJdJc'],
  ['fives','LJ','CO','ip','pairLow','A5s','Kh5h5d','Ah5h5d'],
  ['hearts','UTG','CO','oop','mono','KJs','AhQhTh','KhQhTh'],
  ['straight','LJ','HJ','oop','run','KQo','JhTh9d','Th9d8h'],
  ['queens','UTG+1','CO','ip','gap2','KQo','AhJhTd','AhKhTd'],
  ['broadway','UTG','BTN','oop','broad','KQs','AhKd4c','KdQh4c'],
  ['nines','UTG+1','BTN','ip','aceWet','JTs','Ad9h8h','Ad9h4h'],
  ['eights','UTG','SB','oop','small','87s','8h7d2c','9h7d2c'],
  ['gap','LJ','BTN','oop','gap1','KJo','QhJd9c','QhTd9c'],
  ['ace','UTG+1','SB','ip','aceDry','A2s','Ah6d2c','Ah9c6d'],
  ['trips','HJ','CO','oop','trips','KK','3h3d3c','KhKdKc','high'],
  ['bigs','HJ','BTN','ip','run','ATo','KhQhJd','AdKhQh'],
  ['jack','CO','BTN','oop','jack','QJo','Th7d5c','Jh7d5c'],
  ['kings','LJ','SB','ip','king','KJo','Qh7d4c','Kh7d4c'],
  ['low','HJ','SB','oop','pairLow','A9o','Kh9d9c','9d9c2h'],
  ['tens','CO','SB','oop','pairHigh','T8s','TdTc2h','TdTc8h'],
  ['oct','BTN','SB','oop','pairLow','T8s','Th8d8c','8d8c5h'],
];

for(const [slug,opener,defender,role,family,hand,left,right,spread='matched'] of scenes){
  test(slug+' opens the exact single-raised pot, actor, boards and playable preflop example',()=>{
    const l=lesson(slug);
    assert.ok(l,'Missing 20bb single-raised lesson '+slug);
    const {report,controls}=lessonStudy(l),caller='d20-'+opener+'-'+defender+'-2';
    assert.equal(controls.nodeIds[0],caller);
    assert.ok(controls.nodeIds.includes(nodes[caller].parent));
    assert.equal(controls.examples[0],hand);
    assert.ok(nodes[caller].hands[hand].freq[1]>0);
    const m=reportFor(caller);
    assert.equal(m.potBb,defender==='SB'?6:6.5);
    assert.equal(m.oop.actor,defender==='SB'?'SB':opener);
    assert.deepEqual(reportPreset(report.replace('report/','matchups/')),
      {depth:20,pot:'SRP',opener,defender,role,family,metric:'bet',spread});
    const d=distribution(m,role,family,spread);
    assert.deepEqual([d.peer.board,d.item.board],[left,right]);
    const prose=[l.intro,...l.sections.flatMap(s=>s.paragraphs)].join(' ');
    for(const b of [left,right]){
      assert.equal(classify(b.match(/../g)),family);
      assert.ok(prose.includes(boardText(b)),b);
    }
    for(const {chart,paragraphs} of l.sections){
      assert.ok(paragraphs[chart.after],chart.label);
      assert.ok(chart.insight&&Object.getOwnPropertyDescriptor(chart,'rows')?.get);
      assert.ok(chart.rows.length>=2&&chart.rows.length<=5&&chart.rows.every(([label,v])=>label&&Number.isFinite(v)));
    }
  });
}

test('the jack of hearts survives both flops but only one suited AJ makes a boat on AJJ',()=>{
  const rows=numbers('jacks');
  assert.deepEqual(rows[0],[4.26,1.99,1.69,1.605,0]);
  assert.deepEqual(rows[1],[3.55,.995,2.19,6,3]);
  assert.deepEqual(rows[2],[46.84,77.1,59.31,51.91]);
  assert.deepEqual(rows[3],[0,93.27,89.89,3.08]);
  assert.deepEqual(rows[4],[32.66,34.72,58.49,60.47]);
  assert.equal(nodes['d50-UTG+1-HJ-2'].hands.AA.freq[1],0);
});

test('the CO has fewer trips or better than LJ in absolute terms and a larger share in both ranges',()=>{
  const rows=numbers('fives');
  assert.deepEqual(rows[0],[50,50,80,20]);
  assert.deepEqual(lesson('fives').sections[0].chart.colors,['call','jam','call','jam']);
  assert.deepEqual(rows[1],[6.09,2.33,6.79,2.39]);
  assert.deepEqual(rows[2],[8,8,6,1]);
  assert.deepEqual(rows[3],[77.78,35.43,89.99,96.65]);
  assert.deepEqual(rows[4],[71.78,47.44,2.01,0]);
});

test('straight flushes count with flushes, leaving only three suits of KJs and AJs for ordinary straights',()=>{
  const rows=numbers('hearts');
  assert.deepEqual(rows[0],[1.98,0,4,11.76]);
  assert.deepEqual(rows[1],[15,1.485,18,15.345]);
  assert.deepEqual(rows[2],[4.95,2.17,8.86,5.235]);
  assert.deepEqual(rows[3],[79.1,88.92,92.11]);
  assert.deepEqual(rows[4],[27.99,2.52,54.06,.01]);
});

test('removing the same 10.56 KQo combinations from both flop ranges reverses the equity comparison for AA',()=>{
  const rows=numbers('straight');
  assert.deepEqual(rows[0],[10.56,0,0,0]);
  assert.deepEqual(rows[1],[9.99,20.6,6.42,0]);
  assert.deepEqual(rows[2],[50.95,70.63,68.23,67.61]);
  assert.deepEqual(rows[3],[0,70.03,81.82,14.32]);
  assert.deepEqual(rows[4],[264,396,48,12]);
  assert.deepEqual(rankDraws('Th9d8h','KQo').next,['J']);
});

test('CO still arrives with a sliver of QJs after removing 99% of it by shoving preflop',()=>{
  const rows=numbers('queens');
  assert.deepEqual(rows[0],[10.74,.04,16,15.4]);
  assert.deepEqual(rows[1],[17.7,.07,17.36,3.69]);
  assert.deepEqual(rows[2],[85.1,50.64,86.98,54.1]);
  assert.deepEqual(rows[3],[72.31,30.26,2.72,9.19]);
  assert.deepEqual(rows[4],[95.05,75.03,42.45,39.45]);
  assert.equal(nodes['d20-UTG+1-CO-2'].hands.QJs.freq.at(-1),.99);
});

test('KQ on KQ4 removes two of the three sets of kings and blocks matching KQ combinations',()=>{
  const rows=numbers('broadway');
  assert.deepEqual(rows[0],[5.97,5.85,1.83,0,0]);
  assert.deepEqual(rows[1],[2.985,.975,3,.305,3.985]);
  assert.deepEqual(rows[2],[58.46,83.65,78.16,48.51]);
  assert.deepEqual(rows[3],[5.84,89.38,17.06,3.79]);
  assert.deepEqual(rows[4],[22.9,93.17,31.96,2.81]);
});

test('IP sees the check much less often at BTN, where two hearts can also make a straight flush',()=>{
  const rows=numbers('nines');
  assert.deepEqual(rows[0],[30.68,57.92,83.79]);
  assert.deepEqual(rows[1],[2.97,5.565,6.19,1.99]);
  assert.deepEqual(rows[2],[35.18,56.52,15.11,43.63]);
  assert.deepEqual(rows[3],[22.74,44.68,13.39,1.33]);
  assert.deepEqual(rows[4],[6.2,5.86,20.06]);
  assert.deepEqual(rankDraws('Ad9h8h','JTs').next,['7','Q']);
});

test('both low boards give SB two suited top two pairs but only 872 offers both ends to 65',()=>{
  const rows=numbers('eights');
  assert.deepEqual(rows[0],[2,2,3,1.44,0]);
  assert.deepEqual(rows[1],[41.63,29.27,42.67,65.71]);
  assert.deepEqual(rows[2],[22.37,0,17.51,0]);
  assert.deepEqual(rows[3],[44.94,68.27,32.69,31.73]);
  assert.deepEqual(rows[4],[53.79,32.84,24.34,30.16]);
  assert.deepEqual(rankDraws('8h7d2c','65s').next,['4','9']);
  assert.deepEqual(rankDraws('9h7d2c','65s').next,['8']);
});

test('KJo goes from a pair to the nut straight and the HJ versus BTN ordering reverses on QT9',()=>{
  const rows=numbers('gap');
  assert.deepEqual(rows[0],[12,0,0,0,2.88]);
  assert.deepEqual(rows[1],[7.14,2.48,8.35,10.27]);
  assert.deepEqual(rows[2],[70.62,64.4,72.73,70.87]);
  // On QJ9 + Td, KJ shares all 44 rivers against KK and just the three
  // remaining aces against AK.  Js and Qd have different redraws against KK.
  assert.deepEqual(rows[3],[50,3.41,93.18,9.09]);
  assert.equal(nodes['c20-LJ'].hands.AKs.freq[1],1);
  assert.deepEqual(rows[4],[68.11,40.05,10.85,.33]);
  assert.deepEqual(rows[5],[25.3,48.02,58.04,40.38]);
  assert.equal(nodes['d20-LJ-HJ-2'].hands.KJo.freq[1],0);
  assert.equal(rankDraws('QhTd9c','KJo').top,'K');
});

test('the 2 and the second heart are separate controls, and only the SB can bring A2s to these flops',()=>{
  const rows=numbers('ace');
  assert.deepEqual(rows[0],[1.62,3,2.49,0]);
  assert.deepEqual(rows[1],[3.67,6.15,8.09,4.51]);
  assert.deepEqual(rows[2],[85.08,97.91,67.89,96.81]);
  assert.deepEqual(rows[3],[48.02,50.86,44.8,66.82]);
  assert.deepEqual(rows[4],[95.2,86.17,51.58,39.82]);
  assert.equal(nodes['c20-UTG+1'].hands.A2s.freq[1],0);
  const wet=distribution(reportFor('d20-UTG+1-SB-2'),'ip','aceWet','matched');
  assert.deepEqual([wet.peer.board,wet.item.board],['Ah6d2h','Ah9h6d']);
});

test('tripled boards lose all six pocket kings, but the last king can still give CO quads',()=>{
  const rows=numbers('trips');
  assert.deepEqual(rows[0],[5.98,5.9,.67,.64]);
  assert.deepEqual(rows[1],[21.45,32.08,28,27.91]);
  assert.deepEqual(rows[2],[61.31,59.99,63.9,62.07]);
  assert.deepEqual(rows[3],[.98,40.62,24.8,16.42]);
  assert.deepEqual(rows[4],[99.1,99.8,60.1,39.9]);
  assert.ok(lesson('trips').nodeIds.includes('c20-BTN-KhKdKc-X-vs-R1p1'));
});

test('JT is absent from the button at 20bb, and AKQ also denies it the chance to act first',()=>{
  const rows=numbers('bigs');
  assert.deepEqual(rows[0],[10.15,4,4,0,0]);
  assert.deepEqual(rows[1],[7.12,19.83,5.62,0]);
  assert.deepEqual(rows[2],[85.7,66.82,91.52,79.65]);
  assert.deepEqual(rows[3],[0,40.28,96.59,25.87]);
  assert.deepEqual(rows[4],[6.07,0,4.14,3.34]);
  assert.equal(nodes['d20-HJ-BTN-2'].hands.JTs.freq.at(-1),1);
});

test('on T75 and J75 the sets and two pair barely move, so compare top pairs and small bets',()=>{
  const rows=numbers('jack');
  assert.deepEqual(rows[0],[4.74,2.46,12,10.74]);
  assert.deepEqual(rows[1],[15.47,17.22,15.36,19.73]);
  assert.deepEqual(rows[2],[87.57,85.62,78.18,77.17]);
  assert.deepEqual(rows[3],[52.6,2.25,4.31,.24]);
  assert.deepEqual(rows[4],[7.8,3.35,21.33]);
});

test('K7s is a two pair on K74 and must not count as a top pair',()=>{
  const rows=numbers('kings');
  assert.deepEqual(rows[0],[12,10.8,6.12,4,0]);
  assert.deepEqual(rows[1],[18.24,13.49,20.79,19.08]);
  assert.deepEqual(rows[2],[57.39,87.74,86.19,51.53]);
  assert.deepEqual(rows[3],[98.62,67.31,1.37,.97]);
  assert.deepEqual(rows[4],[4.31,2.28,1.09,.61]);
});

test('SB keeps almost the same share of trips on 992 and gives up virtually all first bets',()=>{
  const rows=numbers('low');
  assert.deepEqual(rows[0],[11.81,4.18,5.58,0]);
  assert.deepEqual(rows[1],[12.58,12.4,28.64,6.04]);
  assert.deepEqual(rows[2],[73.86,38.64,89.81,95.13]);
  assert.deepEqual(rows[3],[77.58,0,12.33,99.16]);
  assert.deepEqual(rows[4],[9.98,.45,.26,.88]);
});

test('on TT8 the last legal T8s is a full house and A8s has already left the SB calling range',()=>{
  const rows=numbers('tens');
  assert.deepEqual(rows[0],[4,.32,9.18,0]);
  assert.deepEqual(rows[1],[16.98,14.98,1,6.24,25.125]);
  assert.deepEqual(rows[2],[46.68,62.48,30.65,60.22]);
  assert.deepEqual(rows[3],[0,65.31,87.43,20.28]);
  assert.deepEqual(rows[4],[9.18,4.68,1.34,0]);
  assert.throws(()=>equity(lesson('tens').matchup,'CO','TdTc8h','As8s'),/A8s/);
});

test('a 36.756% stab after the SB checks T88 counts less than once in 100 flops',()=>{
  const rows=numbers('oct');
  assert.deepEqual(rows[0],[36.5,63.5,20.5,79.5]);
  assert.deepEqual(rows[1],[5.75,14.68,6.52,14.44]);
  assert.deepEqual(rows[2],[69.78,39.28,89.77,94.03]);
  assert.deepEqual(rows[3],[98.8,4.77,.44,57.85]);
  assert.deepEqual(rows[4],[34.9,27.4,37.1,98.5]);
  assert.equal(lesson('oct').sections[4].chart.colors[2],'raise');
  assert.ok(lesson('oct').nodeIds.includes('c20-BTN-Jh8h8d-X-vs-R1p1'));
});

test('the ace-eight and king-jack examples block exactly three boats each and never block the last quads',()=>{
  for(const [slug,board,hero] of [['low','Kh9d9c','KsJc'],['tens','TdTc8h','Ac8s']]){
    const m=lesson(slug).matchup;
    const before=range(m,m.opener,board),after=range(m,m.opener,board,hero);
    const boats=row=>row.category===6;
    assert.equal(count(before,boats),4);
    assert.equal(count(after,boats),1);
    assert.equal(count(after,row=>row.category===7),1);
  }
});

test('each heads-up illustration uses legal holdings that chose the line and splits ties on all 990 runouts',()=>{
  for(const [slug,hero,villain,boards] of [
    ['jacks','AsKs','8h8c'],['fives','As5s','KcQs'],['hearts','KsJs','AsJh',['AhQhTh']],
    ['hearts','KhJs','AsJh',['AhQhTh']],['straight','QsQd','KhQc'],['gap','KsKc','KhJc'],
    ['queens','KsQh','KdQs',['AhJhTd']],['queens','KsQc','KhQh',['AhJhTd']],
    ['broadway','KsQs','AsJs'],['nines','JhTh','AhKh'],['eights','6s5s','AcKd'],
    ['ace','KhQh','5h4h',['Ah6d2c','Ah6d2h']],['trips','AsQc','7h7d'],
    ['bigs','AsTc','KsQs'],['bigs','AhTh','KsQs'],['jack','AsAd','QdJc'],
    ['kings','AsQs','KcJd'],['low','KsJc','QsQd'],['tens','Ac8s','QhQd'],
    ['oct','KsTd','QcQs'],['tens','Ac8s','AhKd']
  ]){
    const l=lesson(slug),[caller,opener]=l.nodeIds.map(id=>nodes[id]);
    const {role,defender}=l.matchup;
    const actingFirst=defender==='SB'?caller:opener;
    const other=defender==='SB'?opener:caller;
    const [own,opp]=role==='oop'?[actingFirst,other]:[other,actingFirst];
    for(const [n,c] of [[own,hero],[opp,villain]])assert.ok(n.hands[handClass(c)].freq[1]>0,slug+' '+c);
    const prose=l.sections.flatMap(s=>s.paragraphs).join(' ');
    assert.ok(prose.includes(boardText(hero))&&prose.includes(boardText(villain)),slug);
    for(const board of boards??scenes.find(s=>s[0]===slug).slice(6,8)){
      const pct=(showdownRates(board,hero,[villain])[0]*100).toFixed(2)+'%';
      assert.ok(prose.includes(pct),slug+' '+board+' '+pct);
    }
  }
});
