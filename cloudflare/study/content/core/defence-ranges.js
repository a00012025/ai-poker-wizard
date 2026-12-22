import nodes from '../../data.js';
import {opposition} from '../../opposition.js';

// Keep the action and the card-removal assumption together. Empty branches
// cannot supply a conditional equity, including those solved at zero weight.
export function versus(id,hand,action){
  const branch=opposition(nodes[id],hand).find(g=>g.code===action);
  if(!branch?.weight)throw new Error('Missing comparison '+[id,hand,action].join(' '));
  return branch;
}

export const percent=value=>+(100*value).toFixed(2);

// A previous call or raise is already reflected in a player's reach at this decision.
export function shareOf(group,hands){
  const part=group.kept.filter(a=>hands.includes(a.name)).reduce((sum,a)=>sum+a.w,0);
  return percent(part/group.weight);
}

export function equityWithout(holding,omitted){
  let mass=0,won=0;
  for(const {name,w,eq} of holding.kept){
    if(omitted.includes(name))continue;
    mass+=w;
    won+=w*eq;
  }
  return percent(won/mass);
}
