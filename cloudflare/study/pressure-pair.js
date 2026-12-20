import {seats} from './pair-grid.js';

export function pair(t,h,v){
  const k=h*seats.length+v;
  return {bf:t.bf?.[k]??null,rp:t.rp?.[k]??null};
}

export function rivals(t,h,metric='rp'){
  return seats.map((_,j)=>j).filter(j=>j!==h&&Number.isFinite(pair(t,h,j)[metric]))
    .sort((a,b)=>pair(t,h,b)[metric]-pair(t,h,a)[metric]);
}
