import test from 'node:test';
import assert from 'node:assert/strict';
import {blindContinuations} from './study/content/preflop/blind-continuations.js';
import nodes from './study/data.js';

const values=(id,i)=>blindContinuations.find(l=>l.id===id).sections[i].chart.rows.map(([,v])=>v);

test('each blind lesson opens on the correct live action with the featured hand',()=>{
  const targets=[
    ['JJ',25,'C-R3'],['66',40,'C-R3.5'],['87s',60,'C-R3.5-R10-R19'],
    ['AQo',80,'R4-R12-R26-RAI'],['KJo',40,'R3.5-R9'],['K6s',100,'C-R3.5-R11-R25']
  ];
  assert.deepEqual(blindContinuations.map(l=>{
    const n=nodes[l.nodeIds[0]];
    assert.ok(n.hands[l.focus].reach>0,l.id);
    for(const id of l.nodeIds){
      const x=nodes[id];
      assert.equal(x.mode,'ChipEV',id);
      assert.equal(x.street,'preflop',id);
      assert.ok(x.line[0].startsWith('F-F-F-F-F-F-'),id);
      assert.ok(x.stacks.every(stack=>stack===x.depth),id);
    }
    for(const {chart} of l.sections){
      assert.ok(chart.insight&&chart.rows.every(([label,v])=>label&&Number.isFinite(v)),l.id);
      if(Array.isArray(chart.colors))assert.equal(chart.colors.length,chart.rows.length,l.id);
    }
    return [l.focus,n.depth,n.line[0].split('-').slice(6).join('-')];
  }),targets);
});

test('25bb separates the optional small raise from the jam versus call comparison',()=>{
  assert.deepEqual(values('blind-jacks',0),[5.298,5.456,5.216]);
  assert.deepEqual(values('blind-jacks',1),[1.399,-.316]);
  assert.deepEqual(values('blind-jacks',2),[.165,-.232,.274,.041]);
  assert.deepEqual(values('blind-jacks',3),[31.7,51.1,62.3]);
});

test('the alternative to shoving changes from a small raise to a call, and combos include the prior limp',()=>{
  assert.deepEqual(values('blind-middle-pairs',1),[.002,-.174,-.361,-1.102,-2.006]);
  assert.deepEqual(values('blind-middle-pairs',2),[3.72,4.06,4.96,3.32,0]);
  assert.deepEqual(values('blind-middle-pairs',3),[-.002,-.003,-.002,-.001,-.9]);
});

test('suited connectors distinguish a playable 4-bet from calling off the stack',()=>{
  assert.deepEqual(values('blind-connectors',0),[.4,4.1,8.2]);
  assert.deepEqual(values('blind-connectors',1),[1.132,-5.068,.376,-5.819]);
  assert.deepEqual(values('blind-connectors',2),[-8.692,-9.502,-24.849]);
  assert.deepEqual(values('blind-connectors',3),[.582,1.332]);
});

test('AQo showdown shares include the ante, with 54 and 73bb still to call',()=>{
  assert.deepEqual(values('blind-ace-queen',0),[33.54,35.47,36.32,35.67]);
  assert.deepEqual(values('blind-ace-queen',1),[5.985,3.11,-1.298]);
  assert.deepEqual(values('blind-ace-queen',2),[7.1,4.46,0]);
  assert.deepEqual(values('blind-ace-queen',3),[3.609,3.609,3.387]);
});

test('KJo has the same tiny 4-bet weight at both depths but a different price on the final call',()=>{
  assert.deepEqual(values('blind-seventeen',0),[7.68,.12,5.59,.12]);
  assert.deepEqual(values('blind-seventeen',1),[28.4,30.22,32.67,31.59]);
  assert.deepEqual(values('blind-seventeen',2),[.226,-.063,.128,-.006]);
  assert.deepEqual(values('blind-seventeen',3),[0,74.1]);
});

test('after a 42bb 5-bet the 58bb call closes action, unlike the earlier 25bb decision',()=>{
  assert.deepEqual(values('blind-forty-two',0),[.188,.191,-2.501]);
  assert.deepEqual(values('blind-forty-two',1),[39.7,14.4,45.9]);
  assert.deepEqual(values('blind-forty-two',2),[28.86,24.79,24.29,27.47,32.62]);
  assert.deepEqual(values('blind-forty-two',3),[.092,.108,.084,.12,.36]);
  const last=nodes['br-c100-SB-C-R3.5-R11-R25-R42-RAI'];
  assert.deepEqual(['K6s','KQo','AJo','AQs'].map(h=>last.hands[h].freq),[[1,0],[1,0],[1,0],[0,1]]);
});
