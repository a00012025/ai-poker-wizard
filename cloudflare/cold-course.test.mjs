import test from 'node:test';
import assert from 'node:assert/strict';
import nodes from './study/data.js';
import {coldCourse} from './study/content/preflop/cold-course.js';
import {jointFolds} from './study/content/preflop/joint-folds.js';
import {opposition} from './study/opposition.js';

const rows=(key,i)=>coldCourse.find(l=>l.id===key).sections[i].chart.rows.map(([,v])=>v);
test('a BB shove goes back to LJ, then to CO only on the examined LJ fold branch',()=>{
  const l=coldCourse.find(l=>l.id==='cold-cutoff'),text=l.sections[2].paragraphs.join(' ');
  const base='x-MTTGeneral-40.0-F-F-R2.3-F-R6.9-F-F-RAI';
  for(const [id,seat] of [[base,'LJ'],[base+'-F','CO']]){
    assert.ok(l.nodeIds.includes(id),id);
    const n=nodes[id];
    assert.equal(n.actor,seat);
    assert.equal(n.hands.AQo.freq[0],1);
    assert.equal(n.hands.AQs.freq[1],Number(seat==='CO'));
    assert.ok(text.includes((100*n.actions[1].freq).toFixed(2)+'%'));
  }
});

test('after a BB shove A5s gets fewer double folds, yet retains more equity against CO calls',()=>{
  const l=coldCourse.find(l=>l.id==='cold-wheel'),text=l.sections.flatMap(s=>s.paragraphs).join(' ');
  const lj=l.nodeIds[0]+'-RAI',co=lj+'-F';
  assert.ok(l.nodeIds.includes(lj)&&l.nodeIds.includes(co));
  for(const h of ['AJo','Q9s','AQo'])assert.equal(nodes[co].hands[h].freq[0],1);
  const sample=[['A5s','As5s'],['AQo','AsQd']].map(([h,cards])=>{
    const fold=jointFolds(lj,co,cards);
    const equity=opposition(nodes[co],h).find(g=>g.code==='C').eq;
    for(const p of [fold,equity])assert.ok(text.includes((100*p).toFixed(2)+'%'));
    return {fold,equity};
  });
  assert.ok(sample[0].fold<sample[1].fold&&sample[0].equity>sample[1].equity);
});

test('CO choosing a 3bet vs BB facing that same 3bet changes both price and options',()=>{
  assert.deepEqual(rows('cold-cutoff',0),[.992,.991,.621]);
  assert.deepEqual(rows('cold-cutoff',1),[2.246,2.246,2.246]);
  assert.deepEqual(rows('cold-cutoff',2),[-.027,-.426]);
});
test('A5s beats AQo as a cold shove but trails in equity against the whole CO 3bet range',()=>{
  assert.deepEqual(rows('cold-wheel',0),[.129,-.009,-.426,3.868]);
  const lesson=coldCourse.find(l=>l.id==='cold-wheel');
  const equity=rows('cold-wheel',1);
  assert.deepEqual(equity,[40.9,51.2]);
  for(const q of equity)assert.ok(lesson.feedback.includes(q+'%'));
});
test('a blocked suited queen must actually participate in the CO 3bet',()=>{
  const n=nodes['d40-LJ-CO-2'],raise=n.actions.findIndex(a=>a.code==='R6.9');
  const text=coldCourse.find(l=>l.id==='cold-wheel').sections[1].paragraphs.join(' ');
  const combos=h=>n.hands[h].reach*n.hands[h].freq[raise];
  assert.equal(combos('QJs'),0);
  assert.equal(combos('Q9s'),2.16);
  for(const weight of [69.15,64.34,combos('Q9s'),combos('Q9s')*3/4])assert.ok(text.includes(weight.toFixed(2)+' 組'));
  assert.ok(text.includes('Q9s'));
});
test('AQo faces a 25bb all in from the same SB against six different opens',()=>{
  assert.deepEqual(rows('cold-price',0),[-.205,.584,1.501,2.93,4.47,6.91]);
  assert.deepEqual(rows('cold-price',1),[46.7,48.8]);
});
test('BB can cold call the small 3bet over BTN but not over UTG in the sampled game tree',()=>{
  assert.deepEqual(rows('cold-flat',0),[14.5,1.5,2.5,0]);
  assert.deepEqual(rows('cold-flat',1),[.006,.012,.002,.824]);
  const l=coldCourse.find(l=>l.id==='cold-flat');
  const first=nodes[l.nodeIds[0]];
  assert.equal(first.stacks.at(-1),25);
  assert.equal(first.line[0].split('-').at(-1),'R6');
  assert.match(l.question,/AA.*6bb/);
  assert.doesNotMatch(l.question,/跟注全下/);
  assert.ok(!nodes[l.nodeIds[1]].actions.some(a=>a.code==='C'));
});
test('the call of a 3bet jam cannot be confused with a cold 4bet shove',()=>{
  assert.deepEqual(rows('cold-five',0),[-.374,-.374,-.896,.008,.04,.416]);
  assert.deepEqual(rows('cold-five',1),[-3.45,-3.34,-3.328,-2.594,-2.171,-1.168]);
  for(const l of coldCourse){
    assert.ok(nodes[l.nodeIds[0]].hands[l.focus]);
    for(const id of l.nodeIds)assert.equal(nodes[id].mode,'ChipEV');
  }
});
