import assert from 'node:assert/strict';
import test from 'node:test';
import {shortFinal} from './study/content/final/short-final.js';
import nodes from './study/data.js';
const values=(key,i)=>shortFinal.find(l=>l.id===key).sections[i].chart.rows.map(([,x])=>x);
test('same FT risk but moving BTN sizing split',()=>{
  assert.deepEqual(values('ft-size',0),[40.8,24.3,10.7,8.6,15.9,25.8]);
  assert.deepEqual(values('ft-size',1),[100,21.8,0,100,100,0]);
});
test('A9o and ATo move across BB defense boundaries at distinct depths',()=>{
  assert.deepEqual(values('ft-catch',0),[100,0,0,100,100,0]);
  assert.deepEqual(values('ft-catch',1),[30.6,11.5]);
});
test('ATo removes an ace before counting both BTN jams and a 10bb win includes the dead chips',()=>{
  const [atTwenty,atTen]=shortFinal.find(l=>l.id==='ft-catch').sections;
  const btn=nodes['t17257-BTN'],bb=nodes['t17311-BB-BTN-jam'];
  const jam=btn.actions.findIndex(a=>a.jam);
  const combos=(h,kickers)=>+(3*kickers*btn.hands[h].freq[jam]).toFixed(2);
  const amounts=Array.from(atTwenty.paragraphs.at(-1).matchAll(/(\d+\.\d+) 組/g),m=>+m[1]);
  assert.deepEqual(amounts,[combos('A9s',1),combos('AJo',3)]);
  const win=atTen.paragraphs.find(p=>p.includes('66')).match(/贏.{0,8}?(\d+\.\d+)bb/);
  assert.equal(+win?.[1],bb.pot+bb.stacks[7]-1);
});
test('20bb BB vs R2 is compared with same-depth chip EV at identical stacks',()=>{
  assert.deepEqual(values('ft-resteal',0),[80,0,79.4]);
  assert.deepEqual(values('ft-resteal',1),[100,0,0,81.8]);
  assert.deepEqual(nodes['c20-BB-BTN'].stacks,nodes['t17257-BB-BTN'].stacks);
});
test('5bb polar raise and its continuation are separate strategies',()=>{
  assert.deepEqual(values('ft-five',0),[42.2,4.2,98.3,100]);
  assert.deepEqual(values('ft-five',1),[0,0,100,100]);
});
test('SB can eliminate BTN, BB cannot, pressure direction follows hero',()=>{
  assert.deepEqual(values('ft-between',0),[11.74,9.27,8.79,9.96]);
  assert.deepEqual(values('ft-between',1),[10.7,2.9,8.5]);
  assert.deepEqual(nodes['s17687-BTN'].stacks,nodes['t17687-BTN'].stacks);
});
test('every short stack example links to its starting hand and decisions',()=>{
  for(const l of shortFinal){
    for(const id of l.nodeIds)assert.ok(nodes[id],id);
    assert.ok(nodes[l.nodeIds[0]].hands[l.focus]);
  }
});

test('the 20bb single-size baseline confirms the TT, 66 and A5s signs at exactly two blinds',()=>{
  const single=nodes['ft-7927-BTN-BB-R2'],bb=nodes['t17257-BB-BTN'];
  assert.deepEqual(single.line,bb.line);
  assert.deepEqual(single.stacks,bb.stacks);
  assert.equal(single.pot,bb.pot);
  assert.deepEqual(single.actions.map(a=>a.code),['F','C','R6','RAI']);
  assert.deepEqual(values('ft-resteal',4),[1.22177,.78284,-.05172]);
  assert.deepEqual(values('ft-resteal',5),[.00074,-.04232,.00223]);
});
test('the 17bb blind calls more hands than the 20bb one but has a lower pair fraction against deuces',()=>{
  assert.deepEqual(values('ft-between',4),[7.35,9.45,36.08,37.61]);
  assert.deepEqual(values('ft-between',5),[46.67,41.5]);
  assert.equal(nodes['t17687-BTN'].hands['22'].freq[0],1);
  assert.equal(nodes['t17687-BB-BTN-jam'].depth,17);
  assert.equal(nodes['t17257-BB-BTN-jam'].depth,20);
});

test('98s blocks two blinds independently and the legal joint deal gives a different fold rate',()=>{
  assert.deepEqual(values('ft-size',4),[91.78,94.78,94.78]);
  assert.deepEqual(values('ft-size',5),[84.91,84.46,84.28]);
  assert.deepEqual(values('ft-size',6),[.00781,-.01912,-.03022]);
  const [sb,bb]=['ft-17468-BTN-SB-R15','t17468-BB-BTN-jam'].map(id=>nodes[id]);
  assert.deepEqual(sb.stacks,bb.stacks);
  assert.equal(bb.line[0],sb.line[0]+'-F');
  assert.notEqual(values('ft-size',5)[0],+(100*(1-91.78/1225)*(1-99.42/1225)).toFixed(2));
});
test('short-stack calls change with the blind, even though all stack sizes match',()=>{
  assert.deepEqual(values('ft-catch',3),[33.45,40.84,30.81,11.51]);
  assert.deepEqual(values('ft-catch',4),[99.96,57.7,100,0]);
  assert.deepEqual(values('ft-catch',5),[0,100,56.47,100,15.97,100]);
  assert.deepEqual(values('ft-catch',6),[-.33369,.04125,.00164,.24617,.00021,.2013]);
});
test('when nobody calls first, adapting the same two blinds to the same open is still different',()=>{
  assert.deepEqual(values('ft-resteal',6),[0,57.7,95.26,.2,99.84,0]);
  assert.deepEqual(values('ft-resteal',7),[.00772,-.03199,.00932,-.0108]);
  assert.deepEqual(values('ft-five',4),[0,42.22,99.97,0]);
  assert.deepEqual(values('ft-five',5),[-.01363,.00588,.00635,.05138]);
  for(const [table,stack]of [[17311,10],[17468,15],[17257,20]]){
    for(const jam of [true,false]){
      const sb=nodes['ft-'+table+'-BTN-SB-R'+(jam?stack:2)],bb=nodes['t'+table+'-BB-BTN'+(jam?'-jam':'')];
      assert.deepEqual(sb.stacks,bb.stacks);
      assert.equal(sb.actor,'SB');
      assert.equal(bb.line[0],sb.line[0]+'-F');
      assert.deepEqual(sb.stacks,Array(8).fill(stack));
    }
  }
});
