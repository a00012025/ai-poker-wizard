import nodes from '../../data.js';
import {handClass} from '../../hand-classes.js';
import {gap} from '../../frequency.js';
import {comboWeight,rate} from '../../third-weights.js';
import {percent,versus} from '../core/defence-ranges.js';

export {versus};
export {step} from '../final/prize-open-evidence.js';
export {ev,combos} from '../final/seat-evidence.js';

export const open=(seat,...tables)=>tables.map(t=>t+'-'+seat);
export const cold=(table,seat,suffix)=>'cold-'+table+'-'+seat+'-'+suffix;
export const jamRate=id=>+(nodes[id].actions.find(a=>a.jam).freq*100).toFixed(4);
export const jamMass=id=>+versus(id,'AA',jamCode(id)).raw.toFixed(4);
export const jamCode=id=>nodes[id].actions.find(a=>a.jam).code;
export const remaining=code=>(id,h)=>+versus(id,h,code).weight.toFixed(2);
export const equity=code=>(id,h)=>percent(versus(id,h,code).eq);
export const freq=code=>(id,h)=>rate(id,code,h);
export const gain=(code,other='F')=>(id,h)=>gap(id,h,code,other);
export const reached=(id,h)=>nodes[id].hands[h].reach;
export const mass=code=>(id,h)=>{
  const n=nodes[id],i=n.actions.findIndex(a=>a.code===code);
  return +comboWeight(h,n.hands[h],i).toFixed(4);
};
export const rows=(ids,labels,hands,read=freq('R2'))=>()=>ids.flatMap((id,i)=>
  hands.map(h=>[[labels[i],hands.length>1?h:null].filter(Boolean).join(' '),read(id,h)]));
export const total=(ids,labels,code)=>rows(ids,labels,[null],freq(code));

export function field(key,holding,ids,tags,body){
  const focus=handClass(holding);
  return {
    id:'pko-field-'+key,holding,focus,nodeIds:[...new Set(ids)],
    tags:[...new Set(['千人賽','PKO','賞金','翻前',focus,...tags])],
    ...body,
  };
}
