import test from 'node:test';
import assert from 'node:assert/strict';
import {articleById} from './study/catalog.js';
import {articleText} from './study/documents.js';
import {lessonStudy} from './study/lesson-study.js';
import nodes from './study/data.js';

function rows(slug,id,hand){
  const entry=articleById.get('squeeze-inside-'+slug),l=entry?.lesson;
  assert.ok(l,slug);
  assert.equal(lessonStudy(l).controls.nodeIds[0],id);
  assert.equal(l.focus,hand);
  const doc=articleText(entry);
  for(const key of l.nodeIds){
    const n=nodes[key];
    assert.equal(n.mode,'ChipEV',key);
    assert.ok(n.stacks.every(s=>s===n.depth),key);
  }
  return l.sections.map(({chart:c})=>{
    assert.ok(doc.includes(c.label)&&doc.includes(c.insight));
    return c.rows.map(([,x])=>x);
  });
}

test('the later flat with more TT+ combos has lower density, and the nines cross the all-in boundary before the eights',()=>{
  const r=rows('nines','sq30-UTG-HJ-CO','99');
  assert.deepEqual(r[0],[0,19.5,67.4]);
  assert.deepEqual(r[1],[6.36,8.63,7.64,9.46]);
  assert.deepEqual(r[2],[8.04,9.09,9.6,9.87]);
  assert.deepEqual(r[3],[10.05,8.42,10.09,8.45]);
  assert.deepEqual(r[4],[21.3,19.92,19.84,18.41,15.99]);
  assert.deepEqual(r[5],[-.3,-.012,-.137,0,.159]);
  assert.deepEqual(r[6],[1.246,1.248,1.246]);
  assert.deepEqual(r[7],[15.99,21.05]);
  assert.deepEqual(r[8],[.159,-.123]);
});

test('against the same HJ flat, moving to BTN helps 99 and 88 flat, but widens the EV gap to shoving 88',()=>{
  const r=rows('button','sq30-UTG+1-HJ-BTN','99');
  assert.deepEqual(r[0],[0,23.5,19.5,42.54,67.4,84.4]);
  assert.deepEqual(r[1],[1.246,1.246,1.552,1.554]);
  assert.deepEqual(r[2],[.159,.342]);
  assert.deepEqual(r[3],[.251,.306,.121]);
  assert.deepEqual(r[4],[-.185,-.633,-.418,-.627,-.123,-.209]);
  assert.deepEqual(r[5],[.565,.38,.814,.181]);
  assert.deepEqual(r[6],[.249,.243,.25]);
  assert.deepEqual(r[7],[.164,.25,.304,.121]);
  assert.deepEqual(r[8],[1.096,1.095,.887]);
});


test('the 50bb BTN has no flat in this tree, so the eights compare raising with folding',()=>{
  const l=articleById.get('field-squeeze-menu').lesson;
  const n=nodes[l.nodeIds[0]],section=l.sections[1];
  assert.deepEqual(n.actions.map(a=>a.code),['F','R8.1','RAI']);
  assert.deepEqual(section.chart.rows.find(([h])=>h==='88'),['88',.001]);
  assert.doesNotMatch(section.paragraphs.join(''),/(平跟|跟注)(和|與|跟)棄牌/);
});
