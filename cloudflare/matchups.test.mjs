import test from "node:test";
import assert from "node:assert/strict";
import {lookup, initiative, spr} from "./study/matchups.js";

const fixture=[
  {depth:30,opener:'CO',defender:'BTN',pot:'3bet',line:'F-F-F-F-R2.1-R7-F-F-C',potBb:16.5},
  {depth:80,opener:'CO',defender:'BTN',pot:'4bet',line:'F-F-F-F-R2.3-R8-R21-C',potBb:44.5},
];

test("do not substitute a different aggressor, depth or formation when no flop exists",()=>{
  const spot=lookup(fixture,30,'3bet','CO','BTN');
  assert.equal(spot,fixture[0]);
  assert.equal(initiative(spot),'BTN');
  assert.equal(initiative(fixture[1]),'CO');
  assert.equal(spr(spot),23/16.5);
  assert.equal(lookup(fixture,30,'4bet','CO','BTN'),undefined);
  assert.equal(lookup(fixture,30,'3bet','BTN','CO'),undefined);
});

test("the exact flat node and resulting heads-up report round-trip, including intervening folds",async()=>{
  const {pathFor,reportFor,reportPreset}=await import('./study/links.js');
  const {default:matches}=await import('./study/matchups.json',{with:{type:'json'}});
  for(const m of matches){
    const key=pathFor(m);
    assert.ok(key,m.line);
    assert.equal(reportFor(key),m);
  }
  assert.equal(reportPreset("matchups/30/SRP/UTG+1/BB/ip/aceDry").opener,"UTG+1");
  assert.equal(reportPreset("matchups/30/SRP/UTG/BB/ip/constructor"),undefined);
  assert.equal(reportPreset("matchups/30/SRP/BTN/BB/ip/<html>"),undefined);
  assert.equal(reportFor("i25-BB-BTN"),undefined);
});

test('a shared report restores the comparison metric and its Markdown link without changing old bet URLs',async()=>{
  const {reportPreset,reportHash}=await import('./study/links.js');
  const {visualText}=await import('./study/visual-text.js');
  const original='matchups/30/SRP/UTG+1/BB/ip/aceDry';
  for(const [suffix,metric] of [['','bet'],['/eq','eq'],['/small','small']]){
    const hash=original+suffix;
    const state=reportPreset(hash);
    assert.equal(state?.metric,metric);
    assert.equal(reportHash(state,state.role,state.family,metric),'#'+hash);
    const path=hash.replace('matchups','report');
    assert.ok(visualText(path.split('/')).includes('/study/'+path+')'));
  }
  for(const suffix of ['/constructor','/eq/eq','/']){
    assert.equal(reportPreset(original+suffix),undefined);
    assert.equal(visualText((original.replace('matchups','report')+suffix).split('/')),null);
  }
});

test('the default report opens on its interactive position matrix',async()=>{
  const {matchups}=await import('./study/matchups.js');
  const el={querySelectorAll:()=>[]};
  matchups(el);
  assert.ok(el.innerHTML.includes('data-pair="HJ:BTN"'));
  assert.ok(el.innerHTML.includes('data-filter="family"'));
});

test('two equal fractions of the pot to get stacks in are percentages, including overbets',async()=>{
  const {matchups}=await import('./study/matchups.js');
  const {reportPreset}=await import('./study/links.js');
  const el={};
  matchups(el,reportPreset('matchups/30/SRP/UTG+1/BB/ip/all'));
  assert.ok(el.innerHTML.includes('114.2%'));
  assert.ok(!el.innerHTML.includes('undefined'));
});

test('position trend excludes BB vs SB when the IP player stops being the preflop raiser',async()=>{
  const {matchups}=await import('./study/matchups.js');
  const {reportPreset}=await import('./study/links.js');
  const el={};
  matchups(el,reportPreset('matchups/30/SRP/UTG+1/BB/ip/all'));
  assert.ok(el.innerHTML.includes('data-sweep="BTN"'));
  assert.ok(!el.innerHTML.includes('data-sweep="SB"'));
  assert.ok(el.innerHTML.includes('13.0 個百分點'));
  matchups(el,reportPreset('matchups/30/SRP/UTG+1/BB/ip/aceDry/small'));
  assert.ok(!el.innerHTML.includes('13.0 個百分點'));
});
