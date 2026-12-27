import {handClass} from '../../hand-classes.js';

export function lesson(name,holding,spots,tags,body){
  const focus=handClass(holding);
  return {
    id:'short-price-'+name,holding,focus,
    tags:[...new Set(['翻前','Chip EV','短碼',focus,...tags])],
    nodeIds:[...new Set(spots.flatMap(s=>typeof s==='string'?[s]:[s.id,s.jam]))],
    ...body,
  };
}
