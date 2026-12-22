import test from 'node:test';
import assert from 'node:assert/strict';
import nodes from './study/data.js';
import {approachState,inspectApproach,moveApproach,approachIds} from './study/approach-model.js';
import {approachText} from './study/approach-text.js';
import {returnIndex} from './study/approach-returns.js';

const stages=['250','180','160','152'],tables=[9572,9524,11588,11601];
const parts=(price,at,metric,ref)=>['approach','far','UTG-reply-2-'+price,at,'T9s',metric,ref];

test('UTG returns to the matching BB price, including the isolated 4.5bb reraise and two directions of risk',()=>{
  for(const [price,at,ref,source,live,cost,final,rates] of [
    ['5','152','250','R5',[0,2,3],3,11.5,[0,.9992,.9991]],
    ['4.5','180','only','R4.5',[1],2.5,10.5,[.197]],
    ['15-jam','152','250','R15',[0,1,2,3],13,31.5,[0,0,0,0]]
  ]){
    const closed=price.endsWith('-jam');
    const path=parts(price,at,closed?'call':'jam',ref);
    const s=approachState(path);
    assert.ok(s,path.join('/'));
    const d=inspectApproach(s);
    const ids=live.map(i=>'fu-'+tables[i]+'-UTG-BB-'+source);
    assert.deepEqual(approachIds(path),ids);
    assert.deepEqual(d.points.map(p=>p.step),live.map(i=>stages[i]));
    assert.deepEqual(d.points.map(p=>p.rate),rates);
    assert.deepEqual(d.points.map(p=>p.reach),live.map(i=>[.0748,.3808,3.9596,4][i]));
    assert.deepEqual(d.price,{cost,refund:0,final,behind:[],closed});
    assert.deepEqual(d.exposure,{effective:15,left:30,behind:[]});
    assert.equal(d.current.opponent,'BB');
    assert.equal(d.current.node.actor,'UTG');
    assert.equal(d.current.rp,d.current.table.rp[7]);
    assert.equal(d.current.reverse.rp,d.current.table.rp[56]);
    const md=approachText(path);
    for(const id of ids)assert.ok(md.includes('/study/spot/'+id+'/T9s'));
    for(const x of [cost+'bb',final+'bb','30bb','BB 對 UTG','UTG 對 BB'])assert.ok(md.includes(x),x);
    if(closed)assert.ok(md.includes('41.27%'));
    assert.doesNotMatch(md.replace(/\]\(https:\/\/[^)]+\)/g,']'),/undefined|NaN|F-F-|R4\.5\b|R15\b/);
    assert.equal(approachState(path.with(6,'chip')),null);
    if(!closed){
      const next=moveApproach(s,{spot:'UTG-reply-2-15-jam',metric:'call'});
      assert.equal(next.current.id,ids.at(-1).replace(source,'R15'));
    }
  }
  for(const [price,at] of [['5','180'],['4.5','152'],['15','152'],['5-jam','152']]){
    assert.equal(approachState(parts(price,at,'call','only')),null);
  }
});

test('no response is offered for a zero-frequency BB wager, an unverified ancestor or a duplicate price',()=>{
  const id='fu-11601-UTG-BB-R5',respond=nodes[id],b=respond.parent,bb=nodes[b],u=bb.parent,open=nodes[u];
  const available=changes=>[...returnIndex({[id]:respond,[b]:bb,[u]:open,...changes}).values()].flat().some(p=>p.id===id);
  assert.equal(available({}),true);
  for(const invalid of [
    {[b]:{...bb,actions:bb.actions.map(a=>a.code==='R5'?{...a,freq:0}:a)}},
    {[u]:{...open,stage:'PCT25'}},
    {[b]:{...bb,actor:'SB'}},
    {[id]:{...respond,actions:[]}},
    {[id]:{...respond,actions:respond.actions.map(a=>({...a,freq:null}))}},
    {[id]:{...respond,parent:u}},
    {duplicate:respond},
  ])assert.equal(available(invalid),false);
  const s=approachState(parts('5','152','jam','250'));
  assert.ok(s.lines.has('CO-reply-2-5'));
  assert.ok(s.lines.has('BTN-BB3'));
  assert.ok(!s.lines.has('BTN-reply-2-4.5'),'BTN already has the same decisions in its complete timeline');
});
