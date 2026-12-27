import {field,open} from './field-follow-evidence.js';
export {open,step,ev,combos,rows,total,freq,gain,mass,reached,jamCode,jamRate,equity} from './field-follow-evidence.js';

export const phases=['剩 180 人','剩 160 人','剩 152 人'];
export const short=seat=>open(seat,'k10204','k11996','k11969');
export const deep=seat=>open(seat,'k10088','k11964','k11943');
export const hunt=(slug,holding,ids,tags,lesson)=>
  field(slug,holding,ids,['泡沫',...tags],{id:'bubble-hunt-'+slug,...lesson});
