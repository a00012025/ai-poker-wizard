import test from 'node:test';
import assert from 'node:assert/strict';
import nodes from './study/data.js';
import {lessonStudy} from './study/lesson-study.js';
import {handClass} from './study/hand-classes.js';
import {movedFieldTopics} from './study/content/preflop/moved-field-topics.js';

function read(key,id,hero){
  const l=movedFieldTopics.flatMap(g=>g.list).find(x=>x.id==='moved-field-'+key);
  assert.ok(l,key);
  const {controls}=lessonStudy(l);
  assert.equal(controls.nodeIds[0],id);
  assert.equal(handClass(controls.holding),hero);
  assert.equal(controls.focus,hero);
  return l.sections.map(s=>s.chart.rows.map(([,x])=>x));
}

test('an eight-blind shove leaves the button a profitable call that is below folding in the cutoff',()=>{
  const id='ft-8003-HJ-BTN-RAI';
  const rows=read('ace-eight',id,'A8o');
  assert.deepEqual(nodes[id].stacks.slice(3),[8,17,23,11,26]);
  assert.equal(nodes[id].pot,10.5);
  assert.deepEqual(rows[0],[46.94,49.34,51.53]);
  assert.deepEqual(rows[1],[-.53635,-.26234,-.10451,.13841,.32517,.54025]);
  assert.deepEqual(rows[2],[18.5,25.5,30,55.5]);
  assert.deepEqual(rows[3],[.13841,.08324,.54025,.5225]);
  assert.deepEqual(rows[4],[100,0,10.95,89.05]);
  assert.deepEqual(rows[5],[54,18]);
  assert.deepEqual(rows[6],[49.34,47.47,45.45]);
});

test('HJ calls off just eight of a fourteen-blind shove, but folds fives to the min-open',()=>{
  const id='ft-8003-UTG+1-HJ-RAI';
  const r=read('five-call',id,'55');
  assert.deepEqual([nodes[id].pot,nodes[id].stacks[3]],[16.5,8]);
  assert.deepEqual(r[0],[.03001,.41496,1.87673]);
  assert.deepEqual(r[1],[11.49,6.1]);
  assert.deepEqual(r[2],[100,0,86.63,13.37,0,100,82.62,17.38]);
  assert.deepEqual(r[3],[40.37,13.63]);
  assert.deepEqual(r[4],[44.19,46.44,46.18,48.97]);
  assert.deepEqual(r[5],[-.04708,-.15318,.12425,.12396]);
  assert.deepEqual(r[6],[-.00071,-.04708,.13301]);
});

test('an eight-blind stack does not force suited broadways to jam against every 2bb open',()=>{
  const r=read('jack-ten','ft-8003-LJ-HJ-R2','JTs');
  assert.deepEqual(r[0],[.02081,-.64304]);
  assert.deepEqual(r[1],[2.13,.61,2.37]);
  assert.deepEqual(r[2],[-.0036,-.16266,.02081]);
  assert.deepEqual(r[3],[39.17,37.62,40.55]);
  assert.deepEqual(r[4],[-.64304,-.26133,.32766,.79193]);
  assert.deepEqual(r[5],[.37985,.32766,.364,.53012]);
  assert.deepEqual(r[6],[-.00245,.19471,-.10435,-.04396]);
});

test('LJ keeps 29bb but the opener can call the shove for only 17 or 14 on the other tables',()=>{
  const r=read('ace-king','ft-7992-UTG-LJ-R2','AKo');
  assert.deepEqual(r[0],[.31,100,100]);
  assert.deepEqual(r[1],[44.63,41.1,39.34]);
  assert.deepEqual(r[2],[59.84,60.32,59.96]);
  assert.deepEqual(r[3],[2.00847,2.00839,1.98108,2.04573,2.46243,2.5254]);
  assert.deepEqual(r[4],[43.11,46.09,70.18,71.21]);
  assert.deepEqual(r[5],[100,1.43,85.84,0]);
  assert.deepEqual(r[6],[2.27234,2.3159,2.78332,2.78303]);
});

test('the effective jam from LJ stops at the biggest live stack and only HJ cannot match fourteen',()=>{
  const r=read('sixes','ft-8003-UTG+1-LJ-RAI','66');
  assert.deepEqual(r[0],[26,8,17,23]);
  assert.deepEqual(r[1],[-.29943,.41496,.08923,.19027]);
  assert.deepEqual(r[2],[46.44,48.97,51.98,57.37]);
  assert.deepEqual(r[3],[11.78,6.96,6.78]);
  assert.deepEqual(r[4],[54.25,54.94,55.43]);
  assert.deepEqual(r[5],[.08923,.0893,.19027,.19058]);
  assert.deepEqual(r[6],[.45008,.86561,1.00549]);
});
