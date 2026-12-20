import test from 'node:test';
import assert from 'node:assert/strict';
import {textureCourse} from './study/content/flop/texture-course.js';
import matches from './study/matchups.json' with {type:'json'};
import duels from './study/duels.json' with {type:'json'};
import nodes from './study/data.js';

test('family exercises open the same decision that the reader is asked to predict',()=>{
  const cases=[
    ['bvb-trips','SB','trips',[98.13,74.67,68.79,40.84]],
    ['low-open','UTG','small',[75.7,66.01]],
    ['wet-stab','CO','aceWet',[32.26,39.36,46.21,48.66]],
    ['blind-reraised','BB','small',[99.9,99.11]],
    ['lj-connected','LJ','run',[5.12,1.02,0.06]],
    ['four-lead','BB','small',[46.05,27.17,23.57]]
  ];
  for(const [id,actor,family,values] of cases){
    const {matchup:m,sections}=textureCourse.find(x=>x.id===id);
    const game=matches.find(n=>['pot','depth','opener','defender'].every(k=>n[k]===m[k]));
    assert.equal(game[m.role].actor,actor,id);
    assert.equal(m.family,family,id);
    assert.equal(game[m.role].groups[family].bet,values[0],id);
    assert.deepEqual(sections[0].chart.rows.map(r=>r[1]),values,id);
  }
});

test('a bet above 40% is a share of the full range, not conditional on betting',()=>{
  const rows=textureCourse.find(x=>x.id==='low-open').sections[1].chart.rows;
  assert.deepEqual(rows.map(r=>r[1]),[53.79,50.16]);
});

for(const [id,values] of [
  ['bvb-trips',[6,6,6,1.74,0,4]],
  ['low-open',[5.76,0,4.59,0,.75,0]],
  ['wet-stab',[39.96,30.3,19.88,19.19]],
  ['blind-reraised',[9.87,24.57,46.82,59.56]],
  ['lj-connected',[.97,.24,2.11,1.64,5.39,6]],
  ['four-lead',[2.55,0,4.78,1.65,.24,3.57]],
]){
  test(id+' reads the correct side of the action and counts only arriving combos',()=>{
    const {sections,nodeIds,matchup:m}=textureCourse.find(l=>l.id===id);
    const chart=sections.filter(s=>s.chart)[2]?.chart;
    assert.ok(chart?.insight);
    assert.deepEqual(chart.rows.map(([,x])=>x),values);
    for(const key of nodeIds){
      const n=nodes[key];
      const line=n.line[0]+(key==='c30-SB'?'-R3.5-C':'-C');
      assert.ok(matches.some(game=>game.pot===m.pot&&game.depth===n.depth&&
        game.gametype===n.gametype&&game.line.startsWith(line)&&
        /^(-F)*$/.test(game.line.slice(line.length))),key);
    }
  });
}

test('the hands in the lesson survive the specified preflop branch at the stated weights',()=>{
  const weight=(id,key)=>{
    const node=duels[id]??nodes[id],h=node.hands[key];
    return +(h.reach*h.freq[node.actions.findIndex(a=>a.code==='C')]).toFixed(2);
  };
  for(const [hand,pair,counts] of [
    ['AKo',['d50-UTG-CO-2','d50-HJ-CO-2'],[7.01,3]],
    ['T9s',['d30-HJ-BB-3','d30-HJ-SB-3'],[3.14,0]],
    ['99',['d50-LJ-CO-3','d50-LJ-HJ-3'],[5.39,6]],
    ['TT',['d80-UTG-BB-4','d80-CO-BB-4'],[0.24,3.57]],
    ['KK',['d80-UTG-BB-4','d80-CO-BB-4'],[2.55,0]],
    ['AA',['c30-BB-SB'],[6]]
  ]) assert.deepEqual(pair.map(id=>weight(id,hand)),counts,hand);
});
