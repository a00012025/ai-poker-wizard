import {test} from 'node:test';
import assert from 'node:assert/strict';
import {equalCourse} from './study/content/core/core-equal.js';
import {openingCourse} from './study/content/preflop/opening-course.js';
import {depthCourse} from './study/content/preflop/depth-course.js';
import {preflop} from './study/content/preflop/preflop.js';
import {edges} from './study/content/edges/edges.js';
import nodes from './study/data.js';
import {singleOpeningLessons} from './study/content/preflop/single-opening-lessons.js';
import {opposition} from './study/opposition.js';
import {gap} from './study/frequency.js';

const lessons=new Map([...equalCourse,...openingCourse,...depthCourse,...preflop,...edges,...singleOpeningLessons].map(l=>[l.id,l]));
function comparison(id,values,replies=[]){
  const lesson=lessons.get(id);
  for(const key of replies){
    assert.ok(lesson.nodeIds.includes(key),id+' missing reply '+key);
    assert.ok(nodes[key]?.line[0],key);
  }
  const section=lesson.sections.find(s=>s.chart?.rows.length===values.length&&
    s.chart.rows.every(([,v],i)=>v===values[i]));
  assert.ok(section,id+' missing comparison '+values);
  assert.ok(section.chart.insight&&section.paragraphs[section.chart.after??0],id);
}

test('short-stack button shoves price the same KJo and 22 out of the big blind at different rates',()=>{
  comparison('core-short-rfi',[100,22.5,100,0],['d17-BTN-BB-2jam','d20-BTN-BB-2jam']);
});

test('the 30bb button has both strong and weaker non-all-in reraises with a flat in between',()=>{
  comparison('core-open',[100,0,0,31],['d30-CO-BTN-3']);
  const n=nodes['d30-CO-BTN-2'];
  assert.equal(n.hands.AJs.freq[n.actions.findIndex(a=>a.code==='C')],1);
  response('core-open','d30-CO-SB-2','AJs','R7.5',1);
  response('core-open','d30-CO-BTN-4jam','A9o','C',0);
  assert.equal(gap('d30-CO-BTN-4jam','A9o','C','F'),-1.219);
});

test('the CO can face a shove at 20bb with no smaller reraise offered, and a mostly flat 66 at 50bb',()=>{
  comparison('core-open',[17.1,6.7,0],['d20-CO-SB-2','d50-CO-SB-2']);
  const twenty=nodes['d20-CO-SB-2'];
  assert.ok(!twenty.actions.some(a=>a.code.startsWith('R')&&!a.jam));
  assert.ok(nodes['d50-CO-SB-2'].hands['66'].freq[1]>.83);
});

test('55 crosses the call threshold when the opener moves, even when the overall fold rate barely changes',()=>{
  comparison('core-bb',[0,64,100],['d30-UTG-BB-3jam','d30-CO-BB-3jam','d30-BTN-BB-3jam']);
});

test('after a squeeze the CO and the overcaller can defend differently with the same pocket pair',()=>{
  comparison('core-squeeze',[0,40.5,0,100],['sq30-CO-BTN-BB-jam','sq30-CO-BTN-BB-jam-F']);
});

test('the BB who isolated can call a 30bb limp shove with KQo but loses with KJo',()=>{
  comparison('core-bvb-preflop',[-1.13,.134],['bc30-C-R3.5-RAI','bc50-C-R3.5-R10']);
});

function response(lessonId,key,hand,code,freq){
  const lesson=lessons.get(lessonId);
  assert.ok(lesson.nodeIds.includes(key),lessonId+' missing '+key);
  const n=nodes[key],i=n.actions.findIndex(a=>a.code===code);
  assert.ok(i>=0&&n.hands[hand]?.reach>0,key+' '+hand+' '+code);
  assert.equal(n.hands[hand].freq[i],freq,key+' '+hand+' '+code);
}

test('the direct response to a real small open belongs to UTG where the CO uses only the shove',()=>{
  response('open-rare','c6-BB-CO','K8o','C',1);
  response('open-rare','c10-BB-CO','K8o','C',0);
  response('open-rare','d10-UTG-BB-2','ATo','RAI',.895);
  response('open-rare','c10-BB-UTG','JTs','C',0);
  assert.equal(nodes['c10-CO'].actions.find(a=>a.code==='R2').freq,0);
});

test('when UTG+1 opens the same size, QJo calls but does not pay the push',()=>{
  response('open-early','c14-BB-UTG+1','QJo','C',1);
  response('open-early','d14-UTG+1-BB-2jam','QJo','C',0);
  response('open-early','c17-BB-UTG+1','QJo','C',1);
});

test('at 17bb both HJ actions are shown, then the actual later-position jams',()=>{
  response('open-jack-ten','c17-BB-HJ','A9o','C',1);
  response('open-jack-ten','d17-HJ-BB-2jam','A9o','C',0);
  response('open-jack-ten','d17-CO-BB-2jam','KJo','C',.02);
  response('open-jack-ten','d17-BTN-BB-2jam','KJo','C',1);
});

test('the deeper LJ opens fewer A9o even though the BB flats all A9o',()=>{
  response('open-middle','c50-BB-LJ','A9o','C',.582);
  response('open-middle','c100-BB-LJ','A9o','C',1);
  response('open-middle','c100-BB-LJ','ATo','C',.675);
});

test('limping lets the BB raise 96o and contest both 80bb limp-reraise sizes',()=>{
  response('open-complete','c30-BB-limp','96o','R3.5',.61);
  response('open-blind-depth','bc80-C-R3.5-R11','KJo','C',.86);
  response('open-blind-depth','bc80-C-R3.5-R18','KJo','C',.27);
});

test('the small blind loses 65o first, while the big blind still profits against the same 3bb button jam',()=>{
  response('last-blinds','d2-BTN-SB-2jam','65o','C',1);
  response('last-blinds','d3-BTN-SB-2jam','65o','C',0);
  response('last-blinds','c3-BB-BTN','65o','C',1);
});

test('BTN adds 33 while SB removes Q9o as the UTG push grows from 4 to 5bb',()=>{
  response('micro-swap','d4-UTG-BTN-2jam','33','C',0);
  response('micro-swap','d5-UTG-BTN-2jam','33','C',1);
  response('micro-swap','d4-UTG-SB-2jam','Q9o','C',1);
  response('micro-swap','d5-UTG-SB-2jam','Q9o','C',0);
});

test('the 12bb A4s comparison identifies the hand eliminated from UTG before the BTN jam response',()=>{
  response('ace-four','d10-UTG-BTN-2jam','ATo','C',1);
  response('ace-four','d12-UTG-BTN-2jam','ATo','C',0);
  response('ace-four','d12-UTG-BTN-2','ATo','RAI',.845);
  response('ace-four','br-d12-UTG-BTN-2-RAI-F-F','A5s','C',0);
  assert.equal(nodes['c12-UTG'].hands.A4s.freq[0],1);
  assert.equal(nodes['br-d12-UTG-BTN-2-RAI-F-F'].hands.A4s,undefined);
});

test('same 14bb opener, different prices for the two callers with overcards',()=>{
  response('six-crossing','d14-BTN-SB-2jam','QJo','C',0);
  response('six-crossing','d14-BTN-BB-2jam','QJo','C',1);
  response('six-crossing','d14-LJ-BTN-2jam','KQo','C',0);
  response('six-crossing','d14-LJ-BB-2jam','KQo','C',1);
});

test('the 80bb CO still 4-bets 99 and JJ but much less often by shoving',()=>{
  comparison('deep-queen',[89.2,1.5,89.2,21.5]);
});

test('the 50bb button shove keeps the bigger pair but can fold out two live cards',()=>{
  response('deuces','d50-BTN-BB-4jam','KQo','C',0);
  response('deuces','d50-BTN-BB-4jam','55','C',1);
  response('deuces','d20-BTN-BB-2jam','KJo','C',.225);
});

test('the opener faces more flat AQo but fewer flat KJo when the button is 100bb deep',()=>{
  comparison('deep-width',[65.5,88,72.5,45]);
});

test('a button 4-bet jam gets KJo to fold despite a stronger calling hand with lower ranks',()=>{
  comparison('first-in',[-.509,1.745],['d30-BTN-BB-4jam']);
  response('first-in','d30-BTN-BB-4jam','KJo','C',0);
  response('first-in','d30-BTN-BB-4jam','JTs','C',1);
});

test('the blind shove keeps different mixes of 88 and AQo behind nearly identical fold rates',()=>{
  comparison('defend',[37,87,29.5,87.5],['d30-UTG-BB-3jam','d30-UTG+1-BB-3jam']);
});

test('at 30bb a button 3-bet leaves QJo in play only for the smaller size',()=>{
  comparison('queen-nine',[-.631,.145,-5.99,-2.513],['d30-CO-BTN-3','d30-CO-BTN-3jam']);
  response('queen-nine','d30-CO-BTN-2','A9o','R6.3',.31);
});

test('K8o as opener has already put in 2bb when the BB shoves back',()=>{
  comparison('short-button',[-.073,0,1.202],['br-d10-BTN-BB-2-RAI']);
  response('short-button','br-d10-BTN-BB-2-RAI','K8o','C',.85185);
  response('short-button','d10-BTN-BB-2','K8o','RAI',0);
});

test('the BB shove with 66 loses calls from worse pairs before it loses calls from 77',()=>{
  comparison('six-six',[0,100,0,64,100],['d30-UTG-BB-3jam','d30-HJ-BB-3jam','d30-CO-BB-3jam']);
  response('six-six','d30-HJ-BB-3jam','55','C',0);
});

test('LJ jams QJo more often without dropping the KQo which dominates the caller',()=>{
  comparison('call-ten',[4,80.5,100,100],['c10-UTG+1','c10-LJ']);
});

test('K5o stays while 76s disappears when the SB shoves first',()=>{
  comparison('blind-war',[-.75,.019,.512],['c10-BB-SB','c10-BB-limp']);
  response('blind-war','bc10-C-R2.5-RAI','96o','C',0);
  response('blind-war','bc10-C-R4-RAI','Q9o','C',1);
});

test('the 6bb isolation has no 96o to call the limp-jam, unlike the 3.5bb isolation',()=>{
  comparison('free-flop',[-4.898,-1.13,.134,1.647],['bc30-C-R3.5-RAI','bc30-C-R6-RAI']);
  assert.equal(nodes['c30-BB-limp'].hands['96o'].freq[2],0);
  assert.equal(nodes['bc30-C-R6-RAI'].hands['96o'],undefined);
});

test('the ICM button folds 55 to a shove but can reshove it against 7.5bb',()=>{
  comparison('icm-big-blind',[0,18.2,100,100],['i25-BTN-BB3-jam','i25-BTN-BB3']);
  response('icm-big-blind','i25-BTN-BB3','55','R30',.5902);
});

test('the PKO button is priced to exactly 32 and calls with some 66 against that size',()=>{
  comparison('bounty-defense',[4.1,53.6,100,.2],['k9370-BTN-BB3-jam','k9370-BTN-BB3']);
  for (const id of ['k9370-BTN-BB3-jam','k9370-BTN-BB3']){
    assert.equal(nodes[id].parent,'p25-BB-BTN');
    assert.equal(nodes[id].mode,'PKO');
  }
});

test('the small blind who covers the BB keeps 99 against both sizes but drops KJo against 34',()=>{
  comparison('bounty-blinds',[4.25,4.4,9.03,0],['bp25-R3-R7.5','bp25-R3-R34']);
});

test('the small 4-bet and the 80bb shove reverse the margin between suited connectors',()=>{
  comparison('edge-connectors',[-13.27,-13.253,-6.779],['d80-CO-SB-4jam']);
  response('edge-connectors','d80-CO-SB-3','QJo','F',1);
});

test('a genuine smaller 4-bet reopens the shove and leaves the SB facing a call with A9o or ATo',()=>{
  comparison('edge-tenth',[100,0,100,9.6],['bp25-R3-R7.5-R15','bp25-R3-R7.5-R15-R34']);
  response('edge-tenth','bp25-R3-R7.5-R15-R34','A9o','C',.0001);
  response('edge-tenth','bp25-R3-R7.5-R15-R34','ATo','C',1);
});

test('the bubble SB jam still contains low pairs but the precise number of combinations matters',()=>{
  comparison('edge-queens',[.46,.54,1.63,4.21],['bi15-R3.5-R8-R30']);
  response('edge-queens','bi15-R3.5-R8-R30','AKo','C',1);
  assert.equal(nodes['bi15-R3.5-R8-R30'].hands.QQ,undefined);
});

test('the 32bb PKO button lets AQo keep A5s by raising smaller but folds A9o to either size',()=>{
  comparison('edge-cover',[100,0,0,41.1,100],['k9370-BTN-BB3','k9370-BTN-BB3-jam']);
});

test('the FT button lets A9o through a 7bb raise but almost no QJo gets past that size',()=>{
  comparison('edge-ace-king',[10,100,100,0,99.9],['ift-BTN-BB3','ift-BTN-BB3-jam','ift-BB-BTN']);
  response('edge-ace-king','ift-BB-BTN','AKo','R7',1);
  response('edge-ace-king','ift-BTN-BB3','QJo','C',.0003);
});

function singleSpot(lesson,seat,depth,opening){
  const keys=lessons.get('single-'+lesson).nodeIds;
  const id=keys.find(k=>nodes[k].actor===seat&&nodes[k].depth===depth);
  assert.ok(id,lesson+' missing '+seat+' '+depth);
  assert.ok(nodes[id].actions.some(a=>a.code===opening));
  assert.equal(Object.keys(nodes[id].hands).length,169);
  return id;
}

function estimate(id,hand,code){
  const g=opposition(nodes[id],hand).find(a=>a.code===code);
  assert.ok(g.weight>0);
  return +(100*g.eq).toFixed(1);
}

test('LJ no longer profits from pushing KTs at 22bb; KJo against the 16bb jam is near the price',()=>{
  const deep=singleSpot('king-ten','LJ',22,'R2');
  assert.equal(gap(deep,'KTs','RAI','F'),-.00715);
  const lj=singleSpot('king-ten','LJ',16,'R2');
  assert.deepEqual(['A7o','ATo','KJo'].map(h=>estimate(lj,h,'RAI')),[42.7,47.3,44.5]);
});

test('22 and 33 face different sides of the price against the BTN, whose A4s can no longer justify jamming at 32bb',()=>{
  const deep=singleSpot('ace-four','BTN',32,'R2');
  assert.equal(gap(deep,'A4s','RAI','R2'),-.54694);
  const short=singleSpot('ace-four','BTN',22,'R2');
  assert.deepEqual(['22','33'].map(h=>estimate(short,h,'RAI')),[39,50]);
});

test('Q8s reenters before the same 2bb price disappears, with the 65s class still available',()=>{
  for(const [d,f] of [[55,.1027],[70,.2144]]){
    const id=singleSpot('queen-eight','UTG+1',d,'R2');
    assert.equal(nodes[id].hands.Q8s.freq[1],f);
    assert.ok(Math.abs(gap(id,'Q8s','R2','F'))<.001);
    assert.ok(nodes[id].hands['65s'].freq[1]>.79);
  }
  const id=singleSpot('queen-eight','UTG+1',45,'R2');
  assert.equal(estimate(id,'Q9o','R2'),37.2);
});

test('BB deuces lose their showdown margin against the tighter SB shove, and SB now has a 3.5bb alternative at 45bb',()=>{
  const deep=singleSpot('blind-fours','SB',45,'R3.5');
  assert.equal(gap(deep,'44','RAI','R3.5'),-.34594);
  assert.deepEqual([28,32].map(d=>estimate(singleSpot('blind-fours','SB',d,'R3'),'22','RAI')),[48.3,38.9]);
});

test('on the CO the AQs versus AKo premium crossover happens after 160bb',()=>{
  const expected=[[130,-.21039],[160,-.1108],[200,.0367]];
  for(const [depth,delta] of expected){
    const code=depth===200?'R2.4':'R2.3';
    const id=singleSpot('premium','CO',depth,code);
    const open=h=>gap(id,h,code,'F');
    assert.equal(+(open('AQs')-open('AKo')).toFixed(5),delta);
  }
  const utg=singleSpot('premium','UTG',200,'R2.1');
  assert.equal(estimate(utg,'AJo','R2.1'),51);
});

test('160bb CO raises less profitably with 52s despite the smaller first raise',()=>{
  const co=singleSpot('button-deuce','CO',160,'R2.3');
  assert.equal(gap(co,'52s','R2.3','F'),-.11986);
  const btn=singleSpot('button-deuce','BTN',160,'R2.5');
  assert.deepEqual(['A2o','K5o'].map(h=>estimate(btn,h,'R2.5')),[49.4,45.4]);
});

test('a 30bb small blind can keep more A9s with AJs against CO than UTG',()=>{
  response('core-open','d30-UTG-SB-3','A9s','C',.42);
  response('core-open','d30-UTG-SB-3','ATo','F',1);
  response('core-open','d30-CO-SB-3','ATo','F',0);
  response('core-open','d30-CO-SB-3','A9s','C',1);
  assert.equal(gap('d30-UTG-SB-2','AJs','R7.5','C'),-.301);
  assert.equal(gap('d30-CO-SB-2','AJs','R7.5','C'),.164);
});

test('both 66 equity estimates have frequencies for every opener hand reaching the shove',()=>{
  for(const [seat,available] of [['UTG',48],['CO',81]]){
    const id='d30-'+seat+'-SB-3jam';
    assert.equal(Object.keys(nodes[id].hands).length,available);
    assert.equal(nodes[id].mass.filter(w=>w>0).length,available);
  }
});
