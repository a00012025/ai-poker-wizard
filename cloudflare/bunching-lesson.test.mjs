import assert from 'node:assert/strict';
import test from 'node:test';
import {bunchingLesson as lesson} from './study/content/preflop/bunching-lesson.js';
import snapshot from './study/bunching.json' with {type:'json'};
import nodes from './study/data.js';
import {studyText} from './study/documents.js';
import {selectJam} from './study/jam-pressure.js';

const root='/study/lesson/jam-bunching';
const group=Object.entries(snapshot.spots);
const round=(v,n=3)=>+v.toFixed(n);
const rows=i=>lesson.sections[i].chart.rows.map(([,x])=>x);
const terminal=s=>s.steps.at(-1);
test('each model uses both hole cards, the six available fold decisions and the price on that table',()=>{
  assert.deepEqual(snapshot.early.map(id=>nodes[id].actor),['UTG','UTG+1','LJ','HJ']);
  assert.equal(snapshot.boards,1712304);
  assert.equal(snapshot.batches*snapshot.perBatch,10240000);
  const model=lesson.sections[0].chart.folds;
  assert.deepEqual(Object.keys(model),['BTN','SB','BB']);
  for(const [who,s] of group){
    const entry=model[who];
    const pair=selectJam(30,'CO',who);
    assert.deepEqual([s.jam,s.decision],[pair.id,pair.reply]);
    assert.equal(nodes[s.decision].pot+snapshot.call,s.pot);
    assert.deepEqual(s.missing,[]);
    assert.deepEqual(s.late.map(id=>nodes[id].actor),['BTN','SB','BB'].filter(p=>p!==who));
    for(const id of [s.jam,s.decision,...s.late,...snapshot.early]){
      assert.ok(lesson.nodeIds.includes(id),id);
    }
    assert.deepEqual(entry.map(x=>x.count),[0,4,6]);
    assert.deepEqual(entry.map(x=>x.equity),[s.base,...s.steps.map(x=>x.equity)]);
    for(const x of entry){
      assert.equal(x.price,snapshot.call/s.pot);
      assert.equal(x.profit,round(s.pot*x.equity-snapshot.call));
    }
    for(const x of s.steps){
      assert.ok(Math.abs(x.equity-(s.base+x.composition+x.runout))<1e-12);
      assert.ok(x.margin>0&&x.margin<.00007);
    }
  }
});

test('the lesson keeps the composition and board effects separate from the EV of a real call',()=>{
  assert.deepEqual(rows(0),[44.725,44.72,44.66,46.361,47.152,47.445,47.121,48.236,48.855]);
  assert.deepEqual(rows(1),[-.478,.413,-.25,1.334,-.296,2.03]);
  assert.deepEqual(rows(2),[56.35,51.75,45.34,48.53]);
  assert.deepEqual(rows(3),[.012,-.005,1.516,2.127,2.146,1.893]);
  for(const [i,[,s]] of group.entries()){
    const [fold,call]=nodes[s.decision].hands.AJo.ev;
    assert.equal(rows(3)[2*i+1],round(call-fold));
    assert.equal(rows(3)[2*i],round(s.pot*terminal(s).equity-snapshot.call));
  }
});

test('the full fold experiment is linked only for the three unmodified AJo decisions',()=>{
  const text=studyText(root);
  for(const {chart} of lesson.sections)for(const [label,v] of chart.rows){
    assert.ok(text.includes(label+'　'+v+(chart.unit===' 個百分點'?'%':chart.unit)),label);
  }
  for(const who of ['BTN','SB','BB'])assert.ok(studyText('/study/jam/30/CO/'+who+'/AJo').includes(root+'.md'));
  for(const p of ['30/CO/BTN/AJs','25/CO/BTN/AJo','30/CO/BTN/AJo/omit/JTs'])assert.ok(!studyText('/study/jam/'+p).includes(root+'.md'));
});

test('a second fold example can start from another caller and another all-in seat',async()=>{
  const {foldWindow}=await import('./study/fold-window.js');
  const models=lesson.sections[0].chart.folds;
  const out=foldWindow(models,'ATo','SB');
  assert.match(out,/fc-hero[^>]*>[^]*?<small>ATo<\/small>/);
  assert.match(out,/data-jammer="SB"[^>]*aria-pressed="true"/);
  assert.ok(out.includes((models.SB.at(-1).equity*100).toFixed(3)+'%'));
});
