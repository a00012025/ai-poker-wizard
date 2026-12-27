import nodes from '../../data.js';
import {jointDeal} from '../../deal-mass.js';
import {pct} from './seated-evidence.js';

export const routes=(label,ids,read)=>ids.map((id,i)=>[(i?'開池':'limp')+' '+label,read(id)]);
export const tableRate=(id,code)=>pct(nodes[id].actions.find(a=>a.code===code).freq);

// Before either holding is exposed, legal pairings of both ranges
// determine the chance of each combo. Card removal is already in row.p.
export function blindShares(ids,accept){
  return ids.flatMap((id,i)=>['SB','BB'].map(seat=>{
    const {rows}=jointDeal(id).find(r=>r.pos===seat);
    const share=rows.reduce((sum,r)=>sum+(accept(r.key)?r.p:0),0);
    return [(i?'開池':'limp')+' '+seat,pct(share)];
  }));
}
