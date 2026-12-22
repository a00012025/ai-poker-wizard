import test from 'node:test';
import assert from 'node:assert/strict';
import {articleById} from './study/catalog.js';
import {studyText} from './study/documents.js';
import nodes from './study/data.js';

const lesson=id=>articleById.get(id).lesson;
function chart(id,index){
  const c=lesson(id).sections[index]?.chart;
  assert.ok(c?.insight,id+' missing comparison '+index);
  assert.ok(studyText('/study/lesson/'+id).includes(c.insight),id+' missing Markdown caption');
  return c.rows.map(([,v])=>v);
}

test('the SB shove shrinks near the bubble but 54s still earns nearly the same share of a showdown',()=>{
  assert.deepEqual(chart('core-pko',5),[39.29,39.03,39.7]);
  for(const id of ['k11587-SB','k11969-SB','k17128-SB']){
    assert.equal(Object.keys(nodes[id].hands).length,169);
    assert.equal(nodes[id].actor,'SB');
    assert.equal(nodes[id.replace('-SB','-BB-SB-jam')].parent,id);
  }
});

test('even stacks allow two directions, each priced using the eliminated player and 19bb left to call',()=>{
  const [small,big]=nodes['k3226-SB'].bounties.slice(-2);
  assert.deepEqual([small,big],[2.842,3.41]);
  const odds=bounty=>+(1900/(41+bounty)).toFixed(2);
  assert.deepEqual(chart('core-pko-equal-blinds',5),[odds(0),odds(small),odds(big)]);
});

test('20bb KQo would gain from a KTs call and lose from an A9o call in chips, despite the bounty',()=>{
  // 41.5bb total, 19bb extra from BB. Compare each possible call to the 4.5bb direct win.
  assert.deepEqual(chart('ko-equal-king',4),[4.5,-1.59,9.83]);
  assert.deepEqual(chart('ko-equal-king',5),[68.5,0,98]);
  assert.deepEqual(nodes['c20-BB-BTN'].stacks,nodes['k3226-BB-BTN'].stacks);
});

test('the same BTN 2bb open and raise sizes produce three different 30bb BB strategies for nines',()=>{
  const tables=['ap-7979-BTN-BB-R2','t3316-BB-BTN','k3185-BB-BTN'].map(id=>nodes[id]);
  assert.equal(new Set(tables.map(n=>JSON.stringify([n.line,n.stacks,n.pot,n.actor,n.actions.map(a=>a.code)]))).size,1);
  assert.deepEqual(chart('ko-equal-thirty',4),[96.1,0,59.8]);
});

test('QJo can have more equity but must fold against the player who covers it',()=>{
  assert.deepEqual(chart('ko-bubble-open',4),[54.06,46.49,56.37,49.27]);
  const btn=nodes['k11969-BB-BTN-jam'],sb=nodes['k11969-BB-SB-jam'];
  assert.deepEqual([btn.pot,sb.pot],[17.5,12]);
  assert.deepEqual([btn,sb].map(n=>n.hands.QJo.freq[n.actions.findIndex(a=>a.code==='C')]),[0,1]);
});

test('the 44 reshove over CO already exists in both non-bounty counterparts',()=>{
  const ids=['s17657-BB-CO','i25a-BB-CO','p25-BB-CO'];
  const rates=ids.map(id=>{
    const n=nodes[id],i=n.actions.findIndex(a=>a.jam);
    assert.equal(n.actions[i].code,'R24');
    return Math.round(100*n.hands['44'].freq[i]);
  });
  assert.deepEqual(rates,[73,100,100]);
  const comparison=lesson('pko-cover').sections[3].paragraphs.find(p=>p.includes('ChipEV')&&p.includes('44'));
  assert.ok(comparison?.includes(rates[0]+'%')&&comparison.includes('24bb'));
});

test('a lower UTG open rate need not remove A9o, even for the identical short stack',()=>{
  assert.deepEqual(chart('pko-target',4),[10.7,72.9,0]);
});

test('not all extra bubble flats are displaced shoves — 43o first disappears then comes back',()=>{
  assert.deepEqual(chart('bubble-pairs',4),[100,0,100]);
});

test('the equal 30bb risk premium peaks at 152, yet the cheap Q9o flat revives there',()=>{
  assert.deepEqual(chart('icm-price',4),[9.04,13.91,13.13]);
});

test('after the 4.5bb SB open, holding AA removes BB jams as well as calls',()=>{
  assert.deepEqual(chart('ft-blinds',4),[65.54,61.62,4.67,7.82]);
});
