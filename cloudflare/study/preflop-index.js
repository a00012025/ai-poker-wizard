import nodes from './data.js';
import {category} from './coverage.js';
import {events} from './notation.js';

const equalMulti=n=>n.mode==='ChipEV'&&['MTTGeneral','MTTMRonlyGeneral'].includes(n.gametype)
  &&n.stacks.every(d=>d===n.depth);
const key=(depth,opener,defender,level)=>[depth,opener,defender,level].join('/');

export function buildPreflopIndex(data){
  const pairs=new Map(),availableLevels=new Set();
  const extras={b:new Set(),sq:new Set(),cold:new Set()};
  for(const [id,n] of Object.entries(data)){
    if(n.board)continue;
    const family=category(n.line[0]);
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
  return {availableLevels,extras,pairIds:(depth,a,b,level)=>pairs.get(key(depth,a,b,level))||[]};
}

export const {availableLevels,extras,pairIds}=buildPreflopIndex(nodes);
