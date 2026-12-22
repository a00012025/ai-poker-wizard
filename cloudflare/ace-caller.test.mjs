import test from 'node:test';
import assert from 'node:assert/strict';
import {articleById} from './study/catalog.js';
import {lessonStudy} from './study/lesson-study.js';
import nodes from './study/data.js';

const lesson=()=>articleById.get('core-ace-caller').lesson;
const values=i=>lesson().sections[i].chart.rows.map(([,v])=>v);

test('the two ends of the LJ to BTN comparison keep the same 2.3bb price and the IP check condition',()=>{
  const l=lesson();
  assert.equal(l.topic,'ip_blinds');
  const {controls,report}=lessonStudy(l);
  assert.equal(report,'report/80/SRP/LJ/BB/ip/aceDry');
  const callers=l.nodeIds.map(id=>nodes[id]);
  assert.deepEqual(callers.map(n=>[n.actor,n.depth,n.pot,n.line[0].split('-').filter(x=>x!=='F')]),
    [80,80,50,50].map(d=>['BB',d,4.8,['R2.3']]));
  assert.deepEqual(callers.map(n=>nodes[n.parent].actor),['LJ','BTN','LJ','BTN']);
  assert.deepEqual(controls.examples,['AJo','AJo','AJo','AJo']);
  assert.deepEqual(values(0),[84.21,78.46,71.24,79.71,83.88,89.72]);
  assert.deepEqual(values(1),[54.90,76.49,16.34,13.23]);
  assert.deepEqual(values(5),[96.54,99.77,71.24,89.72]);
});

test('the A63 estimate removes the board from both ranges without applying a flop check or double-counting off-suit aces',()=>{
  assert.deepEqual(values(2),[44,0,88,36.5]);
  const [lj,btn]=lesson().nodeIds.map(id=>nodes[id]);
  for(const key of ['96o','Q6o','Q7o']){
    assert.equal(lj.hands[key].freq[1],0);
    assert.ok(btn.hands[key].freq[1]>.95);
  }
  // The flop accounts for one ace, so each offsuit class now has nine combos.
  assert.deepEqual(values(3),[9*.44,0,9*.88,9*.365]);
  assert.deepEqual(values(4),[27.6,21.43,17.54,12.12]);
});
