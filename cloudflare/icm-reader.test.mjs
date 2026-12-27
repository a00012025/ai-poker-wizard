import test from 'node:test';
import assert from 'node:assert/strict';
import nodes from './study/data.js';
import {cutoffReturn} from './study/content/icm/cutoff-return.js';
import {approachEvenEarly} from './study/content/icm/approach-even-early.js';
import {blindOvercall} from './study/content/icm/blind-overcall.js';
import {bubbleFourBlinds} from './study/content/icm/bubble-four-blinds.js';
import {fiveLow,suitedSeven} from './study/content/icm/opening-stage-equal.js';
import {showdownRates} from './study/runout.js';
import {equalDefences} from './study/content/icm/field-defence-equal.js';
import {bubblePlay} from './study/content/icm/index.js';

const rates=text=>[...text.matchAll(/(\d+(?:\.\d+)?)%/g)].map(m=>Number(m[1]));
const pct=n=>Number((100*n).toFixed(2));
const bb=s=>[...s.matchAll(/(\d+(?:\.\d+)?)bb/g)].map(m=>Number(m[1]));

test('BB raises to 7.5 more often but the combined 3bet frequency actually falls',()=>{
  const lesson=cutoffReturn.find(l=>l.id==='cutoff-return-ten');
  const parents=['fu-7979-CO-BB-R7.5','fu-9648-CO-BB-R7.5'].map(id=>nodes[nodes[id].parent]);
  const small=parents.map(n=>pct(n.actions.find(a=>a.code==='R7.5').freq));
  const all=parents.map(n=>pct(1-n.actions.find(a=>a.code==='F').freq-n.actions.find(a=>a.code==='C').freq));
  assert.ok(small[0]<small[1]&&all[0]>all[1]);
  assert.deepEqual(rates(lesson.sections[2].paragraphs.join(' ')),[...small,...all]);
});

test('66 set mining distinguishes a pot received, chips won and future payment by UTG',()=>{
  const lesson=approachEvenEarly.find(l=>l.id==='approach-even-early-sixes');
  const opener=nodes[lesson.nodeIds[0]],call=2,pot=opener.pot+call;
  const chance=1-48*47*46/(50*49*48),receipt=call/chance;
  const [,example,after]=lesson.sections[0].paragraphs;
  assert.deepEqual(rates(example),[pct(chance)]);
  assert.deepEqual(bb(example),[call,pot,Math.round(receipt),Math.round(receipt-call)]);
  assert.deepEqual(bb(after).slice(0,2),[pot,Number((receipt-pot).toFixed(1))]);
});

test('in a 41bb pot both blinds can bust but the covering BTN still has chips behind',()=>{
  const lesson=blindOvercall.find(l=>l.id==='blind-four-two-pots');
  const spot=nodes[lesson.nodeIds[0]];
  const [button,small,big]=spot.stacks.slice(-3);
  const raised=Number(spot.line[0].split('-').at(-2).slice(1));
  assert.ok(raised===big&&raised>small&&button>raised);
  assert.equal(spot.pot+big-1,41);
  assert.deepEqual(bb(lesson.intro),[button,raised,button-raised,small,big,big-1]);
});

test('the same 14bb SB with 72o has an actual decision when the four-blind stack moves to CO',()=>{
  const lesson=bubbleFourBlinds.find(l=>l.id==='bubble-outside-four');
  const [covered,covering]=['br-ai20-BTN-F','t11618-SB'].map(id=>nodes[id]);
  assert.equal(covered.line[0],covering.line[0]);
  assert.deepEqual([covered.stacks.slice(-4),covering.stacks.slice(-4)],[[16,12,14,4],[4,12,14,16]]);
  const jam=covering.actions.findIndex(a=>a.code==='R14');
  assert.equal(covered.hands['72o'].freq[covered.actions.findIndex(a=>a.code==='R4')],1);
  assert.equal(covering.hands['72o'].freq[jam],0);
  assert.ok(lesson.nodeIds.includes('t11618-SB'));
  assert.ok(rates(lesson.resolution).includes(pct(covering.actions[jam].freq)));
});

test('same flop hand can mean a locked chop or losing to runner-runner hearts',()=>{
  const deals=[
    [fiveLow,'8c4d2h','5h5c',0],
    [suitedSeven,'8h6d4c','7h5h',10*9/2],
  ];
  for(const [lesson,board,opponent,losses] of deals) {
    const [share]=showdownRates(board,lesson.holding,[opponent]);
    const pairs=45*44/2;
    assert.equal(share,(pairs-losses)/2/pairs);
    const words=lesson.sections.flatMap(s=>[...s.paragraphs,s.chart?.insight]).join(' ');
    assert.ok(rates(words).includes(pct(share)),lesson.id);
  }
});

test('with sixteen left AQo 3bet gains over folding but gives up EV versus calling',()=>{
  const lesson=equalDefences.find(l=>l.id==='field-defence-queen');
  const spot=nodes['t12351-BB-UTG'];
  const delta=code=>Number((spot.hands.AQo.ev[spot.actions.findIndex(a=>a.code==='R8')]-
    spot.hands.AQo.ev[spot.actions.findIndex(a=>a.code===code)]).toFixed(5));
  assert.ok(delta('C')<0&&delta('F')>0);
  assert.ok(lesson.sections[0].chart.rows.some(([,v])=>v===delta('C')));
  const seen=lesson.feedback.match(/\d+\.\d+/g).map(Number);
  assert.ok(seen.includes(delta('F'))&&seen.includes(-delta('C')));
});

test('covering stack overview puts each sample hand at the seat shown in its replay',()=>{
  const unit=bubblePlay.find(t=>t.key==='return-cover-refund');
  const seats={小盲:'SB',大盲:'BB'};
  const roles=new Map();
  let actor;
  for(const [token] of unit.summary.matchAll(/小盲|大盲|UTG|CO|BB|SB|[2-9TJQKA]{2}[os]?/g)) {
    if(/^[2-9TJQKA]{2}[os]?$/.test(token))roles.set(token,actor);
    else actor=seats[token]??token;
  }
  for(const l of unit.list)assert.equal(roles.get(l.focus),nodes[l.replayFrom??l.nodeIds[0]].actor,l.focus);
});
