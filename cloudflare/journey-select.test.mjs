import assert from 'node:assert/strict';
import test from 'node:test';
import nodes from './study/data.js';
import {journeyIndex,treeText} from './study/journey.js';

const {trees,starts,openingId}=journeyIndex();

test('the tree can list available openers before any hand weights have arrived',async()=>{
  const {indexStarts}=await import('./study/journey-select.js');
  const source=Object.fromEntries(['c30-BTN','c30-SB','c30-BB-BTN'].map(id=>[id,{
    ...nodes[id],hasMass:id!=='c30-SB',
    get mass(){throw Error('read weights before selecting '+id);},
    get hands(){throw Error('read EV before selecting '+id);},
  }]));
  const index=indexStarts(source);
  assert.deepEqual(index.starts,['c30-BTN']);
  assert.equal(index.origin('c30-BB-BTN').seat,'BTN');
  assert.equal(index.origin('c30-SB'),null);
});

test('table labels follow the actual solution and seat order, including reference and field keys',()=>{
  assert.match(trees.f8024,/ChipEV.*Single Size.*11bb/);
  assert.equal(trees.f8024.match(/11/g).length,1);
  assert.match(trees.c20,/ChipEV.*Multi Size.*20bb/);
  assert.match(trees.s17636,/ChipEV.*Single Size.*對照.*BTN 20.*SB 10.*BB 15/);
  assert.doesNotMatch(trees.s17636,/ICM|決賽桌/);
  assert.match(trees.t3316,/ICM.*200 人賽.*33 人/);
  assert.match(trees.k3254,/PKO.*200 人賽.*開賽/);
  assert.match(trees.i15,/ICM.*1,000 人賽.*15\.2%/);
  assert.match(trees.i25,/剩 250 人.*25%/);
  for(const id of starts.filter(id=>/^f\d+-UTG$/.test(id))){
    const n=nodes[id],text=trees[id.split('-')[0]];
    assert.ok(text.startsWith(n.mode)&&text.includes('Single Size'),id);
    if(n.stage==='FT')assert.match(text,/1,000 人賽.*決賽桌.*8 人/,id);
  }
});

test('a blind-only root records folds before the SB and never borrows the BTN open tree',()=>{
  const text=treeText(['tree','c20-SB','A5s']);
  assert.match(text,/前面都棄牌.*SB/);
  assert.doesNotMatch(text,/尚無行動|\/tree\/c20-BTN\//);
  assert.match(text,/Multi Size/);
  assert.match(treeText(['tree','f8024-UTG','A5s']),/Single Size/);
});

test('deep links follow the parent trail to the actual first-in seat, including BvB',async()=>{
  const {indexStarts}=await import('./study/journey-select.js');
  const index=indexStarts(nodes);
  for(const [id,table,seat] of [
    ['xx-2h-X','c30','BTN'],['br-d17-UTG-BTN-2-R5-F-F-RAI','c17','UTG'],
    ['br-as20-BTN-F-R4','as20','SB'],['c20-BB-limp','c20','SB'],
    ['s17636-BB-BTN-jam','s17636','BTN'],['f8024-UTG+1','f8024','UTG+1']
  ]){
    const origin=index.origin(id);
    assert.equal(origin.row.key,table,id);
    assert.equal(origin.seat,seat,id);
    assert.equal(origin.row.roots[seat],openingId(table,seat),id);
  }
  assert.equal(index.origin('missing'),null);
});

test('a partial table offers only genuine openers and never substitutes missing blind data',async()=>{
  const {indexStarts}=await import('./study/journey-select.js');
  const single=nodes['f8024-UTG'];
  const index=indexStarts({
    'f17636-UTG':single,
    'f17636-UTG+1':{...nodes['f8024-UTG+1'],parent:'f17636-UTG',grid:'-'.repeat(169)},
    'f17636-LJ':{...nodes['f8024-LJ'],parent:'f17636-UTG+1',actions:[{code:'C'},{code:'F'}]},
    'f17636-HJ':{...nodes['f8024-HJ'],mass:Array(169).fill(0)},
    'f17636-SB':nodes['c20-SB'],
    'f17636-BB-BTN':nodes['c20-BB-BTN'],
    'c20-SB':nodes['c20-SB']
  });
  assert.deepEqual(index.starts,['f17636-UTG','c20-SB']);
  assert.doesNotMatch(index.trees.f17636,/ICM|決賽桌|45/);
  assert.equal(index.openingId('f17636','SB'),undefined);
  assert.equal(index.origin('f17636-UTG+1'),null);
  assert.equal(index.origin('f17636-LJ'),null);
  assert.equal(index.origin('f17636-BB-BTN'),null);
  assert.equal(index.openingId('c20','SB'),'c20-SB');
});

test('mode comparisons keep the ordered stacks, chosen position and phase whenever possible',async()=>{
  const {indexStarts}=await import('./study/journey-select.js');
  const index=indexStarts(nodes);
  const initial=index.origin('s17636-BB-BTN');
  const ft=index.change(initial,'mode','ICM');
  assert.equal(ft.row.key,'t17636');
  const pko=index.change(ft,'mode','PKO');
  assert.equal(pko.row.mode,'PKO');
  assert.equal(pko.row.phase,ft.row.phase);
  assert.equal(pko.seat,'BTN');
  assert.deepEqual(pko.row.stacks,initial.row.stacks);
  const sb=index.change(pko,'seat','SB');
  assert.equal(sb.seat,'SB');
  assert.equal(sb.row,pko.row);
  assert.equal(index.change(sb,'seat','BB'),sb);
  assert.equal(index.change(index.origin('c20-BTN'),'depth','30').row.key,'c30');
});

test('every published opener is offered at its actual depth and same-depth tables are distinct',async()=>{
  const {indexStarts}=await import('./study/journey-select.js');
  const index=indexStarts(nodes);
  for(const id of starts){
    const origin=index.origin(id);
    const {tables,depths}=index.options(origin);
    assert.ok(depths.has(nodes[id].depth),id);
    assert.equal(tables.size,depths.get(nodes[id].depth),id);
    assert.ok(tables.has(origin.row.key),id);
    assert.equal(new Set(tables.values()).size,tables.size,id);
    assert.ok([...tables.keys()].every(k=>nodes[openingId(k,origin.seat)]?.depth===nodes[id].depth),id);
  }
});

test('a ChipEV learner can find unequal stacks directly and cannot mix a Single table with Multi',async()=>{
  const {indexStarts}=await import('./study/journey-select.js');
  const index=indexStarts(nodes);
  const multi=index.origin('c20-BTN');
  assert.ok(index.options(multi).shapes.includes('unequal'));
  const mixed=index.change(multi,'shape','unequal');
  assert.equal(mixed.row.shape,'unequal');
  assert.equal(mixed.row.phase,'single');
  assert.equal(mixed.seat,'BTN');
  const again=index.change(mixed,'phase','multi');
  assert.equal(again.row.shape,'equal');
  assert.equal(again.row.phase,'multi');
});

test('the seat strip directs readers to BB defense only when the chosen opener has this reply',async()=>{
  const {indexStarts,treeControls}=await import('./study/journey-select.js');
  const index=indexStarts(nodes),current=index.origin('f8024-BTN');
  assert.match(treeControls(index,current,[]),/未收錄.*回應/);
  assert.match(treeControls(index,current,[{actor:'BB',code:'R2'}]),/BB 防守/);
});
