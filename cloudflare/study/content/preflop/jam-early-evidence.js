import nodes from '../../data.js';
import {handClass} from '../../hand-classes.js';
import {jamScenario,selectJam} from '../../jam-pressure.js';
import {rate} from '../../third-weights.js';
import {percent,versus} from '../core/defence-ranges.js';
import {callEV} from '../core/rfi-evidence.js';

export const first=d=>selectJam(d,'UTG','LJ');
export const next=d=>selectJam(d,'UTG','HJ');
export const middle=d=>[selectJam(d,'UTG+1','HJ'),selectJam(d,'UTG+1','CO'),selectJam(d,'LJ','HJ')];
export const five=d=>[first(d),next(d),...middle(d)];
export const pairOfSeats=s=>s.opener+' 對 '+s.seat;
export const reach=(s,h)=>nodes[s.reply].hands[h].reach;
export const ev=(s,h)=>callEV(s.reply,h);
export const call=(s,h)=>rate(s.reply,'C',h);
export const against=(s,h)=>versus(s.id,h,'RAI');
export const count=(s,h,v)=>+(against(s,h).kept.find(a=>a.name===v)?.w??0).toFixed(3);
export const duel=(s,h,v)=>percent(against(s,h).kept.find(a=>a.name===v).eq);

// All players except the opener and the shover have folded. Only a closed
// Chip EV decision lets us infer showdown equity from the fold baseline.
export function priceRows(s,h){
  const {price,call,pot,delta}=jamScenario(s,h);
  return [[s.depth+'bb 打平',percent(price)],[s.depth+'bb '+h,percent((call+delta)/pot)]];
}

export function matchups(slug,holding,spots,tags,body){
  const focus=handClass(holding);
  return {
    id:'jam-early-'+slug,holding,focus,jamStudy:'jam/'+spots[0].slug+'/'+focus,
    tags:[...new Set(['翻前','Chip EV','3bet jam',focus,...tags])],
    nodeIds:[...new Set(spots.flatMap(s=>[s.reply,s.id,nodes[s.id].parent]))],
    ...body,
  };
}

export function shift(title,paragraphs,spot,hero,hands){
  return {title,paragraphs,jamShift:{id:spot.id,code:'RAI',hero,hands}};
}
