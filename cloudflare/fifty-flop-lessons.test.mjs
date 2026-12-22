import assert from 'node:assert/strict';
import test from 'node:test';
import {caller,count,equity,range} from './study/content/flop/short-report-study.js';
import {lessonStudy} from './study/lesson-study.js';
import {reportPreset,reportFor} from './study/links.js';
import {classify} from './study/board.js';
import {boardText} from './study/notation.js';
import {classes} from './study/hand-classes.js';
import nodes from './study/data.js';
import {fiftyBlinds} from './study/content/flop/fifty-blinds.js';
import {fiftyFour} from './study/content/flop/fifty-four.js';

test('the final preflop call, including prior raises, supplies hands without a paired report',()=>{
  const blinds={opener:'HJ',defender:'BB',depth:50,pot:'3bet',role:'oop',family:'small'};
  assert.equal(caller(blinds),'d50-HJ-BB-3');
  const flat=range(blinds,'HJ','8d7h3h');
  assert.equal(count(flat,r=>r.hand==='33'),1.995);
  assert.equal(count(flat,r=>r.hand==='98s'),0);
  assert.equal(equity(blinds,'HJ','8d7h3h','AhKh'),71.68);
  assert.throws(()=>equity(blinds,'BB','8d7h3h','9c8c'),/98s/);

  const early={opener:'UTG',defender:'HJ',depth:50,pot:'4bet',role:'oop',family:'aceDry'};
  assert.equal(caller(early),'d50-UTG-HJ-4');
  const kept=seat=>count(range(early,seat,'Ah8d2c'),r=>r.hand==='KK');
  assert.equal(kept('UTG'),6);
  assert.equal(kept('HJ'),0);
  assert.throws(()=>kept('SB'),/SB/);
});

const lessons=[...fiftyBlinds,...fiftyFour];
const find=slug=>lessons.find(l=>l.id==='fifty-'+slug);

const examples=[
  ['low','HJ','BB','3bet','small','8d7h3h','87s',21.1],
  ['tens','LJ','SB','3bet','run','9h8d7h','TT',20.4],
  ['queen','HJ','BB','3bet','broad','QhJh2d','KQo',21.1],
  ['jack','CO','SB','3bet','jack','Jd7h2h','KJo',20.4],
  ['nine','HJ','SB','3bet','aceWet','Ah9h6d','A9s',20.4],
  ['wheel','UTG','LJ','4bet','run','4d3h2h','A5s',34.5],
  ['middle','UTG+1','BTN','4bet','small','8h7d3h','TT',34.5],
  ['price','UTG+1','BTN','4bet','broad','AhQd3h','AQo',34.5],
];
for(const [slug,opener,defender,pot,family,board,hand,potBb] of examples){
  test(slug+' opens the last caller and the first player’s family, with legal combos on the illustrative board',()=>{
    const article=find(slug);
    assert.ok(article,'Missing 50bb lesson '+slug);
    const {controls,report}=lessonStudy(article);
    const initial=controls.nodeIds[0],match=reportFor(initial);
    assert.deepEqual(reportPreset(report.replace('report/','matchups/')),
      {depth:50,opener,defender,pot,role:'oop',family,metric:'bet'});
    assert.equal(match.potBb,potBb);
    assert.equal(match.oop.actor,pot==='3bet'?defender:opener);
    assert.equal(match.oop.groups[family].board,board);
    assert.equal(classify(board.match(/../g)),family);
    assert.equal(controls.examples[0],hand);
    const n=nodes[initial];
    assert.ok(n.hands[hand].freq[n.actions.findIndex(a=>a.code==='C')]>0);
    const text=[article.intro,...article.sections.flatMap(s=>s.paragraphs)].join(' ');
    assert.ok(text.includes(boardText(board)),board);
    for(const {chart,paragraphs} of article.sections){
      assert.ok(paragraphs[chart.after]&&chart.insight);
      assert.ok(chart.rows.length>=2&&chart.rows.length<=5);
      assert.ok(chart.rows.every(([label,x])=>label&&Number.isFinite(x)));
    }
  });
}

test('each of the eight unpaired lines starts with both exact preflop decisions',()=>{
  const used=new Set(lessons.filter(l=>l.id.startsWith('fifty-')).flatMap(l=>l.nodeIds));
  for(const roles of ['HJ-BB-3','HJ-SB-3','LJ-BB-3','LJ-SB-3','CO-SB-3','UTG-LJ-4','UTG-HJ-4','UTG+1-BTN-4']){
    const id='d50-'+roles;
    assert.ok(used.has(id)&&used.has(nodes[id].parent),id);
  }
  for(const id of used){
    const n=nodes[id];
    assert.equal(n.mode,'ChipEV');
    assert.equal(n.depth,50);
    assert.ok(classes.every((h,i)=>n.grid[i]==='-'||n.hands[h]?.freq&&Number.isFinite(n.hands[h].reach)),id);
  }
});

const values=slug=>find(slug).sections.map(s=>s.chart.rows.map(([,value])=>value));

test('the HJ loses two pair candidates as top pairs move from the flat to the BB range on 873',()=>{
  const rows=values('low');
  assert.deepEqual(rows[0],[90.69,86.62,64.71,96.48]);
  assert.deepEqual(rows[1],[4,0,5.49,0]);
  assert.deepEqual(rows[2],[3,1.995,1.77,.72]);
  // BB's 7.95 top pairs include 1.98 A8o. A7o (.81) and A5o (2.4)
  // also survive, bringing the denominator to 115.545 combinations.
  assert.deepEqual(rows[3],[3.12,6.88,4.67,3.71]);
  assert.deepEqual(rows[4],[49.86,51.88,70.4,71.68]);
  assert.deepEqual(rows[5],[31.56,51.59,33.15,44.89]);
});

test('two tens block two jack-ten straights but neither blocks the lower end of 987',()=>{
  const rows=values('tens');
  assert.deepEqual(rows[0],[3.3,1.31,0,1.85]);
  assert.deepEqual(rows[1],[3.296,5.32,3.16,4]);
  assert.deepEqual(rows[2],[4,2,1.32,1.32]);
  assert.deepEqual(rows[3],[67.45,70.58,10.69,30.53]);
  assert.deepEqual(rows[4],[67.45,71.72,70.58,72.92]);
  assert.deepEqual(rows[5],[31.53,37.46,42.83,43.86]);
});

test('BB’s extra checks on high boards come from smaller bets even when AK gains showdown equity',()=>{
  const rows=values('queen');
  assert.deepEqual(rows[0],[52.03,43.83,36.92,36.88]);
  assert.deepEqual(rows[1],[10.22,12,4.9,7.74]);
  // Against LJ and HJ respectively: 25.668 / 93.974 and 26.115 / 105.645.
  assert.deepEqual(rows[2],[27.31,24.72,17.53,15.16]);
  assert.deepEqual(rows[3],[42.53,45.42,47.07,49.91]);
  assert.deepEqual(rows[4],[10.374,13.195,4.562,6.4]);
});

test('including the lower pairs changes a jack’s equity only if they reach the flop',()=>{
  const rows=values('jack');
  assert.deepEqual(rows[0],[3.81,0,6,0]);
  assert.deepEqual(rows[1],[16.22,11.98,6.56,7.8]);
  assert.deepEqual(rows[2],[70.15,69.88,23.93,30.18]);
  assert.deepEqual(rows[3],[23.93,38.59,30.18,30.18]);
  assert.deepEqual(rows[4],[38.73,43.42,60,38.89]);
});

test('the same ace-nine flop is reached via suited A9 against HJ and offsuit against CO',()=>{
  const rows=values('nine');
  assert.deepEqual(rows[0],[58,0,0,39.8]);
  assert.deepEqual(rows[1],[1.74,2.388,1.47,3]);
  assert.deepEqual(rows[2],[6.07,7.07,7.36,5.49]);
  assert.deepEqual(rows[3],[85.19,86.07,80.06,81.51]);
  assert.deepEqual(rows[4],[55.22,56.4,59.59,60.68]);
  assert.deepEqual(rows[5],[79.85,68.07,16.58,21.94]);
});

test('UTG reaches fewer wheels than either caller while holding many more kings',()=>{
  const rows=values('wheel');
  assert.deepEqual(rows[0],[78.33,80.12,78.06,79.88]);
  assert.deepEqual(rows[1],[.192,.088,1.504,1.096]);
  assert.deepEqual(rows[2],[5.48,5.3,0,0]);
  assert.deepEqual(rows[3],[1.648,.724,.074]);
  assert.deepEqual(rows[4],[43.67,47.71,66.12,59.19]);
  assert.deepEqual(rows[5],[47.46,44.92,30.87,35.2]);
  // HJ's 76s adds .04 combinations even though UTG has no such entry.
  const hj={depth:50,pot:'4bet',opener:'UTG',defender:'HJ'};
  assert.equal(count(range(hj,'HJ','4d3h2h'),r=>r.hand==='76s'),.04);
  assert.equal(equity(hj,'HJ','4d3h2h','AhKh'),67.76);
  assert.equal(equity(hj,'HJ','4d3h2h','KsKc'),60.3);
});

test('removing sets and two pair narrows but does not eliminate the gap for TT against CO',()=>{
  const rows=values('middle');
  assert.deepEqual(rows[0],[98.59,69.92,82.04]);
  assert.deepEqual(rows[1],[.708,1.538,1.12]);
  // BTN keeps .2 of 65s throughout, before and after removing sets and AA.
  assert.deepEqual(rows[2],[53.53,48.22,49.9]);
  assert.deepEqual(rows[3],[54.63,50.42,51.44]);
  assert.deepEqual(rows[4],[67.25,63.26,63.29]);
});

test('including heart draws improves AK equity when called but lowers the whole jam by losing folds',()=>{
  const rows=values('price');
  assert.deepEqual(rows[0],[81.88,71.61,15.5,24.57]);
  // AsKd faces 18.142 combos. Adding 1.606 heart draws including .05 of
  // 6h5h increases the 7.476 combinations of top pair or better to 9.082.
  assert.deepEqual(rows[1],[65.48,77.65,43.21]);
  assert.deepEqual(rows[2],[38.25,62.72,7.51]);
  assert.deepEqual(rows[3],[22.59,22.43,26.79,33.03]);
  assert.deepEqual(rows[4],[41.21,50.06,38.25,41.74]);
  assert.deepEqual(rows[5],[34.5,25.44,22.43,21.62]);
});
