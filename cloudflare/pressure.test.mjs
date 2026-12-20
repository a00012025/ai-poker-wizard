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

test('the timeline labels each surviving field once and follows the chosen pressure direction and unit',async()=>{
  const {timeline}=await import('./study/pressure.js');
  const {default:tables}=await import('./study/icm.json',{with:{type:'json'}});
  const t=tables.find(r=>r.id==='t17636');
  for(const [h,v,metric,value] of [[5,7,'bf',1.34],[7,5,'rp',9.2]]){
    const chart=timeline(t,h,v,metric);
    const steps=[...chart.matchAll(/<button [^>]*data-step="([^"]+)"[^>]*>([\s\S]*?)<\/button>/g)];
    assert.equal(steps.length,11);
    for(const n of [24,16]){
      const row=steps.find(([,id])=>tables.find(t=>t.id===id).remaining===n);
      const visible=row[2].replace(/<[^>]*>/g,' ');
      assert.equal((visible.match(new RegExp('\\b'+n+'\\b','g'))||[]).length,1);
    }
    const ft=steps.at(-1);
    assert.equal(ft[1],t.id);
    assert.ok(ft[0].includes('aria-pressed="true"')&&ft[0].includes(String(value)));
  }
});

test('the opponent order and omissions use the displayed metric',async()=>{
  const {rivals}=await import('./study/pressure.js');
  const rp=Array(64).fill(null),bf=Array(64).fill(null);
  rp[40]=.11;rp[41]=.12;bf[40]=1.61;bf[42]=1.47;
  const t={...base,bf,rp};
  assert.deepEqual(rivals(t,5,'rp'),[1,0]);
  assert.deepEqual(rivals(t,5,'bf'),[0,2]);
});

test('published pressure documents carry the same matched seat rotations in both directions and metrics',async()=>{
  const {visualText}=await import('./study/visual-text.js');
  for(const suffix of ['','/bf']){
    const md=visualText(('pressure/t17636/4/7'+suffix).split('/'));
    assert.ok(md.includes('/pressure/t17638/4/7'+suffix));
    assert.ok(md.includes('/pressure/t17638/4/0'+suffix));
    assert.match(md,/17\.7655/);
    assert.match(md,/4\.6260/);
  }
  const stage=visualText('pressure/t11601/5/7'.split('/'));
  assert.ok(!stage.includes('t17638'));
});
