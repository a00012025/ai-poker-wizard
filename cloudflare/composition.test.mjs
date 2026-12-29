import test from "node:test";
import assert from "node:assert/strict";
import {familyOf,compose} from "./study/composition.js";
import {matrixCells} from "./study/evidence.js";

test("groups partition all 1326 combinations, including Broadway connectors and wheel boundaries",()=>{
  const n={grid:"1".repeat(169),mixes:{},hands:{},actions:[{code:"F"},{code:"RAI",jam:true}]};
  n.mass=matrixCells(n).map(({name})=>name.length===2?600:name[2]==='s'?400:1200);
  const result=compose(n);
  assert.equal(result.total,1326);
  assert.deepEqual(result.actionMass,[0,1326]);
  const group=k=>result.groups.find(g=>g.id===familyOf(k));
  assert.equal(group("A2s").mass,16);
  assert.equal(group("A6s").mass,16);
  assert.equal(group("JTs").mass,24);
  assert.notEqual(group('T9s'),group('JTs'));
  assert.notEqual(group('A5o'),group('A5s'));
  assert.notEqual(group('44'),group('QQ'));
});

test("a partially reached hand contributes weighted action mass, not a whole class",()=>{
  const n={grid:"-".repeat(169),mixes:{A4s:[10,10]},hands:{A5s:{freq:[.237,.763]},KJo:{freq:[0,1]}},actions:[{code:"C"},{code:"RAI",jam:true}]};
  n.mass=matrixCells(n).map(({name})=>({A4s:200,A5s:100,KJo:300,QQ:1})[name]??0);
  const result=compose(n);
  const wheel=result.groups.find(g=>g.id===familyOf('A5s'));
  assert.equal(result.total,6);
  assert.equal(wheel.mass,3);
  assert.equal(wheel.actionMass[1],1.763);
  assert.equal(result.actionMass[1],4.763);
  assert.equal(result.groups.length,2);
  assert.equal(compose({...n,board:"Ad5h8d"}),null);
});

test('a hand missing from a 3bet decision does not display a different family as its own',async()=>{
  const {default:nodes}=await import('./study/data.js');
  const {renderComposition}=await import('./study/composition.js');
  const n=nodes['d30-CO-SB-3'];
  assert.ok(!n.hands['22']);
  const host={innerHTML:'previous',replaceChildren(){this.innerHTML='';}};
  renderComposition(host,n,'22',()=>{});
  assert.equal(host.innerHTML.length,0);
});

test('CO facing an SB shove can only call or fold with QQ, even in the family breakdown',async()=>{
  const {default:nodes}=await import('./study/data.js');
  const {renderComposition}=await import('./study/composition.js');
  const host={};
  renderComposition(host,nodes['d30-CO-SB-3jam'],'QQ');
  assert.match(host.innerHTML,/跟注全下/);
  assert.match(host.innerHTML,/QQ　100\.0%/);
  assert.doesNotMatch(host.innerHTML,/拿 QQ 全下|加注尺寸|加注詐唬|？/);
});

test('77–JJ 在 SB 加到 7.5bb 的頻率及占比使用不同分母，標籤不拼接注額',async()=>{
  const {default:nodes}=await import('./study/data.js');
  const {renderComposition}=await import('./study/composition.js');
  const host={};
  renderComposition(host,nodes['d30-CO-SB-2'],'TT');
  assert.ok(host.innerHTML.includes('77–JJ · 加到 7.5bb'));
  const stats=[...host.innerHTML.matchAll(/<div>([^<>]+)<strong>([\d.]+%)<\/strong>/g)];
  assert.deepEqual(stats.map(m=>m[2]),['31.1%','8.7%']);
  assert.match(stats[0][1],/頻率/);
  assert.match(stats[1][1],/範圍/);
  for(const [,label] of stats)assert.doesNotMatch(label,/bb/);
});
