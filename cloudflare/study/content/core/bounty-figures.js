import nodes from '../../data.js';
import {opposition} from '../../opposition.js';

export const ev=' GTOW EV';
export const rows=(items,measure)=>items.map(x=>[x,measure(x)]);

export function equity(id,hand,action){
  const group=opposition(nodes[id],hand).find(g=>g.code===action);
  if(!Number.isFinite(group?.eq))throw Error('No showdown estimate for '+[id,hand,action].join(' '));
  return +(100*group.eq).toFixed(2);
}
