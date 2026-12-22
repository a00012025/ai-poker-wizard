import assert from 'node:assert/strict';
import test from 'node:test';
import nodes from './study/foundations.json' with {type:'json'};
import {planReplay} from './study/replay-motion.js';
import {potLayers} from './study/pot-layers.js';

const entry = (seat, paid, folded = false) => ({seat, paid, folded});

// Replay the saved preflop node and one hypothetical completion. Callers
// spend only what is behind, even when the announced raise is larger.
function finish(id, completion) {
  const node = nodes[id];
  assert.ok(node.actions.some(a => a.code === completion.split('-')[0]));
  const line = [node.line[0] + '-' + completion];
  const {seats, pot} = planReplay({...node, line}).steps.at(-1);
  const result = potLayers(seats.map(s => entry(s.name, s.paid, s.out)));
  assert.equal(result.total + (result.refund?.amount ?? 0), pot);
  return result;
}

test('a folded big blind funds the main pot but cannot win it or create a separate pot', () => {
  assert.deepEqual(finish('as30-SB-sq', 'R34-F-C-C'), {
    pots: [
      {amount:74, eligible:['CO','BTN','SB'], paid:{CO:24,BTN:24,SB:24,BB:1}, ante:1},
      {amount:16, eligible:['BTN','SB'], paid:{BTN:8,SB:8}, ante:0},
    ],
    refund: {seat:'SB',amount:2}, total:90,
  });
});

test('when BB calls the same squeeze, only the blinds can win the final 4bb', () => {
  assert.deepEqual(finish('as30-SB-sq', 'R34-C-C-C'), {
    pots: [
      {amount:97, eligible:['CO','BTN','SB','BB'], paid:{CO:24,BTN:24,SB:24,BB:24}, ante:1},
      {amount:24, eligible:['BTN','SB','BB'], paid:{BTN:8,SB:8,BB:8}, ante:0},
      {amount:4, eligible:['SB','BB'], paid:{SB:2,BB:2}, ante:0},
    ],
    refund:null, total:125,
  });
});

test('an uncontested squeeze is matched up to the 2bb open, not the blind or zero', () => {
  assert.deepEqual(finish('as30-SB-sq', 'R34-F-F-F'), {
    pots:[{amount:8, eligible:['SB'], paid:{CO:2,BTN:2,SB:2,BB:1}, ante:1}],
    refund:{seat:'SB',amount:32}, total:8,
  });
});

test('the short BB has already paid 1bb and can win only 9.5bb after calling off', () => {
  assert.deepEqual(finish('as20-BB-jam', 'C'), {
    pots:[{amount:9.5, eligible:['BTN','BB'], paid:{BTN:4,SB:.5,BB:4}, ante:1}],
    refund:{seat:'BTN',amount:8}, total:9.5,
  });
});

test('a walk without antes returns the uncalled half of the BB', () => {
  assert.deepEqual(potLayers([entry('SB',.5,true),entry('BB',1)], 0), {
    pots:[{amount:1, eligible:['BB'], paid:{SB:.5,BB:.5}, ante:0}],
    refund:{seat:'BB',amount:.5}, total:1,
  });
});

test('binary rounding on a completed call cannot create a fractional refund', () => {
  assert.deepEqual(potLayers([entry('BB',10.1 + .2),entry('SB',10.3)]), {
    pots:[{amount:21.6, eligible:['BB','SB'], paid:{BB:10.3,SB:10.3}, ante:1}],
    refund:null, total:21.6,
  });
});

test('dead money crosses the all-in threshold without introducing extra pots or rounding bb', () => {
  // HJ opens, CO jams short, BTN reraises and folds to the SB shove after BB calls.
  const players = Object.freeze([
    entry('HJ',2.1,true),entry('CO',4.30205),entry('BTN',8.70476,true),
    entry('SB',20.40001),entry('BB',20.40001),
  ].map(Object.freeze));
  assert.deepEqual(potLayers(players, .625), {
    pots:[
      {amount:19.9332, eligible:['CO','SB','BB'], paid:{HJ:2.1,CO:4.30205,BTN:4.30205,SB:4.30205,BB:4.30205}, ante:.625},
      {amount:36.59863, eligible:['SB','BB'], paid:{BTN:4.40271,SB:16.09796,BB:16.09796}, ante:0},
    ],
    refund:null, total:56.53183,
  });
});

test('a folded reraise matches the shove beyond a short all-in, leaving a guaranteed side pot', () => {
  const players = [
    entry('HJ',2.1,true),entry('CO',4.3),entry('BTN',8.7,true),entry('SB',20),entry('BB',1,true),
  ];
  assert.deepEqual(potLayers(players), {
    pots:[
      {amount:17, eligible:['CO','SB'], paid:{HJ:2.1,CO:4.3,BTN:4.3,SB:4.3,BB:1}, ante:1},
      {amount:8.8, eligible:['SB'], paid:{BTN:4.4,SB:4.4}, ante:0},
    ],
    refund:{seat:'SB',amount:11.3}, total:25.8,
  });
});

test('malformed or impossible contributions cannot fabricate chips or a winner', () => {
  const blind = entry('BB',1), fold = entry('SB',.5,true);
  for (const bad of [
    null, [], [blind], [blind,entry('CO',0,true)], [blind,entry('BB',3)], [blind,null],
    [blind,entry(' ',3)], [blind,entry('CO',0)], [blind,entry('CO',2,'false')],
    [fold,entry('BB',1,true)], [blind,entry('SB',2,true)], [blind,entry('SB',1,true)],
  ]) assert.throws(() => potLayers(bad));
  for (const bad of [-1,NaN,Infinity,'1',null,2.000001,Number.MAX_SAFE_INTEGER]) {
    assert.throws(() => potLayers([blind,entry('CO',bad)]));
    assert.throws(() => potLayers([blind,fold],bad));
  }
});
