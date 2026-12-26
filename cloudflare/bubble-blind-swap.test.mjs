import test from 'node:test';
import assert from 'node:assert/strict';
import {bubbleBlindSwap} from './study/content/icm/bubble-blind-swap.js';
import {lessonStudy} from './study/lesson-study.js';
import nodes from './study/data.js';
import {rate} from './study/third-weights.js';
import {handClass} from './study/hand-classes.js';

const open='t11618-SB',chip='f7965-SB';
const lesson=id=>bubbleBlindSwap.find(l=>l.id===id);
const values=l=>l.sections.map(s=>s.chart.rows.map(([,v])=>v));

test('the four options for T4o compare payout models at each effective stack',()=>{
  const l=lesson('bubble-blind-swap'),{controls}=lessonStudy(l);
  assert.equal(controls.nodeIds[0],open);
  assert.equal(handClass(controls.holding),'T4o');
  assert.deepEqual(nodes[open].stacks,nodes[chip].stacks);
  assert.deepEqual(nodes['br-ai20-BTN-F'].stacks,nodes['br-as20-BTN-F'].stacks);
  const [four,all,limps,ten,ev]=values(l);
  assert.deepEqual(four,[100,100,12.87,100]);
  assert.deepEqual(all,[17.4,33.99,47.28,27.65,9.64,7.25,25.69,31.11]);
  assert.deepEqual(limps,[388.57,161.72,207.51,172.62,30.79,32.3]);
  assert.deepEqual(ten,[100,70.54,82.6,98.86]);
  assert.deepEqual(ev,[-.01929,.00026,-.00008,.0043]);
  assert.equal(rate(open,'C','T4s'),29.43);
});

const limp='bub-11618-SB-BB-C';

test('the big blind can raise 72o yet check 99 against the same limp range',()=>{
  const l=lesson('bubble-blind-seven'),{controls}=lessonStudy(l);
  assert.deepEqual(controls.nodeIds,[limp,open,'br-t11618-SB-C-R3']);
  assert.deepEqual(controls.examples,['72o','87o','87o']);
  assert.equal(rate(controls.nodeIds[2],'F','87o'),100);
  assert.equal(nodes[limp].pot,3);
  assert.equal(nodes[limp].parent,open);
  const [raise,eq,versus,trap,ev]=values(l);
  assert.deepEqual(raise,[74.62,0,0,51.21,100,100]);
  assert.deepEqual(eq,[31.1,34.73,67.35,74.59]);
  assert.deepEqual(versus,[27.56,85.55,18.08,81.9]);
  assert.deepEqual(trap,[4.37,4.21,3.45,5.1,0]);
  assert.deepEqual(ev,[.00163,-.00827,-.04826,-.00127,.05544,.31873]);
  assert.equal(rate(limp,'X','99'),100);
});

const raised='bub-11618-SB-BB-R2p5';

test('KK removes half the small blind’s K-high opens without removing AA',()=>{
  const l=lesson('bubble-blind-kings'),{controls}=lessonStudy(l);
  assert.deepEqual(controls.nodeIds,[raised,open,'br-t11618-SB-R2p5-R5']);
  assert.deepEqual(controls.examples,['KK','K8o','K8o']);
  assert.equal(rate(controls.nodeIds[2],'F','K8o'),91.97);
  assert.equal(nodes[raised].pot,4.5);
  assert.equal(rate(raised,'C','KK'),97.09);
  const [raise,kings,eq,aces,ev]=values(l);
  assert.deepEqual(raise,[23.51,99.92,2.91,100]);
  assert.deepEqual(kings,[23.8,11.9,23.8]);
  assert.deepEqual(eq,[72.17,93.84,88.05]);
  assert.deepEqual(aces,[6,2.16,6,1.08,1,1.08]);
  assert.deepEqual(ev,[.03218,-.22503,-.01462,-.46185,.05585,-.49987]);
  assert.equal(rate(open,'R2.5','K8o'),44.39);
});

const jam='bub-11618-SB-BB-R14';

test('the ace blocker removes Ax, but KQo dominates the weaker K and Q shoves',()=>{
  const l=lesson('bubble-blind-king-queen'),{controls}=lessonStudy(l);
  assert.deepEqual(controls.nodeIds,[jam,open]);
  assert.deepEqual(controls.examples,['KQo','K7o']);
  assert.equal(nodes[jam].pot,16);
  assert.equal(rate(jam,'C','KQo'),99.91);
  assert.equal(rate(jam,'C','A5o'),0);
  const [call,ax,kings,rest,eq,ev]=values(l);
  assert.deepEqual(call,[0,99.91,100,0,100]);
  assert.deepEqual(ax,[112.6,147,8.5,8.5]);
  assert.deepEqual(kings,[60.38,73.88,58.01,74.15]);
  assert.deepEqual(rest,[40.14,39.84,60.86,73.33,55.55,64.01]);
  assert.deepEqual(eq,[51.22,54.92,56.66,58.95]);
  assert.deepEqual(ev,[-.43613,.02678,-.21798,.03854]);
});

test('Q2 changes its preferred shove candidate with the small blind action, despite similar blockers',()=>{
  const l=lesson('bubble-blind-deuce'),{controls}=lessonStudy(l);
  assert.deepEqual(controls.nodeIds,[limp,raised,open,jam,'br-t11618-SB-C-R14','br-t11618-SB-R2p5-R14']);
  assert.deepEqual(controls.examples,['Q2o','Q2s','Q2s','Q2s','99','AA']);
  for(const h of ['Q2o','Q2s'])assert.equal(rate(jam,'F',h),100);
  const [shoves,counts,eq,calls,showdown,alternatives,mixed]=values(l);
  assert.deepEqual(shoves,[74.43,.01,.05,73.36]);
  assert.deepEqual(counts,[339.89,340.17,89.18,89.18]);
  assert.deepEqual(eq,[43.05,46.14,39.47,42.84]);
  assert.deepEqual(calls,[14.03,14.01,22.36,22.36]);
  assert.deepEqual(showdown,[26.04,29.76,21.06,24.92]);
  assert.deepEqual(alternatives,[.00637,-.01221,-.03455,-.00183]);
  assert.deepEqual(mixed,[-.00183,.01538,-.0111]);
  assert.equal(rate(raised,'C','Q2s'),26.64);
});
