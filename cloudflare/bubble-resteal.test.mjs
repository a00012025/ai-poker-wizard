import test from 'node:test';
import assert from 'node:assert/strict';
import {bubbleResteal} from './study/content/icm/bubble-resteal.js';
import nodes from './study/data.js';
import {handClass} from './study/hand-classes.js';
import {planReplay} from './study/replay-motion.js';
import {chartColor} from './study/chart-color.js';
import {actionColors} from './study/action-colors.js';

const rows=(id,i)=>bubbleResteal.find(l=>l.id===id).sections[i].chart.rows.map(([,v])=>v);

test('the first replay deals a reachable example to the decision maker on table 11600',()=>{
  for(const l of bubbleResteal){
    const [first]=l.nodeIds,n=nodes[first];
    const seat=planReplay(n).steps.at(-1).seats[l.pressurePreset.hero];
    assert.equal(seat.name,n.actor,l.id);
    assert.equal(handClass(l.holding),l.focus,l.id);
    for(const key of l.nodeIds){
      assert.deepEqual(nodes[key].stacks,[50,18,22,24,16,12,14,4]);
      const hand=l.focusByNode?.[key]??l.focus;
      assert.ok(nodes[key].hands[hand]?.reach>0,l.id+' '+key+' '+hand);
    }
  }
});

test('KQs on the button has more raw equity against the shove but loses prize EV calling it',()=>{
  const id='bubble-resteal-kqs';
  assert.deepEqual(rows(id,0),[.12821,-.12523,.17072,-.3389]);
  assert.deepEqual(rows(id,1),[57.93,58.61,60.78,61.29]);
  assert.deepEqual(rows(id,2),[16.41,5.64,15.58,8.74]);
  assert.deepEqual(rows(id,3),[-.3389,.11316,-.13955,.39546]);
  assert.deepEqual(rows(id,4),[52.03,58.61,59.5,61.29]);
});

test('the button uses A7o more often by weight at 5bb than AJs but keeps suited A7 in its jam',()=>{
  const id='bubble-resteal-seven';
  assert.deepEqual(rows(id,0),[-.09342,-.00084,-.14554]);
  const n=nodes['br-ai20-CO-R2'];
  for(const code of ['C','R12'])assert.equal(n.hands.A7o.freq[n.actions.findIndex(a=>a.code===code)],0);
  assert.match(bubbleResteal.find(l=>l.id===id).sections[0].chart.insight,/A7o[^。]*0%/);
  assert.deepEqual(rows(id,1),[5.8,2.63,2.08,1.77,1.39,1.03]);
  assert.deepEqual(rows(id,2),[26.4,30.5,6.7,12]);
  assert.deepEqual(rows(id,3),[16.41,16.4,2.13]);
  assert.deepEqual(rows(id,4),[-.14554,-.13828,-.09759,.17813,.02404]);
});

test('22 at SB goes from mostly flatting to jamming when CO opens the small size, not the effective all-in',()=>{
  const id='bubble-resteal-deuces';
  assert.deepEqual(rows(id,0),[46.25,100,99.51,100]);
  assert.deepEqual(rows(id,1),[.00103,.14041,-.08751,-.03207]);
  assert.deepEqual(rows(id,2),[65.8,68.9,53.5,67.7,49.5,50]);
  assert.deepEqual(rows(id,3),[92.07,100,100,31.76,0]);
  assert.deepEqual(rows(id,4),[45.24,48.8,46.78,50.51]);
  assert.deepEqual(rows(id,5),[-2.8334,-1.67365,-.89354,.27067]);
});

test('KK nearly always reraises to 4.5bb from SB, while using 5bb at BTN would cost little prize EV',()=>{
  const id='bubble-resteal-kings';
  assert.deepEqual(rows(id,0),[98.56,.48,100,96.64,3.09,0]);
  assert.deepEqual(rows(id,1),[.1289,-.00767,.48142,.25094,-.00122,-.00555]);
  assert.deepEqual(rows(id,2),[92.7,72,86.9,92.4]);
  assert.deepEqual(rows(id,3),[.16907,.00072,.00784,-.00705]);
  assert.deepEqual(rows(id,4),[100,0,21.78,99.84,2.31]);
});

test('when both blinds fold the caller retains strong aces and releases A7o, a favorite against KQs',()=>{
  const first=rows('bubble-resteal-kqs',5);
  assert.deepEqual(first,[57.93,64.13,36.89]);
  assert.deepEqual(rows('bubble-resteal-seven',5),[26.79,30.79]);
  const key='br-ai20-CO-R2-R12-F-F',co=nodes[key];
  assert.equal(co.actor,'CO');
  assert.ok(co.hands.A7o.freq[0]===1 && co.hands.ATo.freq[1]===1);
  assert.ok(bubbleResteal.filter(l=>['bubble-resteal-kqs','bubble-resteal-seven'].includes(l.id)).every(l=>l.nodeIds.includes(key)));
});

test('the same CO continuation after the two jams hides a higher prize EV for ATo and a lower one for 99',()=>{
  const id='bubble-resteal-call';
  const [a,b]=bubbleResteal.find(l=>l.id===id).nodeIds.map(x=>nodes[x]);
  assert.deepEqual([a.pot,b.pot],[16.5,18]);
  assert.deepEqual(rows(id,0),[23.29,23.29]);
  const retained=n=>Object.entries(n.hands).filter(([,d])=>d.freq[1]>0).map(([h,d])=>[h,d.reach,d.freq[1]]).sort();
  assert.deepEqual(retained(a),retained(b));
  assert.deepEqual(rows(id,1),[5.1,0,12,.38,6]);
  assert.deepEqual(rows(id,2),[40.5,46.16,45.65,52.27,57.27,59.61]);
  assert.deepEqual(rows(id,3),[52.27,49.68,59.61,58.92]);
  assert.deepEqual(rows(id,4),[-.44272,-.4909,.26581,.48742,1.04339,.78915]);
});

test('when SB jams 22 the overcards J9o and T8o actually fold, leaving a stronger calling range',()=>{
  assert.deepEqual(rows('bubble-resteal-deuces',6),[48.8,51.75,39.44]);
  const sb=nodes['br-ai20-CO-R2-F-R14-F'];
  assert.equal(sb.hands.J9o.freq[0],1);
  assert.equal(sb.hands.T8o.freq[0],1);
});

test('at SB A5o and A7o leave the same mass of calls but A9o removes three more combinations of nines',()=>{
  const id='bubble-resteal-wheel';
  assert.deepEqual(rows(id,0),[0,70.5,74.98,0,0,.02,43.82]);
  assert.deepEqual(rows(id,1),[81.38,81.38,81.19,78.38]);
  assert.deepEqual(rows(id,2),[27.72,28.1,26.62,26.79,26.63,26.33]);
  assert.deepEqual(rows(id,3),[21.15,21.41,21.44,20.8]);
  assert.deepEqual(rows(id,4),[.00165,-.00081,-.0299,-.03617,-.02349,-.0005]);
});

test('KK at the small size faces an AQo rejam and even K9o when the raise came from SB',()=>{
  const id='bubble-resteal-kings';
  assert.deepEqual(rows(id,5),[100,87.64,.17,91.43]);
  assert.deepEqual(rows(id,6),[74.12,75.81,85.31,86.8]);
});

test('CO can reshove 87s over a small reraise with less raw equity than facing a jam',()=>{
  const id='bubble-resteal-connectors';
  assert.deepEqual(rows(id,0),[.07674,.17381,-1.09261]);
  assert.deepEqual(rows(id,1),[34.78,38.17,37.07,39.58]);
  assert.deepEqual(rows(id,2),[22.4,13.1,34.3,40.8]);
  assert.deepEqual(rows(id,3),[2.88,15.11,35.99,38.21]);
  assert.deepEqual(rows(id,4),[100,99.36,99.94,23.88,.17,91.43]);
});

test('the last seven on the button are still a fold with A7o and a call with ATo',()=>{
  assert.deepEqual(rows('bubble-resteal-seven',6),[-.79223,-.52095,.30755,1.46944]);
  assert.deepEqual(rows('bubble-resteal-connectors',5),[43.83,42.22,28.96]);
  const id='br-ai20-CO-R2-R5-F-F-R12';
  assert.equal(nodes[id].hands.A7o.reach,2.634);
  assert.equal(nodes[id].hands.A7o.freq[0],1);
  assert.equal(nodes[id].hands.ATo.freq[1],1);
  assert.equal(nodes[id].pot,19.5);
});

test('after making it 4.5bb SB folds every A9o to the shove but calls with the small fraction of A9s that got here',()=>{
  assert.deepEqual(rows('bubble-resteal-wheel',5),[44.35,46.35,48.33,51.07,53.86]);
  assert.deepEqual(rows('bubble-resteal-wheel',6),[-.68342,-.46215,-.13086,.30576,.86633]);
  const n=nodes['br-ai20-CO-R2-F-R4.5-F-R14'];
  assert.equal(n.pot,20.5);
  assert.deepEqual([n.hands.A9o.reach,n.hands.A9s.reach],[6.5868,.0924]);
  assert.deepEqual([n.hands.A9o.freq[1],n.hands.A9s.freq[1],n.hands.KK.freq[1]],[0,1,1]);
  assert.deepEqual(rows('bubble-resteal-connectors',6),[54.05,59.38,29.9,20.4]);
});

test('estimated response frequencies after a shove are distinct from equity against those responses',()=>{
  const colors=(suffix,i)=>{
    const c=bubbleResteal.find(l=>l.id==='bubble-resteal-'+suffix).sections[i].chart;
    return c.rows.map((_,j)=>chartColor(c,j));
  };
  const {fold,call}=actionColors;
  assert.deepEqual(colors('wheel',3),[call,call,call,call]);
  assert.deepEqual(colors('connectors',5),[fold,null,null]);
  assert.deepEqual(colors('connectors',6),[fold,fold,null,null]);
});
