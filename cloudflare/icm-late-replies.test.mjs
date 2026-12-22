import assert from 'node:assert/strict';
import test from 'node:test';
import {approachEvenLate} from './study/content/icm/approach-even-late.js';
import {lessonStudy} from './study/lesson-study.js';
import nodes from './study/data.js';

const lesson=slug=>approachEvenLate.find(l=>l.id==='approach-even-late-'+slug);
const values=(slug,i)=>lesson(slug).sections[i].chart.rows.map(([,v])=>v);

function decision(slug,id,hand,actor,history){
  const {controls}=lessonStudy(lesson(slug));
  const i=controls.nodeIds.indexOf(id);
  assert.ok(i>=0,id+' should be playable from the lesson');
  assert.equal(controls.examples[i],hand);
  assert.equal(nodes[id].actor,actor);
  assert.equal(nodes[id].line[0],history);
  return nodes[id];
}

test('QJ arrives at the two distinct CO four-bets only after BTN raised to 5.5 and both blinds folded',()=>{
  const slug='queen-jack',line='F-F-F-F-R2-R5.5-F-F';
  const co=decision(slug,'fu-9648-cold-CO','AJo','CO',line);
  const min=decision(slug,'fu-9648-cold-BTN-R11','QJs','BTN',line+'-R11');
  const jam=decision(slug,'fu-9648-cold-BTN-R30','QJs','BTN',line+'-R30');
  assert.equal(co.actions[1].freq,.008448);
  assert.deepEqual(values(slug,5),[96.53,99.05,100,30.51,0]);
  assert.equal(min.pot,19);
  assert.deepEqual(values(slug,6),[-.07354,.2193]);
  assert.equal(min.hands.QJs.reach,.5292);
  assert.deepEqual([min.hands.QJs.freq[1],jam.hands.QJs.freq[1]],[1,0]);
});

test('KQ trial range is replaced by the actual CO price branches and conditioned opponent weights',()=>{
  const slug='king-queen';
  const small=decision(slug,'cold-9648-CO-back','AJo','CO','F-F-F-F-R2-F-R6-F');
  const shove=decision(slug,'cold-9648-CO-jam-back','AJo','CO','F-F-F-F-R2-F-R30-F');
  assert.deepEqual([small.hands.AJo.freq[1],shove.hands.AJo.freq[1]],[.6301,.1193]);
  assert.deepEqual(values(slug,5),[0,88.07,61.8,100]);
  assert.deepEqual(values(slug,6),[40.46,35.3,37.18,31.68]);
  // A 12-combo class and four suited hands remove the same number of AK and AQ.
  assert.deepEqual(shove.hands.AQo.freq,[0,1]);
  assert.equal(shove.hands['88'].freq[1],.9424);
});

test('the button no longer calls every pair of eights when 99 starts shoving at 18%',()=>{
  const slug='nines',line='F-F-F-F-F-R2-R30-F';
  for(const id of ['cold-9648-BTN-jam-back','cold-10237-BTN-jam-back'])decision(slug,id,'88','BTN',line);
  assert.deepEqual(values(slug,5),[82.3,0,100,7.07]);
  assert.deepEqual(values(slug,6),[46.47,38.69,42.49,36.6]);
  const reply=nodes['cold-10237-BTN-jam-back'];
  assert.equal(reply.hands['88'].reach*reply.hands['88'].freq[1],.4242);
  assert.deepEqual(reply.hands['99'].freq,[0,1]);
});

test('equal and uneven stacks on the same bubble preserve which two players cover the small blind',()=>{
  const slug='deuces';
  const ids=['cold-11564-CO-SB','ai30-SB','cold-11601-CO-SB'];
  const spots=ids.map(id=>decision(slug,id,'22','SB','F-F-F-F-R2-F'));
  assert.deepEqual(spots.map(n=>n.stacks.slice(4)),[[30,30,30,30],[24,32,36,34],[40,20,10,15]]);
  assert.deepEqual(values(slug,6),[98,62.11,0]);
  assert.deepEqual(values(slug,7),[100,98.93,14.84,0]);
  const near=nodes['cold-11588-CO-SB'];
  assert.equal(near.actions.find(a=>a.code==='R9.9').jam,false);
  assert.equal(near.hands['22'].freq[3],.1052);
});

test('the 15.2% kicker lesson distinguishes wide opens from hands paying 6bb with worse kickers',()=>{
  const slug='nine-eight';
  decision(slug,'cold-11564-BTN-back','T8o','BTN','F-F-F-F-F-R2-R6-F');
  assert.deepEqual(values(slug,5),[0,57.87,0,100,100]);
  assert.equal(nodes['i15-BTN'].hands.T8o.freq[1],1);
});
