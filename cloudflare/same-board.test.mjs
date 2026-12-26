import assert from 'node:assert/strict';
import test from 'node:test';
import {articleById} from './study/catalog.js';
import {lessonStudy} from './study/lesson-study.js';
import {riverData} from './study/river-study.js';

function spot(slug,id,combo){
  const page=articleById.get('same-board-'+slug);
  assert.ok(page,slug);
  const {lesson}=page;
  assert.equal(lesson.matchup,undefined);
  assert.deepEqual(lesson.dealStudy,{id,combo});
  assert.equal(lessonStudy(lesson).controls.holding,combo);
  return lesson.sections;
}
const numbers=section=>section.chart.rows.map(row=>row[1]);

test('K3 suited leaves one more K7 with diamonds, yet can win nine more rivers after the ace',()=>{
  const sections=spot('missing-seven','srp35-lj-bb-Kh7d3c','Ks3s');
  assert.deepEqual(numbers(sections[0]),[1,2,3,3]);
  const games=riverData(sections.find(s=>s.riverStudy).riverStudy).games;
  assert.deepEqual(games.map(([g])=>g.filter(r=>r[1]===1).length),[2,11]);
  assert.deepEqual(games.map(([g])=>g.filter(r=>r[1]===0).length),[3,3]);
  assert.deepEqual(numbers(sections.at(-2)),[88.4,89.01,88.11,88.47]);
  assert.deepEqual(numbers(sections.at(-1)),[.152,.131,1.459,1.535]);
});
