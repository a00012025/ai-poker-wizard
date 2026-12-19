import {test} from "node:test";
import assert from "node:assert/strict";

test("the standalone report opens the family chart directly, then follows the selected branch", async () => {
  const el = {innerHTML:""};
  const {renderFlops} = await import("./study/flops.js");
  renderFlops(el);
  assert.doesNotMatch(el.innerHTML,/data-answer=/);
  const choose = (key, value) => el.onclick({target:{closest:()=>({dataset:{[key]:value}})}});
  assert.match(el.innerHTML, /<table/);
  choose("mode","cuts");
  choose("role","bb");
  choose("depth","20");
  choose("cell","UTG:straight");
  const url = new URL(el.innerHTML.match(/href="([^"]+gtowizard.com[^"]+)"/)[1].replaceAll("&amp;","&"));
  assert.equal(url.searchParams.get("preflop_actions"),"R2-F-F-F-F-F-F-C");
  assert.equal(url.searchParams.get("depth"),"20.125");
  assert.equal(url.searchParams.has("flop_actions"),false);
  assert.match(url.searchParams.get("board"),/^(?:[2-9TJQKA][cdhs]){3}$/);
});

test("all four partitions conserve both suit orbits and the actual flop count", async () => {
  const {default: reports} = await import("./study/flops-data.json", {with:{type:"json"}});
  assert.equal(Object.keys(reports).length, 36);
  const {families} = await import("./study/flops.js");
  for (const {groups} of Object.values(reports)) {
    for (const labels of [Object.keys(families),["mono","two","rainbow"],["A","KQ","JT","low"],["paired","trips","straight","other"]]) {
      const rows = labels.map(k => groups[k]);
      assert.equal(rows.reduce((sum,r)=>sum+r.n,0),1755);
      assert.equal(rows.reduce((sum,r)=>sum+r.count,0),22100);
      const bet = rows.reduce((sum,r)=>sum+r.bet*r.count,0)/22100;
      assert.ok(Math.abs(bet-groups.all.bet) < .01);
      assert.ok(rows.every(r=>r.small>=0 && r.small<=r.bet && r.bet<=100 && r.min.bet<=r.bet && r.max.bet>=r.bet));
    }
  }
});

test("a family essay opens the group it teaches", async () => {
  const {renderFlops} = await import("./study/flops.js");
  const el = {};
  renderFlops(el,"aceDry");
  assert.match(el.innerHTML,/data-cell="BTN:aceDry" aria-pressed="true"/);
  assert.doesNotMatch(el.innerHTML,/data-answer=/);
  assert.doesNotMatch(el.innerHTML,/href="#family-aceDry"/);
  el.onclick({target:{closest:()=>({dataset:{cell:'BTN:run'}})}});
  assert.match(el.innerHTML,/href="#family-run"/);
});

test('the family comparison shows one touch target per family and keeps the selected seat and metric',async()=>{
  const {renderFlops}=await import('./study/flops.js');
  const el={};
  renderFlops(el,'mono');
  const cells=()=>[...el.innerHTML.matchAll(/data-cell="([^"]+)"/g)].map(m=>m[1]);
  assert.equal(cells().length,13);
  assert.ok(cells().every(cell=>cell.startsWith('BTN:')));
  const choose=(key,value)=>el.onclick({target:{closest:()=>({dataset:{[key]:value}})}});
  choose('metric','small');
  choose('pos','UTG+1');
  assert.equal(cells().length,13);
  assert.ok(cells().every(cell=>cell.startsWith('UTG+1:')));
  assert.match(el.innerHTML,/data-cell="UTG\+1:mono" aria-pressed="true"/);
  assert.ok(el.innerHTML.includes('flop/30/UTG+1/ip/families/mono/small.md'));
  const {default:reports}=await import('./study/flops-data.json',{with:{type:'json'}});
  const {groups}=reports['30-UTG+1-ip'];
  const values=cells().map(cell=>groups[cell.split(':')[1]].small);
  assert.deepEqual(values,values.toSorted((a,b)=>b-a));
});

test('equity and BB lead views compare to their own full-range baseline, even on near-zero branches',async()=>{
  const {renderFlops}=await import('./study/flops.js');
  const {default:reports}=await import('./study/flops-data.json',{with:{type:'json'}});
  for(const [depth,pos,role,texture,metric] of [
    ['30','BTN','ip','mono','eq'],['20','UTG','bb','mono','small'],['50','UTG+1','bb','run','bet']
  ]){
    const el={};
    renderFlops(el,null,['flop',depth,pos,role,'families',texture,metric]);
    const {groups}=reports[depth+'-'+pos+'-'+role];
    const baseline=groups.all[metric];
    assert.ok(el.innerHTML.includes('data-baseline="'+baseline+'"'));
    assert.ok(el.innerHTML.includes('data-reading="'+groups[texture][metric]+'"'));
    assert.doesNotMatch(el.innerHTML,/NaN|Infinity|undefined/);
  }
});
