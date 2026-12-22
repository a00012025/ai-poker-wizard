import {available} from './study/hand-classes.js';
import assert from 'node:assert/strict';
import test from 'node:test';
import nodes from './study/data.js';
import {opposition,paths,reconstructionWarning} from './study/opposition.js';
import {packStudy,unpackStudy} from './study-wire.mjs';

test('the first response panel decodes only its own branches and can later follow the other opener',t=>{
  const sibling=nodes['d20-UTG-SB-3jam'];
  const line=Object.getOwnPropertyDescriptor(sibling,'line');
  let reads=0;
  Object.defineProperty(sibling,'line',{get(){reads++;return line.value;}});
  t.after(()=>Object.defineProperty(sibling,'line',line));
  const first=paths(nodes['d30-CO-SB-2']);
  assert.ok(first.some(x=>x.id==='d30-CO-SB-3jam'&&x.code==='RAI'));
  assert.equal(reads,0);
  const other=paths(nodes[sibling.parent]);
  assert.ok(other.some(x=>x.n===sibling&&x.code==='RAI'));
  assert.ok(reads>0);
  const once=reads;
  assert.equal(paths(nodes[sibling.parent]),other);
  assert.equal(reads,once);
});

test('a fresh request does not reuse opponent frequencies from a discarded hand table',()=>{
  const memo=new Map(),source=nodes['d30-CO-SB-3jam'];
  const {nodes:{spot}}=unpackStudy(packStudy({nodes:{spot:source}}),memo);
  const acesCall=()=>opposition(spot,'66').find(g=>g.code==='C').kept.some(h=>h.name==='AA');
  spot.hands.AA.freq=[1,0];
  assert.equal(acesCall(),false);
  memo.clear();
  assert.equal(acesCall(),true);
});

test("blocker math counts legal suited, offsuit and paired holdings after seeing the hero cards",()=>{
  for(const [hero,villain,total] of [['AA','AA',1],['AKo','AKs',2],['AKs','AKo',6],['A5s','AKs',3],['77','AA',6],['QQ','AQo',6],['KK','A3o',12]])
    assert.equal(available(hero,villain),total);
});

test("a response range and its equity are conditioned on the chosen action",()=>{
  const m=opposition(nodes['d30-CO-SB-3jam'],'AA');
  const fold=m.find(a=>a.code==='F'),call=m.find(a=>a.code==='C');
  assert.ok(call.eq>.8&&call.eq<.93);
  assert.ok(fold.eq<call.eq);
  assert.ok(Math.abs(fold.eq-.8409)<.001);
  const sixes=opposition(nodes['d30-CO-SB-3jam'],'66');
  assert.ok(sixes.find(g=>g.code==='F').eq>sixes.find(g=>g.code==='C').eq);
  assert.ok(call.share<call.baseShare);
  assert.ok(Math.abs(fold.share+call.share-1)<1e-8);
  assert.ok(call.blocked.some(x=>x.name==='AA'));
  assert.ok(paths(nodes['d30-CO-SB-2']).some(x=>x.id==='d30-CO-SB-3jam'));
});

test("low reach warning compares original strategy to reconstruction before blockers",()=>{
  const n=nodes['bi15-R3.5-R8-R16-R30'];
  for(const hero of ['AKs','22']){
    const text=reconstructionWarning(n,opposition(n,hero));
    assert.match(text,/1\.40 組/);
    assert.match(text,/8\.79 個百分點/);
  }
  const sample={actions:[{code:'F',freq:.4},{code:'C',freq:.6}]};
  const groups=[{code:'C',baseShare:.65,share:.95,raw:13},{code:'F',baseShare:.35,share:.05,raw:7}];
  assert.equal(reconstructionWarning(sample,groups),'');
  assert.equal(reconstructionWarning(sample,[]),'');
});

test('visible opponent paths label the seat, size and shove without raw solver actions',async()=>{
  const {renderOpposition}=await import('./study/opposition.js');
  const host={replaceChildren(){}};
  renderOpposition(host,nodes['d30-CO-SB-2'],'66');
  const text=host.innerHTML.replace(/<[^>]*>/g,' ');
  assert.doesNotMatch(text,/F-F-|RAI|R7\.5/);
  assert.match(text,/7\.5bb/);
  assert.match(text,/全下/);
  assert.match(text,/CO/);
});

test('the closed blocker panel can offer replies and the previous raise using metadata alone',async t=>{
  const {renderOpposition}=await import('./study/opposition.js');
  const sb=nodes['d30-CO-SB-2'];
  for(const id of [sb.parent,...paths(sb).map(p=>p.id)]){
    const node=nodes[id],mass=Object.getOwnPropertyDescriptor(node,'mass');
    node.hasMass=true;
    Object.defineProperty(node,'mass',{get(){throw Error('Premature read '+id)}});
    t.after(()=>{delete node.hasMass;Object.defineProperty(node,'mass',mass)});
  }
  const panel={parentElement:{open:false},replaceChildren(){}};
  renderOpposition(panel,sb,'66');
  assert.match(panel.innerHTML,/7\.5bb.*CO/);
  assert.match(panel.innerHTML,/BB/);
  assert.match(panel.innerHTML,/回看.*CO/);
});
