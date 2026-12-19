import test from 'node:test';
import assert from 'node:assert/strict';
import nodes from './study/data.js';

test('the same turn can be reached through three distinct flop filters',()=>{
  for(const card of ['Kd','2h','9c']){
    const set=['xx-'+card,'c30-BTN-7d6c5c'+card,'xr-'+card].map(k=>nodes[k]);
    assert.deepEqual(set.map(n=>n?.line[1]),['X-X','X-R1.9-C','X-R1.9-R7.1-C']);
    assert.deepEqual(set.map(n=>n.actor),['BB','BB','BB']);
    assert.deepEqual(set.map(n=>n.board),Array(3).fill('7d6c5c'+card));
    assert.ok(set[0].pot<set[1].pot&&set[1].pot<set[2].pot);
  }
});
test('short-stack open and squeeze lessons compare equivalent chip and payout tables',()=>{
  for(const spot of ['20-BTN','30-SB-sq']){
    const [chip,icm]=['as','ai'].map(p=>nodes[p+spot]);
    assert.equal(chip?.mode,'ChipEV');
    assert.equal(icm?.mode,'ICM');
    assert.deepEqual(chip.stacks,icm.stacks);
    assert.deepEqual(chip.line,icm.line);
    assert.ok(!chip.line[0].endsWith('C')||chip.actor==='SB');
    assert.ok(!icm.line[0].endsWith('C')||icm.actor==='SB');
  }
});
