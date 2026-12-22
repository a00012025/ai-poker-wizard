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
  const seats=['UTG','UTG+1','LJ','HJ','CO','BTN'];
  for(const d of [12,14,17,20,25,30,50])for(const seat of seats)for(const role of ['ip','bb']){
    const key=[d,seat,role].join('-');
    assert.ok(reports[key],key);
  }
  const {families} = await import("./study/flops.js");
  for (const [key,{groups,size,url}] of Object.entries(reports)) {
    const [d,p,r]=key.split('-');
    const original=new URL(url).searchParams;
    assert.equal(+original.get('depth'),+d+.125,key);
    assert.ok(['ip','bb'].includes(r),key);
    assert.equal(original.get('flop_actions'),r==='ip'?'X':null,key);
    const actions=original.get('preflop_actions').split('-');
    assert.equal(actions[seats.indexOf(p)],'R'+size,key);
    assert.equal(actions.at(-1),'C',key);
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

test('one heatmap cell changes both axes without losing the selected metric, seat or feature',async()=>{
  const {renderFlops}=await import('./study/flops.js');
  const el={};
  renderFlops(el,null,['flop','12','UTG+1','bb','cuts','low','eq']);
  const move=spot=>el.onclick({target:{closest:()=>({dataset:{spot}})}});
  const at=key=>el.innerHTML.match(new RegExp('<button [^>]*data-spot="'+key+'"[^>]*>'))?.[0];
  assert.match(at('60:CO')||'',/disabled/);
  assert.match(at('10:CO')||'',/disabled/);
  move('60:UTG');
  assert.match(at('60:UTG'),/aria-pressed="true"/);
  assert.ok(el.innerHTML.includes('data-reading="43.36"'));
  assert.ok(el.innerHTML.includes('data-baseline="38.7"'));
  assert.ok(el.innerHTML.includes('/flop/60/UTG/bb/cuts/low/eq.md'));
  const pinned=el.innerHTML;
  move('60:BTN');
  assert.equal(el.innerHTML,pinned);
  move('100:BTN');
  assert.ok(el.innerHTML.includes('/flop/100/BTN/bb/cuts/low/eq.md'));
});

test('a zero donk bet is selectable and produces one example when all boards tie',async()=>{
  const {renderFlops}=await import('./study/flops.js');
  const el={};
  renderFlops(el,null,['flop','30','BTN','bb','families','aceDry','bet']);
  const chosen=el.innerHTML.match(/<button [^>]*data-spot="30:BTN"[^>]*>/)?.[0]||'';
  assert.match(chosen,/aria-pressed="true"/);
  assert.doesNotMatch(chosen,/disabled/);
  assert.match(el.innerHTML,/data-reading="0"/);
  const links=el.innerHTML.match(/href="[^"]*gtowizard.com[^"]*board=Ah6d2c[^"]*"/g);
  assert.equal(links?.length,1);
});

test('switching between families and broader features keeps the board and its context',async()=>{
  const {renderFlops}=await import('./study/flops.js');
  const el={};
  renderFlops(el,null,'flop/25/LJ/bb/families/gap2/eq'.split('/'));
  const choose=dataset=>el.onclick({target:{closest:()=>({dataset})}});
  choose({mode:'cuts'});
  assert.ok(el.innerHTML.includes('/flop/25/LJ/bb/cuts/straight/eq.md'));
  choose({spot:'17:HJ'});
  choose({mode:'families'});
  assert.ok(el.innerHTML.includes('/flop/17/HJ/bb/families/gap2/eq.md'));
  choose({cell:'HJ:pairLow'});
  choose({mode:'cuts'});
  assert.ok(el.innerHTML.includes('/flop/17/HJ/bb/cuts/paired/eq.md'));
});

test('a missing second decision cannot be selected or replaced by another seat',async t=>{
  const {renderFlops}=await import('./study/flops.js');
  const {default:data}=await import('./study/flops-data.json',{with:{type:'json'}});
  const entry=data['60-UTG-bb'];
  t.after(()=>{data['60-UTG-bb']=entry});
  delete data['60-UTG-bb'];
  const el={};
  renderFlops(el,null,'flop/60/UTG/ip/families/run/bet'.split('/'));
  assert.match(el.innerHTML.match(/<button [^>]*data-role="bb"[^>]*>/)?.[0]||'',/disabled/);
  const before=el.innerHTML;
  el.onclick({target:{closest:()=>({dataset:{role:'bb'}})}});
  assert.equal(el.innerHTML,before);
});

test('a report module loaded by a different tool reads the live catalogue on first use',async t=>{
  const {default:data}=await import('./study/flops-data.json',{with:{type:'json'}});
  const deferred={...data};
  t.after(()=>Object.assign(data,deferred));
  for(const key of Object.keys(data))delete data[key];
  const {renderFlops,flopPreset}=await import('./study/flops.js?arrive-later');
  Object.assign(data,deferred);
  const link='flop/100/BTN/ip/cuts/low/bet'.split('/');
  assert.deepEqual(flopPreset(link),{depth:100,pos:'BTN',role:'ip',mode:'cuts',texture:'low',metric:'bet'});
  const el={};
  renderFlops(el,null,link);
  assert.ok(el.innerHTML.includes('data-reading="59.36"'));
  assert.doesNotMatch(el.innerHTML,/NaN|undefined|Infinity/);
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
