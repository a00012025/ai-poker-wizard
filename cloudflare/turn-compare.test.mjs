import test from 'node:test';
import assert from 'node:assert/strict';
import {applySlice,sliceStudy} from './study-slices.mjs';
import {studyStore} from './study-store.mjs';
import {unpackStudy} from './study-wire.mjs';
import nodes from './study/data.js';
import charts from './study/equity.json' with {type:'json'};
import {turnCompare,turnRoots} from './study/turn-compare.js';

const first='c30-BTN-Ks7s2s-X-X-9c';
const flop='c30-BTN-7d6c5c',lead=flop+'-vs-R1p9-C-9c',called=flop+'9c';
const near=(actual,expected)=>assert.ok(Math.abs(actual-expected)<1e-10,actual+' ≠ '+expected);
const publicTurns=Object.entries(nodes).filter(([,n])=>n.street==='turn');

test('only actual heads-up turn openers and their checked-to decisions are comparable',()=>{
  const roots=publicTurns.filter(([,n])=>n.line[2]==='').map(([id])=>id);
  assert.deepEqual(turnRoots().sort(),roots.sort());
  assert.equal(turnCompare().current.id,first);
  for(const id of [flop,flop+'-X',null,'unknown','constructor'])assert.equal(turnCompare(id),null);
  assert.equal(turnCompare(first,'both'),null);
  for(const [id,n] of publicTurns){
    const view=turnCompare(id);
    if(!['','X'].includes(n.line[2])){
      assert.equal(view,null,id);
      continue;
    }
    const {current:r,byRoute,byTurn}=view;
    assert.ok(byRoute.includes(r)&&byTurn.includes(r));
    assert.equal(r.id,id);
    assert.equal(r.rootId,n.line[2]?n.parent:id);
    assert.equal(r.status,'ready');
    assert.equal(r.role,n.line[2]?'ip':'oop');
    assert.equal(r.actor,n.actor);
    assert.equal(r.board,n.board);
    assert.equal(r.flop+r.turn,n.board);
    assert.equal(r.pot,n.pot);
    assert.equal(r.equity,n.equity[n.actor]);
    assert.equal(r.check,n.actions.find(a=>a.code==='X').freq);
    near(r.bet,1-r.check);
    assert.deepEqual(r.actions.map(a=>a.freq),n.actions.map(a=>a.freq));
    assert.equal(r.priorCheck,n.line[2]?nodes[n.parent].actions.find(a=>a.code==='X').freq:null);
    assert.equal(r.steps[0].id,r.flopId);
    assert.equal(r.steps.at(-1).id,nodes[r.rootId].parent);
    assert.equal(r.spot.parent,nodes[r.flopId].parent);
    assert.equal(r.steps.map(a=>a.code).join('-'),n.line[1]);
    for(const s of r.steps){
      const step=nodes[s.id];
      assert.equal(s.actor,step.actor);
      assert.equal(s.freq,step.actions.find(a=>a.code===s.code).freq);
    }
    for(const row of byRoute)assert.equal(row.board,r.board);
    for(const row of byTurn)assert.deepEqual(row.steps,r.steps);
    assert.doesNotMatch(r.label+r.history,/X-X|R\d|R[A]I|F-F/);
  }
});

test('a lead, checked-to bet, check-raise and two checks preserve the exact price and pot',()=>{
  const {current:r,byRoute,byTurn}=turnCompare('xr-9c');
  assert.deepEqual(byRoute.filter(x=>[lead,called,'xx-9c','xr-9c'].includes(x.id))
    .map(x=>[x.kind,x.id,x.pot,x.behind]),[
    ['xx','xx-9c',5.7,27.9],['xc',called,9.5,26],['lead',lead,9.5,26],['xr','xr-9c',19.9,20.8],
  ]);
  assert.deepEqual(r.steps.map(a=>[a.id,a.actor,a.bb]),[
    [flop,'BB',0],[flop+'-X','BTN',1.9],[flop+'-XB','BB',7.1],['xr-call','BTN',5.2],
  ]);
  near(r.spr,20.8/19.9);
  assert.equal(r.equity,.4639);
  const jam=r.actions.find(a=>a.jam);
  assert.equal(jam.bb,20.8);
  near(jam.ratio,r.spr);
  assert.match(r.history,/BB 過牌.*BTN 下注 1\.9bb.*BB 加到 7\.1bb.*BTN 跟注/);
  assert.match(r.label,/1\.9bb.*7\.1bb/);
  for(const card of ['2h','Kd','9c'])assert.equal(byTurn.find(x=>x.turn===card).id,'xr-'+card);
  const ip=turnCompare('xr-9c','ip').current;
  assert.equal(ip.id,'xr-9c-X');
  assert.equal(ip.priorCheck,.910696);
  assert.equal(ip.actor,'BTN');
  assert.notEqual(ip.equity,1-r.equity);
  const four=turnCompare('f80-co-btn-7d6c5c-9c').current;
  assert.equal(four.spot.kind,'4bet');
  assert.equal(four.actor,'CO');
  near(four.spr,47.9/66.7);
});

test('a position change keeps a matching four-card board, then the flop, when available',()=>{
  const {current,spots,flops,turns,byRoute}=turnCompare();
  const deepLowBoards=new Map([
    ['three50-btn-bb',['3bet','BB',21.1,40.2]],
    ['three50-hj-btn',['3bet','HJ',16.3,43.1]],
    ['f100-co-btn',['4bet','CO',44.5,79]],
  ]);
  const lowBoards=['c30-BTN','c30-LJ','c30-BB3','c30-SB','f80-co-btn','f80-lj-sb','c20-BTN','c50-BTN','limp','iso','hj','hj3',...deepLowBoards.keys()];
  const rainbow=['srp50-co-bb','srp80-utg-bb','srp50-utg-btn','srp80-utg-btn','srp80-co-bb'];
  const middle='srp35-lj-bb';
  const blindDepths=new Map([['srp20-sb-bb',14.9],['srp50-sb-bb',44.9]]);
  assert.deepEqual(spots.map(s=>s.value).sort(),[...lowBoards,...rainbow,middle,...blindDepths.keys()].sort());
  assert.equal(current.spot.label,'30bb · BTN × BB · SRP');
  assert.equal(flops.find(x=>x.value==='Ks7s2s').label,'K♠️7♠️2♠️');
  assert.equal(turns.find(x=>x.value==='9c').label,'9☘️');
  const small=byRoute.filter(r=>r.kind==='xc');
  assert.deepEqual(small.slice(0,2).map(r=>r.steps[1].bb),[1.15,1.9]);
  assert.notEqual(small[0].label,small[1].label);
  for(const {id,value} of spots){
    const r=turnCompare(id).current;
    assert.equal(r.spot.id,value);
    if(['c20-BTN','c50-BTN'].includes(value))assert.equal(r.board,'Ks7s2s9c');
    if(rainbow.includes(value))assert.equal(r.board,'Ks7d2h9c');
    if(value===middle)assert.equal(r.board,'9h7h3dQd');
    if(blindDepths.has(value))assert.deepEqual([r.board,r.actor,r.pot,r.behind],['Ad6s2h9c','SB',11.2,blindDepths.get(value)]);
  }
  const kings=turnCompare('xr-Kd-X').spots;
  assert.equal(kings.find(s=>s.value==='c30-BTN').id,'xr-Kd-X');
  for(const {value,id} of turnCompare('xx-9c').spots){
    if(!deepLowBoards.has(value))continue;
    const r=turnCompare(id).current;
    assert.deepEqual([r.board,r.kind,r.spot.kind,r.actor,r.pot,r.behind],
      ['7d6c5c9c','xx',...deepLowBoards.get(value)],value);
  }
  for(const s of kings){
    const next=turnCompare(s.id);
    if(lowBoards.includes(s.value))assert.equal(next.current.flop,'7d6c5c');
    else{
      assert.ok(!next.flops.some(f=>f.value==='7d6c5c'));
      if(blindDepths.has(s.value)){
        const {board,actor,pot,behind}=next.current;
        assert.deepEqual([board,actor,pot,behind],['Ad6s2h9c','BB',11.2,blindDepths.get(s.value)]);
      }else assert.equal(next.current.board,s.value===middle?'9h7h3dQd':'As7d2c4h');
    }
  }
});

test('same 1.9bb pot follows the right bettor when the turn pairs, bricks or makes a flush',()=>{
  for(const role of ['oop','ip']){
    const v=turnCompare(lead,role);
    for(const turn of ['Kd','2h','7s','Ac']){
      const r=v.byTurn.find(x=>x.turn===turn);
      assert.equal(r?.status,'ready',turn);
      assert.equal(r.actor,role==='oop'?'BB':'BTN');
      assert.equal(r.steps[0].actor,'BB');
      assert.equal(r.steps[0].code,'R1.9');
      assert.equal(r.steps[1].actor,'BTN');
      assert.equal(r.pot,9.5);
      const checked=turnCompare(r.id).byRoute.find(q=>q.kind==='xx');
      assert.equal(checked.status,'ready');
      assert.equal(checked.pot,5.7);
      assert.equal(checked.turn,turn);
      assert.notEqual(checked.id,r.id);
    }
  }
});

test('an ace-high flop switches turn cards without replacing the paid 3.15bb line with a cheaper one',()=>{
  const {byTurn}=turnCompare('c30-BTN-Ad6s2h-X-vs-R3p15-C-9c','ip');
  for(const turn of ['6c','Kd','4h']){
    const row=byTurn.find(r=>r.turn===turn);
    assert.equal(row?.status,'ready',turn);
    assert.equal(row.actor,'BTN');
    assert.equal(row.pot,12);
    assert.equal(nodes[row.id].line[1],'X-R3.15-C');
    // BTN barely checks back on this flop. OOP has a real turn data
    // point, while no single BTN combination meets the display cutoff.
    const checked=turnCompare(row.id).byRoute.find(r=>r.kind==='xx');
    assert.equal(checked.status,'missing');
    assert.equal(checked.equity,null);
    assert.equal(turnCompare(checked.rootId,'oop').current.status,'ready');
  }
});

test('the absent IP after a thin check has no strategy or inferred equity',()=>{
  const id='c30-BTN-Ad6s2h-X-X-9c',row=turnCompare(id,'ip').current;
  assert.equal(row.status,'missing');
  assert.equal(row.rootId,id);
  assert.equal(row.afterId,null);
  assert.equal(row.priorCheck,.857733);
  assert.equal(row.actor,'BTN');
  for(const k of ['id','equity','check','bet'])assert.equal(row[k],null);
  assert.deepEqual(row.actions,[]);
});

// Use live import containers as in the browser. No HTML, fetch or solver calls.
function bind(t,table){
  const original={...table};
  const reset=values=>{
    for(const k of Object.keys(table))delete table[k];
    Object.assign(table,values);
  };
  t.after(()=>reset(original));
  return reset;
}

test('turns can open from just meta-boards after another tool, with genuine gaps on both axes',async t=>{
  const selected=Object.keys(charts).filter(id=>charts[id].depth===30&&
    charts[id].board.startsWith('7d6c5c')&&charts[id].line[0]===charts[flop].line[0]&&
    (charts[id].board.length===6||charts[id].board.endsWith('9c')||
      ['xx-Kd','xx-Kd-X'].includes(id)));
  const subset=table=>Object.fromEntries(selected.map(id=>[id,table[id]]));
  const bundle=sliceStudy({
    'nodes.json':{open:nodes['c30-BTN'],...subset(nodes)},'equity.json':subset(charts),
  });
  const calls=[];
  const store=studyStore(Object.fromEntries(Object.keys(bundle.index).map(key=>[key,key])),async key=>{
    calls.push(key);
    return new Response(bundle.data.slice(...bundle.index[key]));
  },unpackStudy,applySlice,{},['nodes.json']);
  const setNodes=bind(t,nodes),setCharts=bind(t,charts);
  const load=async key=>{
    await store.assets([key]);
    setNodes(store.files.$nodes);
    setCharts(store.files['equity.json']);
  };
  await load('meta');
  const model=await import('./study/turn-compare.js?from-preflop');
  assert.deepEqual(model.turnRoots(),[]);
  assert.equal(model.turnCompare('xx-Kd'),null);
  await load('meta-boards');
  delete nodes.open;
  assert.equal(nodes[lead].hands,undefined);
  assert.equal(charts[lead].players.BB.rows,undefined);
  for(const id of selected){
    const unread=()=>assert.fail('unexpected per-hand data read at '+id);
    Object.defineProperty(nodes[id],'hands',{get:unread});
    for(const player of Object.values(charts[id].players)){
      Object.defineProperty(player,'rows',{get:unread});
    }
  }
  const byCard=model.turnCompare(lead).byTurn.find(x=>x.turn==='Kd');
  const byLine=model.turnCompare('xx-Kd').byRoute.find(x=>x.kind==='lead');
  for(const r of [byCard,byLine]){
    assert.equal(r.board,'7d6c5cKd');
    assert.equal(r.status,'missing');
    for(const k of ['id','rootId','afterId','pot','behind','spr','equity','bet','check'])assert.equal(r[k],null);
  }
  assert.equal(model.turnCompare('xx-Kd-X').byRoute.find(x=>x.kind==='lead').status,'conditional');
  assert.equal(model.turnCompare('xr-9c-X').current.actor,'BTN');
  assert.deepEqual(calls,['meta','meta-boards']);
});

test('a pasted wrong same-price parent, turn card or pot cannot create a valid branch',async t=>{
  for(const [id,bad] of [
    ['xr-call',{parent:flop+'-vs-R1p9'}],
    ['xr-9c',{parent:flop+'-XB'}],
    ['xr-9c-X',{parent:'xr-2h'}],
    ['xr-9c',{pot:21.8}],
    [lead,{actor:'BTN'}],
    ['xr-9c',{stacks:nodes['xr-9c'].stacks.map(()=>50)}],
    ['xr-9c-X',{actions:[...nodes['xr-9c-X'].actions,{code:'C',jam:false,freq:0}]}],
  ]){
    const original=nodes[id];
    t.after(()=>{nodes[id]=original});
    nodes[id]={...original,...bad};
    const model=await import('./study/turn-compare.js?bad='+id+Object.keys(bad)[0]);
    assert.throws(()=>model.turnRoots(),/turn/i);
    assert.throws(()=>model.turnCompare('xr-9c'),/turn/i);
    nodes[id]=original;
    assert.equal(model.turnCompare('xr-9c').current.pot,19.9);
  }
});
