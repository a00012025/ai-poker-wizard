import nodes from '../../data.js';
import {seatOrder} from '../../notation.js';
import {gap} from '../../frequency.js';
import {versus,percent} from '../core/defence-ranges.js';
import {combinations,round} from './field-squeeze-evidence.js';

export function afterSmall(depth,opener){
  const line=seatOrder.slice(0,6).map(pos=>pos===opener?'R2':'F').concat('RAI').join('-');
  const big='x-MTTMRonlyGeneral-'+depth+'.0-'+line;
  const small=nodes[big]?.parent,open=nodes[small]?.parent;
  if(nodes[big]?.actor!=='BB'||nodes[small]?.actor!=='SB'||nodes[open]?.actor!==opener)
    throw Error('Check the open and shove before '+big);
  return {big,small,open,depth,opener};
}

export const atDepth=s=>s.depth+'bb';
export const byPosition=s=>s.opener;
export const lineIds=rows=>rows.flatMap(({big,small,open})=>[big,small,open]);
export const jamEquity=(id,hero)=>percent(versus(id,hero,'RAI').eq);
export const chips=(rows,hands,label=atDepth,seat='big')=>hands.flatMap(h=>
  rows.map(s=>[label(s)+' '+h,gap(s[seat],h,'C','F')]));
export const mass=(rows,hero,hands,seat='small',label=atDepth)=>hands.flatMap(h=>
  rows.map(s=>[label(s)+' '+h,round(combinations(s[seat],seat==='small'?'RAI':'R2',[h],hero))]));
