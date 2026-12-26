import assert from 'node:assert/strict';
import test from 'node:test';
import {articleById} from './study/catalog.js';
import {jointActions} from './study/preflop-joint.js';
import nodes from './study/data.js';
import {replay} from './study/notation.js';
import {potData} from "./study/pot-study.js";
import {settlePots} from "./study/pot-layers.js";

const open='t11618-BTN',base='br-t11618-BTN-R',sb=base+'12',near=base+'11.9';
const flat=sb+'-C',iso=sb+'-R14',flatNear=base+'11p9-C',isoNear=base+'11p9-R14';
const last=flat+'-R14',price=flatNear+'-R14',after=price+'-C';
const leftAlone=isoNear+'-F',joined=isoNear+'-C';

function inspect(suffix,keys){
  const item=articleById.get('bubble-button-'+suffix)?.lesson;
  assert.ok(item,suffix);
  for(const key of keys){
    assert.ok(item.nodeIds.includes(key),key);
    assert.equal(replay(nodes[key]).next,nodes[key].actor);
  }
  const rows=item.sections.filter(s=>s.chart).map(s=>s.chart.rows.map(r=>r[1]));
  return {rows,item};
}

test('a 2bb isolation can only affect the last blind, who rarely enters against this button range',()=>{
  const {rows}=inspect('kings',[open,sb,near,flat,iso,flatNear,isoNear]);
  assert.deepEqual(rows[0],[99.94,.06,56.09,.14]);
  assert.deepEqual(rows[1],[59.36,0,.01,92.13,7.87,100]);
  const estimates=[flat,iso].flatMap(id=>['AsAd','KsKd','QsQd','TsTd'].map(hole=>{
    const weights=nodes[id].actions.map(a=>jointActions(hole,[[open,'R12'],[id,a.code]]).mass);
    return +(100*(1-weights[0]/weights.reduce((s,w)=>s+w))).toFixed(2);
  }));
  assert.deepEqual(rows[2],estimates);
  assert.deepEqual(rows[2],[2.11,2.19,2.7,3.17,2.03,2.02,2.62,3]);
  assert.deepEqual(rows[3],[85.37,76.38,73.51,67.26]);
  assert.deepEqual(rows[4],[-.00199,.00078,-.0001,.00176]);
  assert.deepEqual(rows[5],[51.8,.14,97.49,59.36]);
});

test('two similar main-pot equities hide the extra exposure to losing both pots',()=>{
  const {rows,item}=inspect('queen',[open,sb,flat,iso]);
  assert.deepEqual(rows[0],[59.36,.01,92.13,100]);
  assert.deepEqual(rows[1],[35.27,34.97,36.2,36.28]);
  assert.deepEqual(rows[2],[29.25,32.34,14.48,8.33,56.27,59.33]);
  const spec=item.sections.find(s=>s.potStudy).potStudy;
  const data=potData(spec);
  assert.deepEqual(data.variants[data.initial].pots.map(p=>p.amount),[37,4]);
  const deal=i=>settlePots(data,data.initial,i).players.map(p=>p.final);
  assert.deepEqual([0,1,2].map(deal),[[0,0,43],[0,41,2],[37,0,6]]);
  assert.deepEqual(item.sections[4].threeWay,{hand:'AQs'});
  assert.deepEqual(rows.at(-1),[.0357,-.54498,.44138,.50561]);
});

test('a pair can win outright more often and still gain less in prize EV when losing costs both pots',()=>{
  const {rows}=inspect('tens',[open,sb,flat,iso]);
  assert.deepEqual(rows[0],[.19,100,100]);
  assert.deepEqual(rows[1],[37.43,33.69,1.59,13.59]);
  assert.deepEqual(rows[2],[38.18,40.24,44]);
  assert.deepEqual(rows[3],[47.27,56.37,54.92]);
  assert.deepEqual(rows[4],[51.78,33.58,43.97]);
  assert.deepEqual(rows[5],[-.26572,.50561,.81004]);
});

test('the last 0.1bb is worth completing even though the 14bb overcall is not eligible for BTN to win',()=>{
  const earlier=base+'2-R14-C';
  const {rows,item}=inspect('last-chip',[open,near,isoNear,flatNear,price,leftAlone,joined,after,earlier]);
  assert.equal(item.focusByNode[earlier],'AKo');
  assert.deepEqual(rows[0],[39.72,54.42,39.3,52.93]);
  assert.deepEqual(rows[1],[100,100,100,100,100,100]);
  assert.deepEqual(rows[2],[4.12224,2.64615,2.22558,5.03386,3.26777,2.54058]);
  assert.deepEqual(rows[3],[.3837,.4782,3.43694,11.76764]);
});

test('the rare SB fold at 39bb counts only the combos that initially called, before the BB raises',()=>{
  const {rows}=inspect('last-two',[open,sb,near,flat,flatNear,last,price,after]);
  assert.deepEqual(rows[0],[52.22,10.04,50.71]);
  assert.deepEqual(rows[1],[14.17,21.32,1.05]);
  assert.deepEqual(rows[2],[.888,.257,.064]);
  assert.deepEqual(rows[3],[.55,.56,.52]);
  assert.deepEqual(rows[4],[.11986,.15034,.16629]);
  assert.deepEqual(rows[5],[95.89,99.99]);
});
