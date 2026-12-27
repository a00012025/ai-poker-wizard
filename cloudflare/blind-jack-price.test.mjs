import test from 'node:test';
import assert from 'node:assert/strict';
import {articleById} from './study/catalog.js';
import {lessonStudy} from './study/lesson-study.js';
import {price} from './study/content/turn/seated-evidence.js';
import {riverData} from './study/river-study.js';
import {suitDecision} from './study/suit-decisions.js';

const big='limp-Jh9d7c-vs-R1',small='limp-Jh9d7c-X-vs-R1';
const lead=big+'-vs-R3p5',probe=small+'-vs-R3p5';

function study(slug,combo,first,decision){
  const lesson=articleById.get('blind-connected-'+slug)?.lesson;
  assert.ok(lesson,slug);
  const {holding,nodeIds,spectrum}=lessonStudy(lesson).controls;
  assert.deepEqual([holding,nodeIds[0],spectrum[5]],[combo,first,combo]);
  assert.ok(suitDecision(first,combo).reach>0);
  for(const id of decision){
    assert.ok(nodeIds.includes(id)&&nodeIds.includes(id.split('-vs-R3p5')[0]),id);
    assert.deepEqual(price(id),{due:2.5,final:10});
  }
  const {games,hands}=riverData(lesson.sections.find(s=>s.riverStudy).riverStudy);
  const outcomes=games.map(row=>row.map(cards=>[1,0,-1].map(v=>cards.filter(c=>c[1]===v).length)));
  return {hands,outcomes,charts:lesson.sections.map(s=>s.chart.rows.map(r=>r[1]))};
}

test('J97 QT faces very different 8.5bb ranges after a lead and after a check',()=>{
  const {charts,hands,outcomes}=study('queen-again','QsTc',big,[lead,probe]);
  assert.deepEqual(charts[0],[37.74,47.64,14.62,41.12,57.62,1.26]);
  assert.deepEqual(charts[1],[45.50,48.62,47.96,45.53]);
  assert.deepEqual(charts[2],[9.87,56.71,33.42,23.41,35.36,41.23]);
  assert.deepEqual(charts[3],[40.75,54.97,36.96,65.24]);
  assert.deepEqual(charts[4],[21.45,72.30,42.15]);
  for(const hand of hands[1])assert.ok(suitDecision(lead,hand).freq[2]>0,hand);
  assert.deepEqual(outcomes,[[[41,3,0],[44,0,0],[40,0,4]]]);
  assert.deepEqual(charts[6],[1.498,2.189,2.348,2.399]);
});

test('J97 blocking T8 changes both the actual raise and the two hypothetical calling policies',()=>{
  const {charts,hands,outcomes}=study('four-diamonds','8d4d',lead,[lead]);
  assert.deepEqual(charts[0],[40.8,90.8,47.8,0,52.1,0]);
  assert.deepEqual(charts[1],[28.22,30.42,37.60,47.80,15.87,7.60]);
  assert.deepEqual(charts[2],[5.932,7.82,5.742]);
  for(const hand of hands[1])assert.ok(suitDecision(big,hand).freq[2]>0,hand);
  assert.deepEqual(outcomes,[[[9,35,0],[37,3,4]],[[14,0,30],[14,0,30]],[[0,44,0],[37,3,4]]]);
  assert.deepEqual(charts[4],[49.14,49.62,77.20,79.64]);
  assert.deepEqual(charts[5],[1.949,1.324,-.293,.104]);
  assert.deepEqual(charts[6],[-.051,.010,-.279,-.257,-.526,-.468]);
});

test('Q4 on J97 uses live turn weights, then distinguishes seat and backdoor equity from call EV',()=>{
  const {charts,hands,outcomes}=study('queen-clubs','Qc4c',probe,[probe,lead]);
  assert.deepEqual(charts[0],[8.6,99.3,8.4,0]);
  assert.deepEqual(charts[1],[.571,.168,.270,-.221]);
  for(const hand of hands[1])assert.ok(suitDecision(small,hand).freq[2]>0,hand);
  assert.deepEqual(outcomes.map(row=>row.map(x=>x[0])),[[12,15,6,34],[3,6,4,30]]);
  assert.deepEqual(charts[3],[21.18,6.29,6.57,65.96,38.97,61.82,43.95,23.78]);
  const avg=charts[3].slice(0,4).reduce((s,x,i)=>s+x*charts[3][i+4]/100,0);
  assert.ok(Math.abs(avg-30.71)<.01);
  assert.deepEqual(charts[4],[18.41,27.87,29.93,41.85]);
  assert.deepEqual(charts[5],[.537,-.263,.571,.168]);
  assert.deepEqual(charts[6],[42,26.63,29.96,34.94]);
  assert.ok(suitDecision(small,'Ts8h').freq[2]>0);
  assert.deepEqual(charts[7],[32.90,38.30,25,31.82]);
});
