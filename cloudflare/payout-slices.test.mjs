import assert from 'node:assert/strict';
import test from 'node:test';
import nodes from './study/data.js';
import {comparison} from './study/payout-lab.js';
import {payoutDecisionIds} from './study/payout-decisions.js';
import {sliceStudy,applySlice} from './study-slices.mjs';
import {unpackStudy} from './study-wire.mjs';

const seats=nodes['c30-UTG'].positions.slice(0,-1);
const cases=[...seats.flatMap(seat=>[['first',seat],['defend',seat]]),['limp','SB']];
const ids=(spot,seat)=>comparison(spot,seat).map(r=>r.id);
const initial=ids('first','SB');
const matrix=cases.flatMap(([spot,seat])=>ids(spot,seat));
const cohort=n=>n.mode+'/'+[...n.stacks].sort((a,b)=>a-b);
const active=new Set(initial.slice(1).map(id=>cohort(nodes[id])));
const source=Object.fromEntries(Object.entries(nodes).filter(([id,n])=>
  !n.board&&(active.has(cohort(n))||matrix.includes(id)||id==='c20-UTG')));
const {data,index}=sliceStudy({'nodes.json':source});
const read=k=>unpackStudy(data.slice(...index[k]));
const map=read('meta').$chunks;
const groups=keys=>new Set(keys.map(id=>map[id]));

test('a hand preloads the six compared seats, a whole range only needs the active evidence',()=>{
  assert.deepEqual(payoutDecisionIds(),['c30-SB','i25-SB','i15-SB','ift-SB','i25a-SB','p25-SB']);
  assert.equal(new Set(matrix).size,90);
  for(const [spot,seat] of cases){
    assert.deepEqual(payoutDecisionIds({spot,seat,hand:'A5s'}),ids(spot,seat));
    for(const {model,id} of comparison(spot,seat)){
      assert.deepEqual(payoutDecisionIds({spot,seat,model,hand:''}),[id]);
    }
  }
});

test('the six SB hands need only the existing opening book and the two payout comparisons',()=>{
  const loaded=groups(initial);
  assert.equal(loaded.size,3);
  assert.equal(map['c30-SB'],map['c20-UTG']);
  assert.equal(map['c30-SB'],'p-open');
  assert.match(map['c30-BB-limp'],/^p-equal-/);
  for(const mode of ['ICM','PKO']){
    const ids=matrix.filter(id=>nodes[id].mode===mode);
    const key=map[ids[0]];
    assert.ok(loaded.has(key));
    assert.ok(key.startsWith('p-'+mode.toLowerCase()+'-'));
    assert.deepEqual(new Set(Object.keys(map).filter(id=>map[id]===key)),new Set(ids));
  }
  const files=read('meta');
  for(const key of loaded)applySlice(files,read(key));
  for(const id of matrix.filter(id=>!id.startsWith('c30-BB-'))){
    assert.deepEqual(files['nodes.json'][id],nodes[id],id);
  }
  assert.equal(files['nodes.json']['c30-BB-limp'].hands,undefined);
  applySlice(files,read(map['c30-BB-limp']));
  for(const id of matrix.filter(id=>id.startsWith('c30-BB-'))){
    assert.deepEqual(files['nodes.json'][id],nodes[id],id);
  }
});

test('a stage timeline with a shared payout row keeps the other stages together, without unrelated responses',()=>{
  for(const [payout,earlier,later] of [
    ['i25','t11594','t10237'],['i25a','t11617','t11623'],['p25','k11943','k11964'],
  ]){
    const open=[payout,earlier,later].map(m=>m+'-SB');
    const defend=[payout,earlier,later].map(m=>m+'-BB-BTN');
    for(const id of [...open,...defend])assert.ok(map[id],id);
    assert.equal(map[open[1]],map[open[2]]);
    assert.equal(map[defend[1]],map[defend[2]]);
    assert.notEqual(map[open[1]],map[defend[1]]);
    assert.equal(groups(open).size,2);
    assert.equal(groups(defend).size,2);
  }
});
