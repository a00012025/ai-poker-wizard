import assert from 'node:assert/strict';
import test from 'node:test';
import nodes from './study/data.js';
import {rankDraws} from './study/postcombo.js';
import {seatOrder} from './study/notation.js';
import {lessonExample,lessonSequence} from './study/learning.js';
import {baseline,featuredStrategy,strategyLines,strategyTables} from './study/strategy-panel.js';
import {earlyFields} from './study/content/final/field-early.js';
import {finalDepth} from './study/content/core/final-field-depth.js';
import {buttonFields} from './study/content/final/field-button.js';
import {lateFields} from './study/content/final/field-late.js';
import {smallBlindFields} from './study/content/final/field-small-blind.js';
import {deepFields} from './study/content/final/field-deep.js';
import {blindDepth} from './study/content/final/field-blind-depth.js';

const all=[...earlyFields,...finalDepth,...buttonFields,...lateFields,...deepFields,...smallBlindFields,...blindDepth];
function lesson(key){
  const l=all.find(l=>l.id==='ft-depth-'+key||l.id==='core-final-depth-'+key);
  assert.ok(l,'Missing decision study '+key);
  return l;
}
function values(key,index){
  const section=lesson(key).sections[index];
  assert.ok(section?.chart,'Missing figure '+key+' '+(index+1));
  return section.chart.rows.map(([,v])=>v);
}

test('Every equal-stack replay starts with the featured seat and reaches the named hand',()=>{
  const tables=strategyTables();
  for(const l of all){
    const {id,hero}=l.rotation;
    const t=tables.find(x=>x.id===id);
    const [line,hand]=l.strategyStudy.split('/').slice(4);
    const ids=lessonSequence(l),group=ids.map(k=>nodes[k]),example=lessonExample(l,group);
    assert.equal(group[0].actor,seatOrder[hero]);
    assert.equal(ids[0],strategyLines(t)[line]);
    assert.equal(example(group[0]),hand);
    assert.equal(featuredStrategy(l).link,l.strategyStudy);
    assert.equal(new Set(ids).size,ids.length,l.id);
    for(const n of group){
      assert.ok(n.hands[example(n)]?.reach>0,l.id);
      assert.equal(new Set(n.stacks).size,1);
      if(/[RC]/.test(n.line[0]))assert.equal(n.gametype,'MTTGeneral_ICM8m1000PTFT',l.id);
      else if(n.actor!=='SB')assert.ok(!n.actions.some(a=>a.code==='C'),l.id);
    }
  }
});

test('Opening comparisons include a ChipEV reference with the same seat and equal stacks',()=>{
  const tables=strategyTables();
  for(const key of ['ten','position','wheel','lojack','cutoff','six','five','twos','forty']){
    const l=lesson(key),t=tables.find(x=>x.id===l.rotation.id),n=nodes[l.nodeIds[0]];
    const ref=baseline(t,n.actor);
    assert.ok(l.nodeIds.includes(ref),key+' needs a ChipEV reference for '+n.actor);
    assert.equal(nodes[ref].gametype,'MTTGeneral_8m');
    assert.deepEqual(nodes[ref].stacks,n.stacks);
  }
});

test('Check all seven range weights underlying each of the two showdown simulations',()=>{
  const weights=tid=>seatOrder.slice(0,7).map(seat=>{
    const n=nodes[tid+'-'+seat],i=n.actions.findIndex(a=>a.code===(seat==='SB'?'R'+n.depth:'F'));
    const combinations=Object.values(n.hands).reduce((total,h)=>{
      const sum=h.freq.reduce((a,p)=>a+p,0);
      return total+h.reach*h.freq[i]/sum;
    },0);
    return +combinations.toFixed(3);
  });
  assert.deepEqual(weights('t17574'),[1108.505,1078.095,1047.067,1011.736,955.814,861.38,140.175]);
  assert.deepEqual(weights('t17458'),[1132.548,1095.849,1046.462,992.609,899.463,708.171,12.695]);
});

test('At 15bb the ace removes ten BB calls despite doing worse than eights at showdown',()=>{
  assert.deepEqual(values('wheel',0),[99.96,0,0,100,.09,12.65]);
  assert.deepEqual(values('wheel',1),[36.28,31.2,29.63,27.32]);
  assert.deepEqual(values('wheel',2),[58.53,48.4,48.4,48.4]);
  assert.deepEqual(values('wheel',3),[95.42,100,92.24,100]);
  assert.deepEqual(values('wheel',4),[51.47,54.29,31.2,29.63]);
  assert.deepEqual(values('wheel',6),[.02394,.02942,-.03211,-.07965]);
  assert.deepEqual(values('wheel',7),[.00548,.01104,-.0291,-.01983]);
  assert.deepEqual(values('wheel',8),[0,67.67,82.34,0,26.85,23.81]);
});

test('Adding 88 alone leaves A5s ahead of A9s, adding 77 as well reverses the two',()=>{
  const jam=nodes['t17468-BB-UTG+1-jam'];
  assert.equal(jam.actor,'BB');
  assert.deepEqual(jam.actions.map(a=>a.code),['F','C']);
  for(const hand of ['88','77'])assert.equal(jam.hands[hand].freq[1],0);
  assert.deepEqual(values('wheel',5),[31.2,29.63,31.53,31.39,31.8,32.87]);
});

test('The 10bb opening shift and the BB response use six actual first-in positions',()=>{
  assert.deepEqual(values('ten',0),[100,0,0,100]);
  assert.deepEqual(values('ten',1),[6.88,9.95,14.56,20.66,26.81,40.84]);
  assert.deepEqual(values('ten',2),[0,41.86,76.9,73.84,100,100]);
  assert.deepEqual(values('ten',3),[0,0,0,44.06,100,100]);
  // The ATo explanation compares opening frequencies, not BB call frequencies.
  const explanation=lesson("ten").sections[3].paragraphs.join(" ");
  const rates=Array.from(explanation.matchAll(/([0-9.]+)%/g),m=>Number(m[1]));
  const jams=values("ten",1);
  assert.deepEqual(rates.slice(-2),[jams[0],jams.at(-1)]);
  assert.deepEqual(values('ten',4),[27.19,31.22,42.13,45.13]);
});

test('A 10bb button can call with ATs after opening small but ATo never reaches that decision',()=>{
  const n=nodes['t17311-BTN-BB3-jam'];
  assert.equal(n.hands.ATo,undefined);
  assert.ok(n.hands.ATs.reach>0);
  assert.deepEqual(values('ten',5),[30.32,70.46,83.43]);
  assert.deepEqual(values('ten',6),[0,94.86,0,99.97]);
  assert.deepEqual(values('ten',7),[-.05617,.04439,.0448,-.00001]);
  assert.deepEqual(values('ten',8),[82.3,95.81,64.55,90.32]);
  assert.deepEqual(values('ten',9),[-5.6,-5.9,-5.11,-5,-4.39,7.39]);
  assert.deepEqual(values('ten',10),[63.01,0,100,73.84,100,42.59,100,33.02]);
});

test('Equal 21.04% LJ opens at 25bb and 35bb conceal a near exchange of 22 combos',()=>{
  assert.deepEqual(values('lojack',0),[21.85,21.9]);
  assert.deepEqual(values('lojack',1),[-8.43,-6.47,6,3.31,3.77]);
  assert.deepEqual(values('lojack',2),[48.65,36.41,46.21,48.65]);
  assert.deepEqual(values('lojack',3),[41.95,50.89,.13,100]);
  assert.deepEqual(values('lojack',4),[31.21,73.39,71.04]);
  assert.deepEqual(values('lojack',5),[51.8,47.66,52.41,48.73]);
  assert.deepEqual(values('lojack',6),[-.0111,-.00171,.00013,.00006,.00324,.01144]);
});

test('A6o sees a very different range when the BB initially jams and when the BB calls a four-bet',()=>{
  assert.deepEqual(values('six',0),[100,26.8,9.2]);
  assert.deepEqual(values('six',1),[100,0,0,100]);
  assert.deepEqual(values('six',2),[6,5.29,4,6.07]);
  assert.deepEqual(values('six',3),[29.29,21.36,27.75,15.85]);
  assert.deepEqual(values('six',4),[45.41,22.93]);
  assert.deepEqual(values('six',5),[63.65,62.86,55.63]);
});

test('A higher observed fold share does not offset the cost of a deeper ICM jam',()=>{
  assert.deepEqual(values('six',6),[100,79.24,.24,0]);
  assert.deepEqual(values('six',7),[51.61,63.41,67.92,70.77]);
  assert.deepEqual(values('six',8),[63.65,68.35,68.83,71.57]);
  assert.deepEqual(values('six',9),[.68692,.05327,-.01029,-.05037]);
});

test('Of the 56 CO combos lost by 20bb, only 20.76 actually return at 25bb',()=>{
  assert.deepEqual(values('cutoff',0),[13.84,14.05,21.82,1.97,27.92,0]);
  assert.deepEqual(values('cutoff',1),[56.35,1.95,3.83,58.59]);
  assert.deepEqual(values('cutoff',2),[4.41,3.55,2.62,20.76]);
  assert.deepEqual(values('cutoff',3),[.02892,-.01437,-.01414,-.02231]);
  assert.deepEqual(values('cutoff',4),[98.92,0,73.22,0]);
  assert.deepEqual(values('cutoff',5),[68.18,2.66,.02,39.21]);
  assert.deepEqual(values('cutoff',6),[132.77,136.69,136.91,137.79]);
  assert.deepEqual(values('cutoff',7),[.00058,-.00254,.0087,-.00317,-.00118,.00429]);
});

test('Moving from 25bb to 35bb mostly opens the button even though BB folds far less',()=>{
  assert.deepEqual(values('position',0),[0,99.94,0,100]);
  assert.deepEqual(values('position',1),[16.4,15.91,23.7,25.31,35.04,46.35]);
  assert.deepEqual(values('position',2),[59.82,52.18,47.33,39.03,39.72,19.72]);
  assert.deepEqual(values('position',3),[1.02,1.4,3.86,0,13.04,.06]);
  assert.deepEqual(values('position',4),[75.09,99.97,95.32,0,66.03,0]);
  assert.deepEqual(values('position',5),[40.44,20.73,40.11,67.9,13.08,.07]);
  assert.deepEqual(values('position',6),[-.01837,-.00548,-.00586,.00355,.00669,.03169]);
});

test('25bb SB jam: observed folds shrink the equity gap mostly through the runout',()=>{
  const hand=nodes['t17574-BB-SB-jam'];
  assert.equal(hand.pot+hand.depth-1,51);
  assert.deepEqual(values('split',0),[0,99.99,37.89,100]);
  assert.deepEqual(values('split',1),[6,6,11.94,11.87,8.56,0]);
  assert.deepEqual(values('split',2),[62.85,59.49,61.45,59.75,60.15,59.92]);
  assert.deepEqual(values('split',3),[-.45,-2.25,-.46,.89]);
});

test('Split pots preserve a seat at the final table and are not half an elimination',()=>{
  assert.deepEqual(values('split',4),[.77,4.87]);
  assert.deepEqual(values('split',5),[59.77,39.46,57.49,37.64]);
  const [wins,losses]=values('split',6);
  assert.deepEqual([wins,losses],[2.28,1.82]);
  assert.equal(+(wins/losses).toFixed(2),1.25);
  assert.deepEqual(values('split',7),[-.05029,.14068,-.00019,.13042]);
});

test('A rare 40bb small blind shove has only 12.70 effective combos, all below the limp EV',()=>{
  assert.deepEqual(values('forty',0),[77,0,85.15,.96,88.21,0]);
  assert.deepEqual(values('forty',1),[4.34,2.89,4.89,.57]);
  assert.deepEqual(values('forty',2),[58.03,59.3,67.02,74.02]);
  assert.deepEqual(values('forty',3),[46.79,37.24,25.39,30.9]);
  assert.deepEqual(values('forty',4),[-.00322,-.0022,-.00143,-.00513,-.00684]);
  const n=nodes['t17458-SB'];
  const active=Object.values(n.hands).filter(r=>r.freq[3]>0);
  assert.ok(active.every(r=>r.ev[1]>r.ev[3]));
  const mass=active.reduce((a,r)=>a+r.freq[3]*r.reach,0);
  assert.equal(+mass.toFixed(2),12.7);
  assert.equal(+(active.reduce((a,r)=>a+r.freq[3]*r.reach*(r.ev[1]-r.ev[3]),0)/mass).toFixed(5),.00396);
  assert.deepEqual(values('forty',5),[.20839,.11242,.62585,1.18634]);
  assert.deepEqual(values('forty',6),[59.63,50.25,.73,16.18,39.64,33.57]);
  assert.deepEqual(values('forty',7),[.03934,-.13,-.00684,-.16682]);
});

test('53s gains almost its entire range at the same 2.1bb price with almost unchanged showdown equity',()=>{
  assert.deepEqual(values('five',0),[100,100,.42,99.78,0,0]);
  assert.deepEqual(values('five',1),[39.89,39.85,38.38,38.42,39.79,39.88]);
  assert.deepEqual(values('five',2),[22.44,19.9,64.59,70.01,12.96,10.09]);
  assert.deepEqual(values('five',3),[123.56,124.66,125.76,126.77]);
  assert.deepEqual(values('five',4),[-.00177,-.07371,-.02325,-.06684]);
  assert.equal(nodes['t17488-BTN-BB3'].hands['74s'],undefined);
  assert.deepEqual(values('five',7),[.0126,.00194,-.00373,-.0007,.00004]);
});

test('Count all 19,600 flops per holding, including two-rank draws that use just one hole card',()=>{
  const deck=[...'23456789TJQKA'].flatMap(r=>[...'shdc'].map(s=>r+s));
  const made=[],draw=[];
  for(const hand of ['54s','53s','43s','74s','95s']){
    const cards=deck.filter(c=>c[1]!=='s'||!hand.includes(c[0]));
    let count=0,nextTwo=0;
    for(let i=0;i<48;i++)for(let j=i+1;j<49;j++)for(let k=j+1;k<50;k++){
      const {straight,next}=rankDraws(cards[i]+cards[j]+cards[k],hand);
      if(straight)count++;
      else if(next.length===2)nextTwo++;
    }
    made.push(count);
    draw.push(nextTwo);
  }
  assert.deepEqual(values('five',5),made);
  assert.deepEqual(values('five',6),draw);
});

test('At 25bb HJ 98s and BTN K7o are ChipEV opens but both payout structures fold them',()=>{
  assert.deepEqual(values('position',7),[17.39,15.61,23.97,25.44,34.71,46.73]);
  assert.deepEqual(values('position',8),[-.46,-1.78,1.47,1.47,5.75,12.02]);
  assert.deepEqual(values('position',9),[100,0,0,93.67,0,0]);
});

test('The LJ change from A5o to pairs is robust while T8s at 35bb is not',()=>{
  assert.deepEqual(values('lojack',7),[0,100,100,100,.03,1.22]);
  assert.deepEqual(values('lojack',8),[29.74,47.48,99.97,80.35,94.17,17.88]);
});

test('The 20bb CO trough repeats across payout structures but not in chips',()=>{
  assert.deepEqual(values('cutoff',8),[29.56,28.69,31.76,23.47,33.99,29.11]);
  assert.deepEqual(values('cutoff',9),[100,68.18,54.98,100,.02,3.65]);
});

test('A 60bb 200-entry button comparison uses a new 2.2bb price and leaves the larger field blank',()=>{
  assert.deepEqual(values('five',8),[98.9,.42,37.66,100,99.78,100]);
  assert.deepEqual(values('five',9),[34.14,93.21,100,0,0,99.8]);
  const deep=lesson('five').nodeIds.map(id=>nodes[id]).filter(n=>n.depth===60);
  assert.deepEqual(deep.map(n=>n.gametype).sort(),['MTTGeneral_8m','MTTGeneral_ICM8m200PTFT']);
  assert.ok(deep.every(n=>n.actions.some(a=>a.code==='R2.2')));
});

test('The 40bb shove is specific to a single structure, but both ICM solutions complete more than in chips',()=>{
  assert.deepEqual(values('forty',8),[0,17.04,0,0,9.51,.16,0,8.64,0]);
  assert.deepEqual(values('forty',9),[55.4,82.51,60.06,85.44,68.26,87.52,73.95,84.33]);
});

test('At 25bb only the 200-entry small blind chooses 3.5bb over jamming pocket deuces',()=>{
  assert.deepEqual(values('twos',0),[100,100,.24,85.78,0,17.91]);
  assert.deepEqual(values('twos',1),[38.78,.01,1.62,0]);
  assert.deepEqual(values('twos',2),[.04462,.04369,.03096,.00091,-.00966]);
  assert.deepEqual(values('twos',3),[85.25,80.31,0,0,20.35,82.89]);
  assert.deepEqual(values('twos',4),[.00034,-.00007,-.00999,-.01502]);
  assert.deepEqual(values('twos',5),[99.39,0,100,0,100,99.99]);
  assert.deepEqual(values('twos',6),[47.26,37.87,51.5,38.94,57.01,39.63]);
  assert.deepEqual(values('twos',7),[.02519,-.01804,-.02197,-.00478]);
  assert.deepEqual(values('twos',8),[-.0177,-.00475,-.14205]);
});
