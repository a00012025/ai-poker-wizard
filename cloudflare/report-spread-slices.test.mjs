import test from 'node:test';
import assert from 'node:assert/strict';
import {sliceStudy,readSlices,applySlice} from './study-slices.mjs';
import {studyStore} from './study-store.mjs';
import {unpackStudy} from './study-wire.mjs';
import matches from './study/matchups.json' with {type:'json'};
import flops from './study/flops-data.json' with {type:'json'};

// Only the transport is under test. The numbers tag three distinct payloads,
// independent of live report coverage and any private inputs.
const name='report-spread.json';
const ip='30/SRP/BTN/BB/ip',oop='30/SRP/BTN/BB/oop',other='20/SRP/BTN/BB/ip';
const source={
  [name]:{[ip]:{aceDry:{bins:[11]}},[other]:{aceDry:{bins:[22]}},[oop]:{aceDry:{bins:[33]}}},
  'matchups.json':matches.filter(m=>m.opener==='BTN'&&m.defender==='BB'&&m.pot==='SRP'),
  'flops-data.json':flops
};

test('a reader downloads no distributions until opening one price and depth, then both seats share it',async()=>{
  const {data,index,rootPaths}=sliceStudy(source);
  const calls=[],active={},store=studyStore(rootPaths,async url=>{
    const key=url.split('/')[3];
    calls.push(key);
    return new Response(data.slice(...index[key]));
  },unpackStudy,applySlice,active);
  const live=active[name]={};
  await store.assets(['matchups']);
  const keys=active['matchups.json'].$spreads;
  assert.ok(keys?.[ip]);
  assert.equal(keys[ip],keys[oop]);
  assert.notEqual(keys[ip],keys[other]);
  assert.equal(keys['30/SRP/CO/BB/ip'],undefined);
  assert.deepEqual(calls,['matchups']);
  assert.equal(rootPaths[keys[ip]],undefined);
  assert.equal(live[ip],undefined);
  await Promise.all([store.decisions([],[keys[ip]]),store.decisions([],[keys[oop]])]);
  assert.deepEqual(calls,['matchups',keys[ip]]);
  assert.deepEqual(live[ip],source[name][ip]);
  assert.deepEqual(live[oop],source[name][oop]);
  assert.equal(live[other],undefined);
  await store.assets(['meta']);
  assert.equal(active[name],live);
  assert.equal(store.decisions([],[keys[ip]]),null);
  await store.decisions([],[keys[other]]);
  assert.deepEqual(live,source[name]);
});

test('the Worker reads just the selected group, releases decoded summaries and preserves export order',()=>{
  const {data,index,manifest}=sliceStudy(source);
  const calls=[],memo=new Map();
  const text={slice(start,end){
    calls.push(Object.keys(index).find(k=>index[k][0]===start));
    return data.slice(start,end);
  }};
  const files=readSlices(text,index,manifest,unpackStudy,memo);
  const own=files['matchups.json'].$spreads;
  assert.ok(own?.[ip]);
  assert.equal(calls.includes(own[ip]),false);
  assert.equal(calls.includes(own[other]),false);
  assert.deepEqual(Object.keys(files[name]),Object.keys(source[name]));
  const a=files[name][ip];
  assert.deepEqual(a,source[name][ip]);
  assert.deepEqual(files[name][oop],source[name][oop]);
  assert.equal(calls.filter(k=>k===own[ip]).length,1);
  assert.equal(calls.includes(own[other]),false);
  memo.clear();
  assert.notEqual(files[name][ip],a);
  assert.deepEqual(files[name],source[name]);
});

test('a distribution from a different matchup is rejected instead of being advertised',()=>{
  assert.throws(()=>sliceStudy({...source,[name]:{'30/SRP/HJ/BB/ip':source[name][ip]}}),/spread/i);
});

test('direct preload includes the selected distribution only for an explicit, solved spread URL',async()=>{
  const {initialAssets}=await import('./study/first-assets.js');
  const {paths,index,manifest,data}=sliceStudy(source);
  const files=readSlices(data,index,manifest,unpackStudy);
  const preload=initialAssets(paths,files);
  const path='/study/report/'+ip+'/aceDry';
  assert.deepEqual(preload.direct(path),[paths.matchups]);
  const key=files['matchups.json'].$spreads[ip];
  assert.deepEqual(preload.direct(path+'/spread/low'),[paths.matchups,paths[key]]);
  assert.deepEqual(preload.direct(path+'/small/spread/high'),[paths.matchups,paths[key]]);
  assert.deepEqual(preload.direct('/study/report/30/SRP/CO/BB/ip/aceDry/spread/low'),[paths.matchups]);
});
