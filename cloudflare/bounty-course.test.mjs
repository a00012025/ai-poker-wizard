import assert from 'node:assert/strict';
import test from 'node:test';
import {bountyCourse} from './study/bounty-course.js';
import nodes from './study/data.js';

test('each bounty contrast holds the seat, stacks and action path fixed across tournament models',()=>{
  for(const l of bountyCourse){
    assert.ok(l.options[l.answer]&&l.resolution&&l.transfer&&l.rule);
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
    ['co-pairs',[75.2,0,44.9,15.7,100]],
    ['sb-jack',[0,99.6,0,0]],
    ['squeeze-ace',[0,99.7,0,0]],
    ['blind-king',[0,100,99.9,99.5]]
  ]){
    const lesson=bountyCourse.find(x=>x.id==='bounty-'+key);
    assert.deepEqual(lesson.sections[0].chart.rows.map(([,n])=>n),expected,key);
  }
});
