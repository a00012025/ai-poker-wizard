import test from "node:test";
import assert from "node:assert/strict";
import nodes from "./study/nodes.json" with {type:"json"};
import duels from "./study/duels.json" with {type:"json"};
import sq from "./study/squeeze.json" with {type:"json"};
import {squeeze} from "./study/squeeze.js";

const all = {...nodes,...duels,...sq};

test("squeeze branches preserve the parent game, reachable code and actor order", () => {
  for(const [key,n] of Object.entries(sq)){
    const parent = all[n.parent];
    assert.equal(parent.gametype,n.gametype,key);
    assert.deepEqual(parent.stacks,n.stacks,key);
    const before = parent.line[0].split("-");
    const path = n.line[0].split("-");
    assert.deepEqual(path.slice(0,before.length),before,key);
    assert.ok(parent.actions.some(a=>a.freq>0 && a.code===path[before.length]),key);
    const [,op,flat,actor,response,fold] = key.split("-");
    assert.equal(n.actor,fold?flat:response?op:actor||flat,key);
    if (response) {
      assert.equal(path[n.positions.indexOf(flat)],"C",key);
      assert.equal(path.length,fold?9:8,key);
      assert.ok(path[n.positions.indexOf(actor)].startsWith("R"),key);
    }
  }
});

test("squeeze lessons include depth, both blinds and tournament controls", () => {
  const examples = new Set(squeeze.flatMap(l=>l.nodeIds));
  for (const key of examples) assert.ok(all[key],key);
  for (const key of ["sq20-LJ-HJ-BTN","sq50-LJ-HJ-BTN","sq30-CO-BTN-SB","sq30-CO-BTN-BB",
    "sqi25a-BTN-SB-BB","sqp25-BTN-SB-BB"]) assert.ok(examples.has(key),key);
});

test("relative EV comparisons use the best available alternative in the same decision", () => {
  function ev(key,h,code) {
    const n = all[key];
    return n.hands[h].ev[n.actions.findIndex(a=>a.code===code)];
  }
  function values(lesson) {
    return squeeze.find(s=>s.id===lesson).sections.find(s=>s.chart?.unit==="bb").chart.rows.map(r=>r[1]);
  }
  const round = x=>+x.toFixed(3);
  assert.deepEqual(values("squeeze-blinds"),
    ["c30-BB-CO","sq30-CO-BTN-BB"].map(k=>round(ev(k,"66","RAI")-ev(k,"66","C"))));
  const id = "sq50-BTN-SB-BB";
  assert.deepEqual(values("squeeze-kicker"),
    ["K5o","K8o"].map(h=>round(ev(id,h,"C")-ev(id,h,"R10.3"))));
  assert.deepEqual(values("squeeze-depth"),
    ["C","R8.1","RAI"].map(code=>ev("sq50-LJ-HJ-BTN","AQo",code)));
  assert.deepEqual(values("squeeze-origin"),[30,50].flatMap(d=>
    ["UTG+1-CO","CO-BTN"].map(pair=>ev("sq"+d+"-"+pair+"-BB","K8o","C"))));
});

test("bounty contrast holds the stacks fixed and reverses the range trend for 66", () => {
  const [i,p] = ["i25a","p25"].map(k=>sq["sq"+k+"-BTN-SB-BB"]);
  assert.deepEqual(i.stacks,p.stacks);
  assert.deepEqual(i.line,p.line);
  const jam = n => n.actions.findIndex(a=>a.jam);
  assert.ok(i.actions[jam(i)].freq > p.actions[jam(p)].freq);
  assert.ok(i.hands["66"].freq[jam(i)] < p.hands["66"].freq[jam(p)]);
  const [sbI,sbP] = ["i25a","p25"].map(k=>sq["sq"+k+"-BTN-SB-BB-jam-F"]);
  const call = n=>n.hands["66"].freq[n.actions.findIndex(a=>a.code==="C")];
  assert.equal(call(sbI),0);
  assert.equal(call(sbP),1);
});

test("at 30bb every open and reachable flat has each remaining squeeze candidate",()=>{
  const seats = nodes["c30-UTG"].positions;
  const expected = [];
  for(const [i,op] of seats.entries()){
    for(let j=i+1;j<seats.length-1;j++){
      const caller = seats[j];
      const parent = duels["d30-"+op+"-"+caller+"-2"];
      if(parent.actions.some(a=>a.code==="C" && a.freq>0)){
        for(const actor of seats.slice(j+1))expected.push("sq30-"+[op,caller,actor].join("-"));
      }
    }
  }
  assert.deepEqual(Object.keys(sq).filter(k=>k.startsWith("sq30-") && k.split("-").length===4).sort(),expected.sort());
});

test("the six squeeze seats face one opener and one caller, including intermediate folds",()=>{
  const lesson = squeeze.find(l=>l.id==="squeeze-seats");
  const chart = lesson.sections[0].chart;
  const seats = nodes["c30-UTG"].positions.slice(2);
  assert.deepEqual(lesson.nodeIds.map(k=>sq[k].actor),seats);
  for (const [i,id] of lesson.nodeIds.entries()) {
    const n = sq[id];
    assert.equal(n.line[0],"R2.1-C"+"-F".repeat(i));
    assert.deepEqual(chart.rows[i],[n.actor,+(100*n.actions.find(a=>a.code==="C").freq).toFixed(1)]);
  }
});

test("every short chipEV squeeze and follow-up uses the no open-limp tree",()=>{
  for(const [key,n] of Object.entries(sq)) if(key.startsWith("sq20-")){
    assert.equal(n.gametype,"MTTMRonlyGeneral",key);
    assert.equal(new URL(n.url).searchParams.get("gametype"),n.gametype,key);
  }
});

test("20bb kicker example uses the no-limp 6bb size and relative call EV",()=>{
  const n=sq["sq20-BTN-SB-BB"];
  const c=n.actions.findIndex(a=>a.code==="C");
  const r=n.actions.findIndex(a=>a.code==="R6");
  for(const [hand,gap] of [["K5o",.007],["K8o",.035]]){
    const {freq,ev}=n.hands[hand];
    assert.equal(freq[c],1);
    assert.equal(+(ev[c]-ev[r]).toFixed(3),gap);
  }
});
