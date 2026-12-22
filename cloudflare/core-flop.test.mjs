import test from 'node:test';
import assert from 'node:assert/strict';
import nodes from './study/data.js';
import {flopCourse} from './study/content/core/core-flop.js';
import {coreNotes} from './study/core-notes.js';

const starts = {
  ip_blinds:['BTN','F-F-F-F-F-R2.1-F-C','X'],
  blinds_ip:['BB','F-F-F-F-F-R2.1-F-C',''],
  oop_field:['HJ','F-F-F-R2.1-F-C-F-F',''],
  ip_field:['BTN','F-F-F-R2.1-F-C-F-F','X'],
  bvb:['SB','F-F-F-F-F-F-R3.5-C',''],
  three_ip:['BTN','F-F-F-R2.1-F-R6.3-F-F-C','X'],
  three_oop:['BB','F-F-F-F-F-R2.1-F-R8.2-C','']
};
const values=(topic,i=0)=>flopCourse.find(l=>l.topic===topic).sections.filter(s=>s.chart)[i].chart.rows.map(([,v])=>v);

test('each flop lesson puts the reader in the correct seat and action of the daily spot',()=>{
  assert.deepEqual(flopCourse.map(l=>l.topic),Object.keys(starts));
  for(const lesson of flopCourse){
    const n=nodes[lesson.nodeIds[0]];
    assert.deepEqual([n.actor,...n.line.slice(0,2)],starts[lesson.topic],lesson.topic);
    assert.ok(n.hands[lesson.focus]?.reach>0,lesson.topic);
    for(const id of lesson.nodeIds){
      assert.equal(nodes[id].mode,'ChipEV',id);
      if(nodes[id].board)assert.equal(nodes[id].board.length,6,id);
    }
  }
});

function ev(id,hand,code){
  const n=nodes[id];
  return n.hands[hand].ev[n.actions.findIndex(a=>a.code===code)];
}

test('BTN changes board and distinguishes the vulnerable overpair from AA',()=>{
  assert.deepEqual(values('ip_blinds'),[100,48.5]);
  assert.deepEqual(values('ip_blinds',1),[100,64.5,33]);
  const id='c30-BTN-7d6c5c-X';
  const delta=hand=>ev(id,hand,'R3.15')-ev(id,hand,'X');
  assert.ok(delta('88')>.68 && delta('AA')<-.03);
});

test('87s raises more often conditional on checking, but 98o contributes more combos',()=>{
  assert.deepEqual(values('blinds_ip'),[0,30.3,79.6]);
  const [draw,straight,second]=values('blinds_ip',1);
  assert.ok(draw>94 && straight<25 && second<1);
  const n=nodes['c30-BTN-7d6c5c-XB'];
  assert.equal((draw*n.hands['87s'].reach/100).toFixed(2),'0.37');
  assert.equal((straight*n.hands['98o'].reach/100).toFixed(2),'1.35');
});

test('98o in the checking range is only the part of its original twelve combos that did not lead',()=>{
  const n=nodes['c30-BTN-7d6c5c'];
  const hand=n.hands['98o'];
  const remaining=hand.reach*hand.freq[n.actions.findIndex(a=>a.code==='X')];
  assert.equal(hand.reach,12);
  assert.equal(+remaining.toFixed(3),nodes['c30-BTN-7d6c5c-XB'].hands['98o'].reach);
  assert.ok(coreNotes['core-ip-blinds'][0].includes(remaining.toFixed(2)+' 組'));
});

test('the example of BTN shoving over a small c-bet uses the observed 4.5bb size',()=>{
  const n=nodes['c30-BB3-7d6c5c-B'];
  assert.equal(n.actor,'BTN');
  const size=n.pot-nodes['c30-BB3-7d6c5c'].pot;
  const allIn=n.actions.findIndex(a=>a.jam);
  for(const hand of ['A7o','88'])assert.ok(n.hands[hand].freq[allIn]>.9);
  assert.ok(coreNotes['core-three-oop'][0].includes(size+'bb'));
});

test('three-bettor sizes include jams and distinguish a near tie from a costly shove',()=>{
  const id='c30-BB3-7d6c5c';
  assert.deepEqual(values('three_oop'),[90.8,35.4,0,0]);
  assert.ok(Math.abs(ev(id,'QQ','R8.95')-ev(id,'QQ','RAI'))<.01);
  assert.ok(ev(id,'98s','R1.8')-ev(id,'98s','RAI')>.5);
});

test('HJ checking and BTN stabbing are separate decisions with different retained sets',()=>{
  assert.deepEqual(values('oop_field',1),[35,25.1]);
  assert.deepEqual(values('oop_field',2),[62.3,57.9,89.9,82.6]);
  assert.deepEqual(values('ip_field'),[89.6,25.6,13.4]);
  const btn=nodes['hj-Ad6s2h-X'];
  assert.equal(btn.hands.AA.reach,1.74);
  assert.equal(btn.hands['66'].reach,2.688);
});

test('on A62 the HJ high cards and AK together have a third of the pot, not the equity of the whole range',()=>{
  // Conditional on legal HJ/BTN deals. The third row pools both subsets before normalising.
  assert.deepEqual(values('oop_field'),[88.59,29.89,33.45,50.44]);
});

test('in the BTN 1.35bb stab, a second ace removes half the AJ but none of the QJ',()=>{
  // These rows follow the preflop flat and the chosen bet, not just a count of available cards.
  assert.deepEqual(values('oop_field',4),[2.94,1.47,4.23,4.23]);
});

test('blind-vs-blind contrasts equal pots with reversed initiative and the checked limp branch',()=>{
  const bvb=flopCourse.find(l=>l.topic==='bvb');
  for(const board of ['Ad6s2h','7d6c5c']){
    const sb=bvb.nodeIds.map(id=>nodes[id]).filter(n=>n.actor==='SB'&&n.board===board);
    assert.deepEqual(sb.map(n=>[n.line[0],n.pot]),[
      ['F-F-F-F-F-F-R3.5-C',8],['F-F-F-F-F-F-C-X',3],['F-F-F-F-F-F-C-R3.5-C',8]
    ]);
  }
  assert.deepEqual(values('bvb'),[99.7,54.3,0]);
  assert.deepEqual(values('bvb',1),[35.1,0,21.5]);
});

test('BTN can be the in-position 3-bettor or caller, with different replies to the same flop',()=>{
  const btn=nodes['hj3-Ad6s2h-X'];
  assert.equal(btn.hands.AKs.reach,3);
  assert.equal(nodes['c30-BB3-Ad6s2h-B'].hands.AKs,undefined);
  assert.ok(btn.actions.find(a=>a.code==='R1.5').freq>.69);
  assert.deepEqual(values('three_ip'),[51.2,94.7]);
  assert.deepEqual(values('three_ip',1),[0,90.2]);
});

test('opposite sides of the HJ check use separate preflop weights and check rates',()=>{
  const checked=(topic,index)=>flopCourse.find(l=>l.topic===topic).sections.filter(s=>s.chart)[index]?.chart;
  const hj=checked('oop_field',3),btn=checked('ip_field',1);
  assert.deepEqual(hj?.rows,[['AA',1.87],['AKs',1.77],['AKo',5.21],['KK',5.4],['QJo',9.91]]);
  assert.deepEqual(btn?.rows,[['66',0.28],['AA',1.29],['KK',2.83]]);
  for(const chart of [hj,btn]){
    assert.equal(chart.unit,' 組');
    assert.equal(chart.colors,'call');
  }
  assert.deepEqual(values('ip_field',2),[21.9,60.7,88.6]);
});

test('the 3bet pot separates the BTN response from the BB cost of changing 4.5bb to a jam',()=>{
  const lesson=flopCourse.find(l=>l.topic==='three_oop');
  const [,response,change]=lesson.sections.flatMap(s=>s.chart?[s.chart]:[]);
  assert.deepEqual(response?.rows,[['A7o',93.5],['88',90.2],['55',4.6],['98s',0]]);
  assert.equal(response.colors,'jam');
  assert.deepEqual(change?.rows,[['QQ',0.002],['KK',-0.01],['AA',-0.221],['98s',-0.465]]);
  assert.equal(change.unit,'bb');
});
