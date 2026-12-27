import nodes from '../../data.js';
import {gap} from '../../frequency.js';
import {rate} from '../../third-weights.js';
import {priceToContinue} from '../../approach-returns.js';
import {percent,versus} from '../core/defence-ranges.js';

export const opening=id=>nodes[id].parent;
export const sizing=id=>nodes[id].line[0].split('-').find(c=>c.startsWith('R'));
export const range=(id,h)=>versus(opening(id),h,sizing(id));
export const subset=(group,keep)=>+group.kept.reduce((sum,r)=>sum+(keep(r.name)?r.w:0),0).toFixed(2);
export const arrival=id=>rate(opening(id),sizing(id));
export const perMillion=id=>Math.round(nodes[opening(id)].actions.find(a=>a.code===sizing(id)).freq*1e6);
export const seats=(table,positions,action='R2')=>positions.split(' ').map(p=>'ft-'+table+'-'+p+'-BB-'+action);
export const labelled=(ids,labels,fn)=>()=>ids.map((id,i)=>[labels[i],fn(id)]);
export const price=id=>priceToContinue(nodes[id]);
export const call=(id,h)=>gap(id,h,'C','F');
export const shove=id=>nodes[id].actions.find(a=>a.code.startsWith('R')&&a.jam)?.code;
export const raise=id=>nodes[id].actions.find(a=>a.code.startsWith('R')&&!a.jam)?.code;
export const againstCall=(id,h,code=shove(id))=>gap(id,h,code,'C');
export const shoveEdge=(id,h)=>Math.min(...nodes[id].actions.filter(a=>a.code!==shove(id)).map(a=>gap(id,h,shove(id),a.code)));
export const hurdle=id=>percent(price(id).cost/price(id).final);

export function share(id,h){
  const {cost,final,closed}=price(id);
  if(!closed||nodes[id].mode!=='ChipEV')throw Error('Not a closed chip-EV call '+id);
  return percent((cost+call(id,h))/final);
}

export const rows=(list,fn)=>()=>list.map(x=>[x,fn(x)]);
export const bySeat=(ids,fn)=>()=>ids.map(id=>[nodes[opening(id)].actor,fn(id)]);
export const paired=(ids,labels,list,fn)=>()=>list.flatMap(h=>ids.map((id,i)=>[labels[i]+' '+h,fn(id,h)]));
export function deal(holding,ids,tags,focusByNode={},extra=[]){
  const nodeIds=[...new Set([...ids,...ids.map(opening),...extra])];
  return {holding,nodeIds,tags:['翻前','非對稱碼量','Chip EV','BB',...tags],focusByNode};
}
