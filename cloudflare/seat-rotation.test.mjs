import test from 'node:test';
import assert from 'node:assert/strict';
import tables from './study/icm.json' with {type:'json'};
import {seatRotations,rotationText,mountRotation} from './study/seat-rotation.js';

const byId=id=>tables.find(t=>t.id===id);
const a=byId('t17636'),b=byId('t17638');

test('all real FT arrangements are offered, preferring the same hero stack at CO',()=>{
  const choices=seatRotations(tables,a,4,7);
  assert.equal(choices[0].position.t.id,b.id);
  assert.deepEqual(choices.map(c=>c.position.t.id).sort(),['t1180','t1243','t1476','t17638']);
  assert.equal(tables.filter(t=>seatRotations(tables,t,4,7).length).length,175);
  const mismatches=[
    {...b,field:200},{...b,stage:'T2'},{...b,remaining:9},{...b,shape:'ASYMMETRIC_NEAR'},
    {...b,mode:'PKO'},{...b,stacks:[15,20,50,35,40,24,11,45]}, {...a,id:'t1'}
  ];
  assert.deepEqual(seatRotations(mismatches,a,4,7),[]);
  assert.equal(rotationText({...a,mode:'PKO'},4,7),'');
  assert.equal(rotationText(tables.find(t=>t.shape==='SYMMETRIC'),4,7),'');
});

test('fixed seats change the duel, following the chips moves BB15 to a folded UTG',()=>{
  const [{current,position,tracked}]=seatRotations([b],a,4,7);
  assert.deepEqual([current.rp,current.bf,current.leaders],[.04626,1.2039,[5]]);
  assert.deepEqual([position.rp,position.bf,position.leaders],[.177655,2.10227,[7]]);
  const [same]=tracked;
  assert.deepEqual([same.h,same.v,same.live,same.leaders],[4,0,false,[7]]);
  assert.equal(same.rp,current.rp);
  assert.equal(same.bf,current.bf);
  const [{current:reverse}]=seatRotations([b],a,7,4);
  assert.notEqual(reverse.rp,current.rp);
  assert.deepEqual(reverse.leaders,[]);
  assert.equal(reverse.live,false);
});

test('ranking only uses acting seats, respects the selected metric, ties and missing values',()=>{
  const rp=Array(64).fill(null),bf=Array(64).fill(null);
  rp[32]=.31; rp[37]=.14; rp[38]=.13; rp[39]=.13;
  bf[32]=2.5; bf[37]=1.32; bf[38]=1.5; bf[39]=1.5;
  const sample=metric=>seatRotations([b],{...a,rp,bf},4,7,metric)[0].current;
  assert.deepEqual(sample('rp').leaders,[5]);
  assert.deepEqual(sample('bf').leaders,[6,7]);
  rp[39]=null;
  assert.equal(sample('rp').rp,null);
  assert.equal(sample('rp').leaders,null);
});

test('equal stack amounts never identify players or allow an impossible same-seat pairing',()=>{
  const t={...a,stacks:[45,50,35,25,40,20,15,15]};
  const u={...b,stacks:[15,20,50,35,40,25,15,45]};
  const alternatives=(h,v)=>seatRotations([u],t,h,v)[0].tracked.map(o=>[o.h,o.v]);
  assert.deepEqual(alternatives(4,7),[[4,0],[4,6]]);
  assert.deepEqual(alternatives(6,7),[[0,6],[6,0]]);
  assert.equal(seatRotations([b],t,6,7).length,0);
});

test('Markdown gives each alternate seating, both interpretations and exact directed values',()=>{
  const md=rotationText(a,4,7,'bf');
  for(const id of ['t1180','t1243','t1476','t17638'])assert.ok(md.includes('/pressure/'+id+'/4/7/bf'));
  assert.match(md,/\/pressure\/t17638\/4\/0\/bf/);
  assert.match(md,/17\.7655/);
  assert.match(md,/2\.10227/);
  assert.match(md,/UTG[^\n]*已蓋牌/);
  assert.match(rotationText(a,7,4),/BB[^\n]*收盲/);
});

test('switching to chips updates both the seat selector and the linked opponent',()=>{
  const list={value:'0',options:Array.from({length:4},()=>({}))};
  const result={},chipButton={dataset:{mode:'chips'},setAttribute(){}};
  const elements={'.rot-result':result,'.rot-options':{},'[data-table]':list};
  const el={querySelector:q=>elements[q],querySelectorAll:()=>[chipButton]};
  const rotation={};
  mountRotation(el,a,4,7,'rp',rotation);
  chipButton.onclick();
  assert.match(list.options[0].textContent,/CO.*UTG/);
  assert.match(result.innerHTML,/\/pressure\/t17638\/4\/0"/);
  assert.doesNotMatch(result.innerHTML,/UTG 已蓋牌[^<]*淘汰 UTG/);
  list.value='1';
  list.onchange();
  const selected=seatRotations(tables,a,4,7)[1].tracked[0];
  const path='/pressure/'+selected.t.id+'/'+selected.h+'/'+selected.v;
  assert.ok(result.innerHTML.includes(path+'"'));
  list.value='0';
  mountRotation(el,a,4,7,'bf',rotation);
  assert.equal(list.value,'1');
  assert.ok(result.innerHTML.includes(path+'/bf"'));
  mountRotation(el,a,5,7,'bf',rotation);
  assert.equal(list.value,'0');
});
