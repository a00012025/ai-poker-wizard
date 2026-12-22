import test from 'node:test';
import assert from 'node:assert/strict';
import {approachState,inspectApproach,moveApproach} from './study/approach-model.js';
import {approachText} from './study/approach-text.js';

const path=(track,price,step,hand,ref)=>['approach',track,'BB-vs-'+price,step,hand,'call',ref];

test('a four-bet decision credits the BB three-bet, with no cold caller or opening blind counted twice',()=>{
  for(const [track,stage,price,id,cost,final,closed] of [
    ['equal','250','SB-3-7.5-15','bi25-R3-R7.5-R15',7.5,31,false],
    ['equal','250','SB-3-7.5-30-jam','bi25-R3-R7.5-R30',22.5,61,true],
    ['near','250','SB-3-7.5-34-jam','bi25a-R3-R7.5-R34',26.5,69,true],
    ['equal','152','SB-3.5-8-16','bi15-R3.5-R8-R16',8,33,false],
  ]){
    const route=path(track,price,stage,'AA','only');
    const state=approachState(route);
    assert.ok(state,route.join('/'));
    const d=inspectApproach(state);
    assert.equal(d.current.id,id);
    assert.equal(d.current.node.actor,'BB');
    assert.equal(d.current.opponent,'SB');
    assert.deepEqual(d.price,{cost,refund:0,final,behind:[],closed});
    assert.deepEqual(d.exposure.behind,[]);
    assert.equal(d.parallel,undefined);
    const md=approachText(route);
    assert.ok(md.includes(cost+'bb')&&md.includes(final+'bb'));
    assert.equal(approachState(route.with(6,'chip')),null);
    assert.equal(moveApproach(state,{track:'far'}),state);
  }
  assert.equal(approachState(path('equal','SB-3-7.5-30','250','AA','only')),null);
});

test('the UTG 4bet only costs BB its 10bb behind, and a hand previously shoved stays absent',()=>{
  const parts=path('far','UTG-2-5-15-jam','152','ATo','250');
  const s=approachState(parts),d=inspectApproach(s);
  assert.deepEqual(d.points.map(p=>p.id),[9572,11588,11601].map(t=>'fu-'+t+'-UTG-BB-R5-R15'));
  assert.deepEqual(d.points.map(p=>p.rate),[1,0,0]);
  assert.deepEqual(d.points.map(p=>p.ev[1]),[.09548,-.17456,-.31115]);
  assert.deepEqual(d.points.map(p=>p.reach),[.3144,.7632,1.44]);
  assert.equal(d.current.opponent,'UTG');
  assert.deepEqual(d.exposure,{effective:15,left:0,behind:[]});
  assert.deepEqual(d.price,{cost:10,refund:0,final:31.5,behind:[],closed:true});
  const ajo=inspectApproach(moveApproach(s,{hand:'AJo'}));
  assert.deepEqual(ajo.points.map(p=>p.rate),[1,null,null]);
  assert.equal(ajo.current.ev,null);
  const copy=approachText(parts);
  for(const s of ['10bb','31.5bb','31.75%','BB 對 UTG','UTG 對 BB','-0.31115'])assert.ok(copy.includes(s),s);
  assert.ok(!copy.includes('fu-9524-UTG'));
  const alone=moveApproach(s,{spot:'BB-vs-UTG-2-4.5-15-jam'});
  assert.deepEqual([alone.step,alone.ref,alone.hand],['180','only','ATo']);
  assert.equal(alone.current.id,'fu-9524-UTG-BB-R4.5-R15');
  assert.deepEqual(inspectApproach(alone).price,{cost:10.5,refund:0,final:31.5,behind:[],closed:true});
  assert.equal(approachState(parts.with(3,'180')),null);
});
