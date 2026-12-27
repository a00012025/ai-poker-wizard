import test from 'node:test';
import assert from 'node:assert/strict';
import nodes from './study/data.js';
import {articleById} from './study/catalog.js';
import {lessonStudy} from './study/lesson-study.js';
import {boardText,replay} from './study/notation.js';
import {suitDecision} from './study/suit-decisions.js';
import {replyEquity} from './study/reply-equity.js';
import {riverData} from './study/river-study.js';

const [dry,mono,trips,draw,low]=['Ks7d2h','Ks7s2s','KhKdKc','KhTd5h','7d6c5c'].map(b=>'c30-LJ-'+b);
const wet='c30-BB3-Th8d7c-X';
function read(slug){
  const entry=articleById.get('blind-check-'+slug);
  assert.equal(entry?.chapter.route,'flop',slug);
  return entry.lesson;
}
function charts(slug){
  return read(slug).sections.map(({chart})=>chart.rows.map(([,n])=>n));
}

for(const [slug,first,h,actor,links,colors] of [
  ['seven',dry,'7h4h','BB',[dry,mono,draw,low],['raise',null,'raise','raise',null,null]],
  ['aces',trips+'-X','AsAd','LJ',[dry,mono,trips,draw].map(id=>id+'-X'),
    [null,'raise','raise',null,null]],
  ['straight',wet,'Js9s','BTN',[wet,wet+'-vs-R4p5'],['call',null,null,null,'jam',null]],
])test(slug+' opens the named holding and keeps the relevant exact lines and action colours',()=>{
  const l=read(slug),{nodeIds,examples,spectrum,holding}=lessonStudy(l).controls;
  assert.deepEqual([nodeIds[0],nodes[first].actor,spectrum[0],spectrum[4],spectrum[5],holding],
    [first,actor,first,actor==='BB'?'1':'0',h,h]);
  assert.ok(l.intro.includes(boardText(h))&&l.intro.includes(boardText(nodes[first].board)));
  for(const id of links)assert.ok(nodeIds.includes(id),id);
  for(const [i,k] of nodeIds.entries()){
    assert.equal(replay(nodes[k]).next,nodes[k].actor);
    assert.ok(nodes[k].hands[examples[i]]?.reach>0,k);
  }
  assert.deepEqual(l.sections.map(s=>s.chart.colors),colors);
  assert.ok(l.sections.every(s=>s.chart.rows.every(([key,v])=>key&&Number.isFinite(v))));
});

test('BB has a real 1.9bb lead on all four boards. A check-raise is a separate later choice',()=>{
  const [lead,top,cbet,raise,versus,gain]=charts('seven');
  for(const id of [dry,mono,draw,low]){
    assert.deepEqual(nodes[id].actions.map(a=>a.code),['X','R1.9','RAI']);
    assert.equal(nodes[id].pot,5.7);
    assert.equal(suitDecision(id,'7h4h').reach,1);
  }
  assert.deepEqual(lead,[.0188,.0004,.0003,19.6199]);
  assert.deepEqual(top,[5.01,24.2,6.67,14.11,1.28,23.42,4.22,4.4]);
  assert.deepEqual(cbet,[99.97,83.52,98.22,43.4]);
  assert.deepEqual(raise,[31.2,39.9,13.2]);
  assert.deepEqual(versus,[77.54,50.8,44.74]);
  assert.deepEqual(gain,[-.1177,-.0434,-.1335,.0024]);
  const back=dry+'-X-vs-R1p15-vs-R3p8';
  assert.ok(read('seven').nodeIds.includes(back));
  assert.equal(suitDecision(back,'QcJc').freq[0],.979);
  assert.equal(suitDecision(back,'QhJh').freq[0],0);
  assert.equal(suitDecision(back,'QsJs').freq[1],.988);
  assert.equal(suitDecision(low,'7h4h').freq[1],.78);
});

test('the AA full house is behind quads, can still win with running aces, and faces very different raises',()=>{
  const [fixed,raise,size,called,difference]=charts('aces');
  assert.deepEqual(fixed,[.1,99.8,99.9,97.78]);
  assert.deepEqual(raise,[95.4,63.5,65.2,99.9,0,0]);
  assert.deepEqual(size,[70.6,4.2,16.6,65,77.4,.7,.9,74]);
  assert.deepEqual(called,[83.76,80.27,87.02,76.98,84.05,67.26,75.51,65.27]);
  assert.deepEqual(difference,[.027,-.0035,-.0411,.0056]);
  const smallRaise=replyEquity(trips+'-X-vs-R1p15','AsAd').actions.find(a=>a.code==='R3.8');
  assert.equal(smallRaise.equity,.67286);
  for(const id of [trips+'-X-vs-R1p15',draw+'-X-vs-R3p15']){
    for(const h of ['KsQs','7h7c','QsJs'])assert.ok(suitDecision(id,h).reach>0);
    assert.ok(read('aces').nodeIds.includes(id));
  }
});

test('on T87 only the jam branch prices the last 17.3bb, with the known jacks removed',()=>{
  const [check,heads,ev,equity,mass,jam]=charts('straight');
  assert.deepEqual(check,[98.1,28.5,0,.1]);
  assert.deepEqual(heads,[98.33,77.27,96.26,23.94]);
  assert.deepEqual(ev,[-.4067,-.12,.3182,.3191]);
  assert.deepEqual(equity,[86.97,69.81,47.41,49.92]);
  assert.deepEqual(mass,[1.679,1.507,1.37,1.281,.837]);
  const reply=replyEquity(wet+'-vs-R4p5','JsJc');
  assert.equal(replyEquity(wet+'-vs-R4p5','Js9s'),null);
  assert.ok(suitDecision(nodes[wet].parent,'8s7s').freq[0]>0);
  assert.ok(Math.abs(reply.actions.find(a=>a.code==='RAI').mass-9.225)<.001);
  assert.ok(Math.abs(reply.raise.equity-.4992)>.001);
  assert.deepEqual(jam,[49.92,28.13,24.22]);
});

test('the interactive comparisons keep the actual exception cards on both turns',()=>{
  function runs(slug){
    const section=read(slug).sections.find(s=>s.riverStudy);
    const {games}=riverData(section.riverStudy);
    return games.flatMap(opponents=>opponents.map(rows=>[1,0,-1].map(v=>rows.filter(r=>r[1]===v).length)));
  }
  assert.deepEqual(runs('aces'),[[1,0,43],[43,1,0]]);
  assert.deepEqual(runs('straight'),[[44,0,0],[34,0,10],[6,0,38],[4,0,40]]);
});
