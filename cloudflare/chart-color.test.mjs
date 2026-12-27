import test from 'node:test';
import assert from 'node:assert/strict';
import {library} from './study/catalog.js';
import {actionColors} from './study/action-colors.js';
import {chartColor} from './study/chart-color.js';

const {call,fold,raise,jam}=actionColors;
function bars(id,index=0){
  const lesson=library.find(l=>l.id===id);
  const {chart}=typeof index==='string'?lesson.sections.find(s=>s.chart?.rows.some(([label])=>label===index)):
    lesson.sections.filter(s=>s.chart)[index];
  return Object.fromEntries(chart.rows.map(([label],i)=>[label,chartColor(chart,i)]));
}

test('a row comparing actions keeps its action color even when the units are EV or combos',()=>{
  assert.deepEqual(bars('core-squeeze','加到 8.8'),{'跟進':call,'加到 8.8':raise,'全下':jam});
  assert.deepEqual(bars('raise-call'),{'棄牌':fold,'跟':call,'推':jam});
  assert.deepEqual(bars('core-icm-bvb-preflop','先 limp'),{'先 limp':call,'先加注':raise});
  assert.deepEqual(bars('cold-tens'),{'BB 反推':jam,'BB 跟注全下':call});
  assert.deepEqual(bars('cold-cutoff',2),{'跟注':call,'直接推':jam});
});

test('color tracks the decision under study, even when the caption describes earlier actions',()=>{
  for(const [id,index,color] of [
    ['core-icm-short-rfi',0,call],['core-icm-threebet',1,call],
    ['ft-cover',1,jam],['ft-catch',0,call],['ft-five',1,call],
    ['limp-back',0,fold],['post-face-bet',0,raise],['post-face-bet',1,jam],
    ['core-turn-xx',0,call],['core-turn-xx',1,raise],['core-bvb',1,raise],
    ['core-mixed-flop',1,call],['bubble-defend',1,call],['bubble-defend',2,jam],
  ])assert.deepEqual([...new Set(Object.values(bars(id,index)))],[color],id);
  assert.deepEqual(bars('core-turn-xrc',1),{'雙方過牌':raise,'過牌跟注':raise,'過牌加注':jam});
  assert.deepEqual(bars('core-icm-squeeze'),{'BTN 蓋 · 小':raise,'BTN 跟 · 小':raise,'BTN 蓋 · 推':jam,'BTN 跟 · 推':jam});
});

test('separates folds and calls from showdown equity within one figure',()=>{
  assert.deepEqual(bars('sb-six'),{'UTG 棄牌':fold,'CO 棄牌':fold,'對 UTG 跟注全下':null,'對 CO 跟注全下':null});
  assert.deepEqual(bars('sb-ace-five',1),{'A5s 被跟注':call,'ATo 被跟注':call,'A5s 勝率':null,'ATo 勝率':null});
});

test('equity, risk, EV spreads and combined defense rates remain neutral even with action words',()=>{
  for(const [id,index] of [
    ['core-open',1],['core-squeeze',0],['core-chip-threebet',0],['core-turn-bc',1],
    ['core-bb',0],['edge-tenth',0],['icm-price',0],['ft-cover',0],['ft-four',1],
    ['suit-nuts',0],['turn-redraw',0],['bvb-trips',1],['deny-limp',0],
    ['three-button-price',2],['deep-button-aq',2],['deep-opener-returns',3],
  ])assert.deepEqual([...new Set(Object.values(bars(id,index)))],[null],id);
});

test('all flop family comparisons measure betting frequencies, including the extra small-bet chart',()=>{
  for(const lesson of library.filter(l=>l.family)){
    for(const {chart} of lesson.sections){
      chart?.rows.forEach((_,i)=>assert.equal(chartColor(chart,i),raise,lesson.id));
    }
  }
});

test('an inserted comparison keeps its own row colors and neutral numbers',()=>{
  const chart={rows:[['3bet',4.2],['全下',9.8],['權益',52]],colors:['raise','jam',null]};
  assert.deepEqual(chart.rows.map((_,i)=>chartColor(chart,i)),[raise,jam,null]);
});

for(const [id,index] of [
  ['three-boundary-king',3],['draw-heart',3],['ace-jack-high',3],['ace-nine-under',3],
  ['raise-last-king',1],['same-board-fourth-queen',4],
])test(id+' labels a response branch but measures equity, not action frequency',()=>{
  assert.deepEqual([...new Set(Object.values(bars(id,index)))],[null]);
});
