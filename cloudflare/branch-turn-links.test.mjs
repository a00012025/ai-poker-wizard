import assert from 'node:assert/strict';
import test from 'node:test';
import nodes from './study/data.js';
import deals from './study/deals.json' with {type:'json'};
import decisions from './study/suit-decisions.json' with {type:'json'};
import {lessonEquity} from './study/equity-lines.js';
import {turnContext} from './study/turn-context.js';
import {turnView} from './study/turn-study.js';
import {madeCategory} from './study/runout.js';
import {branchTurnLinks} from './study/content/turn/branch-turn-links.js';

const ten='c30-BTN-Th8d7c-X',jack='c30-BTN-Jh9d7c-X';
const pairedBB=ten+'-vs-R1p9-C-8c',ace=ten+'-vs-R1p9-C-Ac';
const checked=pairedBB+'-X',over=ace+'-X',paired=ten+'-X-8c-X',high=ten+'-X-Ac-X';
const four=jack+'-vs-R1p15-C-8d-X',aceJack=jack+'-vs-R1p15-C-Ac-X';
const free=jack+'-X-8d-X',highJack=jack+'-X-Ac-X';
function lesson(key){
  const item=branchTurnLinks.find(l=>l.id==='branch-turn-links-'+key);
  assert.ok(item,'Missing turn lesson '+key);
  return item;
}
const values=k=>lesson(k).sections.map(s=>s.chart.rows.map(([,value])=>value));
const round=(n,d=2)=>+n.toFixed(d);
const pct=x=>round(100*x);
const rows=(id,seat)=>JSON.parse(deals[id].players[seat].rows);
const mass=rs=>rs.reduce((s,[,w])=>s+w,0);
const legal=(rs,c)=>rs.filter(([v])=>!v.includes(c.slice(0,2))&&!v.includes(c.slice(2)));
function remaining(id,h,keep,raw=false){
  const options=legal(rows(id,nodes[id].actor==='BB'?'BTN':'BB'),h);
  const kept=mass(options.filter(([c])=>keep(c,madeCategory(nodes[id].board,c))));
  return raw?round(kept):pct(kept/mass(options));
}
function action(id,h,code){
  const {rows,actions}=decisions[id],i=actions.indexOf(code);
  assert.ok(i>=0,code+' at '+id);
  const [,,,...data]=JSON.parse(rows).find(([c])=>c===h);
  return {rate:data[i]/1000,ev:data[i+actions.length]/1e5};
}
const bet=(id,h)=>round(100-action(id,h,'X').rate);
const ev=(id,h,amount)=>round(action(id,h,'R'+amount).ev-action(id,h,'X').ev,3);
const equity=(id,h)=>pct(rows(id,nodes[id].actor).find(([c])=>c===h)[2]);
const both=(id,h)=>[equity(id,h),bet(id,h)];
const river=points=>points.map(n=>pct(n/44));

test('replays, exact suit charts and turn links retain the acting seat, price and intended comparison',()=>{
  const covered=new Set();
  for(const [key,id,h,hand,axis,other] of [
    ['draw',pairedBB,'KcQc','KQs','card',ace],
    ['pair',checked,'Td7d','T7s','line',paired],
    ['low',four,'6s5s','65s','card',aceJack],
    ['ten',four,'Th8h','T8s','line',free],
    ['ace',highJack,'Ks8s','K8s','card',free]
  ]){
    const l=lesson(key);
    assert.deepEqual(lessonEquity(l),[id,hand,'80','curve',id===pairedBB?'1':'0',h]);
    assert.equal(l.nodeIds[0],id);
    assert.deepEqual(l.sections.flatMap(s=>s.followCombo||[]),[h]);
    const view=turnView(turnContext(l).path.split('/'));
    assert.deepEqual([view.axis,view.current.id,view.combo],[axis,id,h]);
    assert.ok(view.rows.some(r=>r.id===other)&&l.nodeIds.includes(other));
    assert.ok(action(other,h,'X').ev>=0);
    for(const node of l.nodeIds){
      const n=nodes[node];
      assert.equal(n.mode,'ChipEV');
      assert.equal(n.depth,30);
      assert.equal(n.line[0],'F-F-F-F-F-R2.1-F-C');
      assert.deepEqual(Object.keys(deals[node].players).sort(),['BB','BTN']);
      if(n.street!=='turn')continue;
      covered.add(node);
      const free=n.line[1]==='X-X',isTen=n.board.startsWith('Th');
      assert.equal(n.line[1],free?'X-X':isTen?'X-R1.9-C':'X-R1.15-C');
      assert.equal(n.pot,free?5.7:isTen?9.5:8);
      assert.equal(n.line[2],n.actor==='BB'?'':'X');
    }
    for(const {chart,paragraphs} of l.sections){
      assert.ok(Object.getOwnPropertyDescriptor(chart,'rows').get);
      assert.ok(chart.insight&&paragraphs[chart.after]);
      assert.ok(chart.rows.length>=2&&chart.rows.length<=5);
      assert.ok(chart.rows.every(([label,v])=>label&&Number.isFinite(v)));
      if(Array.isArray(chart.colors))assert.equal(chart.colors.length,chart.rows.length);
    }
  }
  assert.equal(covered.size,16);
});

// Rebuild the joint marginal by explicitly removing both hero cards.
function joint(id,pos,keep){
  const other=rows(id,pos==='BTN'?'BB':'BTN');
  let total=0,hits=0;
  for(const [c,w] of rows(id,pos)){
    const amount=w*mass(legal(other,c));
    total+=amount;
    if(keep(c,madeCategory(nodes[id].board,c)))hits+=amount;
  }
  return pct(hits/total);
}

test('the exact showdown examples survive the flop price and the opposing check when required',()=>{
  for(const [id,hero,villains] of [
    [pairedBB,'KcQc',['AsTs','9h8h']],[ace,'KcQc',['AsTs','9h8h']],
    [checked,'Td7d',['KsTs','Qs8h','9d7h']],[checked,'Td9d',['KsTs','Qs8h']],
    [checked,'8s8h',['Js9s','Jc9c','6c5c']],
    [four,'6s5s',['Js9s','KsTs','QcTs','6d5d']],[aceJack,'6s5s',['Js9s','9c8h','Ts8s','QcTs']],
    [four,'Th8h',['Ts8s','KsTs','QcTs']],[four,'QsTs',['KsTc']],[four,'ThTd',['9c8h']],
    [high,'Ks8s',['Ah5h','Js9c','9c6h']],[highJack,'Ks8s',['Ah5h','Qh9h']],
    [high,'Ks9c',['Ah5h']],[highJack,'Ks9c',['Ah5h','Ts8s']]
  ]){
    const actor=nodes[id].actor;
    assert.ok(rows(id,actor).some(([c,w])=>c===hero&&w>0),hero+' at '+id);
    const options=legal(rows(id,actor==='BB'?'BTN':'BB'),hero);
    for(const v of villains)assert.ok(options.some(([c,w])=>c===v&&w>0),v+' vs '+hero+' at '+id);
  }
});

test('KcQc reverses by seat between a paired eight and a high ace with the same club draw',()=>{
  const [mirrored,classes,outs,draws,oop,ip]=values('draw'),h='KcQc';
  assert.deepEqual(mirrored,[pairedBB,ace,checked,over].map(id=>bet(id,h)));
  assert.deepEqual(mirrored,[100,0,0,100]);
  assert.deepEqual(classes,[...['BB','BTN'].map(s=>joint(pairedBB,s,(_,k)=>k===3)),
    ...['BB','BTN'].map(s=>joint(ace,s,(c,k)=>k===1&&c.includes('A')))]);
  assert.deepEqual(outs,river([14,11,7,18]));
  assert.deepEqual(draws,[pairedBB,ace].flatMap(id=>[h,'KhQh'].map(c=>remaining(id,c,v=>/^.c.c$/.test(v)))));
  assert.deepEqual(oop,[pairedBB,ace].flatMap(id=>[1.9,4.75].map(size=>ev(id,h,size))));
  assert.deepEqual(ip,[checked,over].flatMap(id=>[h,'KhQh'].map(c=>ev(id,c,5.2))));
});

test('counterfeited T7, T9 with redraws and quads all have different reasons to slow down',()=>{
  const [start,outs,range,edge,quads,history]=values('pair'),h='Td7d',nine='Td9d';
  assert.deepEqual(start,[checked,over].flatMap(id=>both(id,h)));
  assert.deepEqual(outs,river([5.5,14.5,2,10]));
  assert.deepEqual(range,[h,nine].flatMap(c=>[
    remaining(checked,c,(_,k)=>k===4),remaining(checked,c,v=>v.includes('9'))
  ]));
  assert.deepEqual(edge,[h,nine,'AsAd','Ts8s'].map(c=>ev(checked,c,5.2)));
  assert.deepEqual(quads,river([44,43,42]));
  assert.deepEqual(history,[checked,paired].flatMap(id=>[h,'8s8h'].map(c=>bet(id,c))));
});

test('a suited six-five starts as a gutshot, never bets its nine-high straight, and barrels on the ace',()=>{
  const [first,threats,outs,miss,price,back]=values('low'),h='6s5s';
  assert.deepEqual(first,[four,aceJack].flatMap(id=>both(id,h)));
  assert.deepEqual(threats,[/^Q.T./,/T/,/^6.5./].map((re,i)=>remaining(four,h,c=>re.test(c)&&(i!==1||!c.startsWith('Q')))));
  assert.deepEqual(outs,river([38,1.5,0,17.5]));
  assert.deepEqual(miss,river([4,3,0,6]));
  assert.deepEqual(price,[h,'9s6s','9c6c','Ad8s'].map(c=>ev(aceJack,c,6.65)));
  assert.deepEqual(back,[aceJack,highJack].flatMap(id=>[
    remaining(id,h,(_,k)=>k===0),bet(id,h)
  ]));
});

test('on J978 a second ten removes ties and stronger straights, but two identical made straights can be freerolling',()=>{
  const [first,thirds,blocked,outs,price,route]=values('ten'),h='Th8h',tt='ThTd',qt='QsTs';
  assert.deepEqual(first,[four,aceJack].flatMap(id=>both(id,h)));
  assert.deepEqual(thirds,[h,tt,qt].map(c=>bet(four,c)));
  assert.deepEqual(blocked,[h,tt].flatMap(c=>[
    remaining(four,c,v=>/^Q.T./.test(v),true),remaining(four,c,v=>v.includes('T')&&!v.startsWith('Q'),true)
  ]));
  assert.deepEqual(outs,river([22,20,1.5,41]));
  assert.deepEqual(price,[h,tt,qt].map(c=>ev(four,c,4.4)));
  assert.deepEqual(route,[four,free].flatMap(id=>[h,qt].map(c=>bet(id,c))));
});

test('the ace crossover uses only 5.7bb checked-through pots and actually reachable spades',()=>{
  const [entry,flip,nuts,outs,price,suit]=values('ace'),h='Ks8s',nine='Ks9c';
  assert.deepEqual(entry,[highJack,free].flatMap(id=>both(id,h)));
  assert.deepEqual([high,highJack].map(id=>bet(id,'Ks9s')),[64.2,1.6]);
  assert.deepEqual(flip,[high,highJack].flatMap(id=>[h,nine].map(c=>bet(id,c))));
  assert.deepEqual(nuts,[high,highJack].flatMap(id=>[h,nine].map(c=>remaining(id,c,(_,k)=>k===4))));
  assert.deepEqual(outs,river([5,8,4,5]));
  assert.deepEqual(price,[high,highJack].flatMap(id=>[h,nine].map(c=>ev(id,c,4.75))));
  assert.deepEqual(suit,[high,highJack].flatMap(id=>[h,'Kc8s'].map(c=>
    remaining(id,c,v=>/^.c.c$/.test(v)))));
  assert.ok(ev(highJack,'Kc8s',7.1)>ev(highJack,h,7.1));
});
