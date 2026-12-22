import test from 'node:test';
import assert from 'node:assert/strict';
import nodes from './study/data.js';
import {lessonStudy} from './study/lesson-study.js';
import {reportPreset,reportFor} from './study/links.js';
import {checkedReport} from './study/checked-report.js';
import {boardText} from './study/notation.js';
import {checkReachLessons} from './study/content/flop/check-reach-lessons.js';

const lesson=slug=>checkReachLessons.find(l=>l.id==='check-reach-'+slug);
const values=(slug,i)=>lesson(slug).sections[i].chart.rows.map(([,value])=>value);
const examples=[
  ['aces','UTG-LJ-4','pairHigh','AA',['AhAd4h'],[119,1428,43.71]],
  ['kings','UTG-HJ-4','king','AQo',['Kd9h6h'],[219,3288,47.89]],
  ['jacks','UTG+1-BTN-4','pairHigh','QQ',['KhJdJc'],[119,1428,38.44]],
  ['sevens','LJ-SB-3','pairLow','AA',['Th7d7c','Th7h7d'],[189,2268,44.48]],
  ['nines','LJ-BB-3','pairLow','K9s',['9h7h7d','9h9d7h'],[188,2256,44.52]],
  ['tens','HJ-SB-3','pairHigh','AA',['TdTc4h','TdTc9h'],[105,1260,28.42]],
  ['draws','HJ-BB-3','pairLow','JTs',['9h9d8h','9h8h8d'],[188,2256,44.38]],
  ['pockets','CO-SB-3','pairHigh','JJ',['KdKc3h'],[119,1428,32.58]],
];

for(const [slug,duel,family,hand,boards,sample] of examples){
  test(slug+' starts with the exact OOP sizes and links to only the reachable IP family',()=>{
    const l=lesson(slug),{controls,report}=lessonStudy(l);
    const flat='d50-'+duel,match=reportFor(flat);
    assert.deepEqual(controls.nodeIds,[flat,nodes[flat].parent]);
    assert.deepEqual(controls.examples,[hand,hand]);
    assert.deepEqual(reportPreset(report.replace('report/','matchups/')),
      {depth:50,pot:match.pot,opener:match.opener,defender:match.defender,role:'ip',family,metric:'bet'});
    const checked=checkedReport(match,'ip');
    const g=checked.groups[family];
    assert.deepEqual([g.n,g.count,g.bet],sample);
    const prose=[l.intro,...l.sections.flatMap(s=>s.paragraphs),l.transfer,l.resolution].join(' ');
    const first=boards.flatMap(b=>{
      const spot=checked.excluded.find(e=>e.board===b);
      assert.equal(spot.family,family);
      assert.ok(prose.includes(boardText(b)),b);
      return spot.actions.map(a=>[a.bb,+(100*a.freq).toFixed(2)]);
    });
    assert.deepEqual(values(slug,0),first.map(([,v])=>v));
    first.forEach(([price],i)=>assert.ok(l.sections[0].chart.rows[i][0].includes(price+'bb')));
    assert.ok(prose.includes(g.count.toLocaleString('en-US')));
    assert.ok(prose.includes(g.bet+'%'));
    for(const {chart,paragraphs} of l.sections){
      assert.ok(chart.insight&&paragraphs[chart.after]);
      assert.ok(chart.rows.length>=2&&chart.rows.length<=5);
      assert.ok(chart.rows.every(([label,x])=>label&&Number.isFinite(x)&&x>=0));
      if(Array.isArray(chart.colors))assert.equal(chart.colors.length,chart.rows.length);
    }
  });
}

test('two aces remove all the weaker aces that the same-suit AK can still charge',()=>{
  assert.deepEqual(values('aces',1),[0,0.376,0.498,1.074]);
  assert.deepEqual(values('aces',2),[0,91.6,79.8,30.97]);
  assert.deepEqual(values('aces',3),[44.066,44.636,43.622,44.297]);
  assert.deepEqual(values('aces',4),[2.91,2.07,1.08,0.04]);
});

test('K96 keeps HJ’s slow-played AA separate from top set and a heart can increase the price of a jam mistake',()=>{
  assert.deepEqual(values('kings',1),[3,0,4.464,0.72]);
  assert.deepEqual(values('kings',2),[99.55,83.44,63.52,84.58]);
  assert.deepEqual(values('kings',3),[29.84,34.94,69.2,83.02]);
  assert.deepEqual(values('kings',4),[6.787,5.749,10.6,8.741]);
  assert.deepEqual(values('kings',5),[29.89,24.46]);
});

test('KJJ distinguishes the K hands blocked by two kings from the AA removed by an ace',()=>{
  assert.deepEqual(values('jacks',1),[6,0,0,0.21]);
  assert.deepEqual(values('jacks',2),[0.758,2.022,6,3]);
  assert.deepEqual(values('jacks',3),[10,95.15,0,59.95]);
  assert.deepEqual(values('jacks',4),[15.172,15.591,15.457,11.963]);
});

test('on T77 the ace of hearts cuts available flush draws, while JJ takes the opposite sizing adjustment',()=>{
  assert.deepEqual(values('sevens',1),[66.2,38.9,90.18,97.05]);
  assert.deepEqual(values('sevens',2),[64.9,67.6,15.9,73.1]);
  assert.deepEqual(values('sevens',3),[6.386,12.934]);
  assert.deepEqual(values('sevens',4),[0.85,1.59,1.22,1.64]);
  assert.deepEqual(values('sevens',5),[44.42,59.52]);
});

test('pairing the nine moves K9s from betting half pot to a quarter despite gaining equity',()=>{
  assert.deepEqual(values('nines',1),[2.556,1.704,3.762,2.508]);
  assert.deepEqual(values('nines',2),[3,1,1,3]);
  assert.deepEqual(values('nines',3),[99.97,0,83.87,30.23]);
  assert.deepEqual(values('nines',4),[6.964,3.482,1,0]);
  assert.deepEqual(values('nines',5),[27.08,43.15,91.13,70.57]);
});

test('TT7 uses the HJ opening line, then TT9 puts extra half-pot bets in unpaired broadways',()=>{
  assert.deepEqual(values('tens',1),[36.7,43.11,59.2,76.8,80.8]);
  assert.deepEqual(values('tens',2),[2.4,15,6.28]);
  assert.deepEqual(values('tens',3),[33.25,99.5,7.6,83.8]);
  assert.deepEqual(values('tens',4),[93.08,0,12.08,99.83]);
  assert.deepEqual(values('tens',5),[3.74,4.75,5.6,3.9]);
});

test('on 998 a ten makes a straight, sometimes a straight flush, yet can leave 76 drawing dead',()=>{
  assert.deepEqual(values('draws',1),[3.312,0.584,1.104]);
  assert.deepEqual(values('draws',2),[48.86,30.13,0]);
  assert.deepEqual(values('draws',3),[40,40,40,0]);
  assert.deepEqual(values('draws',4),[43,0,35,1]);
  assert.deepEqual(values('draws',5),[100,0,0,0]);
  assert.deepEqual(values('draws',6),[48.86,34.08,30.13,16.55]);
});

test('KK3 makes a jack a false out for JJ against KJ but gives 99 exactly 73 of 990 runouts',()=>{
  assert.deepEqual(values('pockets',1),[6,0.14,2,0]);
  assert.deepEqual(values('pockets',2),[3,6,2,4]);
  assert.deepEqual(values('pockets',3),[0,7.37]);
  assert.deepEqual(values('pockets',4),[0,37]);
  assert.deepEqual(values('pockets',5),[91.67,70.51,84.7,72.98]);
  assert.deepEqual(values('pockets',6),[12,0,0,3.096]);
  assert.deepEqual(values('pockets',7),[28.28,76.48,90.6,42.83]);
});
