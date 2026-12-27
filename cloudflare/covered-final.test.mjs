import test from 'node:test';
import assert from 'node:assert/strict';
import {potData} from './study/pot-study.js';
import {settlePots} from './study/pot-layers.js';
import nodes from './study/data.js';
import {handClass} from './study/hand-classes.js';
import {lessonStudy} from './study/lesson-study.js';
import {coveredFinalTopics} from './study/content/pko/covered-final-topics.js';

const lessons=coveredFinalTopics.flatMap(g=>g.list);
function read(slug,first,...more){
  const id='covered-final-'+slug;
  const lesson=lessons.find(l=>l.id===id);
  assert.ok(lesson,id);
  const {nodeIds,examples}=lessonStudy(lesson).controls;
  assert.equal(nodeIds[0],first);
  assert.equal(examples[0],handClass(lesson.holding));
  for(const key of more)assert.ok(nodeIds.includes(key),key);
  nodeIds.forEach((key,i)=>{
    const n=nodes[key];
    assert.ok(n.hands[examples[i]]?.reach>0,[key,examples[i]].join(' '));
    const detail=n.hands[examples[i]];
    for(const field of ['ev','freq']){
      assert.equal(detail[field].length,n.actions.length);
      assert.ok(detail[field].every(Number.isFinite));
    }
    if(n.mode!=='ChipEV')assert.equal(n.stage,'FT');
    assert.equal(n.street,'preflop');
  });
  return (j,values,colors=null)=>{
    const {chart}=lesson.sections[j];
    assert.deepEqual(chart.rows.map(([,v])=>v),values,chart.label);
    assert.deepEqual(chart.colors,colors,chart.label);
  };
}

const btn='f17581-BTN',hj='f17132-HJ';
function allIn(slug,node,seat,hand,code) {
  const id='covered-final-'+slug;
  const lesson=lessons.find(l=>l.id===id);
  const spec=lesson?.sections.find(s=>s.potStudy)?.potStudy;
  assert.ok(spec,id);
  assert.equal(spec.id,node);
  assert.equal(handClass(spec.holdings[seat]),hand);
  const a=nodes[node];
  const index=a.actions.findIndex(row=>row.code===code&&row.jam);
  assert.ok(a.hands[hand].freq[index]>.9);
  const pots=potData(spec);
  const split=(calls,expected,refund=null)=>{
    const mask=pots.seats.reduce((sum,s,i)=>sum+(calls.includes(s.seat)?2**i:0),0);
    const v=pots.variants[mask];
    assert.deepEqual(v.pots.map(p=>p.amount),expected);
    assert.equal(v.refund?.amount??null,refund);
  };
  const result=(board,winners,final)=>{
    const settled=settlePots(pots,pots.initial,board);
    assert.deepEqual(settled.layers.map(l=>l.winners.join(',')),winners);
    assert.deepEqual(settled.players.map(p=>p.final),final);
  };
  return {split,result};
}
test('BTN 44 against 13bb and 18bb: a separate 10bb side pot can keep the big blind alive',()=>{
  const {split,result}=allIn('button-pot',btn,'BTN','44','R18');
  split(['SB','BB'],[40,10]);
  split(['SB'],[28],5);
  split(['BB'],[37.5]);
  result(0,['SB','BB'],[8,40,10]);
  result(1,['BB','BB'],[8,0,50]);
  result(2,['BTN','BTN'],[58,0,0]);
});
test('HJ 88 against four calls: boards change the knockouts from zero to two to four, shortening the action refunds chips',()=>{
  const {split,result}=allIn('four-pots',hj,'HJ','88','R11');
  split(['CO','BTN','SB','BB'],[26,4,12,2]);
  split(['CO','BTN'],[17.5,2],5);
  split(['SB','BB'],[31,2]);
  split(['SB'],[22],1);
  result(0,['CO','BTN','SB','BB'],[13,26,4,12,2]);
  result(1,['SB','SB','SB','BB'],[13,0,0,42,2]);
  result(2,['HJ','HJ','HJ','HJ'],[57,0,0,0,0]);
});

test('HJ pool exercise starts from the actual 11bb size and leaves the last two-chip side pot live for BB',()=>{
  const a=read('four-pots',hj,'f17465-HJ');
  a(0,[100,32.98,.4,94.01,100,100,100,55.01],'jam');
  a(1,[.02243,.00004,-.00181,.00068,.03562,.01353,.00998,.00066],'jam');
  a(2,[26,4,12,2]);
  a(4,[13,26,4,12,2]);
  a(5,[13,0,0,42,2]);
  a(6,[57,0,0,0,0]);
});

test('BTN 44 can cover both blinds but a 13bb call and an 18bb call leave different side pots',()=>{
  const a=read('button-pot',btn,'f17250-BTN');
  a(0,[100,99.97,100,100,100,73.82,99.94,100],'jam');
  a(1,[.09225,.00433,.02259,.03229,.01358,.00027,.00431,.01813],'jam');
  a(3,[40,10]);
  a(5,[8,40,10]);
  a(6,[8,0,50]);
  a(7,[58,0,0]);
});

test('separate blind EVs against the BTN shove use the BB decision after an SB fold',()=>{
  const a=read('button-pot',btn,'ft-17581-BTN-SB-R18','ft-17581-BTN-BB-R18');
  a(2,[3.6242,2.92647,2.65746,4.1296,3.4,3.15054],'call');
});

const blinds=(actor,...tables)=>tables.flatMap(t=>[2,18].map(p=>'ft-'+t+'-BTN-'+actor+'-R'+p));
test('A8o in BB catches BTN 18 yet never shoves over the minraise, while A9o shoves at a meaningful premium',()=>{
  const a=read('eight-ace',...blinds('BB',17581,17250),btn,'f17250-BTN');
  a(0,[20.37,7.03],'jam');
  a(1,[0,0,.01,100,100,100],'call');
  a(2,[54.71,56.19,57.71,55.04,55.41,57.37]);
  a(3,[-.41988,-.21737,-.02369,.1667,.205,.50521],'call');
  a(4,[.01,0,0,.03,0,100],'jam');
  a(5,[-.00348,-.01698,-.04873,-.00695,-.01113,.04829],'jam');
});
test('SB 13 uses a seven-blind raise with KTs and A9o, KTs almost always calls 18 with BB still live',()=>{
  const a=read('ten-king',...blinds('SB',17581,17250),btn,'f17250-BTN','ft-17581-BTN-BB-R18');
  a(0,[100,100,100,83.85,4.6,99.98,99.99,.09],'jam');
  a(1,[95.31,.02,.01,97.13],'raise');
  a(2,[.0002,.00505,.0049,-.00532],'jam');
  a(3,[0,0,100,100,96.55,100,100,100],'call');
  a(4,[54,56.1,58.45,57.71,54.87,55.25,56.85,57.37]);
  a(5,[.00735,.0703,.32873,.36783,-.0605,.00689,.34237,.50521],'call');
});

const short=['f17638-SB','f17134-SB'],long=['t17687-SB','f17142-SB'];
const duel=(table,size)=>'ft-'+table+'-SB-BB-'+size;
const shortPrice=p=>[17638,17134].map(t=>duel(t,p));
const longPrice=(suffix,p)=>['t17687-BB-'+suffix,duel(17142,p)];
test('the range equity exercises use complete hands on all eight opening tables',()=>{
  for(const key of [...short,...long,btn,hj,'f17250-BTN','f17465-HJ'])
    assert.equal(Object.keys(nodes[key].hands).length,169,key);
});
test('55 gets a free check in both bounty duels and shoves at two different effective depths despite tiny negative EV gaps',()=>{
  const a=read('limp-pair',shortPrice('C')[1],shortPrice('C')[0],...longPrice('limp','C'),...short,...long);
  a(0,[.09,9.39,4.23,12.41],'call');
  a(1,[49.97,52.31,54.57,48.86,51.04,53.74,55.25,58.07,61.62,55.57,59.27,63.27]);
  a(2,[98.21,99.83,93.56,12.79,75.08,93.03,99.9,100,99.99,46.63,53.14,77.09],'call');
  a(3,[-.01323,-.02157,-.02858,.00007,-.00092,-.00948],'jam');
  a(4,[-.00188,-.00774,-.02908,-.00217,-.00313,-.00402],'jam');
  a(5,[0,0,0,.83],'call');
});
test('45bb big blind shifts A9s into 4.5 and K7o into the effective jam, then folds Q2s vs ten',()=>{
  const a=read('king-seven',shortPrice('R2')[1],...shortPrice('R2'),...shortPrice('R10'),...short);
  a(0,[99.82,0,0,0,98.8,0,0,0],'raise');
  a(1,[100,0,99.98,0,.01,99.86,.72,.01],'jam');
  a(2,[.00969,-.00761,.00361,-.00974,.0099,.00296,-.00457,-.0251],'jam');
  a(3,[60.33,46.76,41.32,55.79,60.14,45.35,39.76,56.73]);
  a(4,[.57471,.01734,-.18883,.30596,.89739,.1352,-.12365,.61765],'call');
  a(5,[100,100,0,100,100,100,0,100],'call');
});
test('17bb big blind jams 44 vs 2.5 but folds against the covering shove, where 55 changes sides',()=>{
  const a=read('four-shove',longPrice('SB','R2p5')[1],...longPrice('SB','R2p5'),...longPrice('SB-jam','R17'),...long);
  a(0,[100,99.76,67.73,0,100,14.55,6.63,0],'jam');
  a(1,[100,91.37,0,99.86,100,50.54,100,0],'jam');
  a(2,[.02668,.00152,-.00348,.03314,.00723,-.0006,.02848,.03396],'jam');
  a(3,[54.04,57.02,66.91,66.04,55.48,58.12,66.45,66.7]);
  a(4,[-.47313,-.17957,.83232,1.32105,-.10467,.14756,1.02755,1.6723],'call');
  a(5,[0,0,100,100,0,100,100,100],'call');
});

function inSeat(...seats){
  return seats.flatMap(actor=>[17132,17465].flatMap(table=>[2,11].map(size=>'ft-'+table+'-HJ-'+actor+'-R'+size)));
}
test('A7s vs a covering HJ minraise: the 5bb CO and 6bb BTN swap opposite decisions, yet both call a shove',()=>{
  const a=read('ace-seven',...inSeat('CO','BTN'),hj,'f17465-HJ');
  a(0,[0,0,0,0,0,99.97,0,0,67.02,99.6],'raise');
  a(1,[0,0,0,0,0,100,0,100,0,100],'jam');
  a(2,[100,100,0,99.82,84.99,0,0,99.94,0,38.87],'jam');
  a(3,[.05865,-.11547,.12304,-.18239,.11153,-.04969,-.21755,.00741,-.31815,-.0005],'jam');
  a(4,[57.85,56.51,58.3,58.59,61.26,57.36,56.04,57.42,58.6,60.63]);
  a(5,[.25413,.12173,.25451,.17274,.37799,.20595,.05458,.17805,.06787,.30483],'call');
  a(6,[100,100,100,0,100,64.57,0,35.26,0,100],'call');
});
test('KTs and 66: 10bb SB can jam but not call, 11bb BB gets to flat KTs and call off both',()=>{
  const a=read('king-ten',...inSeat('SB','BB'),hj,'f17465-HJ');
  a(0,[0,6.24,.01,2.49,100,93.53,99.62,99.78,100,99.93],'jam');
  a(1,[0,0,0,0,0,100,100,100,100,0],'jam');
  a(2,[-.07807,-.02282,-.07955,-.09319,-.07593,.03288,.19225,.01977,.06123,-.08628],'jam');
  a(3,[57,58.85,58.59,61.26,57.45,56.83,59.08,58.6,60.63,56.65]);
  a(4,[-.6955,-.38694,-.84249,-.45695,-.73704,.00047,.36544,-.12212,.18983,-.15697],'call');
  a(5,[-.61087,-.28498,-.77073,-.36629,-.66419,.29835,.7026,.12399,.4639,.07004],'call');
  a(6,[70.75,100,0,100,0,100,100,100,100,100],'call');
});
