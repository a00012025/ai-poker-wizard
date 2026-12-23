import test from 'node:test';
import assert from 'node:assert/strict';
import nodes from './study/data.js';
import {articleById} from './study/catalog.js';
import {approachState} from './study/approach-model.js';
import {readerData} from './study/reader.js';

const stages=[9572,9524,11588,11601];
const series=(l,i)=>l.sections[i].chart.rows.map(([,v])=>v);

test('three anchor hands reach all twelve small reraises and never borrow a response from another price',()=>{
  const l=articleById.get('bubble-middle-wheel')?.lesson;
  assert.ok(l);
  const state=approachState(l.approachStudy.split('/'));
  assert.equal(state.current.id,'fu-11588-LJ-BB-R4.5');
  assert.equal(state.hand,'A5s');
  assert.equal(readerData(l).lesson.nodeIds[0],state.current.id);
  assert.equal(state.reference.id,'fu-9524-LJ-BB-R4.5');
  const min=series(l,0);
  assert.deepEqual(min,[97.34,99.5,99.94]);
  for(const seat of ['UTG+1','LJ','HJ'])for(const id of stages){
    const price=id===9524||id===11588&&seat!=='UTG+1'?4.5:5;
    const stem='fu-'+id+'-'+seat+'-BB-R';
    const small=stem+price,jam=stem+15;
    assert.ok(l.nodeIds.includes(small),small);
    assert.ok(l.nodeIds.includes(jam),jam);
    assert.equal(nodes[small].parent,nodes[jam].parent);
    assert.equal(nodes[small].pot,price+3.5);
    for(const [i,[hand,action,reach]] of [['A5s',2,4],['A9s',1,4],['KQo',0,12]].entries()){
      const h=nodes[small].hands[hand];
      // Two child rows retain 99.99% of their full upstream class.
      const atSmall=seat==='LJ'&&id===9572&&hand==='A5s'?3.9996:
        seat==='LJ'&&id===11588&&hand==='KQo'?11.9988:reach;
      assert.equal(h.reach,atSmall);
      assert.equal(nodes[jam].hands[hand].reach,reach);
      assert.equal(nodes['t'+id+'-'+seat].hands[hand].freq[1],1);
      assert.ok(h.freq[action]*100>=min[i]-1e-8);
    }
    assert.equal(nodes[jam].hands.A5s.freq[1],0);
  }
  assert.deepEqual(series(l,1),[3,3,6]);
  assert.deepEqual(series(l,2),[1.22,3.4,4.3]);
  assert.deepEqual(series(l,3),[.00855,.00491,-.061]);
  assert.deepEqual(series(l,4),[31.94,35.45]);
  assert.deepEqual(series(l,5),[98.59,72.07,0,0]);
});

test('the same-price A8s switch is not explained by a change in the number of pocket aces',()=>{
  const l=articleById.get('bubble-middle-eight')?.lesson;
  assert.ok(l);
  const d=approachState(l.approachStudy.split('/'));
  assert.equal(d.current.id,'fu-11588-LJ-BB-R4.5');
  assert.equal(d.reference.id,'fu-9524-LJ-BB-R4.5');
  assert.equal(d.hand,'A8s');
  assert.deepEqual(series(l,0),[4.57,85.37,.02,.01]);
  assert.deepEqual(series(l,1),[.17,19.59,13.25,.31]);
  const counts=series(l,2);
  assert.deepEqual(counts,[.02,1.76,.01,1.18]);
  assert.equal(counts[1],+(9*.1959).toFixed(2));
  assert.equal(counts[3],+(6*.1959).toFixed(2));
  assert.deepEqual(series(l,3),[45.68,40.41,41.5]);
  for(const {node} of d.points){
    const big=nodes[node.parent];
    assert.equal(big.hands.AA.freq[2],1);
    assert.equal(big.hands.AA.reach,6);
    assert.equal(big.pot,4.5);
    assert.equal(node.pot,8);
    assert.equal(node.actions.at(-1).code,'R15');
  }
});
