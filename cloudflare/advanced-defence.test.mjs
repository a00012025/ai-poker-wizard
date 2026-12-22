import test from 'node:test';
import assert from 'node:assert/strict';
import {defense} from './study/content/preflop/defense.js';
import nodes from './study/data.js';

const lesson=id=>defense.find(l=>l.id===id);
const values=id=>lesson(id).sections[4]?.chart.rows.map(([,v])=>v);

test('the short BTN opens facing a BB jam fold more, even as their calls improve against 22',()=>{
  const l=lesson('defend-switch');
  assert.deepEqual(values(l.id),[40.88,52.36,56.32,33.39,31.1,33.34]);
  for(const [i,id] of ['br-d10-BTN-BB-2-RAI','br-c12-BB-BTN-RAI','br-c14-BB-BTN-RAI'].entries()){
    assert.ok(l.nodeIds.includes(id));
    const n=nodes[id];
    assert.equal(n.parent,l.nodeIds[i]);
    assert.equal(n.hands['98s'],undefined);
    assert.equal(n.hands.K8o.reach,[.648,12,10.56][i]);
  }
});

test('SB aces block BB shoves and all-in calls differently, including hands that only call',()=>{
  assert.deepEqual(values('sb-trap'),[18.15,12.22,13.05,9.92]);
  const [flat,jam]=lesson('sb-trap').nodeIds.slice(4,6).map(id=>nodes[id]);
  for(const key of ['KQo','55']){
    assert.deepEqual(flat.hands[key].freq,[0,1,0]);
    assert.deepEqual(jam.hands[key].freq,[0,1]);
  }
});

test('BTN calls after a direct shove include 66 to 88, whose removal reverses 87s and 76s',()=>{
  assert.deepEqual(values('defend-connectors'),[36.41,35.82,36.24,36.65]);
  assert.ok(lesson('defend-connectors').nodeIds.includes('br-c25-BB-BTN-RAI'));
  const hands=nodes['br-c25-BB-BTN-RAI'].hands;
  for(const h of ['66','77','88']){
    assert.equal(hands[h].reach,6);
    assert.deepEqual(hands[h].freq,[0,1]);
  }
});
