import test from 'node:test';
import assert from 'node:assert/strict';
import nodes,{studySources} from './study/data.js';
import {census,category} from './study/coverage.js';
import {about} from './study/browse.js';
import {depths} from './study/opening-book.js';

test("count decisions once even when surfaced through different courses",()=>{
  const n=studySources.flatMap(source=>Object.values(source).filter(x=>!x.board));
  const published=Object.values(nodes);
  assert.equal(n.length,published.filter(x=>!x.board).length);
  assert.equal(n.length,new Set(n.map(x=>x.url)).size);
  const totals=census([...published,n[0],{...n[0]}]);
  assert.equal(totals.total,n.length);
  // Seat and prior folds identify an unopened pot even when a table has
  // multiple sources (e.g. the SB after a 12bb button folds) or a new ID.
  const first={ChipEV:0,ICM:0,PKO:0};
  for(const {line,actor,positions,mode} of n){
    const seat=positions.indexOf(actor);
    assert.ok(seat>=0,actor);
    if(actor!=='BB'&&line[0]===Array(seat).fill('F').join('-'))first[mode]++;
  }
  assert.deepEqual(totals.rows.first,first);
  const bountyStarts=n.filter(v=>v.mode==='PKO'&&v.parent==null&&v.actor==='UTG');
  assert.ok(bountyStarts.length>=3);
  assert.equal(Object.values(totals.rows).flatMap(row=>Object.values(row)).reduce((a,b)=>a+b),n.length);
});

test('published opening links still cover all seven seats, including the 200-player final tables',()=>{
  const books={
    ChipEV:[...depths.map(depth=>'c'+depth),'as20'],
    ICM:['i25','i25a','i15','ift','ai20','ft-18776','ft-19254'],
    PKO:['p25']
  };
  for(const [mode,roots] of Object.entries(books)){
    for(const root of roots){
      for(const seat of ['UTG','UTG+1','LJ','HJ','CO','BTN','SB']){
        const id=seat==='SB'&&['as20','ai20'].includes(root)?'br-'+root+'-BTN-F':root+'-'+seat;
        const n=nodes[id];
        assert.equal(n?.actor,seat,id);
        assert.equal(n.mode,mode,id);
        assert.equal(category(n.line[0]),'first',id);
      }
    }
  }
});
test('the scope distinguishes complete opening books from partially sampled branches',()=>{
  const text=about();
  assert.match(text,/Multi Size[^。]*21/);
  assert.match(text,/Single Size 共 23 個深度（11 到 200bb）/);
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
