import nodes from '../../data.js';
import {field,versus} from './field-follow-evidence.js';
import {subset} from './range-slice.js';
import {potData} from '../../pot-study.js';
import {settlePots} from '../../pot-layers.js';
export {open,step,ev,combos,rows,total,freq,gain,mass,reached,jamCode,jamRate,equity,versus} from './field-follow-evidence.js';

export const finalHand=(slug,holding,ids,tags,body)=>
  field(slug,holding,ids,['決賽桌',...tags],{id:'covered-final-'+slug,...body});
// Exclude rounded grid estimates where a hand has no exact action detail.
export const versusListed=code=>(id,h)=>subset(versus(id,h,code),Object.keys(nodes[id].hands)).equity;
function weight(id,h,code){
  const listed=nodes[id].hands;
  return versus(id,h,code).kept.reduce((s,k)=>s+(listed[k.name]?k.w:0),0);
}
export const called=(id,h)=>+weight(id,h,'C').toFixed(2);
export const foldShare=(id,h)=>{
  const f=weight(id,h,'F');
  return +(100*f/(f+weight(id,h,'C'))).toFixed(2);
};
export const pots=spec=>()=>{
  const {variants,initial}=potData(spec);
  return variants[initial].pots.map(({amount},i)=>[i?'邊池 '+i:'主池',amount]);
};
export const stacks=(spec,index)=>()=>{
  const data=potData(spec);
  return settlePots(data,data.initial,index).players.map(p=>[p.seat,p.final]);
};
