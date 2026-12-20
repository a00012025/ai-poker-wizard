import test from 'node:test';
import assert from 'node:assert/strict';
import nodes from './study/data.js';
import {census,category} from './study/coverage.js';
import {about} from './study/browse.js';

test("count decisions once even when surfaced through different courses",()=>{
  const n=Object.values(nodes).filter(x=>!x.board);
  assert.equal(n.length,new Set(n.map(x=>x.url)).size);
  const totals=census([...n,n[0]]);
  assert.equal(totals.total,n.length);
  const fields=mode=>Object.keys(nodes).filter(k=>/^f[0-9]+-[A-Z+1]+$/.test(k)&&nodes[k].mode===mode).length;
  // Each 12bb BTN line now continues through the SB after the button folds.
  assert.equal(totals.rows.first.ChipEV,147+7+fields('ChipEV')+Object.keys(nodes).filter(k=>/^s[0-9]+-[A-Z+1]+$/.test(k)).length);
  assert.equal(totals.rows.first.ICM,28+7+fields('ICM')+Object.keys(nodes).filter(k=>/^t[0-9]+-[A-Z+1]+$/.test(k)).length);
  const bountyStarts=n.filter(v=>v.mode==='PKO'&&v.parent==null&&v.actor==='UTG');
  assert.ok(bountyStarts.length>=3);
  assert.equal(totals.rows.first.PKO,7+fields('PKO')+Object.keys(nodes).filter(k=>/^k[0-9]+-[A-Z+1]+$/.test(k)).length);
  assert.equal(Object.values(totals.rows).flatMap(row=>Object.values(row)).reduce((a,b)=>a+b),n.length);
});
test('the scope distinguishes complete opening books from partially sampled branches',()=>{
  const text=about();
  assert.match(text,/Multi Size[^。]*21/);
  assert.match(text,/Single Size[^。]*17/);
  assert.ok(text.includes('200bb'));
});

test('separate blind war, cold action, overcall, and regular 3bet response',()=>{
  assert.equal(category("F-F-F-F-F-F-C-R3"),'blind');
  assert.equal(category("F-F-F-F-F-RAI-C"),'multi');
  assert.equal(category("F-F-F-F-F-R2-RAI"),'cold');
  assert.equal(category("F-F-F-F-F-R2-RAI-F"),'three');
});

test('ICM and bounty final tables can be studied separately on the same seating plan',()=>{
  for(const [id,pair] of [['k17128-BTN','t17636-BTN'],['k17138-BTN','t17657-BTN']]){
    const n=nodes[id];
    assert.equal(n?.mode,'PKO',id);
    assert.deepEqual(n.stacks,nodes[pair].stacks);
    assert.deepEqual(n.line,nodes[pair].line);
    assert.equal(n.stage,'FT');
    assert.ok(n.bounties.every(x=>x>0));
  }
});
