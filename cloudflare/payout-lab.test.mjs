import assert from 'node:assert/strict';
import test from 'node:test';
import {comparison} from './study/payout-lab.js';

test('holding SB A5s fixed separates a raise from a limp and a covering shove',()=>{
  const rows=comparison('first','SB','A5s');
  assert.equal(rows.length,6);
  const icm=rows.find(r=>r.id==='i25a-SB');
  const pko=rows.find(r=>r.id==='p25-SB');
  assert.equal(icm.freq.raise,.2385);
  assert.equal(pko.freq.raise,.9922);
  assert.equal(icm.freq.pass,.7615);
  assert.equal(comparison('first','SB').at(-1).freq.jam,.000063);
});
test('BB facing a limp combines nonjam sizings and treats checks as passive',()=>{
  const [row]=comparison('limp','BTN');
  assert.equal(row.id,'c30-BB-limp');
  assert.equal(row.freq.pass,.583018);
  assert.ok(Math.abs(row.freq.raise-(.389002+.00245+.000136))<1e-8);
});
test('BB facing the opener sees the actual first raise and stack pair',()=>{
  const rows=comparison('defend','BTN');
  assert.equal(rows[0].opening,'開到 2.1bb');
  assert.equal(rows.at(-1).opening,'開到 2bb');
  assert.equal(rows.at(-1).freq.fold,.151674);
  assert.deepEqual(rows.at(-1).stacks,[32,34]);
});
