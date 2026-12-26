import nodes from '../../data.js';
import {madeCategory,showdownRates} from '../../runout.js';
import {equity,mass,price,range,pct,round,share} from '../turn/seated-evidence.js';
import {across,call} from './blind-high-evidence.js';

// The caller's two cards are fixed. Filter the bettor's range before
// counting combinations, then average wins and half ties on legal runouts.
function holdings({board,id},hero){
  return range(id,hero).map(row=>({...row,ranks:row.key.slice(0,2),made:madeCategory(board,row.combo)}));
}

export const portion=(spot,hero,keep)=>share(holdings(spot,hero),keep);

export function versus(spot,hero,keep){
  const opponents=holdings(spot,hero).filter(keep);
  const scores=showdownRates(spot.board,hero,opponents.map(r=>r.combo));
  return pct(opponents.reduce((sum,r,i)=>sum+r.reach*scores[i],0)/mass(opponents));
}

export const defense=({id})=>pct(1-nodes[id].actions.find(a=>a.code==='F').freq);
export const compare=(spots,read,label)=>across(spots,read).map(([s,v])=>[s+' '+label,v]);

export function settle(spots,hero){
  return spots.flatMap(s=>{
    const {due,final}=price(s.id);
    return [[s.name+' 直接攤牌',round(final*equity(s.id,hero)-due,3)],
      [s.name+' 原解',call(s,hero)]];
  });
}
