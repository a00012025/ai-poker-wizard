import test from 'node:test';
import assert from 'node:assert/strict';
import {thirdColdLessons as lessons} from './study/content/preflop/third-cold-lessons.js';
import nodes from './study/data.js';
import {opposition} from './study/opposition.js';
import slots from './study/third.json' with {type:'json'};
import {thirdIds} from './study/third.js';
import {handClass,ranks} from './study/hand-classes.js';

const source=(table,step)=>nodes[slots[table][step]];
const cases=[
  ['blinds',11601,8026,'cold-SB','TT'],
  ['opener',11601,8026,'cold-CO','AJs'],
  ['squeeze',11564,7979,'sq-SB','99'],
];
function values(name){
  const lesson=lessons.find(l=>l.id==='third-cold-'+name);
  assert.ok(lesson,name);
  return lesson.sections.map(s=>s.chart.rows.map(([,v])=>v));
}

test('K4o removes real KJo folds to 9bb, yet the overall fraction of folds rises',()=>{
  const l=lessons.find(x=>x.id==='third-cold-opener'),id='fu-11601-cold-BTN-R9';
  assert.ok(l.nodeIds.includes(id));
  const n=nodes[id],k=n.hands.KJo,text=l.sections[4].paragraphs.join(' ');
  assert.equal(l.focusByNode?.[id]??l.focus,'KJo');
  assert.equal(k.freq[0],1);
  assert.ok(text.includes((k.reach/4).toFixed(2)+' 組'));
  for(const hero of ['K4o','43s']){
    const folds=opposition(n,hero).find(g=>g.code==='F');
    assert.ok(text.includes(folds.weight.toFixed(2)+' 組'));
    assert.ok(text.includes((100*folds.share).toFixed(2)+'%'));
  }
});

test('frequency, tournament utility, weighted combinations and risk premium keep distinct units',()=>{
  const ev=' GTOW EV';
  assert.deepEqual(lessons.map(l=>l.sections.map(s=>s.chart.unit)),[
    ['%',ev,'%',' 組','%','%'],
    ['%',' 組',' 個百分點','%','%','%'],
    ['%',ev,' 組','%','%','%'],
  ]);
});

test('the same open followed by a 3bet or a flat produces different joint card removal',async()=>{
  const {eitherPlayerHas}=await import('./study/content/preflop/joint-folds.js');
  const response=slots[11564]['CO-BTN'];
  assert.throws(()=>eitherPlayerHas(response,'As4s',()=>true,'R5.5'));
  assert.deepEqual(values('blinds')[5],[28.84,26.5,29.58,23.65]);
  assert.deepEqual(values('squeeze')[5],[28.05,14.17,3.05,37.25]);
});

test('a two-spade board helps 43s much more than K4o when both would flop middle pair',()=>{
  assert.deepEqual(values('opener')[5],[60.52,60.44,60.74,73.06]);
});

test('the three classes open a matched pair with the right hand, not 5.5bb priced as 6bb',()=>{
  assert.deepEqual(lessons.map(l=>l.id),cases.map(([name])=>'third-cold-'+name));
  for(const [i,[name,k,other,slot,hand]] of cases.entries()){
    const l=lessons[i],ids=[slots[k][slot],slots[other][slot]];
    assert.deepEqual(l.nodeIds.slice(0,2),ids);
    assert.deepEqual(thirdIds(l.thirdStudy.split('/')),ids);
    assert.equal(l.thirdStudy.split('/')[3],hand);
    assert.equal(l.focus,hand);
    assert.deepEqual(source(k,slot).stacks,source(other,slot).stacks);
    assert.deepEqual(source(k,slot).line,source(other,slot).line);
    for(const id of l.nodeIds){
      const n=nodes[id];
      assert.ok(n,name+' '+id);
      assert.ok(n.mode==='ChipEV'||n.gametype==='MTTGeneral_ICM8m1000PTBUBBLE152PT',id);
    }
    for(const {chart} of l.sections){
      assert.ok(Object.getOwnPropertyDescriptor(chart,'rows').get);
      assert.ok(chart.rows.length>=2&&chart.rows.length<=5);
      assert.ok(chart.rows.every(([,v])=>Number.isFinite(v)));
    }
  }
});

test('both blinds can cold 4bet but no blind has a flat in these Single Size trees',()=>{
  const [push,gap,,,enter]=values('blinds');
  for(const [k,size,pot] of [[7979,'5.5',10],[11564,'6',10.5],[8011,'6',10.5],[11617,'4.5',9],[8026,'4.5',9],[11601,'4.5',9]]){
    const base='F-F-F-F-R2-R'+size;
    for(const seat of ['SB','BB']){
      const n=source(k,'cold-'+seat);
      assert.equal(n.line[0],base+(seat==='BB'?'-F':''));
      assert.equal(n.pot,pot);
      assert.equal(n.actor,seat);
      assert.ok(n.actions.every(a=>a.code!=='C'));
      assert.ok(n.actions.some(a=>a.jam));
    }
    assert.equal(source(k,'cold-CO').line[0],base+'-F-F');
  }
  assert.deepEqual(push,[100,100,.29,99.07]);
  assert.deepEqual(gap,[-.01878,-.04982,-.00146,.00721]);
  assert.deepEqual(enter,[99.99,98.57,0,99.39]);
  const chip=source(8011,'cold-SB');
  assert.ok(lessons[0].nodeIds.includes(slots[8011]['cold-SB']));
  assert.deepEqual([chip.depth,chip.actions.at(-1).code,chip.hands.TT.freq.at(-1)],[36,'R34',1]);
});

// Count actual suit pairs with the button's 3bet weights, independently of
// the class-based card removal and combo weights in the reader.
function buttonRange(hold){
  const n=source(11564,'CO-BTN'),action=n.actions.findIndex(a=>a.code==='R6');
  const deck=[...ranks].flatMap(r=>[...'shdc'].map(s=>r+s)).filter(c=>!hold.includes(c));
  const totals={};
  for(const [i,a] of deck.entries())for(const b of deck.slice(i+1)){
    const h=handClass(a+b);
    totals[h]=(totals[h]||0)+n.hands[h].freq[action];
  }
  return (...keys)=>(keys.length?keys:Object.keys(totals)).reduce((s,k)=>s+(totals[k]??0),0);
}
const round=v=>+v.toFixed(2);

test('TT and 99 leave the same premiums but remove different lighter 3bets',()=>{
  const [,,fraction,blocked]=values('blinds');
  const groups=['TsTh','9s9h','As4s'].map(buttonRange);
  assert.deepEqual(fraction,groups.map(sum=>round(100*sum('AA','KK','QQ','AKo','AKs')/sum())));
  assert.deepEqual(fraction,[27.37,25.84,25.29]);
  const full=buttonRange(''),a4=groups.at(-1);
  assert.deepEqual(blocked,[['AA'],['AKs','AKo'],['A4o'],['A5o']].map(h=>round(full(...h)-a4(...h))));
  assert.deepEqual(blocked,[3,3.14,3.63,2.65]);
  assert.equal(round(full('ATo','KTo','QTo')-groups[0]('ATo','KTo','QTo')),5.85);
});

test('the opener discounts A3o before counting the 12bb raise and uses directed tournament premiums',()=>{
  const [strategy,combos,risk,raise,equity]=values('opener');
  assert.deepEqual(strategy,[44.65,9.04,22.01,23.13]);
  assert.deepEqual(combos,[6,4,3.69,.97,.14]);
  const n=source(11564,'cold-CO');
  assert.equal(n.hands.A3o.reach,.2448);
  assert.equal(n.hands.A3o.freq[n.actions.findIndex(a=>a.code==='R12')],.5666);
  assert.deepEqual(risk,[14.93,4.81,13.91,2.59,15.97]);
  assert.deepEqual(raise,[89.72,100,97.23,51.56,0]);
  const king=source(11601,'cold-CO').hands.K4o;
  assert.equal(raise[3],round(100*.5155*12/king.reach));
  assert.deepEqual(equity,[30.6,33.75,19.74,28.82]);
  assert.equal(source(11601,'cold-CO').hands['43s'].freq[1],1);
  assert.equal(source(11601,'cold-CO').hands.K4o.ev[2],.00048);
});

test('squeeze amount and remaining actors survive the BB and CO folds',()=>{
  const [sizes,edges,pairs,shove,reach]=values('squeeze');
  assert.deepEqual(sizes,[2.97,11.17,5.62,8.61]);
  assert.deepEqual(edges,[-.10593,-.0379,.02312,.02288,.02393]);
  assert.deepEqual(pairs,[.16,33.09,22.14,9.1]);
  assert.deepEqual(shove,[85.39,75.58,.13,8.06]);
  assert.deepEqual(reach,[8.81,100,1.74,34]);
  for(const [k,size,pot] of [[7979,'R7.5',13.5],[11564,'R7',13],[8026,'RAI',16],[11601,'R10',16]]){
    const prefix='F-F-F-F-R2-C';
    assert.equal(source(k,'sq-SB').line[0],prefix);
    for(const [i,seat] of ['BB','CO','BTN'].entries()){
      const n=source(k,'sq-'+seat);
      assert.equal(n.line[0],prefix+'-'+size+'-F'.repeat(i));
      assert.equal(n.actor,seat);
      assert.equal(n.pot,pot);
    }
  }
  const back=source(11564,'sq-BTN');
  assert.equal(back.hands.A5s.reach,1.7396);
  assert.equal(back.hands['99'].freq[0],.7781);
  assert.equal(source(11601,'sq-BTN').hands.JTs.freq[0],1);
});
