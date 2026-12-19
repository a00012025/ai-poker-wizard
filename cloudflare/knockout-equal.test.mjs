import test from 'node:test';
import assert from 'node:assert/strict';
import {library} from './study/catalog.js';
import {studyText} from './study/documents.js';
import nodes from './study/data.js';

function chartRows(id){
  const lesson=library.find(l=>l.id===id);
  assert.ok(lesson,id);
  for(const key of lesson.nodeIds){
    const n=nodes[key];
    assert.ok(n.gametype.includes('8m200PT'));
    assert.equal(new Set(n.stacks).size,1);
    assert.ok(!n.board);
  }
  const text=studyText('/study/lesson/'+id);
  const path=text.match(/https:\/\/ai-poker-wizard.app(\/study\/bounty\/[^)]+)\.md\)/)[1];
  assert.ok(studyText(path).includes('200 人賽'));
  return lesson.sections.map(s=>s.chart?.rows.map(r=>r[1]));
}

test('the 200-player example separates opening wider from jamming more; all-in is present in both solutions',()=>{
  const rows=chartRows('ko-equal-small');
  assert.deepEqual(rows[0],[38.9,41,9.4,0]);
  assert.deepEqual(rows[1],[0,-.02073,-.00002,.04023]);
  assert.deepEqual(rows[2],[7.1,14.1,19.3,27.6]);
  assert.deepEqual(rows[3],[0,71.2,100]);
  for(const id of ['k3226-BTN','t3295-BTN'])assert.ok(nodes[id].actions.some(a=>a.jam));
});

test('a blocker comparison shows both the call equity when the jam gets called and the value of keeping the cheap flat',()=>{
  const rows=chartRows('ko-equal-king');
  assert.deepEqual(rows[0],[85.8,0,98]);
  assert.deepEqual(rows[1],[38.3,41.6,35.6]);
  assert.deepEqual(rows[2],[-.00004,-.01448,.01076]);
});

test('a depth-specific response distinguishes the two 30bb openers, even though both open to 2bb',()=>{
  const rows=chartRows('ko-equal-thirty');
  assert.deepEqual(rows[0],[16.6,46.4]);
  assert.deepEqual(rows[1],[5.6,0,13.6,4.5]);
  assert.deepEqual(rows[2],[97.6,0,86.8,0]);
});

test('100bb at the start uses its own regular and PKO openings, not a later money-bubble table',()=>{
  assert.deepEqual(chartRows('ko-equal-start')[0],[16.4,18.2]);
  assert.match(studyText('/study/bounty/k3254-UTG/all/enter'),/200 人賽 · 開賽/);
});
