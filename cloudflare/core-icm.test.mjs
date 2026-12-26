import assert from 'node:assert/strict';
import test from 'node:test';
import topics from '../src/training/daily_topics.json' with {type:'json'};
import {icmCourse as course} from './study/content/core/core-icm.js';
import nodes from './study/data.js';
import tables from './study/icm.json' with {type:'json'};
import {opposition} from './study/opposition.js';
import {focusHand} from './study/learning.js';

function values(topic,metric){
  const lesson=course.find(l=>l.topic==='icm_'+topic);
  const matches=lesson.sections.filter(s=>s.chart?.label.includes(metric));
  assert.equal(matches.length,1,topic+' · '+metric);
  return matches[0].chart.rows.map(([,v])=>v);
}

test('ICM foundations match the asymmetric late-bubble drills, including the two different RFI averages',()=>{
  const ids=Object.keys(topics.preflop).filter(k=>k.startsWith('icm_'));
  assert.deepEqual(course.map(l=>l.topic).sort(),ids.sort());
  for(const l of course){
    const n=nodes[l.nodeIds[0]];
    assert.equal(n.gametype,'MTTGeneral_ICM8m1000PTBUBBLE152PT');
    assert.ok(new Set(n.stacks).size>1);
    assert.ok(n.hands[l.focus]?.reach>0);
    for(const id of l.nodeIds){
      assert.ok(focusHand(l,nodes[id].hands),'The evidence for '+l.topic+' must cover a named hand at '+id);
    }
    const mean=n.stacks.reduce((s,v)=>s+v,0)/8;
    if(l.topic==='icm_short_rfi')assert.equal(mean,20);
    else if(l.topic==='icm_rfi')assert.ok([30,40].includes(mean));
    else assert.ok([20,30,40].includes(mean));
  }
});

test('an unopened Q9o reverses by seat when the same table switches to ICM',()=>{
  for(const seat of ['HJ','CO']){
    const chip=nodes['s17657-'+seat],icm=nodes['t11617-'+seat];
    assert.deepEqual(chip.stacks,icm.stacks);
    for(const n of [chip,icm]){
      const i=n.actions.findIndex(a=>a.code==='R2');
      const hand=n.hands.Q9o;
      const opens=(seat==='HJ')===(n.mode==='ICM');
      assert.equal(hand.freq[i],Number(opens));
      assert.equal(hand.ev[i]>0,opens);
    }
  }
  const table=tables.find(t=>t.id==='t11617');
  assert.equal(+table.bf[4*8+7].toFixed(2),1.85);
  assert.ok(nodes['t11617-BB-HJ'].actions[0].freq>nodes['t11617-BB-CO'].actions[0].freq);
  assert.ok(nodes['t11617-BB-CO'].hands.QJo.freq[1]>.7);
  assert.ok(nodes['t11617-HJ'].hands.K5o.ev[1]<0);
  assert.deepEqual(values('rfi','全範圍開到 2bb'),[29.2,38.9,35.2,19.9]);
  assert.deepEqual(values('rfi','風險溢價'),
    [[3,7],[7,3],[4,7],[7,4]].map(([i,j])=>+(table.rp[i*8+j]*100).toFixed(1)));
});

test('BB has a profitable flat but separate fold and call boundaries versus the same BTN opening all-in',()=>{
  const bb=nodes['t11601-BB-BTN'],jam=nodes['t11601-BB-BTN-jam'];
  assert.equal(jam.parent,bb.parent);
  assert.equal(bb.pot,4.5);
  assert.equal(jam.pot,17.5);
  assert.equal(jam.stacks[7],15);
  assert.equal(bb.actions[1].code,'C');
  assert.equal(jam.actions[1].code,'C');
  assert.equal(bb.hands['77'].freq[1],1);
  const hands=['77','88'];
  const estimate=hands.map(h=>opposition(nodes[jam.parent],h).find(g=>g.code==='R15').eq);
  assert.deepEqual(estimate.map(x=>+(100*x).toFixed(1)),[63.7,66]);
  assert.deepEqual(values('bb','籌碼門檻'),[44.4,63.7,66]);
  assert.deepEqual(hands.map(h=>Math.sign(jam.hands[h].ev[1])),[-1,1]);
  assert.deepEqual(hands.map(h=>jam.hands[h].freq[1]),[0,1]);
  assert.ok(bb.hands['44'].ev[3]>bb.hands['44'].ev[1]);
  assert.ok(bb.hands['66'].ev[3]<bb.hands['66'].ev[1]);
});

test('BTN can 4bet with A9o against a small 3bet yet fold facing a shove, keeping AA in the flat',()=>{
  const small=nodes['t11601-BTN-BB3'],jam=nodes['t11601-BTN-BB3-jam'];
  assert.equal(small.parent,jam.parent);
  assert.deepEqual(small.actions.map(a=>a.code),['F','C','R15']);
  assert.deepEqual(jam.actions.map(a=>a.code),['F','C']);
  assert.ok(small.hands.A9o.freq[2]>.9&&small.hands.A9o.ev[2]>small.hands.A9o.ev[1]);
  assert.ok(jam.hands.A9o.freq[0]===1&&jam.hands.A9o.ev[1]<0);
  assert.ok(small.hands.AA.freq[1]===1&&small.hands.AA.ev[1]>small.hands.AA.ev[2]);
  const groups=opposition(nodes[small.parent],'A9o');
  assert.deepEqual(groups.slice(-2).map(g=>+(100*g.eq).toFixed(1)),[52.5,44.8]);
  assert.deepEqual(values('threebet','兩段範圍'),[52.5,44.8]);
});

test('the same A5s at BB raises a limp but calls a 4bb open',()=>{
  const sb=nodes['t11617-SB'],limp=nodes['t11617-BB-limp'],four=nodes['t11617-BB-SB'];
  assert.equal(limp.actions[1].code,'R3');
  assert.equal(limp.hands.A5s.freq[1],1);
  assert.equal(four.line[0].split('-').at(-1),'R4');
  assert.equal(four.actions[1].code,'C');
  assert.equal(four.hands.A5s.freq[1],1);
  assert.ok(sb.hands.AA.freq[1]>.8&&sb.hands.KK.freq[2]>.8);
  for(const h of ['AA','KK'])assert.ok(Math.abs(sb.hands[h].ev[1]-sb.hands[h].ev[2])<.001);
  assert.deepEqual(values('bvb_preflop','先 limp 的比例'),[76.2,84.7,18.8]);
});

test('short RFI distinguishes the two blind stacks, the BB call and the BTN jam frequency',()=>{
  const btn=nodes['ai20-BTN'],bb=nodes['ai20-BB-jam'];
  assert.deepEqual(btn.stacks.slice(-3),[12,14,4]);
  assert.deepEqual(btn.stacks,nodes['as20-BTN'].stacks);
  assert.equal(bb.pot,14.5);
  assert.equal(bb.line[0],'F-F-F-F-F-R12-F');
  assert.equal(bb.pot-(btn.depth-bb.depth)+(bb.depth-1),9.5);
  assert.deepEqual(values('short_rfi','BB 跟注全下'),[80.1,22]);
  assert.deepEqual(values('short_rfi','整個起手範圍'),[12.6,18.2,27.1,26.5]);
  assert.equal(bb.hands.JTs.freq[1],0);
  assert.deepEqual(nodes['ai20-SB-jam'].hands.JTs.freq,[1,0]);
  assert.equal(nodes['ai20-SB-open'].hands.JTs.freq.at(-1),1);
  assert.equal(nodes['ai20-BB-open'].hands.JTs.freq[1],1);
  assert.ok(nodes['as20-BB-jam'].hands.JTs.freq[1]===1);
  for(const hand of ['44','98s','ATo']){
    assert.ok(btn.hands[hand].ev[2]>btn.hands[hand].ev[1]);
    assert.equal(btn.hands[hand].freq[2],1);
  }
  assert.ok(btn.hands.ATs.ev[1]>btn.hands.ATs.ev[2]);
});

test('the button continues less often at the bubble yet reraises more often, with suited AJ kept in flats',()=>{
  const chip=nodes['as30-BTN'],icm=nodes['ai30-BTN'];
  assert.deepEqual(chip.line,icm.line);
  assert.equal(chip.actor,'BTN');
  assert.equal(icm.actor,'BTN');
  assert.ok(chip.actions[0].freq<icm.actions[0].freq);
  assert.deepEqual(values('open','BTN 各用多少'),[18.8,2.4,7.2,13]);
  assert.deepEqual(icm.actions.map(a=>a.code),['F','C','R4.5','R32']);
  assert.equal(icm.hands.AJs.freq[1],1);
  assert.equal(icm.hands.AJo.freq[2],.9998);
  assert.ok(icm.hands.AJs.ev[1]>icm.hands.AJs.ev[2]);
  assert.ok(icm.hands.AJo.ev[1]<icm.hands.AJo.ev[2]);
});

test('overcalling changes how often SB shoves without much movement in total raises',()=>{
  const noFlat=nodes['ai30-SB'],flat=nodes['ai30-SB-sq'];
  assert.equal(noFlat.line[0],'F-F-F-F-R2-F');
  assert.equal(flat.line[0],'F-F-F-F-R2-C');
  assert.equal(flat.pot-noFlat.pot,2);
  assert.deepEqual(values('squeeze','SB 全範圍'),[14.9,8.5,0.8,7.3]);
  const total=n=>n.actions[2].freq+n.actions[3].freq;
  assert.ok(Math.abs(total(flat)-total(noFlat))<.002);
  assert.equal(noFlat.hands.JTs.freq[1],1);
  assert.ok(flat.hands.JTs.freq[3]>.99&&flat.hands.JTs.ev[3]>flat.hands.JTs.ev[1]);
  assert.ok(flat.hands.A9o.freq[0]>.99&&noFlat.hands.A9o.freq[2]>.98);
  assert.equal(nodes['ai30-CO-sq'].hands['99'].freq[2],.9999);
});

test('SB squeezing after a BTN flat: the most frequent action with 66 has lower reported EV',()=>{
  const sq=nodes['ai30-SB-sq'],pair=sq.hands['66'];
  assert.deepEqual(sq.actions.map(a=>a.code),['F','C','R7','R34']);
  assert.deepEqual(values('open','直接推 34bb'),[89.29,73.7,28.89,.03]);
  assert.ok(pair.freq[3]>pair.freq[1]);
  assert.equal(+(pair.ev[3]-pair.ev[1]).toFixed(5),-.01201);
  for(const id of ['ai30-CO-sq-jam','ai30-BTN-sq-jam']){
    assert.ok(course.find(l=>l.topic==='icm_open').nodeIds.includes(id));
    assert.equal(nodes[id].hands['88'].freq[0],1);
  }
});

test('the BB calls less often facing a button 4bet when A9o is removed',()=>{
  const hands=nodes['ai15-4bet'].hands;
  assert.deepEqual([hands.AA.freq[1],hands.K5o.freq[1]],[1,0]);
  const call=opposition(nodes['ai15-4bet'],'A9o').find(g=>g.code==='C');
  assert.ok(call.share<call.baseShare);
  assert.deepEqual([call.baseShare,call.share,call.eq].map(x=>+(x*100).toFixed(1)),[33.7,30.2,22.8]);
  assert.deepEqual(values('threebet','估計跟注率'),[33.7,30.2]);
});

test('BvB follows the exact portion of A5s reaching each SB counter-raise',()=>{
  const limped=nodes['ai30-limp-iso'],raised=nodes['ai30-raise-3bet'];
  assert.equal(limped.line[0],'F-F-F-F-F-F-C-R3');
  assert.equal(raised.line[0],'F-F-F-F-F-F-R4-R9');
  assert.deepEqual([limped.hands.A5s.freq[1],raised.hands.A5s.freq[3]],[1,.9999]);
  assert.equal(limped.hands.AA.freq[2],1);
  assert.equal(raised.hands.AA.freq[3],0);
  assert.equal(limped.hands['96o'].freq[0],1);
  assert.equal(limped.hands.K5o.freq[1],.9998);
  assert.deepEqual(values('bvb_preflop','四組 A5s'),[3,1]);
});

test('squeeze equity is against each remaining caller range separately, not the original BTN flat',()=>{
  const co=nodes['ai30-CO-sq-jam'],btn=nodes['ai30-BTN-sq-jam'];
  assert.equal(co.line[0],'F-F-F-F-R2-C-R34-F');
  assert.equal(btn.line[0],co.line[0]+'-F');
  assert.equal(btn.hands.AJs.freq[0],1);
  assert.equal(btn.hands.AQs.freq[1],1);
  const estimates=n=>['A9o','JTs'].map(h=>+(100*opposition(n,h).find(g=>g.code==='C').eq).toFixed(1));
  assert.deepEqual(estimates(nodes['ai30-BTN']),[40.5,39.3]);
  assert.deepEqual([...estimates(co),...estimates(btn)],[25.7,32.1,26.7,38.7]);
  assert.deepEqual(values('squeeze','分別對兩家'),[25.7,32.1,26.7,38.7]);
});
