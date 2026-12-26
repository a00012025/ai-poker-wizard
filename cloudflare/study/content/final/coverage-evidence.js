import nodes from '../../data.js';
import {actionOverlap} from '../../action-overlap.js';
import {opposition} from '../../opposition.js';
import showdown from '../../showdown.json' with {type:'json'};
import {classes} from '../../hand-classes.js';
import {premium as seatPremium} from './seat-evidence.js';
import {gap,pct} from '../../frequency.js';

// Keep the ordinary FT first for the pressure panel. The charts start with the
// Single Size baseline, then change only the tournament format within a seat.
export const seat=(position,ordinary,pko,chip)=>[ordinary,pko,chip].map(key=>key+'-'+position);
const tableId=ids=>Number(ids[0].split('-')[0].slice(1));
export function study([first,...others],focus,hero,villain,metric,focusByNode={}){
  return {
    nodeIds:[first,...others,...Object.keys(focusByNode)].flat(),focus,focusByNode,
    rotation:{id:'t'+tableId(first),hero,villain,metric:'rp'},
    bountyStudy:{id:first[1],hand:focus,metric}
  };
}
export const enter=a=>a.code!=='F';
export const jam=a=>a.jam;
export const minraise=a=>a.code==='R2';
export const premium=(ids,h,v)=>seatPremium(tableId(ids),h,v);
export const edge=(id,h,code='R2')=>gap(id,h,code,'F');
export const formats=([regular,prize,chip],action,hand)=>[
  ['Chip EV',pct(chip,action,hand)],['一般賽',pct(regular,action,hand)],['PKO',pct(prize,action,hand)]
];
export const duel=(h,v)=>[h+' 對 '+v,+(showdown.matrix[classes.indexOf(h)][classes.indexOf(v)]/100).toFixed(1)];

export function openingChanges(label,[regular,prize]){
  const {added,lost}=actionOverlap(nodes[regular],nodes[prize],'raise');
  return [[label+' 增加',+added.toFixed(2)],[label+' 減少',+lost.toFixed(2)]];
}
export function againstShove(ids,hands){
  return hands.flatMap(h=>ids.slice(0,2).map((id,i)=>{
    const jam=opposition(nodes[id],h).find(g=>g.jam);
    return [(i?'PKO ':'一般 ')+h,+(100*jam.eq).toFixed(2)];
  }));
}

export function blockedCalls(id,hand){
  const call=opposition(nodes[id],hand).find(g=>g.code==='C');
  return +(call.raw-call.weight).toFixed(2);
}
