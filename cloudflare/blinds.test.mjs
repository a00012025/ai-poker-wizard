import assert from 'node:assert/strict';
import test from 'node:test';
import {blinds} from './study/content/preflop/blinds.js';
import base from './study/nodes.json' with {type:'json'};
import duels from './study/duels.json' with {type:'json'};
import branches from './study/blinds.json' with {type:'json'};

const all = {...base,...duels,...branches};
for (const [id,hand,keys,actions] of [
  ["blind-entry","AA",["c7-SB","c8-SB","c8-BB-limp"],["R2","C","X"]],
  ["blind-switch","66",["c12-SB","c14-SB","c17-SB","c25-SB"],["RAI","RAI","C","C"]],
  ['limp-short','JTs',['bc10-C-R2.5','bc10-C-R4','bc10-C-RAI'],['C','RAI','C']],
  ['limp-back','TT',['bc20-C-R3','bc20-C-R3-R7-RAI','bc20-C-R6'],['R7','C','C']],
  ['limp-shove','22',['c20-SB','c30-SB','bc30-C-R3.5'],['RAI','C','RAI']],
  ['limp-deep','AA',['bc50-C-R3.5','bc50-C-R3.5-R10-RAI'],['R10','C']],
  ['raise-call','KJo',['d30-SB-BB-3','d30-SB-BB-3jam'],['C','F']],
  ['blind-pressure','AQo',['bi15-R3.5-R8','bi15-R3.5-R30','bift-R4.5-R30'],['C','F','C']],
  ["blind-deep","AKo",["bc80-C-R3.5-R11-R25","d80-SB-BB-3","bc80-R4-R12-R26-RAI"],["RAI","R26","C"]],
  ['blind-bounty','22',['bi25a-C-R3.25','bp25-C-R3.25'],['C','R34']],
]){
  test(id+' keeps '+hand+' on the intended side of each decision',()=>{
    const article=blinds.find(l=>l.id===id);
    assert.ok(article);
    for(const key of article.nodeIds)assert.ok(all[key],key);
    assert.deepEqual(keys.map(k=>{
      assert.ok(article.nodeIds.includes(k));
      const n=all[k], freq=n.hands[hand].freq;
      return n.actions[freq.indexOf(Math.max(...freq))].code;
    }),actions);
  });
}
