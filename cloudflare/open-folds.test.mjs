import assert from 'node:assert/strict';
import test from 'node:test';
import {jointActions,openFolds} from './study/preflop-joint.js';
import nodes from './study/data.js';

const chip=['ft-7965-CO-BTN-RAI','ft-7965-CO-SB-RAI','ft-7965-CO-BB-RAI'];
const co=['br-ai20-CO-R14','br-ai20-CO-R14-F','br-ai20-CO-R14-F-F'];

test('when the opener has an ace, the remaining fifty cards are dealt without replacement',()=>{
  const holding='As9d',other='9hAc';
  const probabilities=openFolds(holding,chip);
  assert.equal(probabilities.length,3);
  for(const [index,value] of probabilities.entries()){
    assert.ok(value>0&&value<(probabilities[index-1]??1));
    assert.ok(Math.abs(value-openFolds(other,chip)[index])<1e-9);
  }
  const shorter=openFolds(holding,['ai20-SB-jam','ai20-BB-jam']);
  assert.equal(shorter.length,2);
  assert.ok(shorter[1]<shorter[0]);
});

test('compressed all-fold mass equals explicit legal pair counts for two seats',()=>{
  const line=co.slice(0,2).map(k=>[k,'F']);
  for(const [id] of line){
    assert.ok(Object.values(nodes[id].hands).every(h=>Number.isInteger(h.reach)));
  }
  const {mass}=jointActions('5s5d',line);
  assert.ok(Math.abs(openFolds('5s5d',co)[1]-mass/(1225*1128))<1e-10);
});

test('three-way folds agree with disjoint six-card enumeration against a covering cutoff',()=>{
  // Enumerated over the 1,225 × 1,128 × 1,035 ordered deals left after removing the open.
  for(const [hero,probability] of [['As9d',.69900367749632],['9s8s',.64639640961839]]){
    assert.ok(Math.abs(openFolds(hero,co)[2]-probability)<1e-9);
  }
});

test('a shortcut cannot skip the small blind or import a call from a different table',()=>{
  assert.throws(()=>openFolds('As9d',[chip[0],chip[2]]));
  assert.throws(()=>openFolds('As9d',[co[0],chip[1],chip[2]]));
  assert.throws(()=>openFolds('As9d',[co[0],co[1],'br-ai20-CO-R14-F-C']));
});
