import test from 'node:test';
import assert from 'node:assert/strict';
import nodes from './study/data.js';
import {blindLessons} from './study/content/core/blind-lessons.js';

const lesson=slug=>blindLessons.find(l=>l.id==='core-bvb-'+slug);
const values=(slug,index)=>lesson(slug).sections[index].chart.rows.map(([,v])=>v);

test('Blind examples use reachable hands in the intended equal-stack ChipEV tree',()=>{
  for(const l of blindLessons){
    assert.equal(l.topic,'bvb_preflop');
    assert.ok(l.aim&&l.focus&&l.nodeIds.length,l.id);
    for(const id of l.nodeIds){
      const node=nodes[id], hand=l.focusByNode?.[id]??l.focus;
      assert.equal(node?.gametype,'MTTGeneral',id);
      assert.equal(node?.mode,'ChipEV',id);
      assert.ok(!node.board&&node.stacks.every(s=>s===node.depth),id);
      assert.ok(node.line[0].startsWith('F-F-F-F-F-F')&&['SB','BB'].includes(node.actor),id);
      assert.ok(node.hands[hand]?.reach>0,[id,hand].join(' '));
    }
    for(const {chart,paragraphs} of l.sections){
      assert.ok(Object.getOwnPropertyDescriptor(chart,'rows')?.get,l.id);
      assert.ok(chart.insight&&paragraphs[chart.after],l.id);
      assert.ok(chart.rows.length>=2&&chart.rows.length<=5,chart.label);
      assert.ok(chart.rows.every(([k,v])=>k&&Number.isFinite(v)),chart.label);
      if(Array.isArray(chart.colors))assert.equal(chart.colors.length,chart.rows.length);
    }
  }
});

test('First in, facing a shove and comparing a shove with a limp have distinct denominators',()=>{
  assert.deepEqual(values('tree',0),[79.23,59.2,27.51,10.16,.16]);
  assert.deepEqual(values('odds',1),[.686,.272,-.05,-.353]);
  assert.deepEqual(values('ace',1),[.067,-.053,.018,-.173]);
});

test('BB pays no more to check and SB must still decide when the size changes',()=>{
  assert.deepEqual(values('isolate',1),[.241,.074,-.162,-.394]);
  assert.deepEqual(values('limp-back',3),[-.323,.309,-.175,.453]);
  assert.deepEqual(values('reopen',1),[.795,-1.314,1.119,-.992]);
});

test('QTo faces two non-all-in limp raises before SB can shove over the 25bb raise',()=>{
  const {title,nodeIds}=lesson('reopen');
  const r='bc80-C-R3.5-R11',other='bc80-C-R3.5-R18',jam=r+'-R25-RAI';
  for(const id of [r,other,jam])assert.ok(nodeIds.includes(id));
  assert.equal(nodes[r].hands.QTo.freq[nodes[r].actions.findIndex(a=>a.code==='R25')],.9863);
  for(const id of [r,other])assert.equal(nodes[id].actions.find(a=>a.code==='C').jam,false);
  assert.equal(nodes[other].hands.QTo.freq[0],1);
  assert.equal(nodes[jam].actions.find(a=>a.code==='C').jam,true);
  assert.doesNotMatch(title,/跟注全下/);
});

test('14bb Q2o can fold, call or raise to six at break-even, but shoving loses EV',()=>{
  assert.deepEqual(values('limp-back',1),[38.5,29,32.5,0]);
  assert.deepEqual(nodes['bc14-C-R2.5'].hands.Q2o.ev,[0,0,0,-.018]);
  assert.deepEqual(values('limp-back',2),[51.99,17.25,30.76]);
});

test('A shove and a small re-raise take different hands even within a single depth',()=>{
  assert.deepEqual(values('three-bet',1),[83.5,41,0,0]);
  assert.deepEqual(values('four-bet',1),[.27,.271,.142]);
  assert.deepEqual(values('same-price',1),[.204,-.8]);
});

test('Card removal and prior actions change the weight of offsuit aces in two 20bb shoves',()=>{
  // Before card removal BB has all 48 offsuit AT–AK, JTo removes 3 AT and 3 AJ.
  // A limp-jam can contain only the fraction of each class that first completed.
  assert.deepEqual(values('same-price',0),[.72,.42]);
  assert.deepEqual(values('same-price',2),[24.69,41.05,48.24,1.04]);
  assert.deepEqual(values('ace',0),[31.55,29.83,29.83]);
});

test('The blind course covers the short transition at 9bb and the deep 60bb tree',()=>{
  assert.deepEqual(values('tree',2),[-.021,-.007,.001,.051,.089]);
  assert.deepEqual(values('four-bet',4),[.005,-.744,.018,-1.05]);
});
