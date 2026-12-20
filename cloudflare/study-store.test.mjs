import test from 'node:test';
import assert from 'node:assert/strict';
import {studyStore} from './study-store.mjs';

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
