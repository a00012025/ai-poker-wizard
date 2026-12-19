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
