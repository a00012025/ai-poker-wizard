import test from "node:test";
import assert from "node:assert/strict";
import {contrasts} from "./study/content/flop/contrasts.js";
import duels from "./study/duels.json" with {type:"json"};
import matches from "./study/matchups.json" with {type:"json"};

test("lesson links land on an available report with the stated player and family",()=>{
  assert.ok(contrasts.length>=5);
  for (const {matchup:m,id} of contrasts) {
    const game=matches.find(n=>["depth","opener","defender","pot"].every(k=>n[k]===m[k]));
    const player=game[m.role];
    assert.ok(player.groups[m.family],id);
    const url=new URL(player.url);
    assert.equal(url.searchParams.get("flop_actions"),m.role==="ip"?"X":null,id);
    assert.equal(url.searchParams.get("preflop_actions"),game.line,id);
  }
});

test("OOP c-bet, donk and stab frequencies are not interchanged",()=>{
  const values=id=>contrasts.find(l=>l.id===id).sections[0].chart.rows.map(([,v])=>v);
  assert.deepEqual(values("utg-caller"),[26.24,31.48,38.86,49.99,59.26]);
  assert.deepEqual(values("blind-leads"),[27.51,0.26]);
  assert.deepEqual(values("co-pots"),[27.75,0.5,94.91]);
  assert.deepEqual(values("mono-lead"),[17.81,2.9]);
});

test("low reach caution concerns only the small four-bet, not the shove",()=>{
  const btn=duels["d50-BTN-BB-3"];
  const tiny=btn.actions.find(a=>a.code==="R18");
  assert.equal(tiny.freq,.000106);
  assert.equal(btn.actions.find(a=>a.jam).freq,.09087);
  const story=contrasts.find(l=>l.id==="rare-fourbet");
  assert.deepEqual(story.sections[0].chart.rows,[["50bb",99.75],["80bb",83.34]]);
});

test("the 50bb and 80bb four-bet reports see different callers after BB three-bets",()=>{
  const lesson=contrasts.find(l=>l.id==="rare-fourbet");
  const chart=lesson.sections.filter(s=>s.chart)[3]?.chart;
  // QQ, TT and AQo after the three-bet and call. Only 6.528 of 12 AQo
  // combinations three-bet at 50bb, before we apply the call rate.
  assert.deepEqual(chart?.rows.map(([,v])=>v),[0,2.22,2.28,4.98,2.54,11.22]);
});

test("AA is on opposite sides in the two monotone reports",()=>{
  for(const [d,want] of [[30,[0,1]],[50,[1,0]]]){
    const b=duels["d"+d+"-CO-BTN-2"];
    const c=duels["d"+d+"-CO-BTN-3"];
    const raise=b.actions.findIndex(a=>a.code.startsWith("R")&&!a.jam);
    const call=c.actions.findIndex(a=>a.code==="C");
    assert.deepEqual([b.hands.AA.freq[raise],c.hands.AA.freq[call]],want);
  }
});
