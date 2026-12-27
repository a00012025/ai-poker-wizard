import test from 'node:test';
import assert from 'node:assert/strict';
import nodes from './study/data.js';
import {handClass} from './study/hand-classes.js';
import {lessonStudy} from './study/lesson-study.js';
import {fieldFollowTopics} from './study/content/pko/field-follow-topics.js';

const lessons=fieldFollowTopics.flatMap(g=>g.list);
const open=(stem,...seats)=>seats.map(s=>'k'+stem+'-'+s);
const cold=(stem,actor,...steps)=>steps.map(s=>'cold-'+stem+'-'+actor+'-'+s);
function read(slug,first,...more){
  const id='pko-field-'+slug;
  const lesson=lessons.find(l=>l.id===id);
  assert.ok(lesson,id);
  const {nodeIds,examples}=lessonStudy(lesson).controls;
  assert.equal(nodeIds[0],first);
  assert.equal(examples[0],handClass(lesson.holding));
  for(const key of more)assert.ok(nodeIds.includes(key),key);
  nodeIds.forEach((key,i)=>{
    const n=nodes[key];
    assert.ok(n.hands[examples[i]]?.reach>0,[key,examples[i]].join(' '));
    assert.equal(n.unit,'GTOW EV');
    assert.notEqual(n.stage,'FT');
    assert.ok(!key.startsWith('response-'));
  });
  return (j,values,colors=null)=>{
    const {chart}=lesson.sections[j];
    assert.deepEqual(chart.rows.map(([,v])=>v),values,chart.label);
    assert.deepEqual(chart.colors,colors,chart.label);
  };
}

test('45bb and 22bb UTG move apart while 98s and 87s on the same table diverge',()=>{
  const chart=read('ten-eight','k11996-UTG','k11964-UTG','k10204-UTG','k10088-UTG','k11969-UTG','k11943-UTG');
  chart(0,[21.6,24.25,25.67,13.01,10.92,10.08],'raise');
  chart(1,[21.6,7.52,0,97.96,81.24,2.84,100,100,37.92],'raise');
  chart(2,[-.00014,-.00019,-.00299,.00023,.00009,-.0001,.00744,.00636,.00001],'raise');
  chart(3,[60.03,64.77,0,9.51,0,.01],'raise');
  chart(4,[62.5,69.22,73.4,34.18,34.96,32.53],'fold');
  chart(5,[0,0,0,21.6,97.96,100],'raise');
});


test('HJ opens a weaker offsuit ace than LJ at 160 left, but the BB shoves JTs into only one seat',()=>{
  const chart=read('seven-high','k11587-HJ',...open(11587,'UTG','UTG+1','LJ'),...open(11996,'UTG','UTG+1','LJ','HJ'));
  chart(0,[23.64,28.29,29.66,33.23,24.25,32.79,28.82,28.48],'raise');
  chart(1,[100,0,100,0,100,0,100,100,2.84,0,100,86.64,21.15,34,0,99.94],'raise');
  chart(2,[0,0,0,0,0,99.96,100,100],'raise');
  chart(3,[4.08,2.6712,11.9928,0],'raise');
  chart(4,[0,100,0,100,.76,34.87,100,7.66],'jam');
  chart(5,[-.30455,.04887,-.40346,.11334,-.00334,-.00048,.01376,-.00002],'jam');
});


test('Small blind T9s facing a 2bb open is distinct from its own first action against the BB',()=>{
  const chart=read('ten-nine','k11964-SB','k11943-SB','k11964-BTN','k11943-BTN','cold-11964-BTN-SB','cold-11943-BTN-SB');
  chart(0,[59.94,100,89.73,15.49,100,37.93],'raise');
  chart(1,[-.00004,.08975,.00062,-.00014,.09104,-.0001],'raise');
  chart(2,[39.71,0,49.33,0],'raise');
  chart(3,[99.99,99.84,.83,29.65],'raise');
  chart(4,[.00583,.00611,-.00108,-.00001],'raise');
  chart(5,[40.63,47.68],'fold');
});


import {potData} from './study/pot-study.js';
import {settlePots} from './study/pot-layers.js';

const posts=['UTG','CO','BTN'];
const quick=branch=>posts.flatMap(s=>cold(11996,s,branch));
const after=posts.map(s=>'ko-back-11996-'+s);

test('The 10bb SB cannot claim either bounty, and the BTN all-in bypasses this decision',()=>{
  const chart=read('small-six',...quick('SB'),...open(11996,...posts));
  chart(0,[24.25,45.87,35.22],'raise');
  chart(1,[9.63,18.36,24.08],'jam');
  chart(2,[0,63.86,99.99,100,100,100,97.85,100,100],'jam');
  chart(3,[50,41.26,54.73,48.4,54.32,49.66]);
  chart(4,[.00024,-.4132,.1952,-.0873,.31777,.11847],'jam');
  chart(5,[57.1,2.15,9.18],'raise');
});
test('The 15bb BB may recover five chips or risk the full stack, even against an unchanged price',()=>{
  const chart=read('big-six',...quick('BB'),...quick('SB'),...after);
  chart(0,[5.13,8.75,10.23],'jam');
  chart(1,[0,0,0,0,0,100,26.13,100,100],'jam');
  chart(2,[40.3,42.11,48.69,54.16,54.08,56.82]);
  chart(3,[-.7303,-.58902,.07368,-.04966,.64267,1.15075,.15731,.84786,1.32441],'jam');
  chart(4,[19.26,21.65,20.11],'call');
  chart(5,[0,0,0,0,97.97,0],'jam');
});
test('Three different openers can all afford the 8bb call with 55, but only the cutoff pays 13bb',()=>{
  const chart=read('two-jams',after[1],...after,...quick('back'),...quick('BB'));
  chart(0,[69.34,65.9,44.82],'call');
  chart(1,[.36186,.74634,.95069],'call');
  chart(2,[0,0,0,99.1,100,100,100,100,0,0,100,100],'call');
  chart(3,[-.11966,-.07419,.22439,.30023,-.45406,-.20029],'call');
  chart(4,[35.5,29.6,39.21,40.57,39.53,43.22]);
  chart(5,[-.83655,-.365,.20833,1.03987,-.00355,.88399],'call');
  const l=lessons.find(l=>l.id==='pko-field-two-jams');
  const data=potData(l.sections.find(s=>s.potStudy).potStudy);
  assert.deepEqual(data.variants[0].refund,{seat:'BB',amount:5});
  assert.equal(data.variants[0].total,23);
  assert.deepEqual(data.variants[data.initial].pots.map(p=>p.amount),[31,10]);
  for(const [i,expected] of [[0,[25,31,10]],[1,[66,0,0]],[2,[25,0,41]]]){
    const {players}=settlePots(data,data.initial,i);
    assert.deepEqual(['CO','SB','BB'].map(s=>players.find(p=>p.seat===s).final),expected);
  }
});


test('A9s and A9o remove the same jam weight from CO, but BTN only calls the suited hand',()=>{
  const chart=read('nine-kicker','ko-back-11969-BTN','k11969-CO','cold-11969-CO-BTN',...cold(11969,'cold','SB','BB','CO'));
  chart(0,[9.16,1.34,36.09,51.04,26.78],'raise');
  chart(1,[0,1.23,78.64,99.43,100,91.1,65.68],'jam');
  chart(2,[.3664,.1608,4.3308,2.0416,3.2136],'raise');
  chart(3,[131.92,131.92,133.25,133.22,151.2],'jam');
  chart(4,[49.61,46.86,45.37,42.88,40.64]);
  chart(5,[.32537,-.11056,-.33474,-.67777,-1.30347],'call');
});


const each=(table,...steps)=>['UTG','CO'].flatMap(s=>cold(table,s,...steps));
test('The SB faces a different opener, reversing KQs and AJo splits, and the BB does not follow the same pattern',()=>{
  const chart=read('queen-five',...each(11964,'SB','BB'),...open(11964,'UTG','CO'));
  chart(0,[10.92,21.84],'raise');
  chart(1,[93.01,25.57,0,35.31,32.02,99.63,97.36,100],'raise');
  chart(2,[.00307,-.00009,-.05399,-.00111,-.00026,.18386,.0027,.21973],'raise');
  chart(3,[87.52,61.57,.22,.01,.03,.24,.58,78.61],'raise');
  chart(4,[0,0,0,0,99.96,.01,99.42,21.39],'jam');
  chart(5,[.0002,-.0373,-.03956,.01696,.81026,.21935],'raise');
});
test('Conditional AQo calls after 5bb account for each opener’s blockers and different all-in size',()=>{
  const chart=read('ace-call',...each(11964,'catch','SB','back'));
  chart(0,[42.47,42.66],'call');
  chart(1,[3.0684,11.1612,2.1186,11.9556,3.8424,6],'raise');
  chart(2,[36.25,0,44.57,39.35,100,51.24,100,99.84],'jam');
  chart(3,[9,0,5.46,.58,9,4.61,1.69,6],'jam');
  chart(4,[34.92,30.56,41.1,45.05,37.46,54.22]);
  chart(5,[-.25772,-.92737,.52712,1.34611,.002,2.46547],'call');
});
test('Tiny open-shove samples show apparent inversions, including BB 88 calling over half for negative EV',()=>{
  const chart=read('rare-eight','cold-11964-UTG-jam-BB',...each(9370,'SB','jam-BB','jam-back'),...each(11964,'SB','jam-BB','jam-back'));
  chart(0,[.0025,.0012,.1217,.0132],'jam');
  chart(1,[.0332,.016,1.6144,.1754],'jam');
  chart(2,[0,.47,74.42,59.04,3.72,22.11,99.8,100,100,13.85,96.66,100],'call');
  chart(3,[-.41253,-.65182,.95016,-.4383,-1.32728,.0106,.95299,3.33145,4.04077,-.16987,.1503,1.01052],'call');
  chart(4,[35.41,33.33,32.59,30.02],'call');
  chart(5,[91.94,.28,4.96,.01,100,100,100,18.19],'call');
});


const afterButton=(...stems)=>[9370,11964,11943].flatMap(t=>cold(t,'BTN',...stems));
test('Cold four-bet sizes separate leaving 0.1bb and playing for all 34bb on the 250-left table',()=>{
  const chart=read('big-button',...afterButton('BB'),'sqp25-BTN-SB','cold-11964-BTN-SB','cold-11943-BTN-SB');
  chart(0,[90.74,91.13,91.33],'fold');
  chart(1,[99.03,.64,34.05,14.28,0,100,98.19,61.93,0,0,100,59.24,62.72,0,0],'raise');
  chart(2,[0,82.5,49.92,63.42,63.78,0,1.81,0,0,100,0,40.76,0,0,100],'jam');
  chart(3,[.97,16.86,16.03,22.29,36.22],'raise');
  chart(4,[-.00097,-.00002,-.00004,-.00011,.00144],'jam');
  chart(5,[-.0116,.00305,.05748,-.33369,-.01564,.26096,-.32371,-.00125,.24965],'jam');
});
test('A BTN push of 32bb excludes its 31.9bb sibling, and SB KQo reverses despite more equity',()=>{
  const chart=read('big-catch',...afterButton('back','catch'));
  chart(0,[48.46,97.36,11.17,0,100,58.08,99.99,57.14,100,4.96,97.62,54.73],'jam');
  chart(1,[51.54,2.49,4.42,0],'raise');
  chart(2,[.19325,.02831,.00002,-.03213,.19539,-.00141,.01855,.00088,.17761,-.00321,.00277,-.0011],'jam');
  chart(3,[47.37,36.74,36.54],'call');
  chart(4,[39.39,42.63,41.4,44.45,40.5,43.58]);
  chart(5,[.09943,.9099,-.15167,.52911,-.1141,.54974],'call');
});
test('JTs goes from almost always jamming to flatting, then first unconditional and second conditional responses differ',()=>{
  const chart=read('jack-ten','sqp25-BTN-SB',...afterButton('jam-BB','jam-back'));
  chart(0,[1.4232,.0097,.0082],'jam');
  chart(1,[99.64,97.6,0,1.36,.08,1.11],'jam');
  chart(2,[.01421,.00351,-.03236,-.00694,-.06,-.04335],'jam');
  chart(3,[18.8722,.129,.1084],'jam');
  chart(4,[99.99,10.01,99.82,30.99,58.44,33.86,41.7,.17,93.83],'call');
  chart(5,[100,100,100,56,66.01,63.42,95.1,59.79,98],'call');
});
