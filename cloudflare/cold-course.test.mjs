import test from 'node:test';
import assert from 'node:assert/strict';
import nodes from './study/data.js';
import {coldCourse} from './study/cold-course.js';

const rows=(key,i)=>coldCourse.find(l=>l.id===key).sections[i].chart.rows.map(([,v])=>v);
test('CO choosing a 3bet vs BB facing that same 3bet changes both price and options',()=>{
  assert.deepEqual(rows('cold-cutoff',0),[.992,.991,.621]);
  assert.deepEqual(rows('cold-cutoff',1),[2.246,2.246,2.246]);
  assert.deepEqual(rows('cold-cutoff',2),[-.027,-.426]);
});
test('A5s beats AQo as a cold shove but trails in equity against the whole CO 3bet range',()=>{
  assert.deepEqual(rows('cold-wheel',0),[.129,-.009,-.426,3.868]);
  assert.deepEqual(rows('cold-wheel',1),[40.8,51.2]);
});
test('AQo faces a 25bb all in from the same SB against six different opens',()=>{
  assert.deepEqual(rows('cold-price',0),[-.205,.584,1.501,2.93,4.47,6.91]);
  assert.deepEqual(rows('cold-price',1),[46.7,48.8]);
});
test('BB can cold call the small 3bet over BTN but not over UTG in the sampled game tree',()=>{
  assert.deepEqual(rows('cold-flat',0),[14.5,1.5,2.5,0]);
  assert.deepEqual(rows('cold-flat',1),[.006,.012,.002,.824]);
  const l=coldCourse.find(l=>l.id==='cold-flat');
  assert.ok(!nodes[l.nodeIds[1]].actions.some(a=>a.code==='C'));
});
test('the call of a 3bet jam cannot be confused with a cold 4bet shove',()=>{
  assert.deepEqual(rows('cold-five',0),[-.374,-.374,-.896,.008,.04,.416]);
  assert.deepEqual(rows('cold-five',1),[-3.45,-3.34,-3.328,-2.594,-2.171,-1.168]);
  for(const l of coldCourse){
    assert.ok(l.options[l.answer]&&l.rule&&l.transfer&&l.resolution);
    assert.ok(nodes[l.nodeIds[0]].hands[l.focus]);
    for(const id of l.nodeIds)assert.equal(nodes[id].mode,'ChipEV');
  }
});
