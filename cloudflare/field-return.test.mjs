import test from 'node:test';
import assert from 'node:assert/strict';
import {fieldReturnTopics} from './study/content/icm/field-return-topics.js';
import nodes from './study/data.js';
import {handClass} from './study/hand-classes.js';

const articles=fieldReturnTopics.flatMap(t=>t.list);
const ev=' GTOW EV',count=' 組';
function check(slug,roots,hero){
  const l=articles.find(l=>l.id==='field-return-'+slug);
  assert.ok(l,slug);
  assert.equal(l.focus,hero);
  assert.equal(handClass(l.holding),hero);
  assert.deepEqual(l.nodeIds.slice(0,roots.length),roots);
  for(const id of roots){
    const n=nodes[id];
    assert.equal(n.mode,'ICM');
    assert.ok(n.hands[hero]?.reach>0,id);
    assert.ok(n.line[0].split('-').filter(x=>x.startsWith('R')).length>=2);
  }
  return (i,color=null,unit='%')=>{
    const c=l.sections[i].chart;
    assert.equal(c.unit,unit,c.label);
    assert.deepEqual(c.colors,color,c.label);
    assert.equal(c.rows.length,new Set(c.rows.map(r=>r[0])).size,c.label);
    return c.rows.map(([,x])=>x);
  };
}

test('Button with 5bb to spare: A9s folds despite almost identical equity when the field falls from 180 to 160',()=>{
  const v=check('five-behind',['t10275-BTN-BB3-jam','t10260-BTN-BB3-jam','t9572-BTN-BB3-jam','t9524-BTN-BB3-jam','t11588-BTN-BB3-jam'],'A9s');
  assert.deepEqual(v(0,null,count),[2.28,3.24,4,3.99,4]);
  assert.deepEqual(v(1,'call'),[100,100,100,100,100,100,.02,100,0,0]);
  assert.deepEqual(v(2,'jam'),[15.68,15.26,10.97,11.43,10.46]);
  assert.deepEqual(v(3,'jam'),[100,100,25.08,0,0]);
  assert.deepEqual(v(4),[51.97,52.43,50.83,49,48.9]);
  assert.deepEqual(v(5,'call',ev),[.12382,-.11357]);
});

test('BB sometimes jams a much smaller range while AJo still cannot call profitably in prize EV',()=>{
  const v=check('bigger-ace',['t10246-BTN-BB3-jam','t10082-BTN-BB3-jam','t9645-BTN-BB3-jam','t12079-BTN-BB3-jam'],'AJo');
  assert.deepEqual(v(0,'jam'),[1.38,5.87,6.05,4.09]);
  assert.deepEqual(v(1,'call'),[.01,100,100,100]);
  assert.deepEqual(v(2,'jam'),[0,79.15,99.98,97.81]);
  assert.deepEqual(v(3),[55.52,51.09,50.75,53.91]);
  assert.deepEqual(v(4,'call',ev),[-.33831,.63255,.61951,.88152]);
  assert.deepEqual(v(5,'call',ev),[-2.14253,-1.97263,.12514,.086,.09539,.02037,.06411,-.03099]);
});

test('The equity of KTs goes up as calls disappear between 100, 50, 24 and 16 players',()=>{
  const v=check('two-kings',['t10142-BTN-BB3-jam','t9883-BTN-BB3-jam','t11871-BTN-BB3-jam','t12351-BTN-BB3-jam'],'KTs');
  assert.deepEqual(v(0,'call'),[100,100,23.58,0]);
  assert.deepEqual(v(1,'jam'),[6.92,7.39,7.16,7.3]);
  assert.deepEqual(v(2,'jam'),[96.39,99.06,98.28,99.37]);
  assert.deepEqual(v(3),[49.7,49.04,49.37,48.89,51.39,50.62,53.07,52.24]);
  assert.deepEqual(v(4,'call',ev),[.10566,.07968,-.00768,-.04001]);
  assert.deepEqual(v(5,'call'),[100,100,89,59.02]);
});

test('Few offsuit threes reach a late BB raise, even if the remaining ones almost all jam',()=>{
  const v=check('thin-ace',['t10275-BTN-BB3','t10260-BTN-BB3','t12265-BTN-BB3'],'A3o');
  assert.deepEqual(v(0,null,count),[3,3.76,1.25]);
  assert.deepEqual(v(1,'jam'),[14.69,51.74,99.99]);
  assert.deepEqual(v(2,'raise'),[20.57,51.92,100]);
  assert.deepEqual(v(3),[39.71,39.93,40.07]);
  assert.deepEqual(v(4,'jam',ev),[-.00622,.00289,.01309]);
  assert.deepEqual(v(5,'call'),[24.78,42.31,97.02]);
});

test('At 7.5bb KJs uses the distinct 29.9bb option while short pairs can still call',()=>{
  const v=check('last-tenth',['t10200-BTN-BB3','t10142-BTN-BB3','t9883-BTN-BB3'],'KJs');
  assert.deepEqual(v(0,'call'),[36.57,2.55,6.43]);
  assert.deepEqual(v(1,'raise'),[32.78,28.53,26.63]);
  assert.deepEqual(v(2,'jam'),[30.65,55.05,38.79]);
  assert.deepEqual(v(3,'raise'),[13.87,28.15]);
  assert.deepEqual(v(4,'jam',ev),[.00034,.00022]);
  assert.deepEqual(v(5,'call'),[.22,29.45,16.64]);
});

test('Changing 8 to 7 also introduces 14. A9s switches from jam to call without using that extra action',()=>{
  const v=check('cheaper-ace',['t11871-BTN-BB3','t12351-BTN-BB3'],'A9s');
  assert.deepEqual(v(0,'call'),[.15,100]);
  assert.deepEqual(v(1,'jam'),[99.85,0]);
  assert.deepEqual(v(2,'raise'),[71.89,43.89]);
  assert.deepEqual(v(3),[52.48,53.61]);
  assert.deepEqual(v(4,'jam',ev),[.01447,-.01437]);
  assert.deepEqual(v(5,'jam'),[99.93,100,.01,99.89]);
});

test('Button 32 facing 8: QJs moves to 16 while 98s has no profitable 4bet',()=>{
  const v=check('queen-jack',['t10277-BTN-BB3','t10067-BTN-BB3'],'QJs');
  assert.deepEqual(v(0,'call'),[70.17,21.57]);
  assert.deepEqual(v(1,'raise'),[19.82,72.72]);
  assert.deepEqual(v(2,'raise'),[51.13,51.24]);
  assert.deepEqual(v(3),[46.6,47.51]);
  assert.deepEqual(v(4,'raise',ev),[-.00451,.00348]);
  assert.deepEqual(v(5,'raise',ev),[-.15692,-.14253]);
});

test('SB changes both the price and the AJo fraction; the extra non-all-in raise belongs mostly to AA',()=>{
  const v=check('jack-suited',['cold-9765-UTG-back','cold-10246-UTG-back'],'AJs');
  assert.deepEqual(v(0,'call'),[5.68,76.91]);
  assert.deepEqual(v(1,'raise'),[3.09,83.41]);
  assert.deepEqual(v(2),[48.3,51.22]);
  assert.deepEqual(v(3,'jam'),[88.06,23]);
  assert.deepEqual(v(4,'call',ev),[0.00356,0.08586]);
  assert.deepEqual(v(5,'call'),[2.22,43.09]);
});

test('TT reaches both sizes before SB calls 15 or 17 and AJo folds',()=>{
  const v=check('tens-small',['cold-9765-UTG-catch','cold-10246-UTG-catch'],'TT');
  assert.deepEqual(v(0,null,count),[6,0.37,3.4,10.01]);
  assert.deepEqual(v(1,'jam'),[88.06,100,23,96.26]);
  assert.deepEqual(v(2),[49.07,34.42,48.48,36.06]);
  assert.deepEqual(v(3,'call'),[100,0,100,0]);
  assert.deepEqual(v(4,'call',ev),[1.55343,-0.41136,0.52966,-0.91245]);
  assert.deepEqual(v(5),[33.59,35.46]);
});

test('Keep sub-basis-point pushes visible separately from common SB raises and reject the uncalled overage',()=>{
  const v=check('excess',['cold-9765-UTG-jam-back','cold-10246-UTG-jam-back','cold-9765-BTN-jam-back'],'AQs');
  assert.deepEqual(v(0,'jam'),[0.0009,0.0054,0.0016]);
  assert.deepEqual(v(1,'raise'),[8.79,8.37,17.87]);
  assert.deepEqual(v(2,null,'bb'),[12,12,2]);
  assert.deepEqual(v(3),[43.48,43.48,45.45]);
  assert.deepEqual(v(4,'call'),[99.34,32.84,100]);
  assert.deepEqual(v(5),[47.68,54.8,63.13]);
});

test('A9o and QTs with 8bb left to call diverge when the SB pushes against LJ',()=>{
  const v=check('ten-short',['cold-9572-UTG-back','fu-9572-LJ-back','fu-9524-LJ-back'],'A9o');
  assert.deepEqual(v(0,'call'),[0,100,100]);
  assert.deepEqual(v(1,'jam'),[11.83,14.75,14.89]);
  assert.deepEqual(v(2,'jam'),[0,99.99,99.99]);
  assert.deepEqual(v(3),[35.71,39.39,39.67]);
  assert.deepEqual(v(4,'call',ev),[-0.16368,0.08113,0.06411]);
  assert.deepEqual(v(5,'call'),[0,100,0.03]);
});

test('30bb AQo: separate SB jamming into openers from calling the CO four-bet',()=>{
  const v=check('which-push',['cold-11594-CO-jam-back','cold-11564-CO-jam-back','cold-11594-UTG-jam-back','cold-11564-CO-catch'],'AQo');
  assert.deepEqual(v(0,'jam'),[2.4036,0.0008,0.0035]);
  assert.deepEqual(v(1,'call'),[46.11,37.7,0]);
  assert.deepEqual(v(2),[53.94,58.29,34.62]);
  assert.deepEqual(v(3,'jam'),[43.83,0.55,4.64]);
  assert.deepEqual(v(4,'call'),[25.45,0,100]);
  assert.deepEqual(v(5,'call',ev),[0.00226,-0.79952,0.80753]);
});

test('The rare A7s that 3-bets 6 calls 12 while almost four combos push against 9',()=>{
  const v=check('ace-seven',['fu-9765-cold-BTN-R12','fu-10246-cold-BTN-R9','fu-11623-cold-BTN-R9','fu-11617-cold-BTN-R9'],'A7s');
  assert.deepEqual(v(0,null,count),[0.27,4,4,4]);
  assert.deepEqual(v(1,'call'),[96.2,2.86,2.5,9.02]);
  assert.deepEqual(v(2),[15.36,24.14,27.19,32.38]);
  assert.deepEqual(v(3),[37.3,31.65,31.86,32.64]);
  assert.deepEqual(v(4,'jam'),[0,96.7,97.5,90.98]);
  assert.deepEqual(v(5,'call'),[0,99.53,100,100]);
});

test('Facing the same CO nine, AJs adds shoves when the shorter stack changes seats unlike A6s',()=>{
  const v=check('two-nines',['fu-10246-cold-BTN-R9','fu-9524-cold-BTN-R9'],'AJs');
  assert.deepEqual(v(0,null,count),[0.98,1.15]);
  assert.deepEqual(v(1,'raise'),[0,36.81]);
  assert.deepEqual(v(2),[24.14,10.21]);
  assert.deepEqual(v(3),[47.21,46.25]);
  assert.deepEqual(v(4,'jam'),[0,86.51]);
  assert.deepEqual(v(5,'jam'),[79.42,0]);
});

test('Facing SB 3-bets QJs survives in HJ, while KJs survives both positions',()=>{
  const v=check('queen-position',['fu-9648-UTG+1-back','fu-9648-HJ-back','fu-10237-UTG+1-back','fu-10237-HJ-back','fu-11594-UTG+1-back','fu-11594-HJ-back'],'QJs');
  assert.deepEqual(v(0,'raise'),[7.93,10.22,6.64,8.96,6.09,8.42]);
  assert.deepEqual(v(1,'call'),[45.26,25.3,25.14,97.79,1.64,93.35]);
  assert.deepEqual(v(2,'jam'),[48.19,74.7,0,0.16,0,0.2]);
  assert.deepEqual(v(3),[0,7.61,6.44,20.07,15.31,26.69]);
  assert.deepEqual(v(4),[37.34,40.29,37.11,39.2,38,40.29]);
  assert.deepEqual(v(5,'call'),[66.36,0,99.4,85.02,92.08,99.43]);
});

test('A smaller four-bet stays available for JJ and AQo but does not absorb the whole switch from jamming',()=>{
  const v=check('two-jacks',['fu-9648-UTG+1-back','fu-9648-HJ-back','fu-10237-UTG+1-back','fu-10237-HJ-back','fu-11594-UTG+1-back','fu-11594-HJ-back'],'JJ');
  assert.deepEqual(v(0,'jam'),[95.08,99.98,21.98,5.57,19.33,38.6]);
  assert.deepEqual(v(1,'call'),[0,0,75.4,91.24,68.57,61.4]);
  assert.deepEqual(v(2,'raise'),[4.92,0.02,2.62,3.19,12.1,0]);
  assert.deepEqual(v(3),[55.87,59.39,55.54,58.39,56.78,58.65]);
  assert.deepEqual(v(4,'raise'),[0.06,0,15.95,0,32.09,3.22]);
  assert.deepEqual(v(5,'jam'),[53.54,100,2.09,60.55,0.3,33.47]);
});

test('HJ flat frequency shrinks but more weighted 76s combos see a flop',()=>{
  const v=check('seven-six',['fu-9765-HJ-back','fu-10246-HJ-back','fu-11623-HJ-back'],'76s');
  assert.deepEqual(v(0,null,count),[0.29,1.28,4]);
  assert.deepEqual(v(1,'call'),[98.1,93.96,34.19]);
  assert.deepEqual(v(2,'call',count),[0.29,1.2,1.37]);
  assert.deepEqual(v(3),[37.06,37.97,38.13]);
  assert.deepEqual(v(4,'call',ev),[0.00865,0.00486,-0.00093]);
  assert.deepEqual(v(5,'call'),[33.9,70.37,95.47]);
});

test('UTG+1 jams more small offsuit aces late but BB still folds A7o to the shove',()=>{
  const v=check('seven-fold',['fu-9572-UTG+1-BB-R5-R15','fu-9524-UTG+1-BB-R4.5-R15','fu-11588-UTG+1-BB-R5-R15','fu-11601-UTG+1-BB-R5-R15'],'A7o');
  assert.deepEqual(v(0,null,count),[3.3,1.12,0.93,0.43]);
  assert.deepEqual(v(1,'jam'),[35.74,31.91,36.58,30.93]);
  assert.deepEqual(v(2),[0,3.16,7.8,20.88]);
  assert.deepEqual(v(3),[34.5,37.71,40.7,44.99]);
  assert.deepEqual(v(4),[34.5,36.93,38.91,40.49]);
  assert.deepEqual(v(5,'call',ev),[-0.21024,-0.59477,-0.57587,-0.54796]);
});

test('LJ against BB ATo: improving showdown share coexists with a shrinking edge in tournament EV',()=>{
  const v=check('ten-edge',['fu-9572-LJ-BB-R5-R15','fu-9524-LJ-BB-R4.5-R15','fu-11588-LJ-BB-R4.5-R15','fu-11601-LJ-BB-R5-R15'],'ATo');
  assert.deepEqual(v(0,null,count),[0.82,0.47,0.08,0.17]);
  assert.deepEqual(v(1,'call'),[100,100,100,98.8]);
  assert.deepEqual(v(2),[38.54,43.78,48.12,50.11]);
  assert.deepEqual(v(3,'call',ev),[0.35561,0.23326,0.1722,0.01988]);
  assert.deepEqual(v(4),[45.89,47.44]);
  assert.deepEqual(v(5,'call',ev),[1.2655,1.15233,1.07843,0.80411]);
});
