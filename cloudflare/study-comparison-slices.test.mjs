import assert from 'node:assert/strict';
import test from 'node:test';
import {gzipSync} from 'node:zlib';
import {sliceStudy,applySlice} from './study-slices.mjs';
import {packStudy,unpackStudy} from './study-wire.mjs';
import nodes from './study/data.js';
import tables from './study/third.json' with {type:'json'};
import {thirdIds} from './study/third.js';
import {bountyView} from './study/knockout-lab.js';

const layout=n=>[...n.stacks].sort((a,b)=>a-b).join('/');
const layouts=new Set(Object.values(tables).map(t=>layout(nodes[t.UTG])));
const selected=Object.fromEntries(Object.entries(nodes).filter(([,n])=>!n.board&&layouts.has(layout(n))));
const {data,index,chunks}=sliceStudy({'nodes.json':selected,'third.json':tables});
const read=key=>unpackStudy(data.slice(...index[key]));
const keys=ids=>[...new Set(ids.map(id=>chunks[id]))];
const size=ids=>keys(ids).reduce((s,k)=>s+gzipSync(data.slice(...index[k])).length,0);

test('the first blind, the big blind and the opener share one download across matched pricing models',()=>{
  const pair=thirdIds();
  assert.deepEqual(pair,[tables[11601]['CO-SB'],tables[8026]['CO-SB']]);
  const assets=keys(pair);
  assert.equal(assets.length,1);
  const files=applySlice(read('meta'),read(assets[0]));
  const rows=files['nodes.json'];
  for(const table of [8026,9572,11588,11601,11969,11996,17128,17636]){
    for(const step of ['CO-SB','CO-BB','CO-back']){
      const id=tables[table][step];
      assert.deepEqual(rows[id],nodes[id],id);
    }
  }
  for(const slot of ['CO','UTG-SB','BTN-BB','sq-SB','cold-BB']){
    assert.equal(rows[tables[11601][slot]].hands,undefined,slot);
  }
  assert.equal(rows[tables[11617]['CO-SB']].hands,undefined);
  assert.ok(size(pair)<40000,'two selected 10bb strategies must not pull in the rest of the tournament');
});

test('a locked hand across eight stages stays on the same seat group and side of the opening bet',()=>{
  const series=['s17657','i25a','t10246','t11623','t11617','t10082','t10067','t10277'];
  const ids=seat=>series.map(p=>p+'-'+seat);
  const open=ids('HJ'),reply=ids('BB-HJ');
  for(const id of open.concat(reply))assert.deepEqual(nodes[id].stacks,nodes[open[0]].stacks);
  const shared=chunks['i25a-HJ'];
  assert.equal(shared,chunks['i25a-BB-HJ']);
  for(const [group,adjacent] of [[open,'LJ'],[reply,'BB-LJ']]){
    const required=keys(group);
    assert.ok(required.length<=3,'one chip reference, payout and one timeline');
    assert.deepEqual(keys(ids(adjacent)),required);
    const files=read('meta');
    for(const k of required)applySlice(files,read(k));
    for(const id of group)assert.deepEqual(files['nodes.json'][id],nodes[id]);
    assert.equal(files['nodes.json'][tables[11617]['CO-SB']].hands,undefined);
  }
  assert.deepEqual(keys(open).filter(k=>keys(reply).includes(k)),[shared]);
  assert.ok(!keys(open).includes(chunks['t11617-BTN']));
  assert.ok(!keys(reply).includes(chunks['t11617-BB-BTN']));
});

test('the same-stack FT rotation stays with its bounty and regular series even when the seat moves past HJ',()=>{
  for(const id of ['k17128-BTN','f17134-BTN']){
    const {series,rotations}=bountyView(['bounty',id,'A5s','enter']);
    assert.ok(rotations.some(r=>r.keep==='seat')&&rotations.some(r=>r.keep==='stack'));
    const ids=[...series,...rotations].flatMap(r=>[r.id,r.pair]);
    const assets=keys(ids);
    assert.equal(assets.length,2);
    const files=read('meta');
    for(const key of assets)applySlice(files,read(key));
    for(const k of ids)assert.deepEqual(files['nodes.json'][k],nodes[k],k);
  }
});

test('independent comparison slices leave headroom for their repeated dictionaries',()=>{
  const ids=[11601,8026].flatMap(i=>Object.values(tables[i]));
  const files={'nodes.json':Object.fromEntries(ids.map(id=>[id,nodes[id]]))};
  const wire=packStudy(files);
  assert.ok(gzipSync(wire).length<gzipSync(JSON.stringify(files)).length*.62);
});

test('the menu is just its route index and a small header, with no encoded hand payload',()=>{
  const raw=JSON.stringify(tables);
  const menu=data.slice(...index.third);
  assert.ok(Buffer.byteLength(menu)-Buffer.byteLength(raw)<100);
  assert.deepEqual(read('third')['third.json'],tables);
});
