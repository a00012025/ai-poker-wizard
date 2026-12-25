import assert from 'node:assert/strict';
import test from 'node:test';
import {installDemand,withDecisions} from './study/on-demand.js';

function target(){
  const el=new EventTarget(), attributes=new Map();
  el.setAttribute=(k,v)=>attributes.set(k,v);
  el.removeAttribute=k=>attributes.delete(k);
  el.getAttribute=k=>attributes.get(k);
  return el;
}
test('a complete snapshot or cache hit renders synchronously even before mount',t=>{
  const el=target();
  assert.equal(withDecisions(el,['a'],()=>42),42);
  installDemand(()=>null);
  t.after(()=>installDemand(null));
  assert.equal(withDecisions(el,['a'],()=>5),5);
});

test('a late result cannot repaint a newer selection or stop a different panel', async t=>{
  const el=target(),other=target(),releases={},painted=[];
  installDemand(([id])=>id==='hit'?null:new Promise(done=>releases[id]=done));
  t.after(()=>installDemand(null));
  const first=withDecisions(el,['first'],()=>painted.push(1));
  const second=withDecisions(el,['second'],()=>painted.push(2));
  const third=withDecisions(other,['third'],()=>painted.push(3));
  assert.equal(el.getAttribute('aria-busy'),'true');
  releases.first();
  await first;
  assert.deepEqual(painted,[]);
  assert.equal(el.getAttribute('aria-busy'),'true');
  withDecisions(el,['hit'],()=>painted.push(4));
  assert.ok(!el.getAttribute('aria-busy'));
  releases.second();releases.third();
  await Promise.all([second,third]);
  assert.deepEqual(painted,[4,3]);
  assert.ok(!other.getAttribute('aria-busy'));
});

test('switching hands while preparing a cold chart cancels its pending paint',async t=>{
  const el=target(),painted=[];
  const started=Promise.withResolvers(),resume=Promise.withResolvers();
  installDemand(([id])=>id==='cached'?null:Promise.resolve());
  t.after(()=>installDemand(null));
  const cold=withDecisions(el,['new'],()=>painted.push('new'),[],'curve',()=>{
    started.resolve('preparing');
    return resume.promise;
  });
  assert.equal(await Promise.race([started.promise,cold.then(()=>'painted')]),'preparing');
  withDecisions(el,['cached'],()=>painted.push('cached'),[],'curve',()=>assert.fail('warm data'));
  resume.resolve();
  await cold;
  assert.deepEqual(painted,['cached']);
});
