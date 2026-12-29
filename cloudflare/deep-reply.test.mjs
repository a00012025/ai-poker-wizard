import test from 'node:test';
import assert from 'node:assert/strict';
import nodes from './study/data.js';
import {handClass,classes} from './study/hand-classes.js';
import {lessonStudy} from './study/lesson-study.js';
import {jamShiftData} from './study/jam-shift-study.js';
import {shiftRows} from './study/jam-shift-display.js';
import {deepReplies} from './study/content/preflop/deep-reply-lessons.js';

function read(key){
  const lesson=deepReplies.find(l=>l.id==='deep-reply-'+key);
  assert.ok(lesson,key);
  return lesson;
}
const charts=lesson=>lesson.sections.flatMap(s=>s.chart?[s.chart]:[]);
const values=chart=>chart.rows.map(([,v])=>v);
const adjust=(lesson,hand,rate)=>{
  const {reader}=jamShiftData(lesson.sections.find(s=>s.jamShift).jamShift);
  return shiftRows(reader,reader.hands.find(row=>row.hand===hand),rate).map(r=>+(100*r.eq).toFixed(2));
};

test('The first replay deals the stated hero cards, and every comparison starts on a reachable hand',()=>{
  for(const l of deepReplies){
    const {controls:{nodeIds,examples,holding}}=lessonStudy(l);
    assert.equal(handClass(holding),l.focus,l.id);
    assert.equal(examples[0],l.focus,l.id);
    assert.equal(new Set(nodeIds).size,nodeIds.length,l.id);
    nodeIds.forEach((id,i)=>assert.ok(nodes[id].hands[examples[i]]?.reach>0,id+' '+examples[i]));
    for(const s of l.sections)if(s.jamShift){
      assert.ok(nodeIds.includes(s.jamShift.id),l.id);
      assert.ok(jamShiftData(s.jamShift).reader.hero.every(h=>h.weight>0),l.id);
    }
  }
});

test('UTG vs LJ shows the rising AKo pot share and the still faster rise in break-even equity',()=>{
  const l=read('ace-king'),[reach,price,gain,range,match]=charts(l);
  assert.equal(l.nodeIds[0],'d80-UTG-LJ-4jam');
  assert.deepEqual(values(reach),[3.672,5.94,4,4]);
  assert.deepEqual(values(price),[44.31,44.69,47.01,45.43,44.9,47.5]);
  assert.deepEqual(values(gain),[.615,-1.075,4.393,4.195]);
  assert.deepEqual(values(range),[2.73,3.22,0,.75,1.05,1.29,.03,0]);
  assert.deepEqual(values(match),[50,52.48,30.11,34.11]);
  assert.deepEqual(adjust(l,'AKo',1),[46.96,49.33]);
  assert.deepEqual(adjust(l,'KK',1),[41.17,44.07]);
});

test('Button 66 loses a near tie at 80bb even though the unconditioned estimate clears the price',()=>{
  const l=read('sixes'),[entry,freq,composition,estimate,actual,gain]=charts(l);
  assert.equal(l.nodeIds[0],'d80-HJ-BTN-4jam');
  assert.deepEqual(values(entry),[.492,.564,.81,.864,.96,1.08]);
  assert.deepEqual(values(freq),[92.68,0,100,100,63.75,100]);
  assert.deepEqual(values(composition),[3.78,4.68,1.32,0,0,.99]);
  assert.deepEqual(values(estimate),[36.9,25.88,17.46]);
  assert.deepEqual(values(actual),[42.86,42.85,44.02,44.31,44.27,45.67,45.43,47.26,48.79]);
  assert.deepEqual(values(gain),[-.013,-.067,3.704,.076,.015,3.757]);
  assert.deepEqual(adjust(l,'AA',.2),[43.68,43.61]);
});

test('Facing a small 4bet with JJ leaves a further decision and a different baseline from calling a shove',()=>{
  const l=read('jacks'),[raises,hero,shoving,opponent,call,choice]=charts(l);
  assert.equal(l.nodeIds[0],'d80-HJ-BTN-4');
  assert.deepEqual(values(raises),[18.13,1.42,17.28,1.54]);
  assert.deepEqual(raises.colors,['raise','jam','raise','jam']);
  assert.deepEqual(values(hero),[70.96,9.5,4.88,0,0,0]);
  assert.deepEqual(values(shoving),[.003,-.002,-.002,-1.973,-2.521,-3.504]);
  assert.deepEqual(values(opponent),[8.22,5.88,7.68,7.68,3.12,1.71,2.61,2.52]);
  assert.deepEqual(values(call),[7.533,7.793,4.789,4.819,2.035,1.661]);
  assert.deepEqual(values(choice),[17.475,8.565,2.893,7.768,-.067,3.704]);
});

test('after the 100bb button shove, HJ folds both offsuit aces but calls every TT that raised to 21bb',()=>{
  const l=read('jacks'),id='after100-HJ-BTN-jam-HJ',n=nodes[id];
  const btn=nodes[n.parent],hj=nodes[btn.parent];
  assert.equal(n.actor,'HJ');
  assert.equal(n.line[0],'F-F-F-R2.3-F-R8-F-F-R21-RAI');
  assert.equal(n.pot+79,202.5);
  assert.equal(n.actions[1].jam,true);
  assert.deepEqual([btn.hands.TT.freq.at(-1),btn.hands.JJ.freq.at(-1)],[0,.095]);
  const hands=['88','99','TT','AJo','AQo','AKo'];
  assert.deepEqual(hands.map(h=>n.hands[h].freq[1]),[.14167,1,1,0,0,1]);
  assert.deepEqual(hands.map(h=>n.hands[h].reach),[.72,1.11,2.52,3.42,7.68,5.88]);
  const raise=hj.actions.findIndex(a=>a.code==='R21');
  for(const h of hands)assert.ok(hj.hands[h].freq[raise]>0,h);
  assert.deepEqual(n.hands.TT.ev,[.033,2.588]);
  const {controls}=lessonStudy(l);
  const pos=controls.nodeIds.indexOf(id);
  assert.ok(pos>=0);
  assert.equal(controls.examples[pos],'TT');
  const [ev,selection]=charts(l).slice(6);
  assert.deepEqual(ev.rows.map(([label])=>label),hands);
  assert.deepEqual(values(ev),[-.009,.289,2.555,-22.556,-22.694,10.702]);
  assert.equal(ev.unit,'bb');
  assert.equal(ev.colors,'call');
  assert.deepEqual(values(selection),[49.57,39.25,49.98,34.13]);
  assert.equal(selection.unit,'%');
  assert.deepEqual(selection.colors,['fold',null,'fold',null]);
  assert.match(selection.insight,/假設|試算/);
});

test('Identical 100bb prices against UTG+1 give different AKo mixes but near-identical chip payoffs',()=>{
  const l=read('next-seat'),[called,earned,flow,kept,share,compare]=charts(l);
  assert.equal(l.nodeIds[0],'br-d100-UTG+1-CO-2-R8-F-F-F-RAI');
  assert.deepEqual(values(called),[0,93.02,77.93]);
  assert.deepEqual(values(earned),[-.074,-.006,-.001,4.535,4.569,4.567]);
  assert.deepEqual(values(flow),[3.36,2.74,2.51]);
  assert.match(flow.insight,/UTG\+1[^。]*2\.3bb[^。]*8bb/);
  assert.deepEqual(values(kept),[3.605,2.94,2.695,1.185,.945,.87,0,.015,.015]);
  assert.deepEqual(values(share),[61.22,75.26,75.38,75.28,79.11]);
  assert.deepEqual(values(compare),[-1.075,-.074,-.006,-.001,1.416]);
  assert.deepEqual(adjust(l,'AA',.05),[44.82,47.09]);
});

test('AKo share is supported by detailed opening ranges for all five 100bb shoves',()=>{
  const l=read('next-seat');
  const parents=l.nodeIds.filter(id=>id.endsWith('-RAI')).map(id=>nodes[nodes[id].parent]);
  assert.equal(parents.length,5);
  for(const p of parents){
    const hands=p.hands;
    assert.deepEqual(classes.filter((h,i)=>p.mass[i]&&!hands[h]),[]);
  }
  const i=parents[0].actions.findIndex(a=>a.code==='RAI');
  for(const p of [parents[0],parents[2]]){
    assert.deepEqual(classes.filter(h=>p.hands[h]?.freq[i]>0),['AA','AKo','KK']);
  }
  assert.doesNotMatch(charts(l)[4].insight,/只留有概略|缺少逐手/);
});

test('SB counts its posted blind in each reraise and removes one A8s combo from LJ shoves',()=>{
  const l=read('small-aq'),[entry,price,holding,share,ev]=charts(l);
  assert.equal(l.nodeIds[0],'br-d40-LJ-SB-2-R8.6-F-RAI');
  assert.deepEqual(values(entry),[3.792,4.56,10.992,4,4,.648]);
  assert.deepEqual(values(price),[37.08,42.37,45.16,38.29,40.79,43.68,40,37.96,41.22]);
  assert.deepEqual(values(holding),[5.32,4.13,0,9,9,9,1.89,0,1.746]);
  assert.deepEqual(values(share),[38.70,45.21,59.12]);
  const jams=['br-d35-LJ-SB-2-R8.3-F','br-d40-LJ-SB-2-R8.6-F'].map(id=>{
    const n=nodes[id],a=n.hands.A8s;
    assert.equal(a.reach,4);
    return +(3*a.freq[n.actions.findIndex(r=>r.code==='RAI')]).toFixed(2);
  });
  assert.deepEqual(jams,[1.38,.96]);
  for(const count of jams)assert.ok(share.insight.includes(count+' 組'));
  assert.deepEqual(values(ev),[3.804,2.046,-2.079,5.814,4.419,1.243]);
  assert.deepEqual(adjust(l,'KQs',0),[35.07,38.58]);
});

test('The big blind has a better price than SB but worse AQo value at 40bb',()=>{
  const l=read('big-aq'),[first,price,holdings,hard,gain,buttons]=charts(l);
  assert.equal(l.nodeIds[0],'br-c40-BB-LJ-R9.2-RAI');
  assert.deepEqual(values(first),[16.91,37.81,45.27,59.5,36.5,4]);
  assert.deepEqual(first.colors,['call','raise','jam','call','raise','jam']);
  assert.deepEqual(values(price),[38.29,40.79,37.79,37.79]);
  assert.deepEqual(values(holdings),[2.28,.03,3.45,.57,2.25,0,0,1.635]);
  assert.deepEqual(values(hard),[38.70,56.52,45.21,57.55,59.12,77.67]);
  assert.doesNotMatch(hard.insight,/概略頻率/);
  assert.deepEqual(values(gain),[3.804,.395,2.046,0,-2.079,-5.659]);
  assert.deepEqual(values(buttons),[42.62,100,100,100]);
  assert.deepEqual(adjust(l,'AKo',.5),[39.58,42.59]);
});

test('AQs on the button separates the 17% 3bet, the shove and continuing against a smaller 4bet',()=>{
  const l=read('button-aq'),[entry,price,group,aces,payoff,small]=charts(l);
  assert.equal(l.nodeIds[0],'d50-LJ-BTN-4jam');
  assert.deepEqual(values(entry),[46,29.6,17,13,32.8,53.5]);
  assert.deepEqual(values(price),[40.12,43.49,42.05,43.51,42.86,37.74]);
  assert.deepEqual(values(group),[52.81,49.09,68.76]);
  assert.deepEqual(values(aces),[1.92,.465,1.23,0,6.426,5.94,2.004,.24]);
  assert.deepEqual(values(payoff),[1.494,-6.274,-1.701,-10.618,9.216,7.557]);
  assert.deepEqual(values(small),[2.719,3.363,.546,.915]);
  assert.deepEqual(adjust(l,'A4s',.155),[40.52,48.42]);
});

test('Equal 71.8bb pots leave unequal prices, and AKo concentration helps the nines but hurts AQo',()=>{
  const l=read('nines'),[price,first,given,pairs,share,delta]=charts(l);
  assert.equal(l.nodeIds[0],'br-c60-BB-LJ-R10.3-RAI');
  assert.deepEqual(values(price),[41.15,41.23,37.35,40.91,43.18,27.51]);
  assert.deepEqual(values(first),[3.036,.636,12,9.792]);
  assert.deepEqual(values(given),[12,12,5.754,4.17,5.04,.09,1.96,0]);
  assert.deepEqual(values(pairs),[55.24,25.51,18.32,43.08]);
  assert.deepEqual(values(share),[45.36,71.68,45.77,77.22]);
  assert.deepEqual(values(delta),[.098,2.769,-4.637,-16.273,10.835,8.587]);
  assert.deepEqual(adjust(l,'AKo',.5),[39.2,27.3]);
});

test('Against a small 4bet, QQ and JJ switching all-in frequencies are poor proxies for EV',()=>{
  const l=read('queens'),[frequency,range,mix,value,alternatives,ace]=charts(l);
  assert.equal(l.nodeIds[0],'br-d60-LJ-SB-2-R9.8-F-R20');
  assert.deepEqual(values(frequency),[.6,8.43,3.23,5.34]);
  assert.deepEqual(frequency.colors,['raise','jam','raise','jam']);
  assert.deepEqual(values(range),[.36,.18,.33,3.03,.32,2.62,.12,.87]);
  assert.deepEqual(values(mix),[6,81,92.5,40,100,100,0,0]);
  assert.deepEqual(values(value),[-.017,-.003,.029,-.01,2.499,2.384,-.852,-.571]);
  assert.deepEqual(values(alternatives),[.857,.005,1.359,.788]);
  assert.deepEqual(values(ace),[-.064,-2.602,-.007,-1.08]);
});

test('The missing 55, AQs and 88 decisions are pure calls at the first raise rather than folds to a shove',()=>{
  for(const [lesson,reply,hand] of [
    ['sixes','br-d100-HJ-BTN-2-R8-F-F-RAI','55'],
    ['big-aq','d50-LJ-BB-4jam','AQs'],
    ['nines','br-c60-BB-LJ-R10.3-RAI','88'],
  ]){
    const ids=read(lesson).nodeIds,opening=nodes[nodes[reply].parent].parent;
    assert.ok(ids.includes(opening)&&ids.includes(reply));
    const n=nodes[opening];
    assert.equal(n.hands[hand].freq[n.actions.findIndex(a=>a.code==='C')],1,opening);
    assert.ok(!nodes[reply].hands[hand]?.reach,reply);
  }
});
