import assert from 'node:assert/strict';
import test from 'node:test';
import {squeezeThirtyFive} from './study/content/preflop/squeeze-thirty-five.js';
import nodes from './study/data.js';
import {squeezeOpening} from './study/coverage.js';
import {extraPreset} from './study/extra.js';
import {readingPage} from './study/reader.js';
import {articleText,studyText} from './study/documents.js';

const get=topic=>squeezeThirtyFive.find(l=>l.id==='squeeze-thirty-five-'+topic);
const rows=topic=>get(topic).sections.map(s=>s.chart.rows.map(([,v])=>v));
const spot=topic=>nodes[get(topic).nodeIds[0]];
const caller=topic=>nodes[spot(topic).parent];

test('each lesson opens the 35bb point and its real 30bb counterpart for the same hand and seats',()=>{
  const examples=[
    ['ten','HJ-BTN-BB','T9s','R9.3','R8.8'],
    ['queen','UTG-HJ-BTN','KQs','R7.6','R7.4'],
    ['ace','UTG-UTG+1-LJ','AQo','R7.6','R7.6'],
    ['kicker','UTG-UTG+1-BB','KJs','R10.6','R8.9'],
    ['treys','CO-SB-BB','33','R8.9','R8.1'],
    ['fives','CO-BTN-SB','55','R8.5','R8.1'],
  ];
  assert.equal(squeezeThirtyFive.length,examples.length);
  for(const [topic,trio,hand,price,older] of examples){
    const l=get(topic), [id,other]=l.nodeIds, n=nodes[id], m=nodes[other];
    assert.equal(other,'sq30-'+trio);
    assert.equal(n.depth,35);
    assert.equal(n.actor,m.actor);
    assert.equal(n.line[0],m.line[0].replace('R2.1','R2.2'));
    assert.equal(n.actions[2].code,price);
    assert.equal(m.actions[2].code,older);
    assert.equal(l.focus,hand);
    assert.ok(l.nodeIds.every(k=>nodes[k]?.gametype==='MTTGeneral'));
    const path='extra/sq/'+id+'/'+hand;
    assert.equal(l.squeezeStudy,path);
    assert.deepEqual(extraPreset(path.split('/')),{kind:'sq',id,hand});
    const entry={lesson:l,chapter:{name:'35bb',list:squeezeThirtyFive},related:[]};
    const html=readingPage(l,entry);
    assert.ok(html.includes('href="/study/'+path+'"'));
    const article=articleText(entry);
    assert.ok(article.includes('/study/'+path+'.md)'));
    for(const {chart} of l.sections){
      assert.ok(html.includes(chart.label),chart.label);
      assert.ok(article.includes('### '+chart.label),chart.label);
      assert.ok(article.includes(chart.insight),chart.label);
    }
    const md=studyText('/study/'+path);
    assert.ok(md.includes('/spot/'+id+'/'+hand+'.md'),path);
    assert.ok(md.includes('/extra/sq/'+other+'/'+hand+'.md'),other);
  }
});

test('a change in BTN flats leaves T9s and 98s with different blockers and very different all-in alternatives',()=>{
  const [mix,flat,blocked,equity,margin]=rows('ten');
  assert.deepEqual(mix,[57.17,53.74,6.28,6.7]);
  assert.deepEqual(flat,[13.51,3.9,2.17,5.65]);
  assert.deepEqual(blocked,[5.65,2.83,3.55]);
  assert.deepEqual(equity,[17.81,38.87,48.55]);
  assert.deepEqual(margin,[-.069,-.28,.036,.259]);
  assert.deepEqual(spot('ten').hands.T9s.freq,[0,0,.004,.996]);
  assert.deepEqual(spot('ten').hands.T9s.ev,[0,.767,.802,.803]);
  assert.equal(caller('ten').hands['99'].freq[1],.6986);
  assert.deepEqual(get('ten').sections[0].chart.colors,['call','call','jam','jam']);
  assert.equal(nodes['br-d35-HJ-CO-2-C-F-F'].hands.T9s.freq[1],.916);
});

test('matching the 56 trios separately prevents equal KQs counts from disguising seat changes',()=>{
  const points=[30,35].map(depth=>new Map(Object.values(nodes).filter(n=>n.depth===depth&&squeezeOpening(n))
    .map(n=>[[squeezeOpening(n).seats,n.actor].join('-'),n])));
  const [shallow,deep]=points;
  assert.deepEqual(points.map(map=>map.size),[56,56]);
  const swaps=[0,0,0,0];
  let falling=0;
  for(const [key,n] of shallow){
    const m=deep.get(key);
    assert.equal(n.actions[3].jam,true);
    assert.equal(m.actions[3].jam,true);
    if(m.actions[3].freq<n.actions[3].freq)falling++;
    swaps[(n.hands.KQs.freq[3]>.5?2:0)+(m.hands.KQs.freq[3]>.5?1:0)]++;
  }
  assert.equal(falling,51);
  assert.deepEqual(swaps,[12,10,10,24]);
  const [jam,values,flats,kings,changes]=rows('queen');
  assert.deepEqual(jam,[100,65.5,0]);
  assert.deepEqual(values,[.624,.761,.724,.725]);
  assert.deepEqual(flats,[5.025,5.685,7.314]);
  assert.deepEqual(kings,[100,13,0,100]);
  assert.deepEqual(changes,swaps);
  assert.equal(caller('queen').hands.AKo.freq[1],.415);
});

test('AQo does not shove even when its shove becomes profitable on the button',()=>{
  const [calls,weights,jam,suited,compared]=rows('ace');
  assert.deepEqual(calls,[12.5,20.5,26.5,41.5]);
  assert.deepEqual(weights,[1.14,.57,3.72,2.79]);
  assert.deepEqual(jam,[-.6,-.393,-.161,.11]);
  assert.deepEqual(suited,[100,100,94.5,38]);
  assert.deepEqual(compared,[-.322,-.732,-.024,-.331]);
  for(const id of get('ace').nodeIds){
    const n=nodes[id];
    if(n.depth!==35||!squeezeOpening(n))continue;
    assert.equal(n.actions[2].code,'R7.6');
    assert.equal(n.hands.AQo.freq[3],0);
  }
});

test('a suited KJ has a larger cost to raise than the offsuit class with the same pair blockers',()=>{
  const [cost,blocks,raises,gaps,other]=rows('kicker');
  assert.deepEqual(cost,[.006,-.076]);
  assert.deepEqual(blocks,[1.47,.98,2.79,2.79]);
  assert.deepEqual(raises,[0,29,0,42]);
  assert.deepEqual(gaps,[-.098,-.003,-.221,-.001]);
  assert.deepEqual(other,[0,57.5,0,0]);
  assert.equal(spot('kicker').pot,6.9);
  assert.deepEqual(spot('kicker').hands.QJs.ev,[0,.615,.609,.615]);
  assert.equal(get('kicker').sections[2].chart.colors,'raise');
  assert.equal(get('kicker').sections[4].chart.colors,'jam');
});

test('33 faces more middle pairs after a CO open than after a BTN open at one price',()=>{
  const [price,flats,blocked,heads,edges]=rows('treys');
  assert.deepEqual(price,[.049,-.05,-.015,.399]);
  assert.deepEqual(flats,[4.74,12.79,2.59]);
  assert.deepEqual(blocked,[5.7,.95,4,2]);
  assert.deepEqual(heads,[53.37,48.14,18.66]);
  assert.deepEqual(edges,[-.209,.168,-.05,.242]);
  for(const n of [spot('treys'),nodes['br-d35-BTN-SB-2-C']]){
    assert.equal(n.actions[2].code,'R8.9');
    assert.equal(n.pot,6.4);
  }
});

test('the 30bb CO reshove is conditional on BB folding, and the BTN reply additionally requires a CO fold',()=>{
  const [jam,margin,returned,calls,blind]=rows('fives');
  assert.deepEqual(jam,[0,33,0,46.11]);
  assert.deepEqual(margin,[-.047,-.006,-.127,.097]);
  assert.deepEqual(returned,[3.72,1.86,3.72]);
  assert.deepEqual(calls,[-.43,.307,-.78,-.023]);
  assert.deepEqual(blind,[-.006,-.089,-.127,-.138]);
  const opener=nodes['sq30-CO-BTN-SB-raise'], follow=nodes['sq30-CO-BTN-SB-jam-F'];
  assert.equal(opener.line[0],'F-F-F-F-R2.1-C-R8.1-F');
  assert.equal(follow.line[0],'F-F-F-F-R2.1-C-RAI-F-F');
  assert.deepEqual(opener.hands.A5s.freq,[.07,0,.93]);
  assert.deepEqual(nodes['sq30-CO-BTN-SB-jam'].hands.A5s.freq,[1,0]);
  assert.equal(nodes['sq30-CO-BTN-SB-raise-F'].hands['55'].freq[1],.34);
  assert.equal(follow.hands['66'].reach,4.92);
  assert.equal(follow.hands['55'].freq[1],0);
});

test('conditioning on both hands avoids counting the same overpair twice or dealing a dead suit',async()=>{
  const {eitherPlayerHas}=await import('./study/content/preflop/joint-folds.js');
  const flat='d35-UTG-UTG+1-2',cards='AsQd8s6s3c';
  assert.equal(eitherPlayerHas(flat,cards,()=>true),1);
  assert.equal(eitherPlayerHas(flat,cards,(_,h)=>h.includes('As')),0);
  assert.throws(()=>eitherPlayerHas(flat,'AsQdAs6s3c',()=>true));
  assert.throws(()=>eitherPlayerHas('sq30-CO-BTN-BB','Ts9s',()=>true));
  assert.deepEqual(rows('ten')[5],[11.67,2.16,8.14,2.98]);
  assert.deepEqual(rows('treys')[5],[16.5,20.19,11.97]);
  assert.deepEqual(rows('fives')[5],[20.92,11.03,17.94,14.79]);
});

test('the extra KJ flats from HJ are offset by the wider LJ opener in a three-handed pot',()=>{
  assert.deepEqual(rows('queen')[5],[6.09,6.32,6.04,4.87]);
});

test('the two-spade draw depends on the known hand and both seats, including a prior cold call',()=>{
  assert.deepEqual(rows('ace')[5],[23.28,12.52,6.53]);
  assert.deepEqual(rows('kicker')[5],[7.98,6.98,12.5,9.6]);
});
