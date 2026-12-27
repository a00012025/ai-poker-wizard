import test from 'node:test';
import assert from 'node:assert/strict';
import {compactFieldTopics} from './study/content/pko/compact-field-topics.js';
import nodes from './study/data.js';
import {handClass} from './study/hand-classes.js';

const articles=compactFieldTopics.flatMap(t=>t.list);
const ev=' GTOW EV',count=' 組';
function check(slug,roots,focus){
  const l=articles.find(l=>l.id==='compact-field-'+slug);
  assert.ok(l,slug);
  assert.equal(handClass(l.holding),focus);
  assert.equal(l.focus,focus);
  assert.deepEqual(l.nodeIds.slice(0,roots.length),roots);
  for(const id of roots){
    const n=nodes[id];
    assert.match(n.gametype,/200PT/);
    assert.deepEqual(n.stacks,Array(8).fill(n.stacks[0]));
    assert.ok(n.hands[focus]?.reach>0,id);
  }
  if(l.bountyStudy){
    const {id,hand}=l.bountyStudy;
    assert.ok(l.nodeIds.includes(id)&&nodes[id].mode==='PKO'&&nodes[id].hands[hand]?.reach>0,id);
  }
  return (i,color=null,unit='%')=>{
    const c=l.sections[i].chart;
    assert.equal(c.unit,unit,c.label);
    assert.deepEqual(c.colors,color,c.label);
    assert.equal(c.rows.length,new Set(c.rows.map(r=>r[0])).size,c.label);
    return c.rows.map(([,x])=>x);
  };
}

test('100bb: ordinary UTG+1 drops 87s but mixes 76s; compare with 2.1bb BB reraises instead of imputing range equity',()=>{
  const v=check('eight-seven',['t3280-UTG+1','k3254-UTG+1','t3280-LJ','k3254-LJ','t3280-HJ','k3254-HJ'],'87s');
  assert.deepEqual(v(0,'raise'),[18.99,20.5,22.69,24.08,28.06,29.71]);
  assert.deepEqual(v(1,'raise'),[0,100,41.57,100,100,100]);
  assert.deepEqual(v(2,'raise'),[31.97,100,54.87,100,99.99,100]);
  assert.deepEqual(v(3,'raise',ev),[-0.00079,0.00621,0.00001,0.01561,0.00344,0.03264]);
  assert.deepEqual(v(4,'raise'),[4.22,5.7,5.17,7.08,7.22,8.57]);
  assert.deepEqual(v(5,'raise'),[47.5,67.39,42.93,74.27,64.38,47.91]);
});

test('The extra PKO opens in LJ do not include A9o and the actual price changes at CO',()=>{
  const v=check('offsuit-nine',['t3280-LJ','k3254-LJ','t3280-HJ','k3254-HJ','t3280-CO','k3254-CO'],'A9o');
  assert.deepEqual(v(0,'raise'),[18.68,0,100,100,100,100]);
  assert.deepEqual(v(1,'raise',ev),[-0.00003,-0.00425,0.00523,0.00509,0.02204,0.02524]);
  assert.deepEqual(v(2,'raise'),[85.29,95.52,100,100,100,100]);
  assert.deepEqual(v(3,'raise'),[0,0,0,0,65.1,92.48]);
  assert.deepEqual(v(4,'raise'),[0,37.79,0.03,71.6,18.8,100]);
  assert.deepEqual(v(5,'call'),[99.79,100,90.61,100,100,100]);
});

test('BB 96o calls less often vs CO despite wider RFI than HJ. Check 65o and both 2.1 and 2.2 prices',()=>{
  const v=check('six-nine',['t3280-BB-UTG+1','k3254-BB-UTG+1','t3280-BB-LJ','k3254-BB-LJ','t3280-BB-HJ','k3254-BB-HJ','t3280-BB-CO','k3254-BB-CO'],'96o');
  assert.deepEqual(v(0,'call'),[60.81,67.14,62.6,67.98,66.27,71.25,65.74,70.23]);
  assert.deepEqual(v(1,'call'),[0,98.95,16.33,100,89.38,100,46.55,100]);
  assert.deepEqual(v(2,'call',ev),[-0.00346,0.00186,-0.00016,0.00738,0.00027,0.01482,-0.00004,0.00768]);
  assert.deepEqual(v(3,'call'),[100,100,100,100,100,100,100,100]);
  assert.deepEqual(v(4,'call'),[58.84,100,99.99,100,100,100,92.61,100]);
  assert.deepEqual(v(5,'raise',ev),[-0.0227,-0.07099,-0.01398,-0.05572,-0.01089,-0.04234,-0.01067,-0.0553]);
});

test('Position and suitedness switch reraises at 100bb; stronger reactions against cutoff belong to a different price',()=>{
  const v=check('tens-ace',['t3280-BB-UTG+1','k3254-BB-UTG+1','t3280-BB-LJ','k3254-BB-LJ','t3280-BB-HJ','k3254-BB-HJ','t3280-BB-CO','k3254-BB-CO'],'TT');
  assert.deepEqual(v(0,'raise'),[0,27.44,5.82,71.82,13.51,100,35.88,99.84]);
  assert.deepEqual(v(1,'raise',ev),[-0.002,-0.00058,-0.0004,-0.00036,-0.00058,0.0167,-0.00016,0.07041]);
  assert.deepEqual(v(2,'raise'),[0,15.77,0,29.69,4.63,50.19,10.47,99.99]);
  assert.deepEqual(v(3,'raise'),[0,0.7,0,37.79,0.03,71.6,18.8,100]);
  assert.deepEqual(v(4,'raise'),[0,100,0.02,100,28.9,100,100,100]);
  assert.deepEqual(v(5,'raise'),[5.66,0,8.28,0,17.09,0.18,32.51,55.62]);
});

test('BB 44 against a limp chooses check or four. Preserve both the three-bet and limp options of the small blind',()=>{
  const v=check('limp-four',['t3280-BB-limp','k3254-BB-limp','t3280-SB','k3254-SB'],'44');
  assert.deepEqual(v(0,'call'),[84.18,81.04]);
  assert.deepEqual(v(1,'call'),[78.18,96.74]);
  assert.deepEqual(v(2,'raise'),[0.73,99.95]);
  assert.deepEqual(v(3,'raise',ev),[-0.00018,0.00674]);
  assert.deepEqual(v(4,'raise'),[8.7,95.93]);
  assert.deepEqual(v(5,'raise'),[100,99.97]);
});

test('Against SB 3.5, a 99 reraise to 11.37 and a shove are separate decisions',()=>{
  const v=check('blind-nines',['t3280-BB-SB','k3254-BB-SB','t3280-SB','k3254-SB'],'99');
  assert.deepEqual(v(0,'raise'),[6.94,9.79]);
  assert.deepEqual(v(1,'raise'),[21.82,3.26]);
  assert.deepEqual(v(2,'raise'),[0,98.94]);
  assert.deepEqual(v(3,'raise',ev),[-0.01951,0.04585]);
  assert.deepEqual(v(4,'raise'),[0,0]);
  assert.deepEqual(v(5,'raise'),[27.11,87.63]);
});

test('30bb 33 left: opposite A9o and QJo opening patterns do not move 55 at UTG',()=>{
  const v=check('two-early',['t3316-UTG','k3185-UTG','t3316-UTG+1','k3185-UTG+1','t3316-LJ','k3185-LJ'],'A9o');
  assert.deepEqual(v(0,'raise'),[17,16.56,19.51,18.67,23.07,22.43]);
  assert.deepEqual(v(1,'raise'),[80.77,0,100,52.12,100,100]);
  assert.deepEqual(v(2,'raise',ev),[-0.00005,-0.00806,0.00579,-0.0001,0.01733,0.01733]);
  assert.deepEqual(v(3,'raise'),[0.06,46.09,37.96,70.57,100,100]);
  assert.deepEqual(v(4,'raise'),[19.09,19.37,51.54,41.01,100,100]);
  assert.deepEqual(v(5,'raise'),[0,0,0,0,81.5,25.63]);
});

test('33 and Q9o have different cutoff growth in weighted combinations',()=>{
  const v=check('threes',['t3316-HJ','k3185-HJ','t3316-CO','k3185-CO','t3316-BTN','k3185-BTN'],'33');
  assert.deepEqual(v(0,'raise'),[28.3,26.58,34.2,35.05,43.44,46.39]);
  assert.deepEqual(v(1,'raise'),[0,0,0.01,51.58,64.92,100]);
  assert.deepEqual(v(2,'raise',count),[0,0,0,3.09,3.9,6]);
  assert.deepEqual(v(3,'raise',count),[0,0,5.82,10.66,12,12]);
  assert.deepEqual(v(4,'raise',ev),[-0.00732,-0.01021,-0.00354,0.00013,-0.00007,0.02927]);
  assert.deepEqual(v(5,'raise'),[86.31,64.71,100,100,100,100]);
});

test('QQ, JJ and AQ suited in BB at 30: the actual 7.5 bet and jam are distinct',()=>{
  const v=check('queens',['t3316-BB-UTG+1','k3185-BB-UTG+1','t3316-BB-LJ','k3185-BB-LJ','t3316-BB-HJ','k3185-BB-HJ','t3316-BB-CO','k3185-BB-CO'],'QQ');
  assert.deepEqual(v(0,'raise'),[4.02,6.74,4.83,7.66,5.83,9.31,7.58,11.44]);
  assert.deepEqual(v(1,'call'),[100,7.27,100,0,87.32,0,36.58,0]);
  assert.deepEqual(v(2,'raise'),[0,92.63,0,100,12.01,100,58.69,100]);
  assert.deepEqual(v(3,'raise',ev),[-0.15063,0.00063,-0.0668,0.05214,-0.02134,0.14423,-0.00126,0.28763]);
  assert.deepEqual(v(4,'raise'),[0,44,0,71.92,0,100,0,100]);
  assert.deepEqual(v(5,'raise'),[0,0,0,6.27,0,97.86,0,100]);
});

test('AKo switches to 7.5 where A4s keeps mostly flats. CO is a non-monotonic exception for AQo',()=>{
  const v=check('big-ace',['t3316-BB-UTG+1','k3185-BB-UTG+1','t3316-BB-LJ','k3185-BB-LJ','t3316-BB-HJ','k3185-BB-HJ','t3316-BB-CO','k3185-BB-CO'],'AKo');
  assert.deepEqual(v(0,'jam'),[1.64,0,1.46,0,0.71,0,0.69,0.73]);
  assert.deepEqual(v(1,'jam'),[88.6,0.21,73.4,0.06,27.46,0.01,23.54,0]);
  assert.deepEqual(v(2,'raise'),[11.4,99.79,22.4,99.94,46.48,99.99,76.46,100]);
  assert.deepEqual(v(3,'raise',ev),[-0.01291,0.09372,-0.00223,0.01102,0.03069,0.01493,0.00052,0.05504]);
  assert.deepEqual(v(4,'jam'),[81.22,0.01,73.43,0.29,2.52,0,5.47,0.05]);
  assert.deepEqual(v(5,'jam'),[0,0,0,0,0,0.06,0,29.31]);
});

test('BTN facing 30: distinguish frequency of the jam and of the AJo call, despite unresolved regular EV',()=>{
  const v=check('jack-catch',['t3316-BTN-BB3-jam','k3185-BTN-BB3-jam','t3316-BB-BTN','k3185-BB-BTN'],'AJo');
  assert.deepEqual(v(0,'jam'),[0.56,4.46]);
  assert.deepEqual(v(1,'jam'),[0,75.13]);
  assert.deepEqual(v(2,'jam'),[0,99.07]);
  assert.deepEqual(v(3,'call'),[1.56,100]);
  assert.deepEqual(v(4,'call',ev),[-2.22643,0.86994]);
  assert.deepEqual(v(5,'call'),[0,94.68]);
});

test('30bb BvB: compare SB 3 to 3.5 and BB 7.5 to 7 before treating a jump as bounty only',()=>{
  const v=check('jack-blind',['t3316-BB-SB','k3185-BB-SB','t3316-SB','k3185-SB'],'AJo');
  assert.deepEqual(v(0,'raise'),[7.32,30.3]);
  assert.deepEqual(v(1,'raise'),[12.99,92.67]);
  assert.deepEqual(v(2,'call'),[100,0]);
  assert.deepEqual(v(3,'jam'),[0,72.1]);
  assert.deepEqual(v(4,'raise'),[0.01,97.06]);
  assert.deepEqual(v(5,'call'),[100,93.81]);
});

test('PKO BB with 33 moves to jams by the HJ but BB 66 keeps calling until CO',()=>{
  const v=check('thirds',['k3226-BB-UTG','k3226-BB-UTG+1','k3226-BB-LJ','k3226-BB-HJ','k3226-BB-CO'],'33');
  assert.deepEqual(v(0,'raise'),[18.5,19.81,23.14,26.61,32.85]);
  assert.deepEqual(v(1,'jam'),[0,0,42.94,100,100]);
  assert.deepEqual(v(2,'jam',ev),[-0.0295,-0.0237,-0.0004,0.0184,0.02253]);
  assert.deepEqual(v(3,'jam'),[0.41,6.66,99.98,100,63.33]);
  assert.deepEqual(v(4,'call'),[100,100,100,99.23,0]);
  assert.deepEqual(v(5,'jam'),[0,1.51,100,100,100]);
});

test('CO open to 2 changes the response for T9s while KQs remains a flat',()=>{
  const v=check('ten-nine',['t3295-BB-CO','k3226-BB-CO','t3295-CO','k3226-CO'],'T9s');
  assert.deepEqual(v(0,'raise'),[22.85,32.85]);
  assert.deepEqual(v(1,'jam'),[100,0]);
  assert.deepEqual(v(2,'jam'),[0,100]);
  assert.deepEqual(v(3,'jam',ev),[-0.10832,0.00451]);
  assert.deepEqual(v(4,'jam'),[0,46.52]);
  assert.deepEqual(v(5,'call'),[100,100]);
});

test('Same 20bb open jam: AJs around the button has to compare three real ranges and two pot prices',()=>{
  const v=check('open-push',['t3295-BB-BTN-jam','t3295-BB-CO-jam','t3295-BB-SB-jam'],'AJs');
  assert.deepEqual(v(0,'jam'),[9.35,2.6,30.53]);
  assert.deepEqual(v(1,'jam'),[100,0,100]);
  assert.deepEqual(v(2,'call'),[100,0,100]);
  assert.deepEqual(v(3,'call',ev),[0.45329,-1.89432,1.33769]);
  assert.deepEqual(v(4,'call'),[40.23,0.35,100]);
  assert.deepEqual(v(5,'call'),[0,0,100]);
});

test('BB 88 switches to 98 percent jams against SB 3 even though total jam rate barely changes',()=>{
  const v=check('eight-blind',['t3295-BB-SB','k3226-BB-SB','t3295-SB','k3226-SB'],'88');
  assert.deepEqual(v(0,'jam'),[10.49,10.44]);
  assert.deepEqual(v(1,'raise'),[0.74,47.28]);
  assert.deepEqual(v(2,'jam'),[0,98.19]);
  assert.deepEqual(v(3,'jam',ev),[-0.1275,0.00527]);
  assert.deepEqual(v(4,'jam'),[99.99,0]);
  assert.deepEqual(v(5,'jam'),[99.99,9.39]);
});

test('The free check is the baseline. A 77 shove against a limp is not an instruction for 88 or 99',()=>{
  const v=check('limp-pair',['t3295-BB-limp','k3226-BB-limp','t3295-SB','k3226-SB'],'77');
  assert.deepEqual(v(0,'call'),[42.27,46.65]);
  assert.deepEqual(v(1,'call'),[65.04,43.46]);
  assert.deepEqual(v(2,'jam'),[0,96.12]);
  assert.deepEqual(v(3,'jam',ev),[-0.16904,0.04296]);
  assert.deepEqual(v(4,'raise'),[0,98.48]);
  assert.deepEqual(v(5,'raise'),[0.71,100]);
});

test('PKO study links open the decisive named HJ or CO comparison rather than the first seat in the figure',()=>{
  for(const [id,target] of [['six-nine','k3254-BB-HJ'],['tens-ace','k3254-BB-HJ'],['threes','k3185-CO']]){
    const l=articles.find(x=>x.id==='compact-field-'+id);
    assert.equal(l.bountyStudy.id,target);
  }
});
