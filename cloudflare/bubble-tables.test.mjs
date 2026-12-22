import test from 'node:test';
import assert from 'node:assert/strict';
import tables from './study/icm.json' with {type:'json'};
import nodes from './study/data.js';
import {trajectory,finalTables,pressurePreset} from './study/pressure.js';
import {strategyText,baseline,selection} from './study/strategy-panel.js';

test('a standalone bubble table never joins a similarly stacked final or the three time series',()=>{
  const example=nodes['ai20-BTN'];
  const t={id:'sample-bubble',stage:example.stage,field:1000,remaining:152,track:null,
    stacks:example.stacks,shape:'ASYMMETRIC_BIGSTACK',lines:{BTN:'ai20-BTN'},
    bf:Array(64).fill(null),rp:Array(64).fill(null)};
  const other={...t,id:'sample-final',stage:'FT',remaining:8,lines:{BTN:'t17636-BTN'}};
  tables.push(t,other);
  try{
    assert.equal(pressurePreset(['pressure',t.id,'5','7']).final,false);
    const {spot:reply,metric}=selection(t,7,6,{},false);
    assert.equal(t.lines[reply],'br-ai20-BTN-F-R4');
    assert.equal(baseline(t,reply),'br-as20-BTN-F-R4');
    assert.equal(metric,'call');
    assert.equal(selection(t,6,7,{},false).metric,'jam');
    assert.equal(selection(t,7,6,{spot:'SB'},false).metric,'jam');
    assert.equal(selection(t,7,6,{metric:'fold'},false).metric,'fold');
    assert.deepEqual(trajectory([t,other],t),[]);
    assert.deepEqual(finalTables([t,other],1000,'all','all'),[other]);
    const text=strategyText(['strategy',t.id,'5','7','BTN','all','jam']);
    const chip=baseline(t,'BTN');
    assert.equal(nodes[chip].mode,'ChipEV');
    assert.deepEqual(nodes[chip].stacks,t.stacks);
    assert.deepEqual([...text.matchAll(/\/spot\/([^/]+?)\.md/g)].map(m=>m[1]),[chip,'ai20-BTN']);
  }finally{
    tables.splice(-2);
  }
});
