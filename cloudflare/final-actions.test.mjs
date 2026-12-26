import test from 'node:test';
import assert from 'node:assert/strict';
import nodes,{studySources} from './study/data.js';
import additions from './study/final-actions.json' with {type:'json'};
import {classes,classSize,handFrequency} from './study/hand-classes.js';
import {replay} from './study/notation.js';
import {strategyTables} from './study/strategy-panel.js';

test('skip a short all-in caller when a side pot is still contested',()=>{
  const next=chips=>replay({line:['F-F-F-R5-C-R15-F-R24-F'],stacks:[24,18,22,50,chips,26,14,24]}).next;
  assert.equal(next(4),'BTN');
  assert.equal(next(5),'BTN');
  assert.equal(next(6),'CO');
});

function checkRange(id,n){
  const {events,next}=replay(n);
  assert.equal(next,n.actor,id);
  assert.equal(n.mass.length,169,id);
  assert.equal(n.grid.length,169,id);
  const last=events.findLastIndex(e=>e.seat===n.actor);
  if(last<0)assert.equal(Object.keys(n.hands).length,169,id);
  assert.deepEqual(Object.keys(n.hands).sort(),classes.filter((h,i)=>n.mass[i]>0).sort(),id);

  // A returning player already chose a price. Find that exact decision even
  // when BB folded in between or the same player has raised twice.
  let prior,col;
  if(last>=0){
    const path=events.slice(0,last).map(e=>e.code).join('-');
    prior=n;
    do{
      const p=nodes[prior.parent];
      assert.ok(p&&p.line[0].length<prior.line[0].length,id);
      prior=p;
    }while(prior.actor!==n.actor);
    assert.equal(prior.line[0],path,id);
    col=prior.actions.findIndex(a=>a.code===events[last].code&&a.freq>0);
    assert.ok(col>=0,id);
  }
  for(const [i,h] of classes.entries()){
    const row=n.hands[h],label=id+' '+h;
    assert.equal(n.grid[i]==='-',!row,label);
    if(prior){
      const source=prior.hands[h];
      assert.equal(!!source,prior.mass[i]>0,label);
      const weight=source?source.reach*handFrequency(h,source)[col]/classSize(h):0;
      // The export floor is per combo. A class below it must stay blank.
      assert.equal(!!row,weight>=.005,label);
      if(row)assert.ok(Math.abs(row.reach/classSize(h)-weight)<.00021,label);
    }
    if(!row)continue;
    assert.ok(Math.abs(100*row.reach-n.mass[i])<=.501,label);
    assert.equal(row.freq.length,n.actions.length,label);
    assert.equal(row.ev.length,n.actions.length,label);
    assert.ok(row.ev.every(Number.isFinite)&&row.freq.every(v=>v>=0&&v<=1),label);
  }
}

test('FT publishes each full decision once and preserves the older IDs it extends',()=>{
  assert.equal(studySources.filter(s=>s===additions).length,1);
  const original=studySources.filter(s=>s!==additions);
  const paths=new Set();
  for(const [id,n] of Object.entries(nodes)){
    if(n.board)continue;
    const route=JSON.stringify([n.gametype,n.stacks,n.line]);
    if(!Object.hasOwn(additions,id)){paths.add(route);continue;}
    assert.equal(nodes[id],additions[id],id);
    assert.ok(!original.some(s=>Object.hasOwn(s,id)),id);
    checkRange(id,n);
    if(n.parent){
      const p=nodes[n.parent];
      assert.equal(p.gametype,n.gametype,id);
      assert.deepEqual(p.stacks,n.stacks,id);
      assert.deepEqual(p.bounties,n.bounties,id);
    }
  }
  for(const [id,n] of Object.entries(additions)){
    const route=JSON.stringify([n.gametype,n.stacks,n.line]);
    assert.ok(!paths.has(route),id);
    paths.add(route);
  }
  assert.equal(nodes['ft-17636-HJ-CO-R2'].parent,'t17636-HJ');
  assert.equal(nodes['fu-8026-BTN-R15-SB'].parent,'s17636-BTN');
  assert.equal(nodes['fu-8026-CO-R20-BTN'].parent,'s17636-CO');
  assert.equal(nodes['fu-8026-CO-R20-SB'].parent,'fu-8026-CO-R20-BTN');
  const legacy=strategyTables().find(t=>t.id==='t1382');
  assert.equal(legacy.lines['BB-limp'],'t1382-BB-limp');
  assert.equal(Object.keys(nodes[legacy.lines['BB-limp']].hands).length,169);
  assert.equal(nodes[legacy.lines['BB-limp']].hands['72o'].reach,11.9436);
});
