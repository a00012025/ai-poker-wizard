import test from 'node:test';
import assert from 'node:assert/strict';
import nodes from './study/data.js';
import {census,category} from './study/coverage.js';

test("count decisions once even when surfaced through different courses",()=>{
  const n=Object.values(nodes).filter(x=>!x.board);
  assert.equal(n.length,new Set(n.map(x=>x.url)).size);
  const totals=census([...n,n[0]]);
  assert.equal(totals.total,n.length);
  // The two new 12bb BTN tables each include six unraised pots from UTG through BTN.
  assert.equal(totals.rows.first.ChipEV,147+6+Object.keys(nodes).filter(k=>/^s[0-9]+-[A-Z+1]+$/.test(k)).length);
  assert.equal(totals.rows.first.ICM,28+6+Object.keys(nodes).filter(k=>/^t[0-9]+-[A-Z+1]+$/.test(k)).length);
  assert.equal(totals.rows.first.PKO,7);
  assert.equal(Object.values(totals.rows).flatMap(row=>Object.values(row)).reduce((a,b)=>a+b),n.length);
});
test('separate blind war, cold action, overcall, and regular 3bet response',()=>{
  assert.equal(category("F-F-F-F-F-F-C-R3"),'blind');
  assert.equal(category("F-F-F-F-F-RAI-C"),'multi');
  assert.equal(category("F-F-F-F-F-R2-RAI"),'cold');
  assert.equal(category("F-F-F-F-F-R2-RAI-F"),'three');
});
