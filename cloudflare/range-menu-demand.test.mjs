import assert from 'node:assert/strict';
import test from 'node:test';
import nodes from './study/data.js';
import {installDemand} from './study/on-demand.js';
import {buildPreflopIndex,preflopIndex} from './study/preflop-index.js';

test('a heads-up pair needs no third-seat validation and the later fold still has an exact return path',()=>{
  const bb='cold-11617-sq-BB',co='ai30-CO-sq';
  let checked=0;
  const index=buildPreflopIndex({
    pair:nodes['c30-BB-BTN'],
    [bb]:{...nodes[bb],get stage(){checked++;return nodes[bb].stage;}},
    [co]:nodes[co],
  });
  assert.deepEqual(index.pairIds(30,'BTN','BB','2'),['pair']);
  assert.equal(checked,0);
  assert.equal(index.afterFold.get(bb),co);
  assert.equal(index.beforeFold.get(co),bb);
  const first=checked;
  assert.ok(first>0);
  assert.ok(index.extras.sq.has(bb));
  assert.equal(index.afterFold.get(bb),co);
  assert.equal(checked,first);
});

test('opening #ranges needs no tournament labels from other tabs or the action tree',async t=>{
  const {extras}=preflopIndex;
  // Observe the real tournament data used for menu labels. The opening pair
  // does not depend on any of these tournament stages.
  const seen=new Set();
  const ids=['i25-UTG',...Object.values(extras).flatMap(group=>[...group])];
  for(const id of ids){
    const stage=Object.getOwnPropertyDescriptor(nodes[id],'stage');
    Object.defineProperty(nodes[id],'stage',{get(){seen.add(id);return stage.value;}});
    t.after(()=>Object.defineProperty(nodes[id],'stage',stage));
  }
  const {ranges,pairText}=await import('./study/ranges.js');
  const {extraPreset,drill}=await import('./study/extra.js');
  const {treeText}=await import('./study/journey.js');
  let requested;
  installDemand(ids=>{requested=ids;return new Promise(()=>{});});
  t.after(()=>installDemand(null));
  const view={setAttribute(){}};
  ranges({querySelector:()=>view,querySelectorAll:()=>[]});
  assert.ok(requested.includes('c30-BB-BTN'));
  assert.match(pairText(['pair','30','BTN','BB','2','opener','shove','ATo']),/c30-BB-BTN\/ATo/);
  assert.equal(seen.size,0);

  for(const [kind,group] of Object.entries(extras)){
    for(const id of group)assert.equal(extraPreset(['extra',kind,id,'A5s'])?.id,id);
    assert.equal(seen.size,0);
    const first=[...group][0];
    assert.ok(drill(kind,first).row.label);
    assert.deepEqual(seen,group);
    seen.clear();
    assert.ok(drill(kind,[...group].at(-1)).row.label);
    assert.equal(seen.size,0);
  }
  assert.match(treeText(['tree','i25-BTN','A5s']),/ICM.*25%/);
  assert.ok(seen.has('i25-UTG'));
});

test('following a branch uses the indexed children without scanning unrelated tables again',async t=>{
  const {steps}=await import('./study/journey.js');
  assert.ok(steps('c30-BTN').some(x=>x.id==='c30-BB-BTN'));
  const other=nodes['i25-BTN'];
  const parent=Object.getOwnPropertyDescriptor(other,'parent');
  let read=false;
  Object.defineProperty(other,'parent',{get(){read=true;return parent.value;}});
  t.after(()=>Object.defineProperty(other,'parent',parent));
  assert.ok(steps('c30-BB-BTN').some(x=>x.id==='c30-BTN-7d6c5c'));
  assert.equal(read,false);
});
