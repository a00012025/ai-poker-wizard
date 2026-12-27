import nodes from '../../data.js';
import {handClass} from '../../hand-classes.js';

// Keep the same eight starting stacks. Each pair is ordered 100, then 50 left.
export const short=['k10233','k9828'],regular15=['t9704','t9997'];
export const deep=['k10208','k9477'],regular34=['t10082','t9645'];
export const people=['100 人','50 人'];
export const series=(tables,...paths)=>tables.flatMap(k=>paths.map(path=>k+'-'+path));
export const seats=(...list)=>people.flatMap(p=>list.map(s=>p+' '+s));

export function lesson(key,holding,metric,first,ids,tags,body){
  const focus=handClass(holding),n=nodes[first];
  return {
    id:'late-prize-'+key,focus,holding,nodeIds:[...new Set([first,...ids])],
    bountyStudy:{id:first,hand:focus,metric},
    tags:[...new Set(['翻前','千人賽','PKO','賞金','ICM','非對稱碼量',n.actor,n.depth+'bb',focus,...tags])],
    ...body
  };
}
