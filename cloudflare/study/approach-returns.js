// The prize-pressure screen can follow a wager past the first defence.
// Keep only verified parents and group by amount paid, including all-ins.
import {events,seatOrder} from './notation.js';
import {planReplay} from './replay-motion.js';
import {potLayers} from './pot-layers.js';
import {decisionKey} from './strategy-profile.js';

const round=x=>+x.toFixed(5);
const bb=x=>round(x)+'bb';
const amount=(n,m)=>m.code==='C'?1:m.code==='RAI'?n.stacks[n.positions.indexOf(m.seat)]:+m.code.slice(1);

function branch(n){
  const {actor,line}=n;
  if(n.board||n.street!=='preflop'||
    !line[0]?.includes('R')||String(n.positions)!==String(seatOrder))return;
  const moves=events(n).filter(e=>e.code!=='F');
  if(!moves.length||moves.length>3)return;
  const [first,second,third]=moves;
  const {seat}=first;
  const bet=moves.at(-1);
  if(!bet.code.startsWith('R'))return;
  const size=amount(n,bet),price=size+(bet.jam?'-jam':'');
  const covers=bet.jam&&size<n.stacks[n.positions.indexOf(bet.seat)];
  const action=(bet.jam&&!covers?'推 ':'加到 ')+bb(size);
  if(third){
    if(actor!=='BB'||second.seat!=='BB'||third.seat!==seat||first.jam||second.jam||
      !first.code.startsWith('R')||!second.code.startsWith('R'))return;
    const open=amount(n,first),three=amount(n,second);
    return {group:'大盲面對 4bet',spot:'BB-vs-'+seat+'-'+open+'-'+three+'-'+price,
      facing:'BB 加到 '+bb(three),action,
      title:seat+' '+bb(open)+' 對 BB '+bb(three)+' '+action};
  }
  if(!second){
    if(!(seat==='CO'&&['BTN','SB'].includes(actor)||seat==='BTN'&&actor==='SB')||
      !first.jam&&size!==14.9)return;
    return {group:'面對後位大額開池',spot:actor+'-vs-'+seat+'-'+price,first:true,shove:first.jam,seat,size,
      title:actor+' 對 '+seat+' '+action};
  }
  if(actor!==seat||second.seat!=='BB')return;
  const limp=first.code==='C';
  if(limp&&seat!=='SB'||!limp&&(!first.code.startsWith('R')||first.jam))return;
  const start=limp?'limp':amount(n,first);
  return {group:actor==='SB'?'BvB 回到小盲':actor+' 面對大盲再加注',
    spot:actor+'-reply-'+start+'-'+price,action,facing:actor+(limp?' limp':' 開到 '+bb(start)),
    title:actor+(limp?' limp':' 開 '+bb(start))+'，BB '+action};
}

function wagerFrequency(node,nodes){
  // The source can omit intermediate folds on earlier streets of the tree,
  // but the final response has a direct parent, even for BTN folding to CO.
  let direct=true,frequency;
  while(true){
    const p=nodes[node.parent];
    if(!p||p.board||p.mode!==node.mode||p.stage!==node.stage||p.gametype!==node.gametype||
      String(p.stacks)!==String(node.stacks)||String(p.positions)!==String(node.positions))return;
    const prior=p.line[0],prefix=prior?prior+'-':'';
    if(!node.line[0].startsWith(prefix)||events(node)[prior?prior.split('-').length:0]?.seat!==p.actor)return;
    const [action,...pass]=node.line[0].slice(prefix.length).split('-');
    if(!action||direct&&pass.length||pass.some(c=>c!=='F'))return;
    const value=p.actions.find(a=>a.code===action)?.freq;
    if(!Number.isFinite(value)||value<=0||value>1)return;
    if(direct)frequency=value;
    if(!prior||prior.split('-').every(code=>code==='F'))return frequency;
    direct=false;
    node=p;
  }
}

export function returnIndex(nodes){
  const points=new Map(),index=new Map();
  for(const [id,node] of Object.entries(nodes)){
    const extra=branch(node);
    if(!extra||!node.actions?.some(a=>a.freq>0)||!node.actions.every(a=>Number.isFinite(a.freq)))continue;
    const wagerRate=wagerFrequency(node,nodes);
    if(!wagerRate)continue;
    const key=decisionKey(node);
    points.set(key,points.has(key)?null:{id,node,extra,wagerRate});
  }
  for(const p of points.values()){
    if(!p)continue;
    const path=p.node.gametype+'/'+p.node.stacks;
    if(!index.has(path))index.set(path,[]);
    index.get(path).push(p);
  }
  return index;
}

export function* returnsAt(index,tables,steps){
  const lines=new Map();
  for(const step of steps){
    const table=tables.find(t=>String(t.remaining)===step);
    if(!table&&step!=='chip')continue;
    const tree=table?'MTTGeneral_ICM8m1000PT'+table.stage:'MTTGeneral_8m';
    for(const {id,node,extra,wagerRate} of index.get(tree+'/'+tables[0].stacks)||[]){
      if(table?(node.stage!==table.stage||node.mode!=='ICM'):(node.stage||node.mode!=='ChipEV'))continue;
      if(!lines.has(extra.spot))lines.set(extra.spot,{extra,points:[]});
      lines.get(extra.spot).points.push({id,node,step,table,wagerRate});
    }
  }
  for(const line of lines.values()){
    // Refuse a second strategy offered as the same price at the same step.
    if(new Set(line.points.map(p=>p.step)).size===line.points.length)yield line;
  }
}

export function priceToContinue(node){
  const {actor}=node;
  const {seats}=planReplay(node).steps.at(-1);
  const i=seats.findIndex(s=>s.name===actor),hero=seats[i];
  const size=Math.max(...seats.map(s=>s.paid));
  const cost=round(Math.min(size,hero.stack)-hero.paid);
  const behind=seats.slice(i+1).concat(seats.slice(0,i))
    .filter(s=>!s.out&&s.behind>0&&s.paid<size).map(s=>s.name);
  const closed=size>=hero.stack||seats.some(s=>s.paid===size&&s.action?.jam);
  if(size<=hero.stack)return {cost,refund:0,final:round(node.pot+cost),behind,closed};

  // Assume the players yet to respond fold. A short caller can win neither
  // the unmatched raise nor a side pot that two deeper players matched.
  const {pots,refund}=potLayers(seats.map(s=>({
    seat:s.name,paid:s===hero?hero.stack:s.paid,folded:s.out||behind.includes(s.name)
  })));
  const final=round(pots.reduce((sum,p)=>p.eligible.includes(actor)?sum+p.amount:sum,0));
  return {cost,refund:refund?.amount??0,final,behind,closed};
}

// Cross only to a different opener at this exact stage. Do not mix a
// covering raise with a shove, even if both put the small blind all in.
export function equalPrice(row,point,lines){
  if(!row.extra?.shove)return;
  const a=priceToContinue(point.node),peer=[];
  for(const other of lines.values()){
    if(!other.extra?.shove||other.extra.seat===row.extra.seat)continue;
    const p=other.points.find(p=>p.step===point.step);
    if(!p||p.node.actor!==point.node.actor)continue;
    const b=priceToContinue(p.node);
    if(a.cost===b.cost&&a.final===b.final&&a.closed===b.closed&&String(a.behind)===String(b.behind)){
      peer.push({...p,spot:other.spot,extra:other.extra});
    }
  }
  return peer.length===1?peer[0]:undefined;
}

export function priceReading({price,current}){
  const {behind,refund,cost,final,closed}=price;
  const {opponent,node}=current;
  const setup=behind.length?'假設身後的 '+behind.join('、')+' 都棄牌，':'';
  const back=refund?opponent+' 超過有效籌碼的 '+bb(refund)+' 退回，':'';
  const why=closed?'以籌碼計算，勝率達 '+(100*cost/final).toFixed(2)+'% 就能打平。':
    '雙方還有籌碼，跟注後能實現多少勝率，還要看翻後的行動。';
  return setup+node.actor+' 再補 '+bb(cost)+'，'+back+'底池共 '+bb(final)+'。'+why;
}
