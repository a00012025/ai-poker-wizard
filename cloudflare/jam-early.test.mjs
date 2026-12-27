import assert from 'node:assert/strict';
import test from 'node:test';
import {topics} from './study/content/preflop/index.js';
import nodes from './study/data.js';
import {handClass} from './study/hand-classes.js';
import {readJam} from './study/jam-pressure.js';
import {jamShiftData} from './study/jam-shift-study.js';
import {initialRate,shiftRows} from './study/jam-shift-display.js';
import {replay} from './study/notation.js';

const series=topics.find(t=>t.key==='jam-early-sixes');
const pct=x=>+(100*x).toFixed(2);

function article(slug,holding,first){
  const l=series?.list.find(a=>a.id==='jam-early-'+slug);
  assert.ok(l,slug);
  assert.equal(l.holding,holding);
  assert.equal(l.focus,handClass(holding));
  const scenario=readJam(l.jamStudy.split('/'));
  assert.equal(scenario.link.reply,first);
  assert.equal(scenario.hero,l.focus);
  assert.ok(scenario.reach>0);
  assert.equal(l.nodeIds[0],first);
  const charts=l.sections.filter(s=>s.chart).map(s=>s.chart);
  const shift=l.sections.find(s=>s.jamShift)?.jamShift;
  assert.ok(l.nodeIds.includes(shift.id),shift.id);
  const {reader}=jamShiftData(shift);
  const initial=reader.hands[0];
  assert.equal(reader.hero[0].hand,l.focus);
  const display=shiftRows(reader,initial,initialRate(initial)).map(s=>[pct(s.base),pct(s.eq)]);
  return {rows:charts.map(c=>c.rows.map(([,x])=>x)),colors:charts.map(c=>c.colors),display};
}

test('the five open and shove matchups close after six folds with exactly the original open already paid',()=>{
  const covered=new Set();
  assert.ok(series);
  for(const l of series.list){
    for(const id of l.nodeIds){
      const n=nodes[id];
      assert.equal(n.mode,'ChipEV',id);
      if(!n.line[0].includes('RAI'))continue;
      assert.equal(n.actor,replay(n).next);
      const jam=nodes[n.parent],open=nodes[jam.parent];
      assert.ok(l.nodeIds.includes(n.parent)&&l.nodeIds.includes(jam.parent),id);
      assert.equal(n.actor,open.actor);
      assert.deepEqual(n.actions.map(a=>a.code),['F','C']);
      const chips=n.depth===25?2.1:2;
      assert.deepEqual(n.line[0].split('-').filter(a=>a!=='F'),['R'+chips,'RAI']);
      assert.equal(n.line[0].split('-').length,8);
      assert.equal(n.pot,n.depth+chips+2.5);
      covered.add([n.actor,jam.actor,n.depth].join('/'));
    }
  }
  const expected=['UTG/LJ','UTG/HJ','UTG+1/HJ','UTG+1/CO','LJ/HJ'].flatMap((p,i)=>
    [9,10,12,14,17,20,25].filter(d=>i<2||d>9).map(d=>p+'/'+d));
  assert.deepEqual(covered,new Set(expected));
});

test('66 faces a higher price and more overpairs even as LJ jams more often',()=>{
  const {rows,display}=article('sixes','6s6d','br-d14-UTG-LJ-2-RAI-F-F-F-F-F');
  assert.deepEqual(rows[0],[2.52,4.44]);
  assert.deepEqual(rows[1],[37.74,40.31,39.34,38.32]);
  assert.deepEqual(rows[2],[1.74,3.84,4.02,6,6,0]);
  assert.deepEqual(rows[3],[38.24,42.52,39.33]);
  assert.deepEqual(display[0],[38.62,39.69]);
});

test('AJ disappears at 17bb, removing hands favourable to 66 and unfavourable to ATs',()=>{
  const {rows,display}=article('ten','AhTh','br-d17-UTG-HJ-2-RAI-F-F-F-F');
  assert.deepEqual(rows[0],[.544,.617,-.305,-.002,-.292,0]);
  assert.deepEqual(rows[1],[6.03,2.505,.555,0,2.385,1.68]);
  assert.deepEqual(display,[[41.01,40.1],[40.7,42.1]]);
});

test('55 has very different initial weights before the short shoves, including 0.036 at LJ',()=>{
  const {rows,display}=article('short','5c5d','br-d9-UTG-LJ-2-RAI-F-F-F-F-F');
  assert.deepEqual(rows[0],[.27,3,1.56]);
  assert.deepEqual(rows[1],[1.284,1.246,.846,1.029,.545,.502]);
  assert.deepEqual(rows[2],[.216,.036,2.64,.96]);
  assert.deepEqual(rows[3],[1.272,1.201,1.623,.694,.881,1.234]);
  assert.deepEqual(display[0],[43.01,42.22]);
});

test('55 switches from calls to folds at all three seats despite opposite changes in reach',()=>{
  const {rows,display}=article('fives','5s5h','x-MTTMRonlyGeneral-17.0-F-F-R2-RAI-F-F-F-F');
  assert.deepEqual(rows[0],[1.5,1.56,.816,4.92]);
  assert.deepEqual(rows[1],[.268,.234,.224,-.658,-.818,-.841]);
  assert.deepEqual(rows[2],[39.34,40.08,41.1,38.79]);
  assert.deepEqual(display[0],[39.21,40.46]);
});

test('the residual 66 jam can be dominated, tied or favoured in the same experiment',()=>{
  const {rows,display}=article('sevens','7c7s','x-MTTMRonlyGeneral-17.0-F-F-R2-RAI-F-F-F-F');
  assert.deepEqual(rows[0],[-.658,-.349,.002,-.818,-.002,.562,-.841,.001,.901]);
  assert.deepEqual(rows[1],[4.656,.776,4.656]);
  assert.deepEqual(display,[[44.42,42.78],[41.78,41.73],[39.21,40.1]]);
});

test('KQs has four combos both times and a larger share of QQ+ or AK to beat after removal',()=>{
  const {rows,display}=article('queen','KsQs','br-d25-UTG-HJ-2-RAI-F-F-F-F');
  assert.deepEqual(rows[0],[42.35,43.28,43.62,42.94]);
  assert.deepEqual(rows[1],[.393,.79,-.01,-.356,-.159,-.002]);
  assert.deepEqual(rows[2],[19.7,35.69]);
  assert.deepEqual(rows[3],[3,3,3,3,0,2.07]);
  assert.deepEqual(display[0],[42.89,46.33]);
});

test('switching opener or jammer separates AJs from KQs even when the price is unchanged',()=>{
  const {rows,display}=article('jack','AdJd','x-MTTMRonlyGeneral-25.0-F-F-R2.1-RAI-F-F-F-F');
  assert.deepEqual(rows[0],[-.159,-.356,.001,-.013,.007,-.005,.382,.09]);
  assert.deepEqual(rows[1],[34.55,46.27,59,50,71.3,70.78]);
  assert.deepEqual(display,[[44.35,42.02],[43.71,41.38]]);
});

test('nearly equal shares of 88+ accompany radically different calling frequencies at 25bb',()=>{
  const {rows,colors,display}=article('edge','7d7h','br-d25-UTG-LJ-2-RAI-F-F-F-F-F');
  assert.deepEqual(rows[0],[-.312,-.01,0,.002,.56]);
  assert.deepEqual(rows[1],[46,41.8,67.5,76.5,99.5]);
  assert.equal(colors[1],'call');
  assert.deepEqual(rows[2],[26.98,26.71,26.72,26.74,27.08]);
  assert.deepEqual(rows[3],[-.001,-.002,-.001,.006,.018]);
  assert.deepEqual(display,[[44.01,36.88],[42.79,50.18]]);
});
