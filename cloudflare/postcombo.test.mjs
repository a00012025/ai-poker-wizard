import test from 'node:test';
import assert from 'node:assert/strict';
import nodes from './study/data.js';
import {shapes,rankDraws,branches,breakdown,renderPostcombo} from './study/postcombo.js';

test('separate board-only possibilities from the exact suit weights that arrived',()=>{
  const base=nodes['c30-BTN-Ks7s2s'];
  const suited=shapes(base,'QJs');
  assert.equal(suited.length,4);
  assert.equal(suited.find(s=>s.combo==='QsJs').equity,95);
  assert.equal(suited.filter(s=>s.flush).length,1);
  assert.equal(shapes(base,'QJo').filter(s=>s.draw).length,6);
  const flop=shapes(nodes['c30-BTN-Ks7s2s-X'],'QQ');
  assert.equal(flop.find(s=>s.combo==='QhQs').equity,84);
  const physical=shapes(nodes['f80-lj-sb-7d6c5c-X'],'QQ');
  assert.ok(physical.length&&physical.every(s=>s.equity==null));
  assert.equal(shapes(nodes['c30-BTN-7d6c5c9c'],'QJs').length,1);
  assert.equal(shapes(nodes['c30-BTN-7d6c5c9c'],'98s').some(s=>s.combo==='9c8c'),false);
});

test('wheel, made straight, paired turn and two-ended draw',()=>{
  assert.deepEqual(rankDraws('Ad6s2h','54s').next,['3']);
  assert.deepEqual(rankDraws('7d6c5c','88').next,['4','9']);
  assert.equal(rankDraws('7d6c5c9c','88').straight,true);
  assert.equal(rankDraws('Ad6s2h6c','A6s').made,'葫蘆');
});

test('opponent reaction stays on the exact board and never substitutes the next street',()=>{
  const n=nodes['c30-BTN-7d6c5c-X'];
  assert.deepEqual(branches(n).map(b=>b.id),['c30-BTN-7d6c5c-XB']);
  assert.deepEqual(branches(nodes['c30-BTN-7d6c5c-XB']).map(b=>b.id),['xr-call']);
  assert.equal(nodes['xr-9c'].parent,'xr-call');
  assert.deepEqual(branches(nodes['xr-call']),[]);
  const d=breakdown(nodes['c30-BTN-Ad6s2h-XB'],'62s');
  assert.equal(d.choice.code,'R5.05');
  assert.ok(Math.abs(d.gap-.01146)<1e-6);
});

test('each published postflop hand has an inspectable alternative without invented strategy',()=>{
  for(const n of Object.values(nodes).filter(n=>n.board)){
    for(const k of Object.keys(n.hands)){
      const el={querySelectorAll:()=>[]};
      renderPostcombo(el,n,k,()=>{});
      assert.doesNotMatch(el.innerHTML,/undefined|NaN|Infinity/);
      const d=breakdown(n,k);
      if(Object.keys(n.hands).length>1)assert.ok(n.hands[d.peer]&&d.peer!==k);
      assert.ok(d.comboCount>0);
    }
  }
});

test("count removal separately for actual suit combinations and unblocked rank pairs",async()=>{
  const {interaction}=await import('./study/postcombo.js');
  assert.equal(interaction('Ks7s2s','QsJs').remaining,28);
  assert.equal(interaction('Ks7s2s','QsJd').remaining,36);
  assert.equal(interaction('Ks7s2s','QdJd').remaining,45);
  assert.equal(interaction('7d6c5c','8h8s').remaining,8);
  assert.equal(interaction('7d6c5c9c','8h8s').remaining,8);
  assert.equal(interaction('7d6c5c2h','9h8s').remaining,9);
  assert.equal(interaction('Ad6s2h6c','Ac6h').remaining,2);
});

test('the first postflop bet and the responding raise use distinct labels with no solver codes',()=>{
  const el={querySelectorAll:()=>[]};
  renderPostcombo(el,nodes['c30-BTN-Ad6s2h-X'],'AKs',()=>{});
  const text=el.innerHTML.replace(/<[^>]*>/g,' ');
  assert.match(text,/下注 1\.9bb/);
  assert.match(text,/加到 5\.05bb/);
  assert.doesNotMatch(text,/R1\.9|Ad6s2h/);
});

test('a flush draw must use a hole card, even when a five-card board flush can run out',()=>{
  const mono=shapes(nodes['c30-BTN-Ks7s2s'],'A2o');
  assert.equal(mono.find(c=>c.combo==='Ah2d').back,false);
  assert.equal(mono.find(c=>c.combo==='As2d').draw,true);
  const rainbow=shapes(nodes['c30-BTN-Ks7d2h'],'QJs');
  assert.deepEqual(rainbow.filter(c=>c.back).map(c=>c.combo),['QsJs','QhJh','QdJd']);
  const turn=shapes({board:'Ks7s2s9s'},'QJo');
  assert.equal(turn.some(c=>c.draw),false);
  assert.ok(turn.some(c=>c.flush));
});
