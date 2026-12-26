import test from 'node:test';
import assert from 'node:assert/strict';
import {articleById} from './study/catalog.js';
import {lessonStudy} from './study/lesson-study.js';
import {chartColor} from './study/chart-color.js';
import {actionColors} from './study/action-colors.js';
import {handClass} from './study/hand-classes.js';
import {rate} from './study/third-weights.js';
import nodes from './study/data.js';

const open='t11618-SB',limp='bub-11618-SB-BB-C',iso='br-t11618-SB-C-R3';
const folds=h=>['UTG','UTG+1','LJ','HJ','CO','BTN'].map(p=>['t11618-'+p,h]);

function data(id,checks,colors){
  const {lesson}=articleById.get(id);
  const {nodeIds,examples,holding}=lessonStudy(lesson).controls;
  assert.deepEqual(nodeIds.map((k,i)=>[k,examples[i]]),checks);
  assert.equal(handClass(holding),examples[0]);
  for(const [key,h] of checks)assert.ok(nodes[key].hands[h].reach>0);
  return lesson.sections.map(({chart},j)=>chart.rows.map(([,v],i)=>{
    const ink=colors[j];
    assert.equal(chartColor(chart,i),actionColors[Array.isArray(ink)?ink[i]:ink]??null);
    return v;
  }));
}

test('87o folds to a 3bb isolation despite beating 72o, while most suited connectors can call',()=>{
  const [routes,duels,eq,economics,folds]=data('bubble-blind-eight-seven',
    [[iso,'87o'],[limp,'72o'],[open,'87s']],['call',null,null,null,null]);
  assert.equal(nodes[iso].parent,limp);
  assert.equal(nodes[iso].pot,5);
  assert.deepEqual(routes,[10.12,.7,3.3,3.18]);
  assert.deepEqual(duels,[72.44,43.78,37.55,18.62]);
  assert.deepEqual(eq,[46.24,49.1,47.95,41.72,39.1]);
  assert.deepEqual(economics,[-.01146,.12987,-.01562,.02809,-.03047]);
  assert.deepEqual(folds,[33.87,75.24]);
  assert.equal(rate(iso,'F','87o'),100);
  assert.equal(rate(iso,'C','87s'),100);
  assert.equal(rate(limp,'R3','99'),0);
});

const afterLimp='br-t11618-SB-C-R14',facingJam='bub-11618-SB-BB-R14';

test('both 55 calls cost 13 to contest 29, but the small blind faces far fewer unpaired overcards',()=>{
  const [calling,counts,duels,parts,eq,margins]=data('bubble-blind-fives',
    [[afterLimp,'55'],[limp,'Q2o'],[open,'55'],[facingJam,'55']],
    ['call','call',null,null,null,null]);
  for(const id of [afterLimp,facingJam])assert.equal(nodes[id].pot,16);
  assert.equal(nodes[afterLimp].parent,limp);
  assert.equal(nodes[facingJam].parent,open);
  assert.deepEqual(calling,[77.15,0,99.25,98.9]);
  assert.deepEqual(counts,[2.34,1.81,1.09,1.09]);
  assert.deepEqual(duels,[55.29,70.04,70.16]);
  assert.deepEqual(parts,[36.53,71.35,63.47,21.16,0,7.49]);
  assert.deepEqual(eq,[64.19,56.66,64.86,58.95]);
  assert.deepEqual(margins,[-.00255,-.21798,.07583,.03854]);
});

const raised='bub-11618-SB-BB-R2p5',min='br-t11618-SB-R2p5-R5',overFive='br-t11618-SB-R2p5-R5-R14';

test('T4s, 87o and 54s have similar equity against 5bb overall but differ against premium hands',()=>{
  const split=['call','jam','call','jam','call','jam'];
  const [reaches,counts,eq,shoves,evs]=data('bubble-blind-five',
    [[min,'54s'],[raised,'Q5o'],[open,'T4s'],[iso,'87o'],[overFive,'Q5o']],['raise','raise',null,'jam',split]);
  assert.equal(nodes[min].parent,raised);
  assert.equal(nodes[min].pot,8.5);
  assert.deepEqual(reaches,[2.82,1.81,.82]);
  assert.deepEqual(counts,[12,7.76,6.42,6.37,6,6]);
  assert.deepEqual(eq,[37.67,27.78,27.34,38.02,29.06,28.62,38.29,32.58,32.21]);
  assert.deepEqual(shoves,[0,68.25,97.6]);
  assert.deepEqual(evs,[-.07438,-.13076,-.02355,-.02023,.04096,.05007]);
  assert.equal(rate(min,'F','T4s'),100);
  assert.equal(rate(min,'F','87o'),31.23);
});

const pushed='br-t11618-SB-R2p5-R14';

test('A9s never opens for 2.5 but AKo is below the reply threshold, which cannot imply a fold',()=>{
  const [entry,price,kickers,eq,evs]=data('bubble-blind-ace-eight',
    [[pushed,'A8s'],[raised,'A7o'],[open,'A9s'],[min,'A6o']],['raise','call',null,null,null]);
  assert.equal(nodes[pushed].pot,17.5);
  assert.equal(nodes[pushed].parent,raised);
  assert.deepEqual(entry,[9.14,0,85.92,5.83,.09]);
  assert.equal(nodes[open].hands.AKo.reach*rate(open,'R2.5','AKo')/100,.0108);
  for(const h of ['A9s','AKo'])assert.ok(!nodes[pushed].hands[h]);
  assert.deepEqual(price,[0,99.99,100,100]);
  assert.deepEqual(kickers,[47.39,67.72,72.38]);
  assert.deepEqual(eq,[49.28,56.84,61.95]);
  assert.deepEqual(evs,[-.90734,.28007,1.27039]);
  assert.equal(rate(min,'R14','A6o'),85.38);
});

const six='br-t11618-SB-C-R3-R6',overSix='br-t11618-SB-C-R3-R6-R14';

test('QQ always shoves over 6bb, but KK blocks over half of the opposing combinations and nearly always calls',()=>{
  const [jams,counts,blocked,duels,evs,seven]=data('bubble-blind-six',
    [[six,'QQ'],[limp,'72o'],[iso,'K8o'],[open,'KK'],[overSix,'K8o'],...folds('QQ')],
    ['jam','raise',null,null,null,null]);
  assert.equal(nodes[six].pot,10);
  assert.equal(nodes[six].parent,iso);
  assert.deepEqual(jams,[24.33,57.83,100,.01,10.33]);
  assert.deepEqual(counts,[5.1,2.17,1.84,1.78,.96]);
  assert.deepEqual(blocked,[16.95,7.96,16.7]);
  assert.deepEqual(duels,[72.5,30.81,93.06,67.26,87.92,83.14]);
  assert.deepEqual(evs,[-.0082,.00347,.05227,-.17458,-.01315]);
  assert.equal(rate(six,'F','72o'),100);
  assert.equal(rate(six,'C','KK'),99.99);
  assert.equal(rate(open,'C','AA'),0);
  assert.equal(rate(iso,'R6','KK'),100);
  assert.equal(rate(iso,'R14','QQ'),72.33);
  assert.equal(rate(open,'R14','QQ'),0);
  assert.deepEqual(seven,[25.66,22.67]);
  assert.ok(seven[0]>300/13&&seven[1]<300/13);
  assert.equal(articleById.get('bubble-blind-six').lesson.foldedCards,true);
});

const overThree='br-t11618-SB-C-R3-R14';

test('A8o calls for thirteen but folds for eleven after the small blind limps and then shoves over 3bb',()=>{
  const [calls,choices,kickers,shift,eq,conditioned,gaps]=data('bubble-blind-ace-price',
    [[overThree,'A8o'],[limp,'A8o'],[iso,'AJs'],[open,'K7o'],[facingJam,'A8o'],...folds('A8o')],
    ['call',['call','raise','jam'],null,null,null,null,null]);
  assert.equal(nodes[overThree].parent,iso);
  assert.equal(nodes[overThree].pot,18);
  assert.equal(nodes[facingJam].pot,16);
  assert.deepEqual(calls,[100,0,100,100]);
  assert.deepEqual(choices,[26.5,20.3,53.2]);
  assert.deepEqual(kickers,[16.09,10.88,13.06,16.84]);
  assert.deepEqual(shift,[26.87,5.78,8.49,29.38]);
  assert.deepEqual(eq,[56.06,45.68,60.19,49.04,61.18,48.47]);
  assert.deepEqual(conditioned,[56.08,56.28,45.73,46.27]);
  assert.ok(conditioned[1]>conditioned[3]&&conditioned[3]>1100/29);
  assert.deepEqual(gaps,[.25135,-.29411,.84545,.15953,1.09753,.19405]);
  assert.equal(rate(limp,'R3','A9o'),.13);
  assert.equal(nodes[overThree].hands.A9o,undefined);
  assert.equal(rate(iso,'R14','AJs'),100);
});

test('Q5o leads 54s but folds to the four-bet shove for nine with under two percent of shoves holding 54s',()=>{
  const [duels,counts,eq,interactive,causes,evs,calls]=data('bubble-blind-queen-five',
    [[overFive,'Q5o'],[raised,'Q5o'],[min,'54s'],[open,'54s'],...folds('Q5o')],
    [null,'jam',null,null,null,null,'call']);
  assert.equal(nodes[overFive].parent,min);
  assert.equal(nodes[overFive].pot,20);
  assert.deepEqual(duels,[65.38,56.1,12.4,6.94]);
  assert.deepEqual(counts,[.6,1.24,5.89,1.07]);
  assert.deepEqual(eq,[32.68,32.13,33.05,52.24,57.74,63.05]);
  assert.deepEqual(interactive,[32.711,30.793,29.747,32.141,29.957,28.893,33.029,31.52,30.556]);
  assert.deepEqual(causes,[-2.4,-.56,-2.22,-1.03,-2.33,-.14]);
  assert.deepEqual(evs,[-1.59066,-1.73064,-1.46313,1.46566,1.69128,2.44828]);
  assert.deepEqual(calls,[12,6,6,4,1.41,.79,.17]);
  for(const [hand,h] of Object.entries(nodes[overFive].hands)){
    assert.ok(h.reach>0);
    assert.equal(rate(overFive,'C',hand),['AKo','AA','QQ','AKs','JJ','AJs','KK'].includes(hand)?100:0);
  }
});

test('adding all six folds reverses the chip verdict at nine to call for each of the three big blind bluffs',()=>{
  const {lesson}=articleById.get('bubble-blind-queen-five');
  const calculator=lesson.sections.find(s=>s.chart.folds)?.chart;
  assert.ok(calculator);
  assert.equal(calculator.foldOpener,'BB');
  assert.equal(calculator.foldSeat,'SB');
  assert.equal(calculator.foldHand,'Q5o');
  const parts=lesson.sections[4].chart.rows.map(([,x])=>x);
  for(const [i,h] of ['Q5o','J6o','K2o'].entries()){
    const series=calculator.folds[h];
    assert.deepEqual(series.map(r=>r.count),[0,4,6]);
    const [base,,all]=series;
    for(const {price,equity,profit} of series){
      assert.equal(price,9/29);
      assert.equal(profit,+(29*equity-9).toFixed(3));
    }
    assert.ok(base.profit>0);
    assert.ok(all.profit<0&&all.equity+all.margin<9/29);
    assert.ok(Math.abs(parts[i*2]+parts[i*2+1]-100*(all.equity-base.equity))<.011);
  }
});

test('K9o has similar equity against the flat and the shove, but must surrender its last decision with eight behind',()=>{
  const [choices,counts,response,weight,shares,conditioned,evs]=data('bubble-blind-king-nine',
    [[overSix,'K9o'],[open,'K7o'],[iso,'K9o'],[six,'K2o'],...folds('K9o')],
    [['call','raise','call','raise','call','raise'],'raise',['fold','call','jam'],
     ['call','jam','call','jam','call','jam','call','jam'],null,null,null]);
  assert.equal(nodes[overSix].pot,21);
  assert.equal(nodes[overSix].parent,six);
  assert.deepEqual(choices,[51.03,18.04,37.26,48.47,5.86,99.13]);
  assert.deepEqual(counts,[1.1,2.17,.7,.76,.36]);
  assert.deepEqual(response,[57.78,12.11,30.11]);
  assert.deepEqual(weight,[5.38,.62,3,0,.33,5.4,1.03,4.48]);
  assert.deepEqual(shares,[42.14,42.04]);
  assert.deepEqual(conditioned,[42.15,40.12,42.06,40.29]);
  assert.ok(conditioned[1]<conditioned[0]&&conditioned[3]<conditioned[2]);
  assert.equal(rate(six,'R14','K2o'),94.27);
  assert.ok(nodes[six].hands.K2o.ev[1]>nodes[six].hands.K2o.ev[2]);
  assert.deepEqual(evs,[-.8299,-1.04916,-1.38123,-1.94234,2.43355,4.16561,3.80861]);
  assert.equal(Object.keys(nodes[overSix].hands).length,13);
  for(const h of Object.keys(nodes[overSix].hands)){
    assert.equal(rate(overSix,'C',h),['AKo','AKs','JJ','QQ','KK'].includes(h)?100:0);
  }
  assert.equal(nodes[overSix].hands.TT,undefined);
  assert.equal(rate(iso,'R6','TT'),.11);
});
