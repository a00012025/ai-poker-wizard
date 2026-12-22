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
