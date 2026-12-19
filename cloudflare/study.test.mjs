import test from 'node:test';
import assert from 'node:assert/strict';
import {jamEV, matching} from './study/learning.js';


test('changing bluff combos reverses chip EV but all folds are not a certainty',()=>{
  assert.ok(Math.abs(jamEV(12) - 0.38) < 0.01);
  assert.ok(Math.abs(jamEV(8) + 1.40) < 0.01);
  assert.ok(jamEV(11)<0 && jamEV(12)>0);
});

test('a position filter applies to the actor, not every seated player',()=>{
  const lesson = {title:'翻前',intro:'UTG open',tags:['ICM'],nodeIds:['one']};
  const nodes = {one:{actor:'BTN',positions:['UTG','HJ','BTN'],depth:30}};
  assert.ok(matching(lesson,nodes,{query:'icm',position:'BTN',depth:'30'}));
  assert.ok(!matching(lesson,nodes,{position:'HJ'}));
  assert.ok(!matching(lesson,nodes,{depth:'50'}));
});

test("giving up on resistance versus taking showdown separates steal and call thresholds",async()=>{
  const {price,steal}=await import("./study/learning.js");
  assert.equal(price(3,1,.25,0).net,0);
  assert.equal(price(3,1,.25,0).call,.2);
  assert.ok(Math.abs(price(3,1,.30,.4).net+.2)<1e-8);
  assert.ok(steal(7,.2).ev<0 && steal(2,.2).ev>0);
});

test("filter for 765 can find a board despite GTOW suit letters",()=>{
  const l={title:'牌面',tags:[],nodeIds:['flop']};
  assert.ok(matching(l,{flop:{board:'7d6c5c'}},{query:'765'}));
});

test("a report or sourced hand is discoverable without a node ID",()=>{
  const l={title:"report",tags:["CO","50bb","ChipEV"],matchup:{opener:"CO",defender:"BTN",depth:50}};
  assert.ok(matching(l,{},{position:'BTN',depth:'50',mode:'ChipEV'}));
  assert.ok(!matching(l,{},{position:'SB'}));
  assert.ok(matching({title:"案例",source:"source",tags:["ICM","9bb","BTN"]},{},{position:"BTN",depth:"9"}));
});

test("select a reachable hand discussed in the question without interpreting depth or seat as a hand",async()=>{
  const {focusHand}=await import('./study/learning.js');
  const hands={'22':{},'55':{},'A5s':{},'TT':{}};
  assert.equal(focusHand({title:"22bb BTN 怎麼打？",question:"只換成 A5s",intro:"TT"},hands),"A5s");
  assert.equal(focusHand({title:"KK 或 55",question:"TT"},hands),"55");
  assert.equal(focusHand({title:"誰在 UTG？",question:"TT",focus:"22"},hands),"22");
});

test("course goals and actual example seats remain searchable next to pressure charts",()=>{
  const lesson={title:"泡沫",tags:["ICM"],aim:"計算有效籌碼",pressurePreset:{},nodeIds:["co","bb"]};
  const n={co:{mode:"ChipEV",depth:24,actor:"CO"},bb:{mode:"ICM",depth:34,actor:"BB"}};
  assert.ok(matching(lesson,n,{query:"有效籌碼",mode:"ChipEV",position:"CO",depth:"24"}));
  assert.ok(!matching(lesson,n,{position:"CO",depth:"34"}));
});
