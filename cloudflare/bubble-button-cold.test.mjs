import assert from 'node:assert/strict';
import test from 'node:test';
import {articleById} from './study/catalog.js';
import nodes from './study/data.js';
import {replay} from './study/notation.js';
import {potData} from './study/pot-study.js';
import {settlePots} from './study/pot-layers.js';

const open='t11618-BTN',sb='br-t11618-BTN-R2',four=sb+'-R4',jam=sb+'-R14';
const decide=four+'-R14',last=decide+'-F',both=decide+'-C',facing=jam+'-C';

function inspect(suffix,ids) {
  const item=articleById.get('bubble-button-'+suffix)?.lesson;
  assert.ok(item,suffix);
  for (const key of ids){
    assert.ok(item.nodeIds.includes(key),key);
    assert.equal(nodes[key].actor,replay(nodes[key]).next);
  }
  return item.sections.filter(s=>s.chart).map(s=>s.chart.rows.map(r=>r[1]));
}

test('the 66–99 reversal is in folds and the continuing ranges, not equity against the original 3bet',()=>{
  const rows=inspect('sixes',[four,open,sb,decide,last,jam]);
  assert.deepEqual(rows[0],[37.53,68.93,99.91,87,29.87,2.69,99.98]);
  assert.deepEqual(rows[1],[48.52,51.08,29.81,29.6,30.06,29.86]);
  assert.deepEqual(rows[2],[39.23,36.2,21.8,21.8]);
  assert.deepEqual(rows[3],[52.95,52.23,51.45,51.01,52.99]);
  assert.deepEqual(rows[4],[.09394,-.06656,.2135]);
  assert.deepEqual(rows[5],[0,39.54,100]);
});

test('KQo and AJo change places when only a call is possible',()=>{
  const rows=inspect('king-queen',[four,jam,sb,open,decide,last]);
  assert.deepEqual(rows[0],[77.94,.6,0,80.15]);
  assert.deepEqual(rows[1],[43.27,54.87,46.17,57.18]);
  assert.deepEqual(rows[2],[18.05,21.05,17.25,16.94]);
  assert.deepEqual(rows[3],[59.42,52.85,59.42,52.69]);
  assert.deepEqual(rows[4],[21.59,26.86,25.65,30.94]);
  assert.deepEqual(rows[5],[.03278,-.04621,.28328,.2413]);
});

test('the first five folds change the absolute chance of a collective fold more than the 66 to 99 difference',()=>{
  const rows=inspect('both-fold',[open,sb,four,decide,last,'t11618-UTG','t11618-CO']);
  assert.deepEqual(rows[0],[79.65,62.83,50.05]);
  assert.deepEqual(rows[1],[52.95,50.05,51.01,48.14]);
  assert.deepEqual(rows[2],[49.89,48.96,50.05,49.35,48.58,48.14,49.73]);
  assert.deepEqual(rows[3],[29.81,29.6,32.39]);
  assert.deepEqual(rows[4],[84.47,80.62,67.14,62.96,56.71,50.76]);
});

test('SB matches the same 10bb but changes from a heads-up call to a three-way fold with TT',()=>{
  const rows=inspect('small-tens',[four,open,sb,decide,last,both]);
  assert.deepEqual(rows[0],[100,0,100,.01,100,100]);
  assert.deepEqual(rows[1],[54.9,60.79,71.29,49.81]);
  const spec=articleById.get('bubble-button-small-tens').lesson.sections.find(s=>s.potStudy).potStudy;
  const data=potData(spec);
  assert.deepEqual(data.variants.map(v=>v.pots.map(p=>p.amount)),[[11],[29],[31],[37,4]]);
  assert.deepEqual([0,1,2].map(i=>settlePots(data,data.initial,i).players.map(p=>p.final)),
    [[37,4,2],[0,41,2],[0,0,43]]);
  assert.deepEqual(rows[2],[24.84,57.38,32.1,41.99]);
  assert.deepEqual(rows[3],[1.487,3.168,8.025,.479]);
  assert.deepEqual(rows[4],[-1.80352,-.86654,1.58328,-2.41345]);
});

test('BTN can only win the 37bb main pot and a lower bust rate does not imply a better call',()=>{
  const rows=inspect('overcall',[open,sb,jam,facing,jam+'-F',four,decide]);
  assert.deepEqual(rows[0],[100,0,100,0,100,100,100,0]);
  const spec=articleById.get('bubble-button-overcall').lesson.sections.find(s=>s.potStudy).potStudy;
  const data=potData(spec);
  assert.deepEqual(data.variants.map(v=>v.pots.map(p=>p.amount)),[[6],[31],[26],[37,4]]);
  assert.deepEqual(settlePots(data,data.initial,0).players.map(p=>p.final),[37,0,6]);
  assert.deepEqual(rows[1],[68.38,42,66.85,39.02,67.42,47.25,61.35,38.9]);
  assert.deepEqual(rows[2],[36.21,46.45,12.15,1.71,51.64,51.84]);
  assert.deepEqual(rows[3],[5.541,4.437,7.482,4.394]);
  assert.deepEqual(rows[4],[-.19514,-.77392,.51258,-1.10805]);
  assert.deepEqual(rows[5],[99.42,0,.15,0]);
});
