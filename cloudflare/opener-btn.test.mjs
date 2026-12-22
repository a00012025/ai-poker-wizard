import test from 'node:test';
import assert from 'node:assert/strict';
import {articleById} from './study/catalog.js';
import {lessonStudy} from './study/lesson-study.js';
import {articleText} from './study/documents.js';
import {readingPage} from './study/reader.js';
import {boardText} from './study/notation.js';
import {suitDecision} from './study/suit-decisions.js';
import nodes from './study/data.js';

function article(id){
  const entry=articleById.get(id);
  assert.ok(entry,'Missing lesson '+id);
  return entry;
}
const charts=id=>article(id).lesson.sections.map(({chart})=>chart.rows.map(([,v])=>v));

for(const [slug,topic,decision,combo,response,family] of [
  ['sixes','oop_field','srp80-utg-btn-As7d2c','6s6d','-vs-R2p35','aceDry'],
  ['king-queen','ip_field','hj-Jh9d7c-X','KdQd','-vs-R2p2','gap2']
]){
  test(slug+' opens the right side of the BTN flat, then follows that exact suit to the opposite action',()=>{
    const entry=article('core-board-'+slug),l=entry.lesson;
    const {nodeIds,examples,spectrum}=lessonStudy(l).controls;
    assert.equal(entry.unit.topic,topic);
    assert.deepEqual([nodeIds[0],spectrum[0],spectrum[5]],[decision,decision,combo]);
    assert.ok(suitDecision(decision,combo).reach>0);
    assert.deepEqual(l.replyStudy,{id:decision+response,combo});
    assert.ok(nodeIds.includes(decision+response));
    for(const [i,id] of nodeIds.entries())assert.ok(nodes[id].hands[examples[i]]?.reach>0,id);
    const {depth,actor,board}=nodes[decision];
    const [opener,role]=actor==='BTN'?['HJ','ip']:['UTG','oop'];
    assert.deepEqual(l.matchup,{depth,pot:'SRP',opener,defender:'BTN',role,family});
    const markdown=articleText(entry);
    assert.ok(markdown.includes('/report/'+depth+'/SRP/'+opener+'/BTN/'+role+'/'+family));
    for(const text of [markdown,readingPage(l,entry).replace(/<[^>]*>/g,'')]){
      assert.ok(text.includes(boardText(board)));
      assert.ok(text.includes(boardText(combo)));
    }
  });
}

test('66 bets less on A72 even with more folds, and removing the same Ax ranks from each calling range reverses the equity gap',()=>{
  const [both,flat,fold,call,omit,family]=charts('core-board-sixes');
  assert.deepEqual(both,[52.42,74.76,37.5,75.4]);
  assert.deepEqual(flat,[0,56,70.5,86.5,100]);
  assert.deepEqual(fold,[30.88,19.76,26.24,23.8]);
  assert.deepEqual(call,[32.8,45.3,8.44,73.88]);
  assert.deepEqual(omit,[32.8,45.3,44.25,37.11]);
  assert.deepEqual(family,[68.14,64.06,58.55,58.92]);
});

test('KQ and AQ have similar equity after the HJ check but remove different ace-high folds, and moving to T87 reverses KQ by seat',()=>{
  const [both,fold,aces,continueVs,faces,flat]=charts('core-board-king-queen');
  assert.deepEqual(both,[43.38,43.02,80.3,11.3]);
  assert.deepEqual(fold,[30.54,29.59,50.76,60.46]);
  assert.deepEqual(aces,[36.76,66.58]);
  assert.deepEqual(continueVs,[40.89,35.77,37.7,35.42]);
  assert.deepEqual(faces,[80.3,14,64.3,83.5]);
  assert.deepEqual(flat,[0,100,96.5,73.5]);
});
