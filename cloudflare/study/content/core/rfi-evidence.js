import nodes from '../../data.js';
import {gap} from '../../frequency.js';
import {rate} from '../../third-weights.js';
import {opposition} from '../../opposition.js';

export const round=x=>+x.toFixed(2);
export const open=(depth,seat)=>'c'+depth+'-'+seat;
export const byDepth=(depths,read)=>depths.map(d=>[d+'bb',read(d)]);
export const byHand=(hands,read)=>hands.map(h=>[h,read(h)]);
export const ladder=(seat,depths)=>depths.map(d=>open(d,seat));
export const raise=a=>a.code.startsWith('R')&&!a.jam;
export const size=id=>nodes[id].actions.find(raise).code;
export const openRate=(id,hand)=>rate(id,size(id),hand);
export const openEV=(id,hand)=>gap(id,hand,size(id),'F');
export const callEV=(id,hand)=>gap(id,hand,'C','F');
export const equity=(id,hand,code)=>round(100*opposition(nodes[id],hand).find(g=>g.code===code).eq);

export function example(seat,depth,hand,more){
  return {
    openingStudy:{seat,depth,hand},focus:hand,
    nodeIds:[...new Set([open(depth,seat),...more])]
  };
}
