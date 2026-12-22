import test from 'node:test';
import assert from 'node:assert/strict';
import {studyStore} from './study-store.mjs';
import {sliceStudy,applySlice} from './study-slices.mjs';
import {unpackStudy} from './study-wire.mjs';

const node=board=>({actor:'BTN',depth:30,stacks:Array(8).fill(30),board,mode:'ChipEV',
  line:['F-F-F-F-F','',''],actions:[{code:'F'}],hands:{AQs:{reach:1,freq:[1],ev:[-0]}}});
const source={
  'nodes.json':{flop:node('Ad6s2h'),open:node(''),turn:node('Ad6s2h9d')},
  'depths.json':{early:node('')},
  'equity.json':{flop:{players:{BTN:{rows:[['AsQs',5,100]]}}}},
  'menu.json':[{scene:'first'},{scene:'second'}],
};
const order=['depths.json','nodes.json'],bundle=sliceStudy(source);
const response=key=>new Response(bundle.data.slice(...bundle.index[key]));
const paths=Object.fromEntries(Object.keys(bundle.index).map(key=>[key,key]));

for(const first of ['meta','meta-boards']){
  test(first+' first preserves live imports and the merged decision order across tools',async()=>{
    const calls=[],store=studyStore(paths,async key=>{
      calls.push(key);
      return response(key);
    },unpackStudy,applySlice,{},order);
    const {files}=store,all=files.$nodes;
    assert.deepEqual(all,{});
    await store.assets([first]);
    const pre=first==='meta',id=pre?'open':'flop',other=pre?'flop':'open';
    const current=all[id],menu=files['menu.json'],rows=files['nodes.json'],chunks=files.$chunks;
    assert.deepEqual(Object.keys(all),pre?['early','open']:['flop','turn']);
    assert.equal(current,rows[id]);
    assert.ok(Array.isArray(menu));
    assert.deepEqual(files['depths.json'],pre?{early:all.early}:{});
    await store.decisions([id],['menu']);
    assert.deepEqual(calls,[first,'menu',bundle.chunks[id]]);
    assert.deepEqual(current,source['nodes.json'][id]);
    const hands=current.hands;
    await store.assets([pre?'meta-boards':'meta']);
    assert.equal(files.$nodes,all);
    assert.equal(files.$chunks,chunks);
    assert.equal(files['nodes.json'],rows);
    assert.equal(files['menu.json'],menu);
    assert.deepEqual(menu,source['menu.json']);
    assert.equal(all[id],current);
    assert.equal(all[id].hands,hands);
    assert.deepEqual(Object.keys(all),['early','flop','open','turn']);
    assert.deepEqual(Object.keys(chunks),Object.keys(bundle.chunks));
    await store.decisions([other]);
    assert.equal(store.assets(Object.keys(paths)),null);
    assert.equal(calls.length,Object.keys(paths).length);
    for(const name of bundle.manifest){
      assert.deepEqual(files[name],source[name]);
      assert.deepEqual(Object.keys(files[name]),Object.keys(source[name]));
    }
  });
}

test('a slow opening index does not block a curve or erase a payload that arrived first',async()=>{
  const held=Promise.withResolvers(),calls=[];
  const store=studyStore(paths,async key=>{
    calls.push(key);
    if(key==='meta')await held.promise;
    return response(key);
  },unpackStudy,applySlice,{},order);
  const pre=store.assets([bundle.chunks.open,'meta']);
  const board=store.assets([bundle.chunks.flop,'meta-boards']);
  assert.deepEqual(calls.sort(),['meta','meta-boards',bundle.chunks.open,bundle.chunks.flop].sort());
  await board;
  assert.deepEqual(store.files.$nodes.flop,source['nodes.json'].flop);
  assert.equal(store.files.$nodes.open,undefined);
  held.resolve();
  await pre;
  assert.deepEqual(store.files.$nodes.open,source['nodes.json'].open);
  assert.equal(store.decisions(['flop','open']),null);
  assert.equal(calls.length,4);
});

test('a detail path advertised only by its own catalogue waits for that catalogue and is fetched once',async()=>{
  const calls=[];
  const store=studyStore({meta:'meta','meta-boards':'meta-boards'},async path=>{
    const key=path.startsWith('/')?path.split('/')[3]:path;
    calls.push(key);
    return response(key);
  },unpackStudy,applySlice,{},order);
  const {open,flop}=bundle.chunks;
  await Promise.all([store.assets([flop]),store.decisions(['flop'])]);
  assert.deepEqual(calls,['meta-boards',flop]);
  assert.deepEqual(store.files.$nodes.flop,source['nodes.json'].flop);
  await store.assets([open]);
  assert.deepEqual(calls,['meta-boards',flop,'meta',open]);
  assert.equal(store.decisions(['open','flop']),null);
  assert.deepEqual(store.files.$nodes.open,source['nodes.json'].open);
});

test('an import that finishes before either index keeps its contents and manifest position',async()=>{
  const store=studyStore(paths,async key=>response(key),unpackStudy,applySlice,{},order);
  await store.assets(['menu']);
  const menu=store.files['menu.json'];
  await store.assets([bundle.chunks.flop,bundle.chunks.open]);
  assert.deepEqual(Object.keys(store.files).filter(name=>name.endsWith('.json')),bundle.manifest);
  assert.equal(store.files['menu.json'],menu);
  assert.deepEqual(menu,source['menu.json']);
  assert.deepEqual(store.files.$nodes.turn,source['nodes.json'].turn);
  assert.deepEqual(store.files.$nodes.open,source['nodes.json'].open);
});

test('a selection made while its menu loads waits for the lookup and shares the preload',async()=>{
  const held=Promise.withResolvers(),calls=[];
  const store=studyStore(paths,async key=>{
    calls.push(key);
    if(key==='meta-boards')await held.promise;
    return response(key);
  },unpackStudy,applySlice,{},order);
  const preload=store.assets(['meta-boards']);
  const selected=store.decisions(['flop']);
  held.resolve();
  await Promise.all([preload,selected]);
  assert.deepEqual(calls,['meta-boards',bundle.chunks.flop]);
  assert.deepEqual(store.files.$nodes.flop,source['nodes.json'].flop);
});

test('a large preflop menu yields without exposing partial rows or stalling a switch to a board',async()=>{
  const many={...source['nodes.json']};
  for(let i=0;i<2500;i++)many['desk'+i]=node('');
  const {data,index,chunks}=sliceStudy({...source,'nodes.json':many});
  const paused=Promise.withResolvers(),resume=Promise.withResolvers(),calls=[];
  const urls=Object.fromEntries(Object.keys(index).map(k=>[k,k]));
  const store=studyStore(urls,async key=>{
    calls.push(key);
    return new Response(data.slice(...index[key]));
  },unpackStudy,applySlice,{},order,()=>{
    paused.resolve('paused');
    return resume.promise;
  });
  const pre=store.assets(['meta',chunks.open]);
  assert.equal(await Promise.race([paused.promise,pre.then(()=>'finished')]),'paused');
  assert.deepEqual(store.files.$nodes,{});
  assert.equal(store.files.$chunks,undefined);
  const selected=store.decisions(['open']);
  await store.assets([chunks.flop]);
  const live=store.files.$nodes;
  assert.deepEqual(Object.keys(live),['flop','turn']);
  assert.deepEqual(live.flop,many.flop);
  resume.resolve();
  await Promise.all([pre,selected]);
  assert.equal(store.files.$nodes,live);
  assert.deepEqual(Object.keys(live),['early',...Object.keys(many)]);
  assert.deepEqual(live.open,many.open);
  assert.deepEqual(live.desk2499.actions,many.desk2499.actions);
  assert.equal(store.decisions(['open','flop']),null);
  assert.deepEqual(calls.sort(),['meta','meta-boards',chunks.open,chunks.flop].sort());
});

test('two panels share one fetch and completed selections are synchronous',async()=>{
  const calls=[],gates=[];
  const files={$chunks:{a:'first',b:'first',c:'other'}};
  const store=studyStore({first:'first.txt',other:'other.txt'},async path=>{
    calls.push(path);
    const gate=Promise.withResolvers();
    gates.push(gate);
    return gate.promise;
  },JSON.parse,Object.assign,files);
  const a=store.decisions(['a','b']),b=store.decisions(['b','a']);
  assert.deepEqual(calls,['first.txt']);
  gates[0].resolve(new Response('{"rows":12}'));
  await Promise.all([a,b]);
  assert.equal(files.rows,12);
  assert.ok(!store.decisions(['b']));
  assert.deepEqual(calls,['first.txt']);
});

test('failed response or malformed slice retries only that slice',async()=>{
  const calls=[];
  let tries=0;
  const files={$chunks:{a:'good',b:'bad'}};
  const store=studyStore({good:'good.txt',bad:'bad.txt'},async path=>{
    calls.push(path);
    if(path==='good.txt')return new Response('{"a":1}');
    if(++tries===1)return new Response('unavailable',{status:503});
    if(tries===2)return new Response('truncated');
    return new Response('{"b":2}');
  },JSON.parse,Object.assign,files);
  await assert.rejects(store.decisions(['a','b']));
  await assert.rejects(store.decisions(['a','b']));
  await store.decisions(['a','b']);
  assert.deepEqual([files.a,files.b],[1,2]);
  assert.deepEqual(calls,['good.txt','bad.txt','bad.txt','bad.txt']);
});

test('a truncated preflop catalogue can be retried without refetching an independent board or publishing partial rows',async()=>{
  const calls=[];
  const store=studyStore(bundle.rootPaths,async path=>{
    calls.push(path);
    const key=Object.keys(bundle.paths).find(k=>bundle.paths[k]===path);
    if(key==='meta'&&calls.filter(p=>p===path).length===1)return new Response('{"meta":');
    return response(key);
  },unpackStudy,applySlice,{},order);
  await store.assets(['meta-boards']);
  await assert.rejects(store.assets(['meta']),SyntaxError);
  assert.deepEqual(Object.keys(store.files.$nodes),['flop','turn']);
  await Promise.all([store.assets(['meta']),store.assets(['meta'])]);
  await store.decisions(['open']);
  assert.deepEqual(store.files.$nodes.open,source['nodes.json'].open);
  assert.equal(store.assets(['meta','meta-boards']),null);
  assert.deepEqual(calls,['meta-boards','meta','meta',bundle.chunks.open].map(k=>bundle.paths[k]));
});
