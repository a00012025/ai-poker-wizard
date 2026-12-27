import assert from 'node:assert/strict';
import test from 'node:test';
import {bountyCourse} from './study/content/pko/bounty-course.js';
import nodes from './study/data.js';

test('each bounty contrast holds the seat, stacks and action path fixed across tournament models',()=>{
  for(const l of bountyCourse){
    for(let i=0;i<l.nodeIds.length;i+=2){
      const [a,b]=l.nodeIds.slice(i,i+2).map(id=>nodes[id]);
      assert.deepEqual([a.mode,b.mode],['ICM','PKO']);
      assert.equal(a.actor,b.actor);
      assert.deepEqual(a.stacks,b.stacks);
      assert.deepEqual(a.line,b.line);
    }
  }
});
test('chart data distinguish marginal shifts, reraises and the action after a squeeze',()=>{
  for(const [key,expected] of [
    ['lj-width',[100,0,24.5,74.8]],
    ['lj-ten',[0,99.9,74.4,0]],
    ['hj-ace',[0,79.7,87.5,0]],
    ['co-pairs',[75.2,0,18.7,44.9,15.7,100]],
    ['sb-jack',[0,99.6,0,0]],
    ['squeeze-ace',[0,99.7,0,0]],
    ['blind-king',[0,100,99.9,99.5]]
  ]){
    const lesson=bountyCourse.find(x=>x.id==='bounty-'+key);
    assert.deepEqual(lesson.sections[0].chart.rows.map(([,n])=>n),expected,key);
  }
});

test('CO 44 opens 4.1958 PKO combos but none call 24; 66 calls about five times as many in PKO as in the regular MTT',()=>{
  const l=bountyCourse.find(a=>a.id==='bounty-co-call');
  const ids=['fu-9765-CO-BB-R24','after25-PKO-CO-BB-R24'];
  for(const id of ids){
    assert.ok(l.nodeIds.includes(id),id);
    assert.equal(nodes[id].pot,27.5);
    assert.equal(nodes[id].depth,24);
    assert.equal(nodes[id].line[0],'F-F-F-F-R2-F-F-R24');
  }
  assert.equal(nodes[ids[1]].hands['44'].reach,4.1958);
  const values=i=>l.sections[i].chart.rows.map(([,v])=>v);
  assert.deepEqual(values(0),[0,0,14.74,100,0,0,74.02,100]);
  assert.deepEqual(values(1),[-.07584,-.00162,-.32549,.00092]);
  assert.deepEqual(values(2),[36.42,37.89,36.27,37.71]);
  assert.deepEqual(values(3),[38.22,39.85,38.72,41.59]);
});
