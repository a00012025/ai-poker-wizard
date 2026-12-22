import assert from 'node:assert/strict';
import test from 'node:test';
import {caller,count,equity,range} from './study/content/flop/short-report-study.js';

test('the final preflop call, including prior raises, supplies hands without a paired report',()=>{
  const blinds={opener:'HJ',defender:'BB',depth:50,pot:'3bet',role:'oop',family:'small'};
  assert.equal(caller(blinds),'d50-HJ-BB-3');
  const flat=range(blinds,'HJ','8d7h3h');
  assert.equal(count(flat,r=>r.hand==='33'),1.995);
  assert.equal(count(flat,r=>r.hand==='98s'),0);
  assert.equal(equity(blinds,'HJ','8d7h3h','AhKh'),71.68);
  assert.throws(()=>equity(blinds,'BB','8d7h3h','9c8c'),/98s/);

  const early={opener:'UTG',defender:'HJ',depth:50,pot:'4bet',role:'oop',family:'aceDry'};
  assert.equal(caller(early),'d50-UTG-HJ-4');
  const kept=seat=>count(range(early,seat,'Ah8d2c'),r=>r.hand==='KK');
  assert.equal(kept('UTG'),6);
  assert.equal(kept('HJ'),0);
  assert.throws(()=>kept('SB'),/SB/);
});
