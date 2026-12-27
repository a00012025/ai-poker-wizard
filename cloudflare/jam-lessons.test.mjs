import test from 'node:test';
import assert from 'node:assert/strict';
import {jamLessons} from './study/content/preflop/jam-lessons.js';
import {readJam} from './study/jam-pressure.js';
import {pairIds} from './study/preflop-index.js';
import {classes} from './study/hand-classes.js';
import nodes from './study/data.js';
import {opposition} from './study/opposition.js';
const lesson=slug=>jamLessons.find(l=>l.id==='jam-'+slug);
const rows=(slug,i)=>lesson(slug).sections[i].chart.rows.map(r=>r[1]);
const node=(d,o,s,k='2')=>nodes[pairIds(d,o,s,k)[0]];
const f=(n,c,h)=>n.hands[h].freq[n.actions.findIndex(a=>a.code===c)];
const call=n=>n.ev[1]-n.ev[0];
const round=(v,i=2)=>+v.toFixed(i);

test('every lesson opens at the exact opener holding under discussion, with two decisions',()=>{
  assert.equal(jamLessons.length,6);
  for(const lesson of jamLessons){
    const scene=readJam(lesson.jamStudy.split('/'));
    assert.equal(scene.hero,lesson.focus);
    assert.ok(lesson.nodeIds.includes(scene.link.id));
    assert.ok(lesson.nodeIds.includes(scene.link.reply));
    const count={'jam-jack':5,'jam-seats':5,'jam-opener':6,'jam-depth':6,'jam-prior':5,'jam-fives':5};
    assert.deepEqual(lesson.sections.map(s=>s.chart.rows.length>1),Array(count[lesson.id]).fill(true));
    for(const id of lesson.nodeIds)assert.ok(nodes[id],id);
  }
});

test('the two sides of the trap do not include QJs when BTN jams',()=>{
  const n=node(30,'CO','BTN');
  const actual=classes.filter(h=>f(n,'RAI',h)>0).sort();
  assert.deepEqual(actual,['88','99','AKo','AQo','JTs','KJs','KQo','KTs','QTs']);
  assert.deepEqual(rows('jack',0),[100,62.5,100,60.5,84]);
  assert.deepEqual(rows('jack',1),[7.56,5.45,1.65,3]);
  assert.deepEqual(rows('jack',2),[44.64,44.72,56.73,40.88]);
  assert.deepEqual(rows('jack',3),[-.005,-.005,1.819]);
  assert.equal(f(n,'C','QJs'),1);
  const answer=node(30,'CO','BTN','3jam');
  assert.deepEqual(['AJo','ATo','AJs'].map(h=>round(call(answer.hands[h]),3)),rows('jack',3));
});
test('the two seats continue nearly as often but split their ranges differently',()=>{
  const chart=lesson('seats').sections[0].chart;
  assert.equal(node(30,'CO','SB').line[0],node(30,'CO','BTN').line[0]+'-F');
  assert.match(chart.label,/面對 CO/);
  assert.match(chart.insight,/BTN 棄牌/);
  assert.deepEqual(rows('seats',0),[20.8,12.66,2.77,8.09,2.95,6.7]);
  assert.deepEqual(rows('seats',1),[100,100,0,100,31,28]);
  assert.deepEqual(rows('seats',2),[.736,.73,.515,.577,1.006,1.006]);
  const n=node(30,'CO','BTN','3jam');
  assert.deepEqual(['QJs','JTs','KJs'].map(h=>round(100*opposition(n,h).find(a=>a.code==='C').eq)),[37.35,37.56,38.39]);
  assert.deepEqual(rows('seats',3),[-.005,2.127]);
});
test('the contrasting reraises lead to an actual fold with BTN A9o and call with SB AJs',()=>{
  const l=lesson('seats');
  for(const [seat,h,continues,diff] of [['BTN','A9o',0,-1.219],['SB','AJs',1,5.938]]){
    const id=pairIds(30,'CO',seat,'4jam')[0];
    assert.ok(l.nodeIds.includes(id));
    const hand=nodes[id].hands[h];
    assert.ok(hand.reach>0);
    assert.equal(hand.freq[1],continues);
    assert.equal(round(call(hand),3),diff);
    assert.ok(l.sections[1].paragraphs.join(' ').includes(Math.abs(diff)+'bb'));
  }
});
test('the jack moves across the boundary while the hijack breaks the shove trend',()=>{
  assert.deepEqual(rows('opener',0),[2.31,3.5,4.35,6.95,6.7,11.51]);
  assert.deepEqual(rows('opener',1),[0,0,44.8,98.6,100,100]);
  assert.deepEqual(rows('opener',2),[-1.873,-.476,-.001,1.793,2.127,6.408]);
  const l=lesson('opener');
  for(const k of ['2','3jam'])assert.ok(l.nodeIds.includes(pairIds(30,'UTG+1','SB',k)[0]));
  assert.equal(readJam(l.jamStudy.split('/')).link.opener,'LJ');
  const early=node(30,'UTG+1','SB').hands.AJo;
  assert.deepEqual(early.freq,[0,.4,.6,0]);
  assert.equal(round(early.ev[1]-early.ev[3],3),.055);
  assert.ok(l.sections[1].paragraphs.join(' ').includes('0.055bb'));
  assert.ok(l.sections[0].paragraphs.join(' ').includes(round(100*nodes['c30-UTG+1'].actions[1].freq)+'%'));
  const n=node(30,'LJ','SB','3jam');
  assert.deepEqual(['AJo','ATs','KJs','77'].map(h=>round(call(n.hands[h]),3)),rows('opener',3));
});
test('removing AKo pushes the two LJ estimates in opposite directions, despite near-indifference in the solve',()=>{
  const l=lesson('opener'),s=l.sections[3];
  assert.ok(s.jamExample);
  const prose=s.paragraphs.join(' ');
  for(const h of ['KJs','77']){
    const {delta,base,after}=readJam(['jam','30','LJ','SB',h,'omit','AKo']);
    assert.ok(Math.abs(delta)<.002);
    assert.equal(after.eq>base.eq,h==='KJs');
    for(const {eq} of [base,after])assert.ok(prose.includes((100*eq).toFixed(2)+'%'),h);
  }
});
test('the boundary moves with depth and 35bb is an extremely low-probability branch',()=>{
  const a=node(20,'CO','BTN'),b=node(25,'CO','BTN');
  assert.equal(a.actions.filter(a=>a.code.startsWith('R')&&!a.jam).length,0);
  assert.ok(b.actions.some(a=>a.code==='R5.6'));
  assert.deepEqual(rows('depth',0),[12.22,7.39,2.95,.02]);
  assert.deepEqual(rows('depth',1),[100,76,0,100,75.5,0]);
  assert.deepEqual(rows('depth',2),[42.35,43.62,44.64]);
  assert.deepEqual(rows('depth',3),[2.694,1.318,-.005]);
});
test('a fold in the prior history and a hand that never took the open cannot be priced as a fold',()=>{
  assert.equal(f(nodes['c14-CO'],'RAI','AJo'),1);
  assert.equal(readJam('jam/14/CO/BTN/AJo'.split('/')),null);
  assert.deepEqual(rows('prior',0),[100,100,50,0]);
  assert.deepEqual(rows('prior',1),[0,100,100,100]);
  assert.deepEqual(rows('prior',2),[100,100,84,100,100]);
  assert.deepEqual(rows('prior',3),[3.471,2.694,1.318]);
});
test('55 does not interpolate between 44 and 66 and the EV gaps are small',()=>{
  const b=node(30,'CO','SB','3jam'),d=node(30,'CO','SB');
  assert.deepEqual(rows('fives',0),[15.5,57.5,86.5,0,100,100]);
  assert.deepEqual(rows('fives',1),[38.72,40.11,42.99]);
  assert.deepEqual(rows('fives',2),[0,100,100]);
  assert.deepEqual(rows('fives',3),[.573,.573,.57]);
  assert.deepEqual(rows('fives',4),[44.45,42.42,38.53,35.12]);
  assert.deepEqual(['44','55','66'].map(h=>round(100*opposition(b,h).find(g=>g.code==='C').eq)),rows('fives',1));
  assert.equal(f(d,'R7.5','55'),.345);
});
test('SB can shove 22, but CO never opens it and can fold only the 33 and 44 that reached the decision',()=>{
  const l=lesson('fives'),open=nodes['c30-CO'],response=node(30,'CO','SB','3jam');
  assert.ok(l.nodeIds.includes('c30-CO'));
  assert.equal(f(open,'F','22'),1);
  assert.equal(response.hands['22'],undefined);
  assert.deepEqual(['33','44','55','66'].map(h=>[f(open,'R2.1',h),f(response,'C',h)]),
    [[1,0],[1,0],[1,1],[1,1]]);
  assert.ok(f(node(30,'CO','SB'),'RAI','22')>0);
  for(const h of ['22','33','44'])assert.ok(l.sections[1].paragraphs.join(' ').includes(h));
});
test('CO holding 55 opens the embedded experiment with 44 removed and separates both model results from solver EV',()=>{
  const l=lesson('fives'),s=l.sections[2],scene=readJam(l.jamStudy.split('/'));
  assert.deepEqual(l.sections.map(t=>!!t.jamExample),[false,false,true,false,false]);
  assert.equal(scene.link.slug,'30/CO/SB');
  assert.equal(scene.hero,'55');
  assert.equal(scene.mode,'omit');
  assert.deepEqual(scene.remove,['44']);
  assert.equal(round(scene.base.mass-scene.after.mass),5.19);
  assert.deepEqual([scene.delta,scene.base.ev,scene.after.ev].map(v=>round(v,3)),[.014,.407,-.993]);
  const prose=s.paragraphs.join(' ').replaceAll('−','-');
  for(const v of [scene.delta,scene.base.ev,scene.after.ev])assert.ok(prose.includes(v.toFixed(3)+'bb'));
  const reverse=readJam(['jam','30','CO','SB','55','omit','66']);
  assert.ok(reverse.after.ev>reverse.base.ev);
  assert.ok(l.resolution.includes(reverse.after.ev.toFixed(3)+'bb'));
});

test('a small blind flat makes the BB price worse, yet increases both calling and shoving',()=>{
  const l=lesson('seats'),ps=l.sections[0].paragraphs;
  const lines=['BTN','SB'].map(caller=>{
    const key='sq30-CO-'+caller+'-BB',n=nodes[key];
    assert.ok(l.nodeIds.includes(key));
    assert.equal(n.actor,'BB');
    const cost=2.1-1;
    return [cost/(n.pot+cost),n.actions.find(a=>a.code==='C').freq,n.actions.find(a=>a.code==='RAI').freq];
  });
  const values=lines.map(row=>row.map((freq,i)=>(100*freq).toFixed(i?1:2)+'%'));
  for(const row of values)for(const number of row)assert.ok(ps.some(p=>p.includes(number)),number);
  for(const h of ['KJs','KQo']){
    assert.equal(f(nodes['sq30-CO-BTN-BB'],'C',h),1);
    assert.equal(f(nodes['sq30-CO-SB-BB'],'RAI',h),1);
    assert.ok(ps.some(p=>p.includes(h)));
  }
  assert.deepEqual(['AA','KK','QQ','JJ','AQs'].map(h=>f(node(30,'CO','SB'),'C',h)),[0,0,0,0,0]);
  assert.equal(f(node(30,'CO','BTN'),'C','AA'),1);
});

test('removing dominated tens and underpairs reverses two otherwise close rankings',()=>{
  assert.deepEqual(rows('jack',4),[44.72,41.75,45.12,41.33]);
  assert.deepEqual(rows('seats',4),[47.47,47.47,52.77,46.19]);
});

test('both KQo responses reach the exact 7.5bb line with identical strong-ace counts but different prices in EV',()=>{
  const l=lesson('opener');
  for(const seat of ['HJ','CO']){
    for(const branch of ['3','4jam'])assert.ok(l.nodeIds.includes(pairIds(30,seat,'SB',branch)[0]));
    const n=node(30,seat,'SB','4jam');
    assert.equal(n.pot,39.5);
    assert.ok(n.hands.KQo.reach>0);
  }
  assert.deepEqual(rows('opener',4),[21.6,57.5,6.8,55.5]);
  assert.deepEqual(rows('opener',5),[39.39,35.5,27.16,37.77]);
  assert.deepEqual(['HJ','CO'].map(o=>round(call(node(30,o,'SB','4jam').hands.KQo),3)),[-.24,.979]);
});

test('only JT still benefits from jamming at 30bb yet J98 allows it to overtake QJ on a hypothetical flat',()=>{
  assert.ok(lesson('depth').nodeIds.includes('c30-CO'));
  assert.deepEqual(rows('depth',4),[.094,.086,0,.041,-.006,.062]);
  assert.deepEqual(rows('depth',5),[78.21,75.26,69.71,71.76]);
  assert.equal(f(node(30,'CO','BTN'),'C','JTs'),0);
});

test('the 17bb and 20bb estimates use the surviving AJo combinations, excluding only ATo and A9o',()=>{
  assert.deepEqual(rows('prior',4),[49.8,48.01,47.81,47]);
});
