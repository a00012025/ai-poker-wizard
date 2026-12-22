import assert from 'node:assert/strict';
import test from 'node:test';
import {smallBlind} from './study/content/preflop/small-blind.js';
import nodes from './study/data.js';
import {focusHand} from './study/learning.js';

const numbers=(id,i)=>smallBlind.find(l=>l.id===id).sections[i].chart.rows.map(([,v])=>v);
test('AA equity reverses only against CO, with 3bet jam and BB out',()=>{
  assert.deepEqual(numbers('sb-aces',0),[84.1,84.6,84.1,83.6]);
  assert.deepEqual(numbers('sb-aces',2),[11.55,11.555,10.488,10.37,11.235,9.807]);
});
// A second rounding of the displayed inputs produces 84.3% and 43.5%.
for(const [id,removed,expected] of [
  ['sb-aces','ATo',[84.16,84.24]],
  ['sb-six','55',[41.3]],
  ['sb-queen','AJo, ATo, KQo',[43.4]],
]){
  test('moving '+removed+' from calls to folds uses unrounded equity',()=>{
    const section=smallBlind.find(l=>l.id===id).sections[1];
    const values=Array.from(section.paragraphs.join(' ').matchAll(/(\d+(?:\.\d+)?)%/g),m=>Number(m[1]));
    for(const v of expected)assert.ok(values.includes(v),id+' '+v+'%');
  });
}
test('66 wins more when called by CO despite a similar fold rate',()=>{
  assert.deepEqual(numbers('sb-six',0),[69.7,69.4,34.4,43]);
  assert.deepEqual(numbers('sb-six',2),[1.005,1.006,1.007,.517,.472,.134]);
});
test('A5s blocks fewer calls than ATo but leaves a smaller calling percentage',()=>{
  assert.deepEqual(numbers('sb-ace-five',0),[22.6,25.8,29.6,40.3]);
  assert.deepEqual(numbers('sb-ace-five',1),[28.2,28.4,37,38.8]);
});
test('ATo calling the shove accounts for the nonzero fold baseline',()=>{
  assert.deepEqual(numbers('sb-ten',1),[-2.693,1.659]);
  assert.deepEqual(numbers('sb-ten',0),[31.6,39.6]);
});
test('the two-player ATo estimate uses the full equity before charging the 22.5bb call',()=>{
  const section=smallBlind.find(l=>l.id==='sb-ten').sections[1];
  const amounts=Array.from(section.paragraphs.join(' ').matchAll(/([+-]?\d+\.\d+)bb/g),m=>Number(m[1]));
  assert.ok(amounts.includes(-2.93)&&amounts.includes(2.07));
});
test('the jack and the eight have sharply different matchups against nines',()=>{
  assert.deepEqual(numbers('sb-jack',1),[40.5,41.3,48.5,18.4]);
  assert.deepEqual(numbers('sb-jack',2),[.478,.577,.602,.355,.285,.268]);
});
test('AQo reaches the opener call from two different ranges',()=>{
  assert.deepEqual(numbers('sb-queen',0),[37.2,50.5]);
  assert.deepEqual(numbers('sb-queen',2),[2.697,3.449,3.541,1.303,1.303,1.303]);
});
test('compare the same non-all-in size across openers, including the hand that moves to all-in',()=>{
  const l=smallBlind.find(l=>l.id==='sb-queen');
  assert.ok(l.sections[4]?.chart,'missing UTG vs CO small 3bet comparison');
  assert.deepEqual(numbers(l.id,4),[33.5,0,0,100,22,28]);
  assert.equal(l.sections[4].chart.colors,'raise');
  for(const p of ['UTG','CO']){
    const raise=nodes['d30-'+p+'-SB-2'];
    assert.equal(raise.actions[2].code,'R7.5');
    const reply='d30-'+p+'-SB-4jam';
    assert.ok(l.nodeIds.includes(reply));
    const hands=nodes[reply].hands;
    assert.equal(focusHand(l,hands),p==='UTG'?'AQo':'AJs');
    assert.equal(hands.A9o.freq[0],1);
    assert.equal(hands.AJs?.freq[1],p==='CO'?1:undefined);
    assert.equal(raise.hands.AQo.freq.at(-1),p==='CO'?1:.44);
  }
});
test('each lesson starts from the SB decision and links both opponents',()=>{
  for(const l of smallBlind){
    assert.ok(nodes[l.nodeIds[0]].hands[l.focus],l.id);
    assert.equal(nodes[l.nodeIds[0]].actor,'SB');
    for(const id of l.nodeIds)assert.equal(nodes[id].depth,30,id);
    for(const p of ['CO','UTG'])for(const line of ['2','3','3jam'])assert.ok(l.nodeIds.includes('d30-'+p+'-SB-'+line));
    for(const s of l.sections)assert.ok(s.chart.rows.every(([,v])=>Number.isFinite(v)));
  }
});
test('A5s versus BTN has opposite jam and call preferences across seven sampled depths',()=>{
  const matched=[];
  const gaps=[];
  for(const d of [6,7,8,9,10,12,14,17,20,25,30,35,40,50,60,80,100]){
    const sb=nodes[`d${d}-BTN-SB-2`],bb=nodes[d<=10?`d${d}-BTN-BB-2`:`c${d}-BB-BTN`];
    assert.equal(bb.line[0],sb.line[0]+'-F');
    const value=(n,code,field='freq')=>n.hands.A5s[field][n.actions.findIndex(a=>a.code===code)];
    if(value(sb,'RAI')===1 && value(bb,'C')>=.98){
      matched.push(d);
      for(const n of [sb,bb]){
        const gap=value(n,'RAI','ev')-value(n,'C','ev');
        assert.equal(Math.sign(gap),n===sb?1:-1);
        gaps.push(+gap.toFixed(3));
      }
    }
    if(d===10)assert.equal(value(bb,'RAI'),1);
    if(d===40)assert.equal(value(sb,'RAI'),.235);
    if(d===50)assert.equal(value(sb,'C')*value(bb,'C'),1);
  }
  assert.deepEqual(matched,[12,14,17,20,25,30,35]);
  assert.deepEqual(numbers('sb-ace-five',3),gaps);
});

test('BB responds before the CO call and creates different immediate wins for SB holdings',()=>{
  const cold='br-d30-CO-SB-2-RAI';
  assert.equal(nodes[cold].actor,'BB');
  assert.equal(nodes[cold].line[0]+'-F',nodes['d30-CO-SB-3jam'].line[0]);
  for(const id of ['sb-aces','sb-six','sb-ace-five','sb-queen']){
    assert.ok(smallBlind.find(l=>l.id===id).nodeIds.includes(cold));
  }
  assert.deepEqual(numbers('sb-aces',4),[12,0,6,0,18,0]);
  assert.deepEqual(numbers('sb-six',4),[69.44,91.44,63.7]);
  assert.deepEqual(numbers('sb-ace-five',4),[71.78,66.52,71.61,66.6]);
});

test('removing two branches together can cross the ATo call price when neither alone does',()=>{
  assert.deepEqual(numbers('sb-ten',4),[36.29,39.63,36.81,38.33,34.55]);
  assert.deepEqual(numbers('sb-jack',4),[37.35,35.41,35.39,36.5]);
});

test('dead blinds and the folded open give different net prices to AQo when a single opponent calls',()=>{
  assert.deepEqual(numbers('sb-queen',5),[47.58,50.45,46.75,45.05]);
});
