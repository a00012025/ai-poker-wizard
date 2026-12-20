import {turnCompare} from './turn-compare.js';
import {classes,handClass} from './hand-classes.js';

// A share link is always anchored at a real first decision. If its second
// seat is missing, the previous street and the first seat remain selectable.
export function turnView(parts=['turns']){
  if(!Array.isArray(parts)||parts[0]!=='turns'||![1,5,6].includes(parts.length))return null;
  const [,id,role='oop',axis='line',hand='all',combo='']=parts;
  if(!['oop','ip'].includes(role)||!['line','card'].includes(axis)||
    hand!=='all'&&!classes.includes(hand))return null;
  if(parts.length===6&&(!/^(?:[2-9TJQKA][shdc]){2}$/.test(combo)||
    handClass(combo)!==hand||combo.slice(0,2)===combo.slice(2)))return null;
  const result=turnCompare(id,role);
  if(!result||parts.length>1&&result.current.rootId!==id)return null;
  const {byRoute,byTurn}=result;
  return {...result,axis,hand,combo,rows:axis==='line'?byRoute:byTurn};
}

export function turnPath({current,axis,hand,combo}){
  const path=['turns',current.rootId,current.role,axis,hand];
  if(combo)path.push(combo);
  return path.join('/');
}

export function turnIds(parts){
  const v=turnView(parts);
  if(!v||v.hand==='all')return [];
  return v.rows.map(r=>r.id).filter(Boolean);
}
