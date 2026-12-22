import assert from 'node:assert/strict';
import test from 'node:test';
import nodes from './study/data.js';
import {bountyPath,bountyView} from './study/knockout-lab.js';
import {knockoutPatterns} from './study/content/pko/knockout-patterns.js';

function lesson(id){
  const found=knockoutPatterns.find(l=>l.id===id);
  assert.ok(found,id);
  return found;
}
function values(id){
  return lesson(id).sections.map(s=>s.chart.rows.map(([,v])=>v));
}
function wider(id,metric,count){
  const {series}=bountyView(['bounty',id,'all',metric]);
  const paired=series.filter(s=>s.regular&&s.knockout);
  assert.equal(paired.length,count,id);
  return paired.filter(s=>s.knockout.value>s.regular.value).map(s=>s.left);
}

test('button coverage reverses the usual opening gap only at 160 and 152 remaining',()=>{
  const id='ko-button-coverage';
  assert.deepEqual(values(id),[
    [18.4,-5,11.2,-7.4],
    [12,0,4,3.87],
    [2,-2.4,-10.3,5.9],
    [.02638,-.00212,-.00005,-.07971],
  ]);
  assert.deepEqual(wider('k9361-BTN','enter',11),[]);
  assert.deepEqual(wider('k11587-BTN','enter',10),[750,500,180,100,50,24,16,8]);
});

test('calling both effective shoves widens at each stage, including calls that put BB all in',()=>{
  const id='ko-big-blind-calls';
  assert.deepEqual(values(id),[
    [64.1,33.6,41.2,23.7],
    [20.9,11.1,1.6,3.7],
    [.30908,-.05686],
    [.04743,-.05367,-.27391],
  ]);
  for(const seat of ['BTN','SB']){
    assert.equal(wider('k11587-BB-'+seat+'-jam','call',10).length,10);
  }
});

test('both 98s estimates link the actual 750-player shoving ranges, including the short small blind',()=>{
  const {nodeIds}=lesson('ko-big-blind-calls');
  for(const id of ['k11587-SB','k11587-BTN']){
    assert.ok(nodeIds.includes(id),id);
    assert.equal(Object.keys(nodes[id].hands).length,169);
  }
});

test('the linked range and the two sources for each quoted hand replay the same price',()=>{
  for(const id of ['ko-button-coverage','ko-big-blind-calls']){
    const {bountyStudy,nodeIds,focus}=lesson(id);
    const view=bountyView(bountyPath(bountyStudy).split('/'));
    assert.equal(view.hand,'');
    assert.equal(view.current.knockout.id,nodeIds[0]);
    assert.equal(view.current.regular.id,nodeIds[1]);
    assert.equal(view.metric,id==='ko-button-coverage'?'enter':'call');
    assert.ok(nodes[nodeIds[0]].hands[focus]?.reach>0);
    for(let i=0;i<nodeIds.length;i+=2){
      const a=nodes[nodeIds[i]],b=nodes[nodeIds[i+1]];
      assert.equal(a.mode,'PKO');
      assert.equal(b.mode,'ICM');
      for(const field of ['stage','stacks','line','actor','pot'])assert.deepEqual(a[field],b[field]);
    }
  }
});
