import {classes,handClass} from './hand-classes.js';

export const dealPhases={deal:'拆開花色',solo:'單看各家',joint:'兩家配牌'};
export const inDeal=mode=>Object.hasOwn(dealPhases,mode);

export const equitySegments=args=>[3,5,6,7].includes(args.length)&&args.every(Boolean);

export function validSelection(key,cut,mode='curve',side='0',combo=''){
  return classes.includes(key)&&/^(0|[1-9][0-9]?|100)$/.test(cut)&&
    (inDeal(mode)||mode==='curve'||mode==='bins')&&['0','1',0,1].includes(side)&&
    (!combo||(typeof combo==='string'&&combo.length===4&&handClass(combo)===key));
}
