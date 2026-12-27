import test from 'node:test';
import assert from 'node:assert/strict';
import nodes from './study/data.js';
import {approachState,approachPath,approachIds,inspectApproach,moveApproach} from './study/approach-model.js';
import {approachText} from './study/approach-text.js';
import {approachShove} from './study/content/icm/approach-shove.js';
import {returnIndex,priceToContinue} from './study/approach-returns.js';

const state=s=>approachState(('approach/far/'+s).split('/'));
const steps=['chip','250','180','160','152'];
const tables=[8026,9572,9524,11588,11601];

test('the big blind calls only the difference, including when a covering raise is refunded or a player has flatted',()=>{
  for(const [id,cost,refund,final,closed] of [
    ['br-as20-HJ-R16-F-F-F',3,12,9.5,true],
    ['c30-BB-CO',1.1,0,5.7,false],
    ['sq20-BTN-SB-BB',1,0,7,false],
    ['sq30-LJ-HJ-BTN-raise-F',5.3,0,19.4,false],
    ['i25-BB-limp',0,0,3,false]
  ]){
    assert.deepEqual(priceToContinue(nodes[id]),{cost,refund,final,behind:[],closed},id);
  }
});

test('an all-in opener cannot act behind, and a short caller cannot win the other two players’ side pot',()=>{
  assert.deepEqual(priceToContinue(nodes['br-t11618-CO-R4-R12']),
    {cost:11.5,refund:0,final:30,behind:['BB'],closed:true});
  // BTN put in 11 of 12, SB raised to 12. If BTN folds to that last chip,
  // BB still plays for just 3×4 plus the ante. Only 1 is unmatched.
  assert.deepEqual(priceToContinue(nodes['ft-17530-BTN-SB-R11-R12-BB']),
    {cost:3,refund:1,final:13,behind:['BTN'],closed:true});
  // Both 14bb contributions are matched. The 4bb big blind cannot win
  // their 20bb side pot even though nothing gets refunded.
  assert.deepEqual(priceToContinue(nodes['br-ai20-CO-R14-F-C']),
    {cost:3,refund:0,final:13,behind:[],closed:true});
});

test('a direct shove follows the same wager across the five payment stages and records the players behind',()=>{
  for(const [spot,source,hero,opponent,cost,refund,final,behind] of [
    ['BTN-vs-CO-20-jam','CO-R20-BTN','BTN','CO',20,0,42.5,['SB','BB']],
    ['SB-vs-CO-20-jam','CO-R20-SB','SB','CO',9.5,10,22,['BB']],
    ['SB-vs-BTN-15-jam','BTN-R15-SB','SB','BTN',9.5,5,22,['BB']]
  ]){
    const path=spot+'/152/88/call/chip',s=state(path);
    assert.ok(s,path);
    const d=inspectApproach(s);
    assert.deepEqual(d.points.map(p=>p.step),steps);
    assert.deepEqual(d.points.map(p=>p.id),tables.map(k=>'fu-'+k+'-'+source));
    const hands=d.points.map(p=>p.id);
    if(hero==='SB')hands.push('fu-11601-'+(opponent==='CO'?'BTN-R15-SB':'CO-R20-SB'));
    assert.deepEqual(approachIds(approachPath(s).split('/')),hands);
    assert.deepEqual(d.openers,[],'do not mix the 2bb open response panel into a shove');
    assert.equal(d.current.node.actor,hero);
    assert.equal(d.current.opponent,opponent);
    assert.deepEqual(d.actions,['call','fold']);
    assert.deepEqual(d.price,{cost,refund,final,behind,closed:true});
    assert.equal(d.priceChange,false);
    assert.equal(moveApproach(s,{track:'near'}),s,'stay on the exact named price');
    assert.equal(state(path+'/hand'),null);
    const md=approachText(approachPath(s).split('/'));
    for(const p of d.points)assert.ok(md.includes('/study/spot/'+p.id+'/88'));
    assert.ok(md.includes(hero+' 對 '+opponent+' 的 BF')&&md.includes(opponent+' 對 '+hero+' 的 BF'));
    assert.ok(md.includes(cost+'bb')&&md.includes(final+'bb')&&md.includes((cost/final*100).toFixed(2)+'%'));
    assert.ok(md.includes(behind.join('、')));
    assert.doesNotMatch(md.replace(/\]\(https:\/\/ai-poker-wizard\.app\/study\/spot\/[^)]+\)/g,']'),/undefined|NaN|F-F-|R14\.9|R20\b/);
  }
  const sb=inspectApproach(state('SB-vs-CO-20-jam/152/88/call/160'));
  assert.equal(+sb.current.rate.toFixed(4),.0191);
  assert.equal(sb.reference.rate,1);
  assert.equal(+inspectApproach(state('SB-vs-BTN-15-jam/152/88/call/chip')).current.rate.toFixed(4),.9322);
});

test('a 14.9bb button bet does not borrow another stage or a 15bb shove',()=>{
  const only='SB-vs-BTN-14.9/180/88/call/only';
  const d=inspectApproach(state(only));
  assert.deepEqual(d.points.map(p=>p.id),['fu-9524-BTN-R14.9-SB']);
  assert.deepEqual(d.price,{cost:9.5,refund:4.9,final:22,behind:['BB'],closed:true});
  assert.equal(state(only.replace('only','chip')),null);
  assert.equal(state(only.replace('180','152')),null);
  assert.equal(state(only.replace('14.9','14.9-jam')),null);
  assert.equal(state(only+'/changes'),null);
  const md=approachText(approachPath(d).split('/'));
  assert.match(md,/14\.9bb/);
  assert.match(md,/4\.9bb/);
  assert.doesNotMatch(md,/多打|變成|\bNaN\b/);
});

test('a response has to match its own native parent and action before it can be offered',()=>{
  const id='fu-11588-CO-R20-SB',p=nodes[id].parent,open=nodes[p].parent;
  const group={ [open]:nodes[open],[p]:nodes[p],[id]:nodes[id] };
  const find=changes=>[...returnIndex({...group,...changes}).values()].flat().map(r=>r.id);
  assert.ok(find({}).includes(id));
  for(const changes of [
    {[p]:{...nodes[p],stage:'PCT25'}},
    {[p]:{...nodes[p],actions:nodes[p].actions.map(a=>a.code==='F'?{...a,freq:0}:a)}},
    {[open]:{...nodes[open],stacks:nodes[open].stacks.toReversed()}},
    {[id]:{...nodes[id],parent:open}},
    {copy:nodes[id]}
  ])assert.ok(!find(changes).includes(id));
});

test('the last blind can call with chips behind or close the hand for the whole effective stack',()=>{
  const iso=nodes['as10-limp-iso'],jam=nodes['as10-limp-jam'];
  assert.deepEqual(priceToContinue(iso),{cost:1.5,refund:0,final:6,behind:[],closed:false});
  assert.deepEqual(priceToContinue(jam),{cost:9,refund:0,final:21,behind:[],closed:true});
  const indexed=[...returnIndex(nodes).values()].flat();
  assert.ok(indexed.some(p=>p.id==='as10-limp-iso'));
  assert.ok(indexed.some(p=>p.id==='as10-limp-jam'));
  assert.ok(!indexed.some(p=>p.id==='fu-11588-CO-R9.9-back'));
});

test('only a fully matched price follows the same hand to the other opening shove',()=>{
  const s=state('SB-vs-CO-20-jam/152/88/call/160');
  const d=inspectApproach(s),b=d.parallel;
  assert.equal(b.id,'fu-11601-BTN-R15-SB');
  assert.equal(b.opponent,'BTN');
  assert.equal(b.step,d.current.step);
  assert.deepEqual([d.current.rate,b.rate],[.0191,.9322]);
  const peer=moveApproach(s,{spot:b.spot});
  assert.equal(inspectApproach(peer).parallel.id,d.current.id);
  const md=approachText(approachPath(d).split('/'));
  assert.ok(md.includes(approachPath(peer)));
  for(const value of ['-0.01771','+0.00229','93.22%','1.91%'])assert.ok(md.includes(value),value);
  const again=moveApproach(s,{step:'180',hand:'66'});
  assert.equal(inspectApproach(again).parallel.id,'fu-9524-BTN-R15-SB');
  assert.ok(!approachIds(approachPath(again).split('/')).some(id=>id.includes('14.9')));
  assert.ok(!inspectApproach(state('BTN-vs-CO-20-jam/152/88/call/160')).parallel);
  assert.ok(!inspectApproach(state('SB-vs-BTN-14.9/180/88/call/only')).parallel);
});

test('the three follow-up lessons open the actual response, not the opener range',()=>{
  for(const [i,id] of [[1,'CO-R20-BTN'],[2,'CO-R20-SB'],[3,'BTN-R15-SB']]){
    const lesson=approachShove[i];
    const s=approachState(lesson.approachStudy.split('/'));
    assert.equal(s.hand,lesson.focus);
    assert.equal(s.metric,'call');
    assert.equal(s.current.id,'fu-11601-'+id);
    assert.ok(lesson.nodeIds.includes(s.current.id));
  }
});
