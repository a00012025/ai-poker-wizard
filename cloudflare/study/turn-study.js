import {turnCompare} from './turn-compare.js';
import {classes,handClass} from './hand-classes.js';

// A share link is always anchored at a real first decision. If its second
// seat is missing, the previous street and the first seat remain selectable.
export function turnView(parts=['turns']){
  if(!Array.isArray(parts)||parts[0]!=='turns')return null;
  let against='';
  if(parts.length===7||parts.length===8){
    if(parts.at(-2)!=='vs'||!parts.at(-1))return null;
    against=parts.at(-1);
    parts=parts.slice(0,-2);
  }
  if(![1,5,6].includes(parts.length))return null;
  const [,id,role='oop',axis='line',hand='all',combo='']=parts;
  if(!['oop','ip'].includes(role)||!['line','card'].includes(axis)||
    hand!=='all'&&!classes.includes(hand))return null;
  if(parts.length===6&&(!/^(?:[2-9TJQKA][shdc]){2}$/.test(combo)||
    handClass(combo)!==hand||combo.slice(0,2)===combo.slice(2)))return null;
  const result=turnCompare(id,role);
  if(!result||parts.length>1&&result.current.rootId!==id)return null;
  const {byRoute,byTurn}=result;
  const rows=axis==='line'?byRoute:byTurn;
  if(against&&(against===id||!result.current.id||!rows.some(r=>r.rootId===against&&r.id)))return null;
  return {...result,axis,hand,combo,rows,against};
}

export function turnPath({current,axis,hand,combo,against}){
  const path=['turns',current.rootId,current.role,axis,hand];
  if(combo)path.push(combo);
  if(against)path.push('vs',against);
  return path.join('/');
}

export function turnIds(parts){
  const v=turnView(parts);
  if(!v||v.hand==='all')return [];
  return v.rows.map(r=>r.id).filter(Boolean);
}
