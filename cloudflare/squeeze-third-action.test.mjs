import {exampleId} from './study/course/library.js';
import assert from 'node:assert/strict';
import test from 'node:test';
import {articleById} from './study/catalog.js';
import nodes from './study/data.js';
import {lessonStudy} from './study/lesson-study.js';
import {studyText} from './study/documents.js';

const after=tail=>'pair-cold-7979-sq-'+tail;
const bigJam=after('BB-CO-RAI'),called=after('CO-BTN-C'),openJam=after('CO-BTN-RAI'),backJam=after('BTN-SB-RAI');

function read(slug,first,actor,hand){
  const {lesson}=articleById.get('squeeze-third-'+slug)??{};
  assert.ok(lesson,slug);
  const {controls}=lessonStudy(lesson);
  assert.equal(controls.nodeIds[0],first);
  assert.equal(nodes[first].actor,actor);
  assert.equal(controls.focus,hand);
  assert.ok(studyText('/study/lesson/'+exampleId(lesson.id)).includes(lesson.rule));
  return lesson.sections.map(section=>section.chart.rows.map(([,value])=>value));
}

test('99 calls from CO and BTN at different prices despite stronger heads-up equity against CO',()=>{
  const r=read('nines',bigJam,'CO','99');
  assert.deepEqual([nodes[bigJam].pot,nodes[openJam].pot],[42.5,41.5]);
  assert.deepEqual(r[0],[99.99,27.38]);
  assert.deepEqual(r[1],[70.5,69.5,93,92]);
  assert.deepEqual(r[2],[112.26,115.41,5.92,2.59,0,10.11]);
  assert.deepEqual(r[3],[49.55,50.75]);
  assert.deepEqual(r[4],[30.74,30.8,38.1,36.14]);
  assert.deepEqual(r[5],[.04761,-.45013,.67551,-.16697]);
});

test('AQs is half of the 1.888 known calls at the button, but under 7% of CO calls',()=>{
  const r=read('ace-queen',openJam,'BTN','AQs');
  assert.deepEqual(r[0],[12.05,1.01]);
  assert.deepEqual(r[1],[.9476,.3606,.2298,.3498,.0004]);
  assert.deepEqual(r[2],[6.58,50.19]);
  assert.deepEqual(r[3],[-2.28104,-1.32464,1.28136,3.73521]);
  assert.deepEqual(r[4],[25.51,29.82,7.28,12.57]);
  assert.deepEqual(r[5],[7.58,9,6,9]);
  assert.deepEqual(r[6],[3.31227,-1.68745,4.22548,2.39215]);
});

test('55 overcalls after removing both live ranges, with zero, one and two remaining fives',()=>{
  const r=read('fives',called,'BTN','55');
  assert.equal(nodes[called].pot,19);
  assert.deepEqual(r[0],[.68,86.22]);
  assert.deepEqual(r[1],[28.95,22.45]);
  assert.deepEqual(r[2],[35.07,31.11,11.35,54.82]);
  assert.deepEqual(r[3],[3.53,.65,95.82]);
  assert.deepEqual(r[4],[12.13,12.26]);
  assert.deepEqual(r[5],[26.33,20.35]);
  assert.deepEqual(r[6],[.02666,-.07273,.20838,.71971]);
});

test('the extra caller changes the value of jamming 99, ATo and suited aces in opposite directions',()=>{
  const r=read('ace-ten',called,'BTN','ATo');
  assert.deepEqual(r[0],[79.5,0,100,35.34,25.14,44.05]);
  assert.deepEqual(r[1],[.4194,.42708,-.33413,-1.2318]);
  assert.deepEqual(r[2],[36.21,13.05,7.95,0,11.83,4.18,0,.94]);
  assert.deepEqual(r[3],[56.45,70.12,27.33,72.67]);
  assert.deepEqual(r[4],[45.97,51.59,48.73,50.87,54.29,53.42]);
  assert.deepEqual(r[5],[-.00666,-1.52402,-.28053,.0726]);
  assert.deepEqual(r[6],[22.68,28.15,38.35]);
});

test('SB closes versus BTN only after CO folds, including ATo ties and removal of all AT',()=>{
  const r=read('ace-nine',backJam,'SB','A9o');
  assert.equal(nodes[backJam].pot,41.5);
  assert.deepEqual(r[0],[40.87,23.82,31.22,1.39]);
  assert.deepEqual(r[1],[35.16,34.84,40.14,46.23]);
  assert.deepEqual(r[2],[5.96,4.64,8.87,8.87]);
  assert.deepEqual(r[3],[34.84,40.14,36.92,38]);
  assert.deepEqual(r[4],[32.58,36.49,40.2]);
  assert.deepEqual(r[5],[11.83,7.95,2.18,4.54]);
  assert.deepEqual(r[6],[-.39942,3.18605,-1.71054,.66168,2.73806,6.70133]);
});
