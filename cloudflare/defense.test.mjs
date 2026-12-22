import test from 'node:test';
import assert from 'node:assert/strict';
import {defense} from './study/content/preflop/defense.js';
import nodes from './study/data.js';

const chart=(id,section=0)=>defense.find(l=>l.id===id).sections[section].chart.rows;

test("22 sees different prices and loses almost nothing by calling in the small blind",()=>{
  assert.deepEqual(chart("defend-deuces").map(r=>r[1]),[-.003,.604]);
  assert.deepEqual(chart("defend-deuces",1).map(r=>r[1]),[.366,.982]);
});

test("10bb BB folds more to BTN than UTG on the minraise branch only",()=>{
  assert.deepEqual(chart("tiny-open").map(r=>r[1]),[39.9,42.4]);
  assert.deepEqual(chart("tiny-open",1).map(r=>r[1]),[84.6,69.4]);
});

test("22 changes sign on jam versus call while JTs changes sign twice",()=>{
  assert.deepEqual(chart("defend-switch").map(r=>r[1]),[-.245,.014,.133,.431,.617]);
  assert.deepEqual(chart("defend-switch",1).map(r=>r[1]),[.053,-.014,-.07,.02,.033]);
});

test("AA trap comparison accounts for the separate 6bb option at 25bb",()=>{
  assert.deepEqual(chart("sb-trap").map(r=>r[1]),[.085,-.001,.383,.501]);
  assert.equal(nodes['d25-BTN-SB-2'].actions[2].code,'R6');
});

test("25bb distinguishes flat, small reraise and jam, even for a zero-frequency shove",()=>{
  assert.deepEqual(chart("defend-connectors").map(r=>r[1]),[.778,.778,.763]);
  assert.deepEqual(chart("defend-connectors",1).map(r=>r[1]),[.737,.737,.657]);
});

test("every blind defense chart links to ChipEV decisions",()=>{
  for(const l of defense){
    for(const id of l.nodeIds)assert.equal(nodes[id].mode,'ChipEV',id);
    for(const s of l.sections)assert.ok(s.chart.rows.every(([,v])=>Number.isFinite(v)));
  }
});

test("A third player's call uses the live overcall ranges, not the BB closing price",()=>{
  const id='defend-deuces';
  const source=defense.find(l=>l.id===id).nodeIds.map(k=>nodes[k]).find(n=>n.parent==='d10-BTN-SB-2jam');
  assert.equal(source?.pot,22);
  assert.equal(source.actor,'BB');
  assert.deepEqual(chart(id,2),[['22',-.466],['33',-.001],['44',.547],['55',1.118]]);
});

test("the minraise sample uses weighted premium pairs and the 17bb alternatives price a 6bb three-bet",()=>{
  assert.deepEqual(chart('tiny-open',2).map(r=>r[1]),[6,2.13,6,3.33]);
  assert.deepEqual(chart('defend-switch',2).map(r=>r[1]),[1.123,1.195,1.35,1.352]);
});

test("the squeeze after SB flats and the BTN call after BB folds are different branches",()=>{
  assert.deepEqual(chart('sb-trap',2).map(r=>r[1]),[0,35.5,100,100]);
  assert.deepEqual(chart('defend-connectors',2).map(r=>r[1]),[-.002,.001,.119,.25]);
  const branch=defense.find(l=>l.id==='defend-connectors').nodeIds.map(k=>nodes[k])
    .find(n=>n.actor==='BTN'&&n.parent==='d25-BTN-SB-2');
  assert.equal(branch?.line[0],'F-F-F-F-F-R2.1-R6-F');
});

test("10bb JTs sees only the minraise-call segment and loses most of its edge without the low J and T calls",()=>{
  assert.deepEqual(chart('tiny-open',4).map(r=>r[1]),[29.44,37.19,31.28]);
  assert.deepEqual(chart('tiny-open',5).map(r=>r[1]),[.543,.037,.909,.962]);
});
