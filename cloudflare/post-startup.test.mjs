import assert from 'node:assert/strict';
import test from 'node:test';
import nodes from './study/data.js';
import scenes from './study/equity.json' with {type:'json'};

// Count reads of actual snapshot fields, without timing the machine or
// substituting a faster implementation of history reconstruction.
function countReads(t,source,key){
  const old=Object.getOwnPropertyDescriptor(source,key);
  let count=0;
  Object.defineProperty(source,key,{
    configurable:true,enumerable:old?.enumerable??false,
    get(){ count++; return old?.value; },
  });
  t.after(()=>{
    if(old)Object.defineProperty(source,key,old);
    else delete source[key];
  });
  return ()=>count;
}

test('opening a preflop decision does not materialise postflop histories or the parent/child list',async t=>{
  const root='c30-BTN-Ad6s2h';
  const price='c30-BTN-7d6c5c-X-vs-R3p15';
  const turn='xr-2h-X';
  const family=countReads(t,nodes[root],'positions');
  const response=countReads(t,nodes[price],'positions');
  const history=countReads(t,scenes[turn],'positions');
  const childLine=countReads(t,nodes[turn],'line');

  const {strategyRows}=await import('./study/evidence.js');
  const {familyExplorerPath}=await import('./study/family-explorer.js');
  assert.ok(strategyRows(nodes['c30-BTN'],'ATo').some(a=>a.freq>0));
  assert.equal(familyExplorerPath(),'compare-flops/board/c30-BTN/aceDry/ip/all');
  assert.deepEqual([family(),response(),history(),childLine()],[0,0,0,0]);

  const {familyCompare}=await import('./study/family-compare.js');
  const {current}=familyCompare({hand:'all'});
  assert.equal(current.id,root);
  assert.equal(current.spot.behind,27.9);
  assert.match(current.spot.history,/BTN .*2\.1bb.*BB/);
  assert.ok(family()>0);
  assert.deepEqual([response(),history(),childLine()],[0,0,0]);

  const {replyChild}=await import('./study/reply-sizes.js');
  assert.equal(replyChild(nodes[price].parent,'BTN','R3.15'),price);
  assert.ok(response()>0);
  assert.equal(history(),0);

  const {equityTrail}=await import('./study/equity-lines.js');
  const {branches}=await import('./study/postcombo.js');
  assert.equal(equityTrail(turn,'QQ',0).seat,'BTN');
  assert.ok(history()>0);
  assert.ok(branches(nodes['xr-2h']).some(edge=>edge.id===turn&&edge.code==='X'));
  const reads=[family(),response(),history(),childLine()];
  assert.equal(familyCompare({hand:'all'}).current.spot.behind,27.9);
  assert.equal(replyChild(nodes[price].parent,'BTN',price),price);
  assert.equal(equityTrail(turn,'QQ',0).seat,'BTN');
  assert.ok(branches(nodes['xr-2h']).some(edge=>edge.id===turn));
  assert.deepEqual([family(),response(),history(),childLine()],reads);
});

test('a rejected family index cannot serve a partial comparison on the next selection',async t=>{
  const id='c30-BTN-7d6c5c-X';
  const source=nodes[id].url;
  t.after(()=>{nodes[id].url=source;});
  nodes[id].url=nodes['c30-BTN-7d6c5c'].url;
  const {familyCompare}=await import('./study/family-compare.js?mismatched-source');
  const open=()=>familyCompare({family:'run',role:'ip',hand:'all'});
  assert.throws(open,/Inconsistent family decision/);
  assert.throws(open,/Inconsistent family decision/);
  nodes[id].url=source;
  assert.equal(open().current.id,id);
});
