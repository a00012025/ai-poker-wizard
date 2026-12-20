import test from 'node:test';
import assert from 'node:assert/strict';
import nodes from './study/data.js';
import pressure from './study/icm.json' with {type:'json'};
import showdown from './study/showdown.json' with {type:'json'};
import {classes,handFrequency} from './study/hand-classes.js';
import {thirdIds} from './study/third.js';
import {returnEven} from './study/content/icm/return-even.js';

const article=name=>returnEven.find(l=>l.id==='return-even-'+name);
const rows=(name,i)=>article(name).sections[i].chart.rows.map(([,value])=>value);
const at=(table,slot)=>nodes['cold-'+table+'-'+slot];
const round=(n,d=2)=>+n.toFixed(d);
const pct=n=>round(100*n);
const tables=[7979,9648,11594,11564];

// This deliberately doesn't use opposition() or its count of possible hands.
// Enumerate suits for a concrete hero and keep the opponent's prior action weight.
function versus(n,code,hero,keep=()=>true){
  const dead=[hero[0]+'s',hero[1]+(hero[2]==='s'?'s':'d')];
  const j=n.actions.findIndex(a=>a.code===code);
  assert.ok(j>=0);
  let total=0,won=0;
  for(const [hand,h] of Object.entries(n.hands)){
    if(!keep(hand)||!h.freq[j])continue;
    let full=0,free=0;
    for(const a of 'shdc')for(const b of 'shdc'){
      if(hand.length===2?a>=b:hand[2]==='s'?a!==b:a===b)continue;
      full++;
      if(!dead.includes(hand[0]+a)&&!dead.includes(hand[1]+b))free++;
    }
    const weight=h.reach*handFrequency(hand,h)[j]*free/full;
    total+=weight;
    won+=weight*showdown.matrix[classes.indexOf(hero)][classes.indexOf(hand)]/10000;
  }
  assert.ok(total>0);
  return [round(total),pct(won/total)];
}

test('each link reopens both actual decisions with the same price and a hand that gets there',()=>{
  assert.equal(returnEven.length,4);
  for(const [name,main,peer,step,hero,actor,pot,line] of [
    ['fives',9648,7979,'CO-back','55','CO',10,'F-F-F-F-R2-F-R6-F'],
    ['ace-king',11564,11594,'UTG-catch','AKo','SB',39,'R2-F-F-F-F-F-R7-F-R30'],
    ['nines',11564,11594,'BTN-jam-back','99','BTN',34,'F-F-F-F-F-R2-R30-F'],
    ['ace-jack',11564,11594,'BTN-catch','AJo','SB',38,'F-F-F-F-F-R2-R6-F-R30'],
  ]){
    const l=article(name),ids=[main,peer].map(t=>'cold-'+t+'-'+step);
    assert.equal(l.focus,hero);
    assert.equal(l.thirdStudy.split('/')[3],hero);
    assert.deepEqual(thirdIds(l.thirdStudy.split('/')),ids);
    assert.deepEqual(l.nodeIds.slice(0,2),ids);
    for(const id of l.nodeIds)assert.deepEqual(nodes[id]?.stacks,Array(8).fill(30),id);
    for(const id of ids){
      const n=nodes[id];
      assert.equal(n.actor,actor);
      assert.equal(n.pot,pot);
      assert.equal(n.line[0],line);
      assert.ok(n.hands[hero].reach>0);
    }
    for(const s of l.sections){
      assert.ok(s.chart.insight);
      assert.ok(s.chart.rows.every(([,value])=>Number.isFinite(value)));
    }
  }
});

test('CO 55 can rejam without calling the same 30bb and the most folds do not induce the most shoves',()=>{
  const read=i=>rows('fives',i);
  assert.deepEqual(read(0),[64.46,0,0,67.67]);
  const direct=[7979,9648].map(t=>versus(at(t,'CO-SB'),t===7979?'RAI':'R30','55'));
  assert.deepEqual(direct,[[96.14,46.83],[39.35,52.46]]);
  assert.deepEqual(read(1),direct.map(p=>p[1]));
  const larger=k=>k.length===2&&'6789TJQKA'.includes(k[0]);
  assert.deepEqual([7979,9648].map(t=>versus(at(t,'CO-SB'),t===7979?'RAI':'R30','55',larger)[0]),[23.35,2.74]);
  const answer=at(9648,'CO-catch');
  const gone=['KQo','ATo','AJo','AQo'].map(k=>{
    const h=answer.hands[k];
    return round(h.reach*handFrequency(k,h)[0]);
  });
  assert.deepEqual(gone,[5.64,9.43,3.55,0]);
  assert.deepEqual(read(2),gone);
  const parts=['F','C'].map(code=>versus(answer,code,'55'));
  assert.deepEqual(parts,[[92.73,56.15],[64.18,34.67]]);
  assert.deepEqual(read(3),parts.map(p=>p[1]));
  assert.deepEqual([7979,9648].map(t=>at(t,'CO-catch').hands['55'].reach),[1.4262,.0918]);
  assert.deepEqual([7979,9648].map(t=>at(t,'CO-catch').hands['55'].ev[1]),[4.27939,-.7492]);
  assert.deepEqual(read(4),[.07,48.01,23.77,1.53]);
  assert.deepEqual(read(5),[59.1,69.83,67.67,.02]);
  for(const t of [9648,11594]){
    const n=at(t,'CO-catch');
    assert.equal(n.line[0],'F-F-F-F-R2-F-R6-F-R30');
    const [f,c]=['F','C'].map(code=>versus(n,code,'55')[0]);
    assert.equal(pct(f/(f+c)),t===9648?59.1:69.83);
  }
  assert.equal(at(11594,'CO-SB').hands['55'].freq[1],1);
  assert.equal(at(11594,'CO-catch').hands['55'],undefined);
  assert.deepEqual([9648,11594].map(t=>{
    const h=at(t,'CO-back').hands['55'];
    return round(h.ev[3]-h.ev[1],5);
  }),[-.00037,-.03537]);
});

test('against UTG the small size changes once, and only AKo that 3bet can face a return shove',()=>{
  const read=i=>rows('ace-king',i);
  assert.deepEqual(read(0),[3.30467,3.30569,3.97934,3.76369]);
  assert.deepEqual(read(1),[28.46,81.95,86.23,100]);
  const call=at(7979,'UTG-jam-back');
  assert.deepEqual(versus(call,'C','AKo',k=>k==='AQo'),[7.38,74.49]);
  assert.deepEqual(versus(call,'C','AKo'),[55.54,47.93]);
  const aq=[7979,9648].flatMap(t=>['C',t===7979?'RAI':'R30'].map(code=>
    versus(at(t,'UTG-back'),code,'AKo',k=>k==='AQo')[0]));
  assert.deepEqual(aq,[4.72,4.28,2.83,1.07]);
  assert.deepEqual(read(2),aq);
  assert.deepEqual(tables.map(t=>at(t,'UTG-back').pot),[10.5,10.5,11,11]);
  assert.deepEqual(tables.map(t=>round(1e6*at(t,'UTG-SB').actions.at(-1).freq)),[21224,91,35,4]);
  assert.deepEqual(read(3),[52.62,45.52,47.13,54.45]);
  assert.deepEqual(read(4),[85.54,0,50.14,.01]);
  assert.deepEqual([11594,11564].map(t=>versus(at(t,'UTG-back'),'R30','AKo')),[[38.84,49.23],[26.74,49.65]]);
  assert.deepEqual(read(5),tables.map(t=>{
    const sb=at(t,'UTG-SB').hands.AKo,answer=at(t,'UTG-catch').hands.AKo;
    assert.equal(answer.reach,round(sb.reach*sb.freq[2],4));
    assert.equal(answer.freq[1],1);
    return round(answer.reach);
  }));
  assert.deepEqual(read(5),[3.02,11.88,6.31,5.46]);
});

test('BTN and BB both hold six combinations of 99 but decide with different ranges and action behind',()=>{
  const read=i=>rows('nines',i);
  const callers=['BTN-jam-BB','BTN-jam-back'].map(slot=>at(11564,slot));
  assert.deepEqual(read(0),[39.75,20.01,91.5,96.01]);
  assert.deepEqual(callers.map(c=>c.hands['99'].reach),[6,6]);
  const called=callers.map(c=>round(Object.entries(c.hands).reduce((sum,[k,h])=>sum+h.reach*handFrequency(k,h)[1],0)));
  assert.deepEqual(called,[63.2,67.76]);
  assert.deepEqual(read(1),called);
  assert.deepEqual(callers.map(c=>pct(c.actions[1].freq)),[4.77,10.45]);
  const table=pressure.find(t=>t.id==='t11564');
  assert.deepEqual([table.rp[5*8+6],table.rp[7*8+6]],[.139106,.139106]);
  assert.deepEqual(callers.map(c=>c.stacks),[table.stacks,table.stacks]);
  const [bb,btn]=callers;
  assert.deepEqual([pct(29/(bb.pot+29)),pct(28/(btn.pot+28))],[46.03,45.16]);
  assert.deepEqual(read(2),[-.13006,-.00156,.03121,.40002]);
  assert.deepEqual(read(3),[0,100,.01,82.3]);
  const trial=[11594,11564].flatMap(t=>{
    const n=at(t,'BTN-SB'),smaller=k=>/^([2-8])\1$/.test(k);
    return [versus(n,'R30','99')[1],versus(n,'R30','99',k=>!smaller(k))[1]];
  });
  assert.deepEqual(trial,[62.06,57.92,62.49,59.22]);
  assert.deepEqual(read(4),trial);
  assert.deepEqual(read(5),[76.66,99.99,10.6,0]);
  assert.deepEqual(['AJs','AQo'].map(h=>versus(at(11564,'BTN-SB'),'R30',h,k=>k==='AQo')[0]),[8.83,6.87]);
  assert.deepEqual([11594,11564].map(t=>versus(at(t,'BTN-SB'),'R30','99',k=>/^([2-8])\1$/.test(k))),
    [[14.24,81.23],[6.47,81.36]]);
});

test('a small blind holding AJo removes both dominated bluffs and value from the button 4bet',()=>{
  const read=i=>rows('ace-jack',i);
  assert.deepEqual(read(0),[100,52.15,0,0]);
  const back=at(11564,'BTN-back'),catcher=at(11564,'BTN-catch'),sb=at(11564,'BTN-SB');
  assert.deepEqual(read(1),['ATo','KJo','QJo','AQo','AQs'].map(h=>versus(back,'C','AJo',k=>k===h)[0]));
  assert.deepEqual(read(1),[9,5.19,6.15,4.27,3]);
  assert.deepEqual(versus(back,'C','AJo',k=>['ATo','KJo','QJo'].includes(k)),[20.34,73.14]);
  assert.deepEqual(read(2),[52.17,52.63]);
  assert.deepEqual(versus(sb,'R30','AJo'),[35.48,52.17]);
  assert.deepEqual(versus(back,'R30','AJo'),[71.78,52.63]);
  const calls=tables.slice(1).map(t=>{
    const h=at(t,'BTN-catch').hands.AJo;
    return round(h.reach*h.freq[1]);
  });
  assert.deepEqual(calls,[5.74,1.98,2.01]);
  assert.deepEqual(read(3),calls);
  assert.equal(at(7979,'BTN-SB').hands.AJo.freq[2],0);
  assert.equal(at(7979,'BTN-catch').hands.AJo,undefined);
  const weak=k=>k==='KJo'||k==='QJo';
  assert.deepEqual(versus(back,'R30','AJo',weak),[5.28,73.73]);
  assert.deepEqual(versus(back,'R30','ATo',weak),[7.04,59.44]);
  const trial=['AJo','ATo'].flatMap(h=>[versus(back,'R30',h)[1],versus(back,'R30',h,k=>!weak(k))[1]]);
  assert.deepEqual(read(4),trial);
  assert.deepEqual(trial,[52.63,50.96,50.44,49.52]);
  assert.deepEqual(read(5),['ATo','AJo','AQo'].map(h=>catcher.hands[h].ev[1]));
  assert.deepEqual(read(5),[-.45557,-.00449,.74116]);
  assert.equal(catcher.hands.AQo.reach,.2232);
  assert.equal(sb.hands.AJs.freq[1],1);
  assert.equal(catcher.hands.AJs,undefined);
});
