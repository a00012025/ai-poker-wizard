import nodes from '../../data.js';
import {jointDeal} from '../../deal-mass.js';
import {suitDecision} from '../../suit-decisions.js';

export const percent=x=>+(100*x).toFixed(1);
export const bets=a=>a.code!=='X';

export function size(id,code){
  const index=nodes[id].actions.findIndex(a=>a.code===code);
  if(index<0)throw Error('Missing action '+id+' '+code);
  return index;
}

export const rate=(id,c,code)=>percent(suitDecision(id,c).freq[size(id,code)]);
export const win=(id,c)=>percent(suitDecision(id,c).equity);

export function margin(id,c,take,alt){
  const h=suitDecision(id,c);
  return +(h.ev[size(id,take)]-h.ev[size(id,alt)]).toFixed(3);
}

// Composition of one player's own range before fixing the opponent's cards.
export function share(id,who,select){
  const player=jointDeal(id).find(s=>s.pos===who);
  return percent(player.rows.reduce((sum,r)=>sum+(select(r)?r.weight:0),0));
}
