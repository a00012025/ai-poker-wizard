import test from 'node:test';
import assert from 'node:assert/strict';
import {articleById} from './study/catalog.js';
import {lessonStudy} from './study/lesson-study.js';
import nodes from './study/data.js';

const entry=slug=>articleById.get('core-bvb-'+slug);
function series(slug){
  const lesson=entry(slug)?.lesson;
  assert.ok(lesson,slug);
  return lesson.sections.map(({chart})=>chart.rows.map(([,x])=>x));
}

test('25bb the entire shove share barely changes while A2o and KQo switch sides',()=>{
  const [all,jams,folds,equity,ev,suited,routes]=series('limp-kq');
  assert.deepEqual(all,[11.18,11.15,10.85]);
  assert.deepEqual(jams,[100,0,28.44,100]);
  assert.deepEqual(folds,[68.26,37.69,40.75,38.36]);
  assert.deepEqual(equity,[28.85,40.26,27.54,40.37]);
  assert.deepEqual(ev,[1.489,1.733,.464,.192]);
  assert.deepEqual(suited,[-.035,.007,-.004]);
  assert.deepEqual(routes,[-.493,-.059,.244,-.003]);
});

test('A9o after a limp changes twice, including when the same hand is the one facing a shove',()=>{
  const [small,big,respond,pay,callers,neighbor,raise]=series('limp-nine');
  assert.deepEqual(small,[85.65,41.45,0,0]);
  assert.deepEqual(big,[.541,.284,-.004,-.007]);
  assert.deepEqual(respond,[1.431,.412,-1.816,-3.504]);
  assert.deepEqual(pay,[40.85,41.43,41.98,39.73]);
  assert.deepEqual(callers,[4,0,0,9.5]);
  assert.deepEqual(neighbor,[-.004,.181,-.007,-.184]);
  assert.deepEqual(raise,[-1.229,.223,-2.281,-.698]);
});

test('AKs keeps smaller aces in, while the same offsuit ace can defend against a raise yet fold to a shove',()=>{
  const [first,reply,call,edge,big,back]=series('limp-ace-king');
  assert.deepEqual(first,[0,94.97,0,0]);
  assert.deepEqual(reply,[48.63,29.62,21.75,69.69]);
  assert.deepEqual(call,[2.55,-.025,1.151,-3.504]);
  assert.deepEqual(edge,[.003,-.188,-.001,-.313]);
  assert.deepEqual(big,[0,71.51,12.4,0]);
  assert.deepEqual(back,[.008,7.306,24.166,26.761]);
});

function route(slugs){
  for(const [i,slug] of slugs.entries()){
    if(i)assert.equal(entry(slugs[i-1]).next.id,'core-bvb-'+slug);
    if(!i||i===slugs.length-1)continue;
    const {lesson}=entry(slug);
    const {nodeIds,examples}=lessonStudy(lesson).controls;
    assert.equal(new Set(nodeIds).size,nodeIds.length);
    for(const [j,id] of nodeIds.entries()){
      const n=nodes[id];
      assert.equal(n.mode,'ChipEV');
      assert.equal(n.gametype,'MTTGeneral');
      assert.ok(!n.board&&n.stacks.every(s=>s===n.depth)&&n.line[0].startsWith('F-F-F-F-F-F'),id);
      assert.equal(examples[j],lesson.focusByNode?.[id]??lesson.focus);
      assert.ok(n.hands[examples[j]]?.reach>0,id+' '+examples[j]);
    }
  }
}

test('the price comparisons bridge the short and deep limp lines with a live hand at every replay',()=>{
  route(['seven-price','limp-kq','limp-nine','limp-ace-king','deep-deuces']);
});
