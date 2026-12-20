import assert from 'node:assert/strict';
import test from 'node:test';
import nodes from './study/data.js';

// Exercise the labels and links before the remaining tables are available.
// These metadata-only variations live in this isolated test process.
function add(id,source,actor,line,parent,actions){
  const n=nodes[source];
  nodes[id]??={...n,actor,line:[line,'',''],parent,actions:actions||n.actions,depth:n.stacks[n.positions.indexOf(actor)]};
}
for(const seat of ['SB','CO']){
  const n=nodes['c30-'+seat];
  nodes['f7979-'+seat]??={...n,gametype:'MTTGeneral_8m'};
}
const utg='R2-F-F-F-F-F-R10';
for(const [id,root] of [[11601,'t11601-UTG'],[11969,'k11969-UTG']]){
  const stem='cold-'+id+'-UTG-';
  add(stem+'SB',root,'SB','R2-F-F-F-F-F',root,[{code:'F',freq:.9},{code:'R10',freq:.1,jam:true}]);
  add(stem+'BB',root,'BB',utg,stem+'SB');
  add(stem+'back',root,'UTG',utg+'-F',stem+'BB');
}
add('cold-11617-sq-BB','ai30-BB-sq','BB','F-F-F-F-R2-C-R7','ai30-SB-sq');
const {baseline,strategyText,strategyTables}=await import('./study/strategy-panel.js');
const {drill,extraText}=await import('./study/extra.js');
const {pairIds,buildPreflopIndex}=await import('./study/preflop-index.js');
const {payoutDecision}=await import('./study/payout-decisions.js');

test('an additional Single 30bb opening cannot redirect the existing ChipEV comparison',()=>{
  const table=id=>strategyTables().find(t=>t.id===id);
  const equal=table('t11564');
  assert.equal(baseline(equal,'CO'),'c30-CO');
  assert.equal(baseline(equal,'SB'),'c30-SB');
  assert.equal(baseline(equal,'BB-CO'),'c30-BB-CO');
  assert.equal(baseline(table('t17468'),'CO'),'f8048-CO'); // only Single at 15bb
  assert.equal(baseline(table('t11617'),'CO'),'s17657-CO');
  assert.match(strategyText(['strategy','t11564','4','7','CO','all','raise']),/spot\/c30-CO\.md/);
  assert.equal(payoutDecision('first','CO','c30'),'c30-CO');
  assert.deepEqual(pairIds(30,'CO','SB','3'),['d30-CO-SB-3']);
});

test('cold callers on identical ICM and PKO stacks do not masquerade as sibling prices',()=>{
  const id='cold-11969-UTG-BB',other='cold-11601-UTG-BB';
  const branch=drill('cold',id);
  assert.deepEqual(branch.lines.map(b=>b.id),[id]);
  assert.equal(branch.change('model','ICM'),other);
  const md=extraText(['extra','cold',id,'AA']);
  assert.ok(!md.includes(other));
  assert.ok(md.includes('spot/cold-11969-UTG-back/AA.md'));
});

test('Single and Multi blind openings with the same stack can be selected independently',()=>{
  const single=drill('b','f7979-SB');
  assert.deepEqual(single.lines.map(x=>x.id),['f7979-SB']);
  assert.equal(single.change('setup','30bb'),'c30-SB');
  assert.equal(drill('b','c30-SB').change('setup',single.row.setup),'f7979-SB');
});

test('a new BB after the squeeze links to the exact older CO reply, not the jam reply',()=>{
  const bb='cold-11617-sq-BB';
  const branch=drill('sq',bb);
  assert.deepEqual(branch.next,['ai30-CO-sq']);
  assert.equal(drill('sq','ai30-CO-sq').parent,bb);
  assert.ok(drill('sq','ai30-SB-sq').next.includes('ai30-CO-sq'));
  assert.match(extraText(['extra','sq',bb,'AA']),/後續取樣[^]*?spot\/ai30-CO-sq\/AA\.md/);
});

test('a fold cannot lead to a different stake, table order or payout model',()=>{
  const bb=nodes['cold-11969-UTG-BB'],reply=nodes['cold-11969-UTG-back'];
  const mismatches={
    otherPrice:{...reply,line:[utg.replace('R10','R9.9')+'-F','','']},
    otherOrder:{...reply,stacks:reply.stacks.toReversed()},
    otherBounty:{...reply,bounties:reply.bounties.with(0,8)},
    missingBounty:{...reply,bounties:[]},
    otherFormat:nodes['cold-11601-UTG-back']
  };
  assert.equal(buildPreflopIndex({bb,...mismatches}).afterFold.has('bb'),false);
  assert.equal(buildPreflopIndex({bb,reply,...mismatches}).afterFold.get('bb'),'reply');
  const forced={...bb,actions:[{code:'F',freq:0},{code:'C',freq:1}]};
  assert.equal(buildPreflopIndex({forced,reply}).afterFold.has('forced'),false);
  for(const missing of [{bounties:reply.bounties.with(2,null)},{stacks:reply.stacks.with(3,null)}]){
    const partial={bb:{...bb,...missing},reply:{...reply,...missing}};
    assert.equal(buildPreflopIndex(partial).afterFold.has('bb'),false);
  }
});
