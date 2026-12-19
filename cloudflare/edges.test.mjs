import assert from "node:assert/strict";
import test from "node:test";
import {edges} from "./study/edges.js";
import nodes from "./study/data.js";

function get(id, finding) {
  const lesson = edges.find(l=>l.id===id);
  assert.ok(lesson,id);
  assert.match(lesson.feedback,finding);
  for (const key of lesson.nodeIds) assert.ok(nodes[key],key);
  return lesson.sections.flatMap(s=>s.chart?.rows || []).map(([,v])=>v);
}

test("deep connectors compare with folding at this node, including its offset",()=>{
  assert.deepEqual(get("edge-connectors",/\+0\.007bb/),[0.533,0.423,0.007]);
  assert.ok(nodes["d80-CO-SB-4"].hands.JTs.ev[1]<0);
});

test("a near-shove is distinguished from a shove but counting continues includes both calls and jams",()=>{
  const values = get("edge-tenth",/43\.41%/);
  assert.deepEqual(values,[43.41,43.37]);
  const a = nodes["bp25-R3-R7.5-R33.9"];
  assert.ok(a.actions.find(x=>x.code==="C").freq < .02);
  assert.equal(nodes["bp25-R3-R7.5-R33.9-R34"].pot,68.9);
});

test("bubble BvB and button ranges are not interchangeable for QQ",()=>{
  assert.deepEqual(get("edge-queens",/小盲.*0\.18918/),[0.16618,-0.18918,0.00091]);
});

test("PKO shows both price of flatting and smaller sizing alternative in the same unit",()=>{
  assert.deepEqual(get("edge-cover",/HJ.*79\.7%/),[0.78034,0.83189,0.83167]);
  const n = nodes['p25-BB-HJ'];
  assert.ok(n.stacks[n.positions.indexOf('HJ')]>n.depth);
  assert.ok(n.hands.AQo.freq[3]>.79 && n.hands.AQo.ev[3]<n.hands.AQo.ev[2]);
});

test("FT opening frequency increases but shove share is not monotone",()=>{
  assert.deepEqual(get("edge-ace-king",/UTG\+1.*78%/),[0.57,77.77,37.26,64.56]);
});
