import test from 'node:test';
import assert from 'node:assert/strict';
import {articleById} from './study/catalog.js';
import nodes from './study/data.js';
import {planReplay} from './study/replay-motion.js';

function lesson(id){
  const entry=articleById.get(id);
  assert.ok(entry,id);
  return entry.lesson;
}
const values=(id,i)=>lesson(id).sections[i].chart.rows.map(([,v])=>v);

test('third player facing a shove pays only the unposted amount but the opener closes the action',()=>{
  const name='core-cold-button';
  const cues=lesson(name).nodeIds.slice(0,4).map(k=>nodes[k]);
  assert.deepEqual(cues.map(n=>n.actor),['BTN','SB','BB','LJ']);
  assert.deepEqual(cues.map(n=>planReplay(n).steps.at(-1).seats.find(a=>a.name===n.actor).paid),[0,.5,1,2.1]);
  assert.deepEqual(values(name,0),[45.79,45.29,44.78,43.62]);
  assert.deepEqual(values(name,2),[1.117,-.418,1.378,-.002,1.639,.416]);
  assert.deepEqual(values(name,3),[0,29,100,100]);
  assert.deepEqual(values(name,4),[1.341,-.418,1.722,-.002,2.123,.416]);
  assert.deepEqual(values(name,5),[-2.096,-1.778,-1.359,-.004]);
});

test('fewer AKo combinations can carry more weight, and omitting weaker aces reverses the order of KQs and AQo',()=>{
  const name='cold-kicker-cross';
  assert.deepEqual(values(name,0),[43.64,47.83,46.59,44.49]);
  assert.deepEqual(values(name,1),[12,7.54,12,1.49,4,2.62,3.7,3.67]);
  assert.deepEqual(values(name,2),[18.72,34.67]);
  assert.deepEqual(values(name,3),[31.06,24.98,7.02,5.33]);
  assert.deepEqual(values(name,4),[43.64,47.62,47.83,44.52]);
  assert.deepEqual(values(name,5),[-.155,-1.359,1.089,-.004]);
});
