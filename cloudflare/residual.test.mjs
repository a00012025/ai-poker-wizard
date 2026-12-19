import test from 'node:test';
import assert from 'node:assert/strict';
import nodes from './study/data.js';
import {residual} from './study/residual.js';

const node=nodes['d30-UTG+1-HJ-3jam'];
function spot(ev,freq=[.4,.6]){
  return {...node,hands:{AJs:{ev,freq}}};
}

test('UTG+1 AJs most often calls the HJ shove even though fold leads by 0.209bb',()=>{
  const note=residual(node,'AJs');
  assert.match(note,/跟注.*53%.*−0\.194/);
  assert.match(note,/蓋牌.*\+0\.015/);
  assert.match(note,/0\.209bb/);
  assert.match(note,/0\.05bb/);
  assert.match(note,/可能.*收斂誤差/);
});

test('the 0.05bb cutoff is inclusive and a frequency tie has no unique leader',()=>{
  assert.ok(residual(spot([.3,.25]),'AJs'));
  assert.equal(residual(spot([.3,.25001]),'AJs'),'');
  assert.equal(residual(spot([-.5,.25]),'AJs'),'');
  assert.equal(residual(spot([.3,.2],[.5,.5]),'AJs'),'');
});

test('never compare tournament units, merged suits, or missing hand data to a chipEV threshold',()=>{
  for(const other of [{mode:'ICM'},{mode:'PKO'},{unit:'GTOW EV'},{street:'flop',board:'Ad6s2h'},
    spot([null,-1]),spot([.5]),spot([1,0],[null,1])]){
    assert.equal(residual({...node,...other},'AJs'),'');
  }
  assert.equal(residual(node,'unknown'),'');
});
