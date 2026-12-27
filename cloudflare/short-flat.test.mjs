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
