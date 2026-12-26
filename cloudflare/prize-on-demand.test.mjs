import test from 'node:test';
import assert from 'node:assert/strict';
import tables from './study/icm.json' with {type:'json'};
import nodes from './study/data.js';

test('the pressure index is built after the table asset arrives, even if the tool was imported much earlier',async()=>{
  const restored=tables.splice(0);
  let tools;
  try{
    tools=await import('./study/strategy-panel.js');
  }finally{tables.push(...restored)}
  const preset=tools.strategyPreset('strategy/t17636/4/7/CO/22/jam'.split('/'));
  assert.equal(preset?.spot,'CO');
  assert.equal(tools.baseline(tables.find(t=>t.id==='t17636'),'CO'),'s17636-CO');
});

test('table inventory and whole-range PKO summaries need no hand frequencies or EV rows',async t=>{
  const {bountyText}=await import('./study/knockout-lab.js');
  const {solutionsText}=await import('./study/solutions.js');
  const saved=[];
  for(const [id,n] of Object.entries(nodes)){
    if(n.board)continue;
    saved.push([id,n]);
    const {hands,mass,mixes,url,costs,...head}=n;
    // Replay a catalogue release with the pressure sample but no actions
    // for this exact 200-player table. Other real tables keep their metadata.
    if(head.gametype==='MTTGeneral_ICM8m200PTFT'&&head.stacks.join()==='12,5,30,35,8,10,6,14')delete nodes[id];
    else nodes[id]=head;
  }
  t.after(()=>Object.assign(nodes,Object.fromEntries(saved)));
  const text=bountyText('bounty/f17125-BTN/all/enter'.split('/'));
  assert.match(text,/低 21%.*高 1\.4%/);
  assert.ok(!text.includes('EV undefined'));
  const list=solutionsText('solutions/icm/200/8/big/single/pressure/1/18703'.split('/'));
  assert.match(list,/pressure\/t18703\/5\/7/);
  assert.doesNotMatch(list,/\/study\/spot\//);
  assert.match(list,/翻前決策尚未收錄/);
});
