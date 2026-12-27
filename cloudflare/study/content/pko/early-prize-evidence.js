import nodes from '../../data.js';
import {comboWeight} from '../../third-weights.js';
import {available,classSize,handClass} from '../../hand-classes.js';

// Each pair keeps the eight stacks fixed, first at 750 remaining and then at 500.
export const shallow=role=>['k11587-'+role,'k11580-'+role];
export const deep=role=>['k9361-'+role,'k11535-'+role];
export const people=['750 人','500 人'];

export function early(key,holding,ids,tags,body){
  const nodeIds=[...new Set(ids)],focus=handClass(holding),first=nodes[nodeIds[0]];
  return {id:'early-prize-'+key,holding,focus,nodeIds,
    tags:[...new Set(['千人賽','翻前','賞金','PKO','非對稱碼量',first.actor,first.depth+'bb',focus,...tags])],
    ...body};
}

// Match the same action at each stage before moving to the next hand.
export const stages=(ids,actions)=>()=>actions.flatMap(([label,read])=>
  ids.map((id,i)=>[people[i]+' '+label,read(id)]));
export const byHand=(ids,hands,read)=>stages(ids,hands.map(h=>[h,id=>read(id,h)]));


// Relative weights for named hands only. Do not normalize a partial range.
export const afterBlock=(code,hero)=>(id,h)=>{
  const n=nodes[id],i=n.actions.findIndex(a=>a.code===code);
  return +(available(hero,h)*comboWeight(h,n.hands[h],i)/classSize(h)).toFixed(4);
};
