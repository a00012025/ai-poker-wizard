import {test} from 'node:test';
import assert from 'node:assert/strict';
import {articleById} from './study/catalog.js';
import {lessonStudy} from './study/lesson-study.js';
import {articleText} from './study/documents.js';
import {handClass} from './study/hand-classes.js';
import nodes from './study/data.js';

const sb=(d,p)=>'d'+d+'-'+p+'-SB-2jam';
const bb=(d,p)=>'c'+d+'-BB-'+p;
const opens=(d,p)=>'c'+d+'-'+p;
const seats=(d,...pushers)=>pushers.flatMap(p=>[sb(d,p),bb(d,p)]);
const early=['UTG','UTG+1'],late=['CO','BTN'],middle=['UTG+1','CO','BTN'];

function read(slug,first,...others){
  const id='tiny-blinds-'+slug,entry=articleById.get(id);
  assert.equal(entry?.chapter.route,'preflop',id);
  const lesson=entry.lesson,{controls}=lessonStudy(lesson);
  const {nodeIds,examples}=controls;
  assert.equal(nodeIds[0],first);
  assert.equal(examples[0],handClass(lesson.holding));
  for(const key of others)assert.ok(nodeIds.includes(key),key);
  nodeIds.forEach((key,i)=>{
    const n=nodes[key];
    assert.ok(n.hands[examples[i]]?.reach>0,[key,examples[i]].join(' '));
    assert.equal(n.mode,'ChipEV');
    assert.ok(n.stacks.every(d=>d===n.depth));
  });
  const md=articleText(entry);
  return (idx,values,colors=null)=>{
    const {chart}=lesson.sections[idx];
    assert.deepEqual(chart.rows.map(([,v])=>v),values,chart.label);
    assert.deepEqual(chart.colors,colors,chart.label);
    assert.ok(md.includes(chart.label),chart.label);
  };
}

test('Two 41.18% ranges differ on Q8o and 76s. Only BB can convert call EV directly to heads-up equity',()=>{
  const chart=read('queen',sb(4,'CO'),...seats(4,...middle));
  chart(0,[100,0,0,100,0,100,0,100],Array(4).fill(['jam','call']).flat());
  chart(1,[-.113,.333,.031,-.108,-.021,.416,.031,.08,.142,.552,.06,.27],'call');
  chart(2,[25.62,41.14,24.06,40.86,30.26,40.49,31.22,18.57]);
  chart(3,[60,80,60,80],'jam');
  chart(4,[36.57,38.49,39.02,39.07,41.65,39.67]);
  chart(5,[67.29,34.71,66.86,35.07,57.97,33.22,67.01,33.38]);
  chart(6,[35.23,35.45,37.03,35.74,39.64,35.68]);
  assert.equal(nodes[opens(4,'CO')].actions.at(-1).freq,.411765);
  assert.equal(nodes[sb(4,'CO')].actions.at(-1).freq,.41181);
  assert.equal(nodes[sb(4,'CO')].pot+3.5,10);
  assert.equal(nodes[bb(4,'CO')].pot+3,9.5);
});

test('Removing an eight cuts A8o, yet K8o fares worse against A8o. The blind changes the ranking',()=>{
  const chart=read('king-three',sb(5,'CO'),...seats(5,...middle));
  chart(0,[-.175,-.118,-.341,-.259,0,.084,-.058,.071,.171,.255,.187,.363],'call');
  chart(1,[39.66,24.36,28.14,40.31,34.4,30.06,33.04,43.85]);
  chart(2,[6,6,36,36,69,72],'jam');
  chart(3,[38.12,37.46,41.21,42.62,43.72,46.18]);
  chart(4,[37.32,36.54,40.23,40.97,42.67,44.55]);
  chart(5,[.246,-.172,-.113,.054,.556,.161,.219,.427,.823,.468,.527,.799],'call');
  assert.equal(nodes[sb(5,'CO')].hands.K2s.freq[1],.715);
  assert.equal(nodes[bb(5,'CO')].pot+4,11.5);
});

test('Against UTG+1 the SB drops A7o at 8bb. A7o itself reaches the 8bb open jam with 35%',()=>{
  const chart=read('ace-seven',sb(7,'UTG+1'),...seats(7,...early),...seats(8,...early));
  chart(0,[-.149,.108,.131,.479,-.292,-.087,-.247,.129],'call');
  chart(1,[0,0,100,100,100,100,0,0,0,0,35,100],'jam');
  chart(2,[9,7,9,9,9,7,0,2.45,9,0,3.15,7],'jam');
  chart(3,[61.6,64.97,50,66.52,33.48,50,57.48,57.39]);
  chart(4,[41.01,42.67,42.93,45.13,40.81,41.95,41.37,43.23]);
  chart(5,[41.05,42.77,43.14,45.41,41.14,42.3,41.63,43.86]);
  chart(6,[-.082,.445,.149,.66,-.349,.248,-.24,.35],'call');
  assert.equal(nodes[sb(8,'UTG+1')].pot+7.5,18);
  assert.equal(nodes[bb(8,'UTG+1')].pot+7,17.5);
});

test('UTG jams no AA at 9bb but SB calls KTs only versus UTG+1. Removing QJo helps JTs and hurts KTs',()=>{
  const chart=read('king-ten',sb(9,'UTG+1'),...seats(9,...early));
  chart(0,[100,0,6,94,3.5,0,8.5,91.5,0,100,0,100],Array(6).fill(['raise','jam']).flat());
  chart(1,[-.098,-.122,-.424,-.33,.142,.023,-.331,.002],'call');
  chart(2,[5.49,3,9,12,5.49,6,12,6,5.49,6,12,9],'jam');
  chart(3,[17.9,19.15,20.99,61.54,52.51,30.6,62.76,63.25,64.79]);
  chart(4,[43.72,44.3,42.82,43.12,43.67,42.88,41.32,41.78,41.72]);
  chart(5,[.237,.218,-.093,-.722,-.099,.491,.374,.003,-.624,.079],'call');
  chart(6,[42.24,42.14,40.55,40.52,43.54,42.94,41.04,41.43]);
  assert.equal(nodes[bb(9,'UTG')].pot+8,19.5);
});

const six=['UTG','UTG+1','CO','BTN'];
test('At 6bb against CO, 87s and J8s remove the same number of 98s but only J8s can call in BB',()=>{
  const chart=read('eight-seven',bb(6,'CO'),...seats(6,...six));
  chart(0,[23,26.01,35.55,45.4],'jam');
  chart(1,[-.03,-.016,-.012,.015,.081,.111,-.028,.186,.664,.065,.398,1.289],'call');
  chart(2,[0,0,0,0,0,3,0,2.235,0,0,3,9,3,3,0,3,9,3,3,9],'jam');
  chart(3,[31.85,68.25,32.14,69.59,31.72,29.92,34.19,31.99,39.17,47.87]);
  chart(4,[36.81,36.92,36.95,37.15,37.64,37.86,36.83,38.41,41.96,37.52,39.99,46.59]);
  chart(5,[-.334,-.35,-.429,-.295,-.253,-.305,-.306,-.139,.121,-.236,.015,.574],'call');
  assert.equal(nodes[bb(6,'CO')].pot+5,13.5);
  assert.equal(nodes[sb(6,'CO')].pot+5.5,14);
});

test('Six observed folds reverse the ranking of UTG+1 versus CO for BB 87s, with a separate K9o residual',()=>{
  const chart=read('six-folds',bb(6,'UTG+1'),...six.map(p=>bb(6,p)),...six.map(p=>opens(6,p)));
  chart(0,[38.22,38.88,39.46,40.29]);
  chart(1,[38.22,37.47,36.84,38.88,37.91,37.21,39.46,37.83,36.83,40.29,38.7,37.53]);
  chart(2,[-.104,-1.277,-.073,-1.594,-.039,-2.598,-.15,-2.609]);
  chart(3,[24.74,23.05,21.94,20.16,16.2,14.59,12.72,11.67]);
  chart(4,[34.27,32.72,34.27,32.42,34.27,31.3,34.27,31.04]);
  chart(5,[-.039,-2.598,-.376,-1.286,-1.066,-.677]);
  chart(6,[-.029,-.028,.191,.186,.627,.664],'call');
});

test('K9o versus BTN shoving 9bb mixes in SB. Only the K9s call has real breathing room',()=>{
  const chart=read('king-nine',sb(9,'BTN'),...[7,8,9].flatMap(d=>seats(d,...late)));
  chart(0,[0,100,0,100,0,24],'call');
  chart(1,[-.156,.44,-.387,.222,-.593,-.001],'call');
  chart(2,[45,27,27,26.73,13.185,26.955],'jam');
  chart(3,[69.94,71.15,73.54,74.72,25.84,29.84,30.72,34.42]);
  chart(4,[47.85,44.22,46.54,43.53,45.76,43.37]);
  chart(5,[-.997,.11,.114,-.588,.69,.799],'call');
  chart(6,[40.84,46.01,40.57,44.97,40.42,44.19]);
});

test('A2o overtakes 22 versus BTN while non-pair Ax weighs less. The isolated 9bb matchup ranks them differently',()=>{
  const chart=read('deuces',sb(8,'CO'),...[7,8,9].flatMap(d=>seats(d,...late)));
  chart(0,[.095,.183,-.072,.071,-.323,-.047],'call');
  chart(1,[.585,.302,.407,.179,.23,.062],'call');
  chart(2,[71.94,141,152,72.88,184,152,71.88,140.93,256.52,72.85,183.94,255.52],'jam');
  chart(3,[28.77,35.98,55.04,18.84,52.47,49.04,28.76,35.98,55.82,18.84,52.47,49.63]);
  chart(4,[26.15,52.6,59.46,52.58,57.2,50.67,54.77,48.61,29.56,18.21]);
  chart(5,[42.5,42.91,45.2,43.61,45.72,46.32,46.27,44.58]);
  chart(6,[.842,.805,1.428,.974,.657,.663,1.218,.817,.367,.503,1.033,.694],'call');
});

test('With nine blinds, adjusting only the BTN range favours 22. The boards make A2o better',()=>{
  const chart=read('nine-folds',bb(9,'BTN'),bb(9,'CO'),...late.map(p=>opens(9,p)),sb(9,'CO'),sb(9,'BTN'));
  chart(0,[100,100,0,100,0,100,0,99.5,0,0,0,0],'fold');
  chart(1,[45.728,46.022,46.33,46.245,45.326,44.587]);
  chart(2,[45.728,45.143,46.33,46.245,46.679,44.587]);
  chart(3,[7.826,8.922,6.246,7.423,51.842,48.004,51.842,47.363]);
  chart(4,[28.8,31.769,18.807,17.616,28.791,32.305,18.807,17.504]);
  chart(5,[41.531,40.869,40.413,45.776,44.753,44.225]);
  chart(6,[.368,.367,.503,.503,-.119,-.119,1.034,1.033,.694,.694,.624,.617],'call');
});


const over=(d,p)=>'tiny-'+d+'-'+p+'-sb-call-BB';
const shortSeats=['UTG+1','CO'];
const shortBlinds=d=>[...seats(d,...shortSeats),...shortSeats.map(p=>over(d,p))];

test('SB 87o calls only UTG+1 for 3bb. Against CO, T7o beats it despite lower two-hand equity',()=>{
  const chart=read('seven',sb(3,'UTG+1'),sb(3,'UTG'),...shortBlinds(3));
  chart(0,[-.002,-.03,.023,-.015,-.011,.024],'call');
  chart(1,[0,0,0,0,0,0,0,0,100,100,100,100],'jam');
  chart(2,[30.73,28.08,30.22,38.29,28.88,37.27,29.32,36.29]);
  chart(3,[35.16,34.04,35.75,34.61,36.14,35.71]);
  chart(4,[97.29,85.85,96.3,87.28],'call');
  chart(5,[.001,.357,.055,.372,.17,.34],'call');
});

test('After the SB calls, 3bb BB 52o on both tables falls below 20% only once we condition on five folds',()=>{
  const chart=read('five-two',over(3,'CO'),...shortBlinds(3));
  chart(0,[.053,.031,-.046,.037,-.007,-.028],'call');
  chart(1,[34.77,32.27,34.91,24.02,24.51,35.13]);
  chart(2,[-.065,-.202,-.177,-.08,-.227,-.196],'call');
  chart(3,[30.08,27.51,21.08,19.34,30.46,27.24,21.42,19.22]);
  chart(4,[18.86,.91,19.22,23.17,1.4,23.79]);
  chart(5,[.043,.037,-.078,-.08,-.18,-.196,.379,.373],'call');
});

test('At 2bb, the SB folds 82o even though BB can call in either pot. Compare with three blinds after the same action',()=>{
  const chart=read('two',sb(2,'CO'),...shortBlinds(2),...shortBlinds(3));
  chart(0,[-.251,-.281,-.01,.003,-.244,-.292,.024,.024],'call');
  chart(1,[.407,.371,.238,.233,.439,.344,.25,.227],'call');
  chart(2,[99.91,99.94,99.65,99.71],'call');
  chart(3,[29.17,26.16,19.98,17.95,29.31,26.58,19.64,17.72]);
  chart(4,[.249,.238,.257,.25,-.197,-.202,-.228,-.227],'call');
  chart(5,[.007,.415,.001,.436],'call');
});

test('the button shove prices 72o differently from the small blind and from a two-player simulation',()=>{
  const check=read('button-seven',bb(3,'BTN'),...seats(3,'BTN'),...late.map(p=>opens(3,p)));
  check(0,[18.18,26.67,31.58,34.78]);
  check(1,[.409,-.05,-.506,-.927],'call');
  check(2,[25.62,26,26.25,26.72]);
  check(3,[0,100,100,0,100,100,0,100,100,0,99.5,100,0,23.5,100,0,0,100],'fold');
  check(4,[29.818,27.705,26.069,26.67]);
  check(5,[29.968,29.91,25.051,29.818,29.802,26.069,29.755,29.792,26.293,29.707,29.755,26.784]);
  check(6,[.378,.409,-.045,-.05,-.502,-.506,-.92,-.927],'call');
});

test('changing the kicker, the high card or a suit moves 72o across the same 3bb price',()=>{
  const check=read('button-three',bb(3,'BTN'),sb(3,'BTN'),opens(3,'BTN'));
  check(0,[-.05,.053,.03,.248,-.044],'call');
  check(1,[0,100,100,100,0],'call');
  check(2,[-.044,-.011,.044,-.045,-.05,.03,.116],'call');
  check(3,[34.77,32.51,32.27,34.66,31.68,23.42,14.78,6.47,27.46]);
  check(4,[25.385,1.366,26.903,1.355,26.038,1.643,29.452,1.314,25.396,1.253]);
  check(5,[-.045,-.05,.069,.053,.014,.03,.258,.248,-.048,-.044],'call');
});

test('T8o can be a button fold, small blind fold and big blind call at the same price level',()=>{
  const check=read('button-eight',bb(5,'BTN'),...seats(4,'BTN'),...seats(5,'BTN'));
  check(0,[100,100,63,0],'jam');
  check(1,[100,100,0,0],'call');
  check(2,[1.111,.856,.766,.527,.405,.18,.098,-.131],'call');
  check(3,[3,3,3,3,6,3,6,6],'jam');
  check(4,[67.74,28.01,63.37,28.73,29.6,14.45,27.47,29.32]);
  check(5,[38.38,33.75,18.18,36.88,33.69,26.67,35.84,33.47,31.58,35.63,33.64,34.78]);
  check(6,[37.558,35.623,36.812,33.721]);
});
