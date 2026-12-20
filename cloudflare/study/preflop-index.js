import nodes from './data.js';
import {category} from './coverage.js';
import {replay} from './notation.js';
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

function branches(data){
  const extras={b:new Set(),sq:new Set(),cold:new Set()};
  const responses=new Map();
  for(const id of Object.keys(data)){
    const n=data[id];
    if(n.board)continue;
    const family=category(n.line[0]);
    // Only add a bridge after the second raise. Before a squeeze the original
    // caller remains the entry point for comparing the two blinds.
    if(['three','cold','multi'].includes(family)&&/R.*R.*-F$/.test(n.line[0])){
      responses.set(path(n,n.line[0]),id);
    }
    if(family==='blind'||family==='first'&&n.actor==='SB')extras.b.add(id);
    if(family==='cold')extras.cold.add(id);
    if(family==='multi'){
      // Keep the preceding flat-call decision available outside the equal-stack matrix.
      const parent=data[n.parent];
      if(parent&&!equalMulti(parent)&&category(parent.line[0])==='open')extras.sq.add(n.parent);
      extras.sq.add(id);
    }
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
  return {extras,afterFold,beforeFold};
}

function headsUp(data){
  const pairs=new Map(),availableLevels=new Set();
  for(const id of Object.keys(data)){
    const n=data[id];
    if(n.board||!equalMulti(n))continue;
    const line=n.line[0],family=category(line);
    if(family==='first'||family==='cold'||family==='multi')continue;
    // Equal stacks, raises and folds only. Both raisers act on the first
    // orbit. Later raises alternate between them, even on a 5bet or 6bet.
    const positions=n.positions||seats,codes=line.split('-');
    let opener,defender,last,count=0;
    for(let i=0;i<codes.length;i++){
      const code=codes[i];
      if(code==='F')continue;
      if(!code.startsWith('R')){count=0;break;}
      if(!count)opener=positions[i];
      if(count===1)defender=positions[i];
      count++;
      last=code;
    }
    if(!count)continue;
    if(count===1)defender=n.actor;
    if(n.actor!==(count%2?defender:opener))continue;
    const jam=last==='RAI'||Number(last.slice(1))>=n.depth;
    const level=(count+1)+(jam?'jam':'');
    availableLevels.add(level);
    const name=key(n.depth,opener,defender,level);
    // Published paths stay first. An additional sizing is independently selectable.
    if(!pairs.has(name))pairs.set(name,[]);
    pairs.get(name).push(id);
  }
  return {pairs,availableLevels};
}

// The action tree needs validated fold links. Pair comparisons need only
// the equal-stack raises. Build each lookup on its first use in this document.
export function buildPreflopIndex(data){
  let pairIndex,branchIndex;
  const matrix=()=>pairIndex??=headsUp(data);
  const links=()=>branchIndex??=branches(data);
  return {
    get availableLevels(){return matrix().availableLevels;},
    get extras(){return links().extras;},
    get afterFold(){return links().afterFold;},
    get beforeFold(){return links().beforeFold;},
    pairIds:(depth,a,b,level)=>matrix().pairs.get(key(depth,a,b,level))||[],
  };
}

export const preflopIndex=buildPreflopIndex(nodes);
export const {pairIds}=preflopIndex;
