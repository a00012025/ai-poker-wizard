import test from 'node:test';
import assert from 'node:assert/strict';
import nodes from './study/data.js';
import {turnCourse} from './study/content/turn/turn-course.js';

test('each branch traces an actual turn to its own flop in the same game',()=>{
  for(const l of turnCourse){
    const ns=l.nodeIds.map(k=>nodes[k]);
    assert.ok(ns.some(n=>n.board.length===8)&&ns.some(n=>n.board.length===6));
    assert.equal(new Set(ns.map(n=>[n.line[0],n.board.slice(0,6),n.gametype].join('/'))).size,1);
  }
});

test('EV gaps use the requested bet versus the forgone check or call, even if negative',()=>{
  const chart=id=>turnCourse.find(x=>x.id===id).sections[0].chart.rows;
  for(const [id,values] of [
    ['turn-punt',[.665-.173,.317-.219,-.196-.146]],
    ['turn-trap',[82.295-83.277,60.591-59.997,65.111-64.633]],
    ['turn-redraw',[16.975-16.913,26.135-26.402]],
    ['turn-pair-draw',[15.288-14.561,9.26-9.451]],
    ['turn-club',[11.567,11.562]],
    ['turn-air',[1.29212-1.55934,1.19498-1.2885,2.351-2.316]]]){
    chart(id).forEach(([,x],i)=>assert.ok(Math.abs(x-values[i])<.0011,id));
  }
});

for(const [id,unit,values] of [
  ['turn-punt',' 組',[.15,.27,1.65,1.14]],
  ['turn-trap',' 組',[.29,.8,.53,1.32]],
  ['turn-redraw','bb',[.048,-.021,-.267]],
  ['turn-pair-draw','%',[84.3,3.4,89.8,1.9]],
  ['turn-club','%',[81.4,18.6,0,0,89,11]],
  ['turn-air','%',[.2,0,1.9,.9,43.3,48.5]],
]){
  test(id+' distinguishes the opportunity to bet from the resulting decision',()=>{
    const {sections}=turnCourse.find(l=>l.id===id);
    const chart=sections.filter(s=>s.chart)[2]?.chart;
    assert.ok(chart?.insight);
    assert.equal(chart.unit,unit);
    assert.deepEqual(chart.rows.map(([,x])=>x),values);
  });
}
