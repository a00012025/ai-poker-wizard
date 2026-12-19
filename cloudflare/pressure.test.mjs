import test from 'node:test';
import assert from 'node:assert/strict';
import {pair,trajectory,finalTables} from './study/pressure.js';

const base={id:'a',shape:'ASYMMETRIC_FAR',field:1000,remaining:8,stage:'FT',track:'far',stacks:[45,50,35,25,40,20,10,15],lines:{BTN:'node'}};

test('pressure accounts for direction, multiple scales, and missing values',()=>{
  const t={...base,bf:Array(64).fill(null),rp:Array(64).fill(null)};
  t.rp[47]=0;t.rp[61]=.11;t.bf[61]=1.6;
  assert.deepEqual(pair(t,5,7),{bf:null,rp:0});
  assert.deepEqual(pair(t,7,5),{bf:1.6,rp:.11});
  assert.deepEqual(pair(t,3,4),{bf:null,rp:null});
});

test('progression holds every seat and entry count fixed and sorts by surviving players',()=>{
  const early={...base,id:'b',remaining:180,stage:'BUBBLE180PT'};
  const data=[base,early,{...base,field:200},{...early,stacks:[50,45,...base.stacks.slice(2)]},{...early,track:null}];
  assert.deepEqual(trajectory(data,base),[early,base]);
});

test('FT filters preserve pressure-only rows unless selecting study examples',()=>{
  const another={...base,id:'c',lines:{}};
  const rows=[base,another,{...base,remaining:16,stage:'T2'},{...base,field:200}];
  assert.deepEqual(finalTables(rows,1000,base.shape,false),[base,another]);
  assert.deepEqual(finalTables(rows,1000,'all',true),[base]);
});

test('the largest stack does not always exert the most pressure, omit missing seats',async()=>{
  const {rivals}=await import('./study/pressure.js');
  const rp=Array(64).fill(null);
  rp[40]=.17;rp[41]=.13;rp[45]=.44;
  assert.deepEqual(rivals({...base,rp},5),[0,1]);
});
