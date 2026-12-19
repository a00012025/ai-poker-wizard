import test from 'node:test';
import assert from 'node:assert/strict';
import {defense} from './study/defense.js';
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

test("every chart has reachable linked decisions and a transfer question",()=>{
  for(const l of defense){
    assert.ok(l.options[l.answer]&&l.transfer&&l.resolution&&l.rule);
    for(const id of l.nodeIds)assert.equal(nodes[id].mode,'ChipEV',id);
    for(const s of l.sections)assert.ok(s.chart.rows.every(([,v])=>Number.isFinite(v)));
  }
});
