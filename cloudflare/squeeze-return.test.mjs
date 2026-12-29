import {exampleId} from './study/course/library.js';
import assert from 'node:assert/strict';
import test from 'node:test';
import {articleById} from './study/catalog.js';
import nodes from './study/data.js';
import {lessonStudy} from './study/lesson-study.js';
import {studyText} from './study/documents.js';

const bb='sq20-BTN-SB-BB',raise=bb+'-raise',jam=bb+'-jam',flat=nodes[bb].parent;

function read(slug,first,hand){
  const {lesson}=articleById.get('squeeze-return-'+slug)??{};
  assert.ok(lesson,slug);
  const {controls}=lessonStudy(lesson);
  assert.equal(controls.nodeIds[0],first);
  assert.equal(controls.focus,hand);
  assert.ok(studyText('/study/lesson/'+exampleId(lesson.id)).includes(lesson.rule));
  return lesson.sections.map(s=>s.chart.rows.map(([,value])=>value));
}

test('K8s compares two BB squeeze sizes at the button, retaining AA and the hidden small blind',()=>{
  const r=read('king-eight',raise,'K8s');
  assert.equal(nodes[raise].actor,'BTN');
  assert.equal(nodes[raise].pot,11);
  assert.deepEqual(r[0],[60.19,2.17,22.37]);
  assert.deepEqual(r[1],[100,29,.5,80.5,0,58.5,8.63]);
  assert.deepEqual(r[2],[6,2.42,.87,2.34,1.86]);
  assert.deepEqual(r[3],[100,100,100,0]);
  assert.deepEqual(r[4],[-.004,.026,.168,.812]);
  assert.deepEqual(r[5],[-.705,.069,-.252,1.254]);
  assert.deepEqual(r[6],[-1.217,-.265,.58]);
});

test('after a 30bb small blind squeeze, 99 changes seats and the big blind has no call button',()=>{
  const ids=['BB','CO','BTN'].map(s=>'cold-7979-sq-'+s);
  const r=read('nines',ids[1],'99');
  assert.deepEqual(ids.map(id=>nodes[id].pot),[13.5,13.5,13.5]);
  assert.ok(!nodes[ids[0]].actions.some(a=>a.code==='C'));
  assert.deepEqual(r[0],[99.94,52.74,0]);
  assert.deepEqual(r[1],[100,100,2.63,1.56,40.87,36.01]);
  assert.deepEqual(r[2],[0,.51443,.79874]);
  assert.deepEqual(r[3],[1.43601,1.37032,1.41259]);
  assert.deepEqual(r[4],[55.92,41.84,0,100]);
  assert.deepEqual(r[5],[5.911,.503,1.277]);
  assert.deepEqual(r[6],[-.01927,-.00666,-.05885,-.28053]);
  assert.deepEqual(r[7],[4.9,2.45,6,6]);
});

test('identical 5.5bb prices conceal different ranges and a 55 blocker effect on the small blind',()=>{
  const r=read('fives','cold-7979-sq-BTN','55');
  assert.deepEqual(r[0],[47.48,.68,.69,59.89]);
  assert.deepEqual(r[1],[.02923,-.14008,1.06189,.85106]);
  assert.deepEqual(r[2],[16.48,.93]);
  assert.deepEqual(r[3],[.31,1.17,1.87,.2]);
  assert.deepEqual(r[4],[18.73,81.27,50.23,50.69]);
  assert.deepEqual(r[5],[41,44.08,41.64,42.13]);
  assert.deepEqual(r[6],[-.50197,-.77865,.11039,-.01927]);
});

const pair='pair-'+bb;
const back=pair+'-raise-SB-C',pushed=pair+'-raise-SB-RAI',over=pair+'-jam-SB-C';
test('QJs overcalls the completed shove but folds between a BTN shove and a live BB',()=>{
  const v=read('queen-jack',over,'QJs');
  assert.deepEqual([nodes[over].actor,nodes[over].pot,nodes[pushed].pot],['SB',43,29]);
  assert.deepEqual(v[0],[50.5,23.5,6,48]);
  // The first row for each hand is BB to 6 and BTN jams. Only AA can overcall.
  assert.deepEqual(v[1],[0,100,0,100,100,100]);
  assert.deepEqual(v[2],[6,0,3.22,.78,0,12]);
  assert.deepEqual(v[3],[39.41,39.68]);
  assert.deepEqual(v[4],[1.532,-.422,1.236,-.039]);
  assert.deepEqual(v[5],[-1.228,1.532,-1.69,1.236]);
});

test('a suited king and an offsuit ace do not isolate the same chips after double flats',()=>{
  const v=read('ace-eight',back,'A8o');
  assert.deepEqual(v[0],[85.25,3.78,10.97]);
  assert.deepEqual(v[1],[100,95.1,63.09,76.67,0]);
  assert.deepEqual(v[2],[6,3,6,3]);
  assert.deepEqual(v[3],[52.1,33.58]);
  assert.deepEqual(v[4],[0,97.58,98.46,0,0,0]);
  assert.deepEqual(v[5],[.224,.304,-.006,-.417]);
  assert.deepEqual(v[6],[.478,.431,.919,.906]);
});

test('the last caller turns a profitable hypothetical heads-up K9s call into a fold without changing the price',()=>{
  const r=read('king-nine',jam,'K9s');
  assert.deepEqual(r[0],[40.8,42.45,44.37]);
  assert.deepEqual(r[1],[40.2,42.13,43.75]);
  assert.deepEqual(r[2],[8.63,8.41,8.76,6.39]);
  assert.deepEqual(r[3],[.117,-3.752,.813,-3.004]);
  assert.deepEqual(r[4],[3.02,8.41,21.3,8.76]);
  assert.deepEqual(r[5],[-.209,-.265,.479,.58]);
});
test('counting the earlier folded cards does not reuse the unconditional SB probability',()=>{
  const r=read('ace-five',jam,'A5o');
  assert.deepEqual(r[0],[6.39,8.41,8.76]);
  assert.deepEqual(r[1],[-.075,-4.698,.117,-3.752]);
  assert.deepEqual(r[2],[41.69,41.38,21.81,20.82]);
  assert.deepEqual(r[3],[42.13,42.09,23.36,23.05]);
  assert.deepEqual(r[4],[-.532,-.265,.58]);
});

const kingPair='duo-sq20-BB-both',single='duo-sq20-BB-btn',again='duo-sq20-BB-backjam';
test('only the all-in followed by a small blind call narrows the big blind to aces',()=>{
  const r=read('kings',kingPair,'KK');
  assert.deepEqual(r[0],[100,29,80.5,0]);
  assert.deepEqual(r[1],[80.07,20.85,66.73]);
  assert.deepEqual(r[2],[100,0,0,0]);
  assert.deepEqual(r[3],[2.88,1.44,.48]);
  assert.deepEqual(r[4],[32.56,22.95,71.96,18.09]);
  assert.deepEqual(r[5],[10.038,-2.968,-7.012,-1.881]);
  assert.deepEqual(r[6],[16.944,-2.968,8.509]);
});

test('the last aggressor changes the value of A9s and 98s in opposite directions at the same cost',()=>{
  const r=read('nine-eight',again,'98s');
  assert.deepEqual(r[0],[100,100,0,0]);
  assert.deepEqual(r[1],[32.56,29.79,22.95]);
  assert.deepEqual(r[2],[36.06,29.54,34.75,29.21]);
  assert.deepEqual(r[3],[2.88,2.328,1.272,.184,.168]);
  assert.deepEqual(r[4],[34.28,44.5,70.65]);
  assert.deepEqual(r[5],[29.54,27.7,35.04,30.1,48.5,35.7]);
  assert.deepEqual(r[6],[1.174,-.678,.778,-.646,3.018,6.209]);
});

test('reweighting SB calls after five observed folds brings K9s close but leaves a residual for K8s',()=>{
  const r=read('five-folds',jam,'K9s');
  assert.deepEqual(r[0],[8.41,9.08,8.76,9.47,6.39,6.78]);
  assert.deepEqual(r[1],[.1,-3.939,.974,-3.102]);
  assert.deepEqual(r[2],[-.209,-.266,.479,.588]);
  assert.deepEqual(r[3],[-.266,-.265,.588,.58]);
  assert.deepEqual(r[4],[-1.167,-1.217,-.553,-.532]);
});

const last='duo-sq20-BTN-C',alone='duo-sq20-BTN-F';
test('88 has higher equity within each partition, but blocks enough A8o to fall below 77',()=>{
  const r=read('eights',last,'88');
  assert.deepEqual(r[0],[.96,96.03,97.56,14.41,100]);
  assert.deepEqual(r[1],[2.328,1.164,2.328]);
  assert.deepEqual(r[2],[36.44,21.92,34.91,42.01]);
  assert.deepEqual(r[3],[31.26,31.64,22.6,22.86]);
  assert.deepEqual(r[4],[31.17,30.44,.26,2.5]);
  assert.deepEqual(r[5],[26.06,24.79]);
  assert.deepEqual(r[6],[25.71,24.82,27.2]);
  assert.deepEqual(r[7],[.492,-.127,1.389]);
});
test('a five-folder replay must expose its sign disagreement with solver values for two low pairs',()=>{
  const r=read('pair-price',last,'55');
  assert.deepEqual(r[0],[29.79,22.95]);
  assert.deepEqual(r[1],[2.574,-.093,2.692,.492,2.623,-.127]);
  assert.deepEqual(r[2],[25.13,23.26,25.71,24.06,24.82,23.21]);
  assert.deepEqual(r[3],[29.45,29.4,34.92]);
  assert.deepEqual(r[4],[21.08,21.61,20.76]);
  assert.deepEqual(r[5],[.186,-.093,.676,.492,.159,-.127]);
  assert.deepEqual(r[6],[22.8,23.67,23.76,22.74,25.23]);
});
