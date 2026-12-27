import {field} from './field-follow-evidence.js';
import {potData} from '../../pot-study.js';
import {settlePots} from '../../pot-layers.js';
export {open,step,ev,combos,rows,total,freq,gain,mass,reached,jamCode,jamRate,equity,versus} from './field-follow-evidence.js';

export const finalHand=(slug,holding,ids,tags,body)=>
  field(slug,holding,ids,['決賽桌',...tags],{id:'covered-final-'+slug,...body});
export const pots=spec=>()=>{
  const {variants,initial}=potData(spec);
  return variants[initial].pots.map(({amount},i)=>[i?'邊池 '+i:'主池',amount]);
};
export const stacks=(spec,index)=>()=>{
  const data=potData(spec);
  return settlePots(data,data.initial,index).players.map(p=>[p.seat,p.final]);
};
