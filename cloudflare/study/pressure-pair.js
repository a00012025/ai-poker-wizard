import {seats} from './pair-grid.js';

export function pair(t,h,v){
  const k=h*seats.length+v;
  return {bf:t.bf?.[k]??null,rp:t.rp?.[k]??null};
}

export function exposure(t,h,v){
  const a=t.stacks[h],b=t.stacks[v];
  if(a===b)return seats[h]+' 和 '+seats[v]+' 的碼量相同。兩人單挑全下，輸的一方就會出局。';
  const [deep,short]=a>b?[h,v]:[v,h];
  return '假設兩家單挑打光，'+seats[deep]+' 輸了還有 '+Math.abs(a-b)+'bb，'+seats[short]+' 輸了就出局。';
}

export function rivals(t,h,metric='rp'){
  return seats.map((_,j)=>j).filter(j=>j!==h&&Number.isFinite(pair(t,h,j)[metric]))
    .sort((a,b)=>pair(t,h,b)[metric]-pair(t,h,a)[metric]);
}
