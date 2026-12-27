import nodes from '../../data.js';
import {handClass} from '../../hand-classes.js';
import {openingID} from '../../opening-book.js';
import {gap} from '../../frequency.js';
import {rate} from '../../third-weights.js';
import {size} from '../core/rfi-evidence.js';

export const single=(seat,d)=>openingID('single',d,seat);
export const series=(seat,depths)=>depths.map(d=>single(seat,d));
export const pushed=(id,h)=>rate(id,'RAI',h);
export const jamOverOpen=(id,h)=>gap(id,h,'RAI',size(id));

export function level(slug,holding,ids,tags,body){
  const nodeIds=[...new Set(ids)],focus=handClass(holding),n=nodes[nodeIds[0]];
  const opening=nodeIds[0]===single(n.actor,n.depth);
  return {
    id:'single-level-'+slug,holding,focus,nodeIds,
    ...(opening?{openingStudy:{book:'single',seat:n.actor,depth:n.depth,hand:focus}}:{}),
    tags:[...new Set(['翻前','Single Size','Chip EV',n.actor,n.depth+'bb',focus,...tags])],
    ...body,
  };
}

// The same hand can be easier to follow down a stack ladder or across seats.
export function stackRows(ids,hands,read){
  return ids.flatMap(id=>hands.map(h=>[nodes[id].depth+'bb'+(hands.length>1?' '+h:''),read(id,h)]));
}
export function seatRows(ids,hands,read){
  return hands.flatMap(h=>ids.map(id=>[nodes[id].actor+(hands.length>1?' '+(h||'全部'):''),read(id,h)]));
}
