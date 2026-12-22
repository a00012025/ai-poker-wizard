import {test} from 'node:test';
import assert from 'node:assert/strict';
import nodes from './study/data.js';
import {available} from './study/hand-classes.js';
import {featuredStrategy} from './study/strategy-panel.js';
import {buttonBlindLessons} from './study/content/core/final-button-blinds.js';

const [small,shove]=buttonBlindLessons;
const values=(lesson,i)=>lesson.sections[i].chart.rows.map(([,v])=>v);

test('The two studies cover ten live ICM responses without inventing a call against a zero-weight shove',()=>{
  const covered=new Set(buttonBlindLessons.flatMap(l=>l.nodeIds));
  for(const num of [17214,17213,1334]){
    for(const blind of ['SB','BB']){
      const key='ft-'+num+'-BTN-'+blind+'-';
      assert.ok(covered.has(key+'R2'),key);
      assert.equal(covered.has(key+'R25'),num!==1334);
      const n=nodes[key+'R2'];
      assert.equal(n.actor,blind);
      assert.equal(n.pot,4.5);
      assert.equal(n.line[0].endsWith('-F'),blind==='BB');
    }
  }
  assert.equal(featuredStrategy(small).link,'strategy/t17213/6/5/SB-BTN/A8o/raise');
  assert.equal(featuredStrategy(shove).link,'strategy/t17214/7/5/BB-BTN-jam/KQs/call');
});

test('At the same price, the blind already invested and the cost of passing up a call change',()=>{
  assert.deepEqual(values(small,0),[3.04,.02,70.66,54.42]);
  assert.deepEqual(values(small,1),[-.04733,.00001,-.07117]);
  assert.deepEqual(values(small,2),[17.08,11.84,3.5]);
  assert.deepEqual(values(small,3),[100,.06,100,99.98]);
  assert.deepEqual(values(small,4),[.00718,.00012,-.00918,-.03313]);
  assert.deepEqual(values(small,5),[.02559,.03203,.1439,.13786]);
  assert.deepEqual(values(small,6),[.47,24.5,99.83]);
});

test('The jam breakdown counts partial combinations against a small opening, never the entire range',()=>{
  const shares=values(small,7);
  assert.deepEqual(shares,[54.09,61.7,78.96,78.68]);
  const n=nodes['ft-17213-BTN-SB-R2'];
  const calls=nodes['ft-17213-BTN-SB-R25'];
  const total=n.actions.find(a=>a.jam).freq*1326;
  const neverCall=Object.entries(n.hands).reduce((sum,[h,d])=>sum+
    (calls.hands[h].freq[1]===0?d.reach*d.freq[3]:0),0);
  assert.ok(Math.abs(neverCall-96.8504)<.001);
  assert.ok(Math.abs(100*neverCall/total-shares[1])<.005);
});

test('The BB loses dominated shoves while KQs blocks AQ but leaves every AJo',()=>{
  assert.deepEqual(values(shove,0),[7.08,8.56,5.84,7.32]);
  assert.deepEqual(values(shove,1),[68.84,0,54.41,0]);
  assert.deepEqual(['AQo','AJo','KJs','QTs'].map(h=>available('KQs',h)),[9,12,3,3]);
  assert.deepEqual(values(shove,2),[3.43,.91,1.36,5.84]);
  assert.deepEqual(values(shove,3),[53.66,48.7,53.92,47.49]);
  assert.deepEqual(values(shove,4),[48.7,51.96,47.49,58.57]);
});

test('A higher raw equity with eights does not force the 20bb small blind to call more',()=>{
  assert.deepEqual(values(shove,5),[99.39,1.11,99.99,100]);
  assert.deepEqual(values(shove,6),[-.10904,-.0472,.33234]);
  assert.deepEqual(values(shove,7),[70.96,14.93,99.99,99.99]);
  const [sb,bb]=['SB','BB'].map(s=>nodes['ft-17213-BTN-'+s+'-R25']);
  assert.deepEqual([sb.pot,bb.pot],[27.5,27.5]);
  assert.equal(sb.pot+19.5-(25-20),42);
  assert.equal(bb.pot+24,51.5);
});
