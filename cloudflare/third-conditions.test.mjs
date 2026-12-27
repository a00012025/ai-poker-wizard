import test from 'node:test';
import assert from 'node:assert/strict';
import {thirdConditionsGroups} from './study/content/preflop/third-conditions-groups.js';
import nodes from './study/data.js';
import {price} from './study/content/preflop/third-conditions-price.js';
import {handClass} from './study/hand-classes.js';
import {chartColor} from './study/chart-color.js';
import {actionColors} from './study/action-colors.js';
import {jamShiftData} from './study/jam-shift-study.js';
import {shiftRows} from './study/jam-shift-display.js';

const lessons=thirdConditionsGroups.flatMap(g=>g.list);
function article(slug){
  const l=lessons.find(x=>x.id==='third-conditions-'+slug);
  assert.ok(l,'Missing '+slug);
  return l;
}
const values=(slug,i)=>article(slug).sections[i].chart.rows.map(r=>r[1]);

test('A8s facing the 20bb squeeze only closes the pot on the button after CO folds',()=>{
  const key='eight',l=article(key);
  const [first,last]=l.nodeIds.map(id=>nodes[id]);
  assert.equal(first.actor,'CO');
  assert.equal(first.line[0],'F-F-F-F-R2-C-RAI-F');
  assert.equal(last.actor,'BTN');
  assert.equal(last.line[0],first.line[0]+'-F');
  assert.deepEqual(values(key,0),[4,2.36]);
  assert.deepEqual(values(key,1),[42.86,40.91,29.03,40.91]);
  assert.deepEqual(values(key,2),[3,6,.96,0]);
  assert.deepEqual(values(key,3),[44.03,42.1]);
  assert.deepEqual(values(key,4),[.488,-.088,.631]);
  assert.deepEqual(values(key,5),[-.597,-.001,-.088,.631,.345,1.19,-1.227,-.219]);
});

test('44 and 55 have different overpairs in front of them while BTN 66 never takes the flat',()=>{
  const key='fours';
  assert.deepEqual(values(key,0),[13,87,22,78,0,100]);
  const chart=article(key).sections[0].chart;
  assert.deepEqual(chart.rows.map((_,i)=>chartColor(chart,i)),
    Array.from({length:3},()=>[actionColors.call,actionColors.jam]).flat());
  assert.deepEqual(values(key,1),[-.694,.22,.083,.965]);
  assert.deepEqual(values(key,2),[0,20.5,100,100]);
  assert.deepEqual(values(key,3),[60,.205,0,54,1,1.23]);
  assert.deepEqual(values(key,4),[185.325,157.29]);
  const {reader}=jamShiftData(article(key).sections[5].jamShift);
  const result=shiftRows(reader,reader.hands[0],0);
  assert.deepEqual(result.map(r=>[r.hand,r.before,+(100*r.eq).toFixed(2)]),[['44',12,40.9],['A8s',9,42.82]]);
  // Removing AKo puts 44 just below 18/44. Subtract before rounding the two percentages.
  const shortfall=100*(18/44-result[0].eq);
  const reported=article(key).sections[5].paragraphs.join('').match(/(低約|少約|不到) ([\d.]+) 個百分點/);
  assert.equal(reported?.[2],shortfall.toFixed(3));
  assert.notEqual(reported[1],'不到');
});

test('AJo flats less frequently than 66 but has more combos left to call the BB',()=>{
  const key='flat-jack';
  assert.deepEqual(values(key,0),[-.752,-.907,-.874,.01]);
  assert.deepEqual(values(key,1),[8.184,5.364,3.9,1.08]);
  assert.deepEqual(values(key,2),[32.55,40.49,100,100]);
  assert.deepEqual(values(key,3),[2.664,2.172,3.9,1.08]);
  assert.deepEqual(values(key,4),[41.58,40.92,41.38]);
  assert.deepEqual(values(key,5),[-1.366,0,1.365]);
});

test('CO switches from flatting to opening. Both BB shoves still offer 18 into 43.5 if the third player folds',()=>{
  const key='nine-open';
  assert.deepEqual(values(key,0),[41.38,41.38,29.27]);
  assert.deepEqual(values(key,1),[9.02,14.33]);
  assert.deepEqual(values(key,2),[0,9,0,9,3,3]);
  assert.deepEqual(values(key,3),[39.09,44.27,38.23,45.15]);
  assert.deepEqual(values(key,4),[-1.53,-.892,.393,1.318]);
  assert.deepEqual(values(key,5),[-2.143,-1.366,.69,1.773]);
});

test('when UTG+1 opens the joint AA, AK or AQ risk excludes shared cards and the overlap',()=>{
  const key='third-ace',l=article(key);
  assert.equal(nodes[l.nodeIds[0]].actor,'BB');
  assert.deepEqual(values(key,0),[41.94,30.23,43.24,30.77]);
  assert.deepEqual(values(key,1),[5.58,9,0,9]);
  assert.deepEqual(values(key,2),[1.11,2.46,9,0]);
  assert.deepEqual(values(key,3),[10.05,19.3,1.43,27.92,13.07,22.15,2.07,33.15]);
  assert.deepEqual(values(key,4),[48.01,44.32,45.19,41.27]);
  assert.deepEqual(values(key,5),[.537,-.407,-.606,-1.74,.027,-.036]);
  assert.deepEqual(values(key,6),[2.527,1.064,1.719,.001,1.717,.911]);
});

test('12bb AJo in BB: open jam and SB 3bet jam cost 11bb each. Only the open jam closes action',()=>{
  const key='eleven',l=article(key);
  assert.deepEqual(values(key,0),[43.14,40.74,29.73,38.46]);
  assert.deepEqual(values(key,1),[7.43,10.15,7.24,13.17]);
  assert.deepEqual(values(key,2),[0,18,15]);
  assert.deepEqual(values(key,3),[51.06,48.07,53.66,48.9]);
  assert.deepEqual(values(key,4),[2.155,-.187,2.863,.123]);
  assert.deepEqual(values(key,5),[1.826,-.143,2.395,.087]);
  const c=l.sections[1].chart;
  assert.deepEqual(c.rows.map((_,i)=>chartColor(c,i)),['raise','jam','raise','jam'].map(k=>actionColors[k]));
});

test('the rare HJ min-open at 10bb is rich in AA even after conditioning on the SB jam',()=>{
  const key='kings-small';
  assert.deepEqual(values(key,0),[2.6,.94,7.24,7.46]);
  assert.deepEqual(values(key,1),[30.885,11.64,81.18,83.42]);
  assert.deepEqual(values(key,2),[15.7,21.56,6.15,5.8]);
  assert.deepEqual(values(key,3),[0,1.935,0,2.565,0,0,0,.63]);
  assert.deepEqual(values(key,4),[-.206,-.028,-.086,.24]);
  assert.deepEqual(values(key,5),[-.04,.328,-.152,.207]);
  assert.deepEqual(values(key,6),[1.28,1.708,1.063,1.365]);
});

test('BTN 17bb: the 44 caller stops seeing SB jam AA. The opener still has large pairs',()=>{
  const key='behind-fours';
  assert.deepEqual(values(key,0),[1.521,-.174,1.84,-.089]);
  assert.deepEqual(values(key,1),[49.44,41.94,49.22,43.24]);
  assert.deepEqual(values(key,2),[42.24,186.04,53.19,331.82]);
  assert.deepEqual(values(key,3),[94.5,0,100,73.5]);
  assert.deepEqual(values(key,4),[44.03,38.81,40.47,35.5,37.77,31.04]);
  assert.deepEqual(values(key,5),[-.174,-.089,-.366,-.033,-.464,.31]);
  const {reader}=jamShiftData(article(key).sections[6].jamShift);
  const added=shiftRows(reader,reader.hands[0],1);
  assert.deepEqual(added.map(r=>[r.before,r.after,+(r.eq*100).toFixed(2)]),[[0,6,48.63],[0,6,44.87]]);
});

test('the last A9o decision is relative to folding after opening for 2bb, not to folding first in',()=>{
  const key='nine-return';
  assert.deepEqual(values(key,0),[1.048,1.048,2.719]);
  assert.deepEqual(values(key,1),[9.48,6.072,.312,.312]);
  assert.deepEqual(values(key,2),[-2.279,-2.069,-1,-.22]);
  assert.deepEqual(values(key,3),[0,0,0,0,9,0,9,9]);
  assert.deepEqual(values(key,4),[38.07,38.65,44.12,48.64]);
  assert.deepEqual(values(key,5),[-.034,.133,1.567,2.719]);
  assert.deepEqual(values(key,6),[0,1.149,1.892]);
});

test('the opening hand is available at the decision shown in each replay',()=>{
  for(const {nodeIds,holding,focus} of lessons){
    assert.equal(handClass(holding),focus);
    assert.equal(new Set(nodeIds).size,nodeIds.length,nodeIds[0]);
    const first=nodes[nodeIds[0]];
    assert.ok(first.hands[focus]?.reach>0,nodeIds[0]);
    assert.deepEqual(first.actions.map(a=>a.code).sort(),['C','F']);
  }
});

test('a player who folded, already jammed or acted cannot add a second call to the pot',()=>{
  const [co,button]=article('eight').nodeIds;
  for(const bad of [['BTN','BTN'],['SB'],['BB'],['CO']])assert.throws(()=>price(co,...bad),/Invalid overcall/);
  assert.throws(()=>price(button,'CO'),/Invalid overcall/);
  assert.throws(()=>price('c20-CO'),/Expected an all-in call/);
});
