import test from 'node:test';
import assert from 'node:assert/strict';
import {articleById} from './study/catalog.js';
import {articleText} from './study/documents.js';
import {lessonStudy} from './study/lesson-study.js';
import nodes from './study/data.js';

function rows(slug,actor,id,hand){
  const entry=articleById.get('short-flat-'+slug),l=entry?.lesson;
  assert.ok(l,slug);
  assert.equal(nodes[id].actor,actor);
  const f=lessonStudy(l).controls;
  assert.equal(f.nodeIds[0],id);
  assert.equal(f.focus,hand);
  const md=articleText(entry);
  return l.sections.map(({chart:c})=>{
    assert.ok(md.includes(c.insight)&&md.includes(c.label));
    return c.rows.map(([,v])=>v);
  });
}

test('an SB flat increases the price advantage but the BB with 55 and 88 switches in opposite directions',()=>{
  const r=rows('fives','BB','x-MTTMRonlyGeneral-9.0-R2-F-F-F-F-F-C','55');
  assert.deepEqual(r[0],[18.18,14.29]);
  assert.deepEqual(r[1],[100,0,100,0,100,100,1,100,37.5,100]);
  assert.deepEqual(r[2],[.558,.576,.727,.573,.237,.452,.541,.149]);
  assert.deepEqual(r[3],[.074,-.168,.069,-.02,.081,.057,-.001,.221,0,.532]);
  assert.deepEqual(r[4],[.81,.9,0,3.08,2.5,1.82]);
  assert.deepEqual(r[5],[9.78,9.77,9.74,5.32,0]);
  assert.deepEqual(r[6],[41.05,41.3,41.33,39.25,38.52]);
  assert.deepEqual(r[7],[27.41,29.17,30.99]);
});

test('A8s and JTs pass the old price and miss the new one while QJs keeps enough three-way equity',()=>{
  const r=rows('overcall','SB','tiny-flat-UTG-C','A8s');
  assert.deepEqual(r[0],[33.33,25]);
  assert.deepEqual(r[1],[92.72,40.23]);
  assert.deepEqual(r[2],[21.82,15.75,6]);
  assert.deepEqual(r[3],[41.68,24.05,35.13,21.6,37.27,24.83,37.87,25.19,38.62,25.33,49.97,27.79]);
  assert.deepEqual(r[4],[1.752,-.267,.377,-.952,.826,-.048,.952,.053,1.111,.093,3.494,.782]);
  assert.deepEqual(r[5],[42.83,41.75,40.97,32.28]);
  assert.deepEqual(r[6],[1.68,1.69,.88,1.91]);
  assert.deepEqual(r[7],[.634,.794,1.266,2.978]);
});

test('a single 0.06-combo CO open cannot support a rule about the 8bb JTs response',()=>{
  const r=rows('suited','SB','d8-CO-SB-2','JTs');
  assert.deepEqual(r[0],[100,100,0,8.5]);
  assert.deepEqual(r[1],[0,.28,.06,.12,0,96.48]);
  assert.deepEqual(r[2],[.015,.002,.008,0]);
  assert.deepEqual(r[3],[1.14,1.56,.02,3.66,4]);
  assert.deepEqual(r[4],[.237,-.015,.26,-.069,.245]);
  assert.deepEqual(r[5],[.54,-.042,1.218,.296,1.257,1.354]);
  assert.deepEqual(r[6],[100,100,100,100,100,100]);
  assert.deepEqual(r[7],[.833,.709,1.075,1.224,1.707]);
});

test('two aces plus a suited eight using a third ace leave no AA for the button, even with a displayed EV',()=>{
  const r=rows('aces','BTN','x-MTTMRonlyGeneral-9.0-F-R2-F-C-F','KK');
  assert.deepEqual(r[0],[.51,.06]);
  assert.deepEqual(r[1],[0,1,3,6,3]);
  assert.deepEqual(r[2],[100,100,100,100,55]);
  assert.deepEqual(r[3],[5.85,6.59,100,0]);
  assert.deepEqual(r[4],[100*9/(9+9+2+1+1.5),17.99,18.43,19.47,12.17]);
  assert.deepEqual(r[5],[4.196,3.067,.022,2.043]);
  assert.deepEqual(r[6],[5.471,5.471,-.005,-.087]);
});
