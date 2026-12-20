import test from 'node:test';
import assert from 'node:assert/strict';
import nodes,{studySources} from './study/data.js';
import additions from './study/final-actions.json' with {type:'json'};
import {strategyTables} from './study/strategy-panel.js';

test('FT publishes each full decision once and preserves the older IDs it extends',()=>{
  assert.equal(studySources.filter(s=>s===additions).length,1);
  const original=studySources.filter(s=>s!==additions);
  const paths=new Set();
  for(const [id,n] of Object.entries(nodes)){
    if(n.board)continue;
    const route=JSON.stringify([n.gametype,n.stacks,n.line]);
    if(!Object.hasOwn(additions,id)){paths.add(route);continue;}
    assert.equal(nodes[id],additions[id],id);
    assert.ok(!original.some(s=>Object.hasOwn(s,id)),id);
    assert.equal(Object.keys(n.hands).length,169,id);
    if(n.parent){
      const p=nodes[n.parent];
      assert.equal(p.gametype,n.gametype,id);
      assert.deepEqual(p.stacks,n.stacks,id);
    }
  }
  for(const [id,n] of Object.entries(additions)){
    const route=JSON.stringify([n.gametype,n.stacks,n.line]);
    assert.ok(!paths.has(route),id);
    paths.add(route);
  }
  assert.equal(nodes['ft-17636-HJ-CO-R2'].parent,'t17636-HJ');
  assert.equal(nodes['fu-8026-BTN-R15-SB'].parent,'s17636-BTN');
  assert.equal(nodes['fu-8026-CO-R20-BTN'].parent,'s17636-CO');
  assert.equal(nodes['fu-8026-CO-R20-SB'].parent,'fu-8026-CO-R20-BTN');
  const legacy=strategyTables().find(t=>t.id==='t1382');
  assert.equal(legacy.lines['BB-limp'],'t1382-BB-limp');
  assert.equal(Object.keys(nodes[legacy.lines['BB-limp']].hands).length,169);
  assert.equal(nodes[legacy.lines['BB-limp']].hands['72o'].reach,11.9436);
});
