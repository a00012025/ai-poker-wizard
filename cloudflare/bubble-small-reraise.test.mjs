import test from 'node:test';
import assert from 'node:assert/strict';
import {articleById} from './study/catalog.js';
import {handClass} from './study/hand-classes.js';
import {lessonStudy} from './study/lesson-study.js';
import {thirdIds} from './study/third.js';
import nodes from './study/data.js';
import {equityWithout,versus} from './study/content/core/defence-ranges.js';

const lesson=slug=>{
  const l=articleById.get('bubble-seven-'+slug)?.lesson;
  assert.ok(l,'missing bubble-seven-'+slug);
  return l;
};
const chart=(slug,i)=>lesson(slug).sections[i].chart;
const values=(slug,i)=>chart(slug,i).rows.map(([,v])=>v);

test('the cards and opening raise agree with the first replay and with the priced comparisons',()=>{
  for(const [slug,first,deal,pot] of [
    ['jack','fu-11617-LJ-back','AsJd',11],
    ['kings','fu-11617-HJ-back','KsJs',12],
    ['aces','fu-11617-LJ-back','AhAc',11],
    ['tens','fu-11617-HJ-back','TsTd',12],
    ['short','fu-8026-UTG+1-back','As7s',14],
  ]){
    const l=lesson(slug),{controls:c}=lessonStudy(l);
    assert.equal(c.nodeIds[0],first);
    assert.equal(c.holding,deal);
    assert.equal(handClass(deal),c.examples[0]);
    assert.equal(nodes[first].pot,pot);
    if(c.thirdStudy)assert.deepEqual(thirdIds(c.thirdStudy.split('/')),c.nodeIds.slice(0,2));
    for(const [i,id] of c.nodeIds.entries()){
      assert.ok(nodes[id].hands[c.examples[i]]?.reach>0,slug+' '+id);
      assert.deepEqual(nodes[id].stacks,nodes[first].stacks,id);
    }
    for(const {paragraphs,chart:g} of l.sections){
      assert.ok(paragraphs[g.after]&&g.insight);
      assert.equal(new Set(g.rows.map(([label])=>label)).size,g.rows.length);
      assert.ok(g.rows.every(([label,v])=>label&&Number.isFinite(v)),slug+' '+g.label);
    }
  }
});

test('AJo sees more weak aces for the same 5bb call, but loses prize EV when calling',()=>{
  const k='jack';
  for(const id of lesson(k).nodeIds.slice(0,2)){
    assert.equal(nodes[id].line[0],'F-F-R2-F-F-F-R7-F');
    assert.equal(nodes[id].pot,11);
  }
  assert.deepEqual(values(k,0),[90.3,0,9.48,0,.22,3.92,0,96.08]);
  assert.deepEqual(values(k,1),[17.9,34.19,25.48,27]);
  assert.equal(chart(k,1).colors,'raise');
  assert.deepEqual(values(k,2),[46.48,54.94]);
  assert.deepEqual(values(k,3),[-.15584,-.00107,-.18262]);
  assert.equal(chart(k,3).unit,' GTOW EV');
  assert.deepEqual(values(k,5),[90.3,0,100,83.97]);
  assert.equal(chart(k,5).colors,'call');
});

test('KJs at HJ pays a different price in each model and can lose only 36 of its 38bb',()=>{
  const k='kings';
  assert.deepEqual(values(k,0),[31.25,31.25,32.35,33.33]);
  assert.deepEqual(values(k,1),[14.19,4.94,9.35,13.11]);
  assert.deepEqual(values(k,2),[98.63,12.4,25.21,100]);
  assert.deepEqual(values(k,3),[.22167,.18476,-.03393]);
  assert.deepEqual(values(k,4),[27,24,24]);
  assert.equal(chart(k,4).colors,'raise');
  assert.deepEqual(values(k,5),[0,99.94,0]);
});

test('AA sizes up while flatting remains close, and the SB blockers change the mix of the small four-bet',()=>{
  const k='aces';
  assert.deepEqual(values(k,0),[100,9.94,100,24.68]);
  assert.deepEqual(values(k,1),[90.06,75.32,0,40.51]);
  assert.deepEqual(values(k,2),[.00273,-.27651,.00289,-.34991]);
  assert.deepEqual(values(k,3),[5.4,3.75,2.29,.47]);
  assert.deepEqual(values(k,4),[46.39,24.73,32.76,14.43,19.59,6.18]);
  assert.equal(chart(k,1).colors,'raise');
});

test('the jam denominator changes in opposite directions for LJ and HJ',()=>{
  const k='tens';
  assert.deepEqual(values(k,0),[19.63,30.77,14.39,13.92]);
  assert.deepEqual(values(k,1),[319.18,214.63,387.13,515.21]);
  assert.deepEqual(values(k,2),[62.67,66.04,55.71,71.71]);
  assert.deepEqual(values(k,3),[5.31,0,2.99,0,0,4,0,3.98]);
  assert.deepEqual(values(k,4),[34,27,34]);
  assert.equal(chart(k,1).colors,'raise');
  assert.equal(chart(k,4).colors,'raise');
  assert.equal(chart(k,2).colors,'jam');
  const sb=nodes['od-11617-HJ-SB'];
  assert.equal(sb.hands.KTo.freq[sb.actions.findIndex(a=>a.code==='R8')],.4295);
});

test('A7s crosses zero one seat before A6s, but the 10bb all-in stays the same price in all eight scenarios',()=>{
  const k='short',ids=lesson(k).nodeIds.filter(id=>id.endsWith('-back'));
  assert.equal(ids.length,8);
  for(const id of ids){
    assert.equal(nodes[id].pot,14);
    assert.deepEqual(nodes[id].actions.map(a=>a.code),['F','C']);
    assert.ok(nodes[id].line[0].endsWith(nodes[id].mode==='ChipEV'?'RAI-F':'R10-F'));
  }
  assert.deepEqual(values(k,0),[-.20925,-.03153,-.06524,.07422,.07951,.30309,.43312,.66274]);
  assert.deepEqual(values(k,1),[10.43,12.47,13.43,15.32]);
  assert.deepEqual(values(k,2),[34.48,46.36,32.71,34.44]);
  assert.deepEqual(values(k,3),[36.08,36.66,37.64,39.36]);
  for(const [hand,removed] of [['A6s',36.12],['A7s',36.26]]){
    const g=versus('od-8026-UTG+1-SB',hand,'RAI');
    assert.equal(equityWithout(g,['66','77']),removed);
  }
  assert.deepEqual(values(k,4),[-.06976,.02288,-.03562,-.0964]);
  assert.deepEqual(values(k,5),[1.1,.98,1.44,2.14]);
  assert.equal(chart(k,0).unit,'bb');
  assert.equal(chart(k,4).unit,' GTOW EV');
});
