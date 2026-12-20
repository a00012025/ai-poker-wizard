import nodes from './data.js';
import {category} from './coverage.js';
import {events,replay} from './notation.js';
import {chipBook} from './opening-strategy.js';
import {seats} from './pair-grid.js';

const equalMulti=n=>chipBook(n)==='multi'&&n.stacks.every(d=>d===n.depth);
const key=(depth,opener,defender,level)=>[depth,opener,defender,level].join('/');
const tableKey=n=>JSON.stringify([n.gametype,n.mode,n.stage,n.positions,n.stacks,n.bounties]);
const path=(n,line)=>tableKey(n)+'/'+line;

function complete(n){
  return n?.street==='preflop'&&!n.board&&n.gametype&&n.mode&&typeof n.stage==='string'&&
    n.line?.length===3&&n.line[1]===''&&n.line[2]===''&&
    [n.positions,n.stacks,n.bounties].every(v=>v?.length===seats.length)&&
    seats.every((seat,i)=>n.positions[i]===seat&&Number.isFinite(n.stacks[i])&&
      (n.mode==='PKO'?Number.isFinite(n.bounties[i]):n.bounties[i]===null))&&
    n.depth===n.stacks[seats.indexOf(n.actor)]&&replay(n).next===n.actor;
}

// An older branch can skip folds, never another player's bet or call.
export function preflopEdge(parent,child){
  if(!complete(parent)||!complete(child)||tableKey(parent)!==tableKey(child))return false;
  const prefix=parent.line[0]?parent.line[0]+'-':'';
  if(!child.line[0].startsWith(prefix))return false;
  const [first,...rest]=child.line[0].slice(prefix.length).split('-');
  return parent.actions.some(a=>a.code===first&&a.freq>0)&&rest.every(code=>code==='F');
}

export function buildPreflopIndex(data){
  const pairs=new Map(),availableLevels=new Set();
  const extras={b:new Set(),sq:new Set(),cold:new Set()};
  const responses=new Map();
  for(const [id,n] of Object.entries(data)){
    if(n.board)continue;
    const family=category(n.line[0]);
    // Only add a bridge after the second raise. Before a squeeze the original
    // caller remains the entry point for comparing the two blinds.
    if(['three','cold','multi'].includes(family)&&/R.*R.*-F$/.test(n.line[0])){
      responses.set(path(n,n.line[0]),id);
    }
    if(family==='blind'||family==='first'&&n.actor==='SB')extras.b.add(id);
    if(family==='cold'){
      extras.cold.add(id);
      continue;
    }
    if(family==='multi'){
      // Keep the preceding flat-call decision available outside the equal-stack matrix.
      const parent=data[n.parent];
      if(parent&&!equalMulti(parent)&&category(parent.line[0])==='open')extras.sq.add(n.parent);
      extras.sq.add(id);
      continue;
    }
    if(family==='first'||!equalMulti(n))continue;
    const raises=events(n).filter(a=>a.code!=='F');
    if(raises.some(a=>!a.code.startsWith('R')))continue;
    const opener=raises[0].seat,defender=raises[1]?.seat||n.actor;
    if(n.actor!==(raises.length%2?defender:opener))continue;
    const level=(raises.length+1)+(raises.at(-1).jam?'jam':'');
    availableLevels.add(level);
    const name=key(n.depth,opener,defender,level);
    // Published paths stay first. An additional sizing is independently selectable.
    if(!pairs.has(name))pairs.set(name,[]);
    pairs.get(name).push(id);
  }
  // Earlier lessons went straight from a 3bet or squeeze to the opener.
  // Add the intervening fold only when the entire priced line is identical.
  const afterFold=new Map(),beforeFold=new Map();
  for(const id of [...extras.cold,...extras.sq]){
    const n=data[id],reply=responses.get(path(n,n.line[0]+'-F'));
    if(!reply||!preflopEdge(n,data[reply]))continue;
    if(data[n.parent]&&!preflopEdge(data[n.parent],n))continue;
    const prior=data[data[reply].parent];
    if(prior&&!preflopEdge(prior,data[reply]))continue;
    afterFold.set(id,reply);
    beforeFold.set(reply,id);
  }
  return {availableLevels,extras,afterFold,beforeFold,pairIds:(depth,a,b,level)=>pairs.get(key(depth,a,b,level))||[]};
}

export const {availableLevels,extras,afterFold,beforeFold,pairIds}=buildPreflopIndex(nodes);
