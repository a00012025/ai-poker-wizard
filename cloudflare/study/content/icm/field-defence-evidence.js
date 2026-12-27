import nodes from '../../data.js';
import tables from '../../icm.json' with {type:'json'};
import {pair} from '../../pressure-pair.js';
import {handClass} from '../../hand-classes.js';
import {gap} from '../../frequency.js';
import {rate} from '../../third-weights.js';
import {percent,versus} from '../core/defence-ranges.js';

export function facing(key,opener,hero='BB',shove=false){
  const id=hero==='BB'?'t'+key+'-BB-'+opener+(shove?'-jam':''):'od-'+key+'-'+opener+'-'+hero;
  const n=nodes[id],parent=n.parent;
  const table=tables.find(t=>t.id==='t'+key);
  const villain=n.positions.indexOf(opener);
  return {
    id,parent,opener,hero,table,left:table.remaining,
    preset:{track:table.track,remaining:table.remaining,hero:n.positions.indexOf(hero),villain},
    open:n.line[0].split('-')[villain],
    raise:n.actions.find(a=>!a.jam&&a.code.startsWith('R'))?.code,
    jam:n.actions.find(a=>a.jam&&a.code.startsWith('R'))?.code,
  };
}

export function defend(slug,holding,spots,tags,body){
  const focus=handClass(holding);
  return {
    id:'field-defence-'+slug,holding,focus,pressurePreset:spots[0].preset,
    nodeIds:[...new Set(spots.flatMap(s=>[s.id,s.parent]))],
    tags:[...new Set(['翻前','ICM','防守',focus,...spots.flatMap(s=>[s.opener,s.hero]),...tags])],
    ...body,
  };
}

export const opening=(s,h)=>rate(s.parent,s.open,h);
export const range=(s,h)=>versus(s.parent,h,s.open);
export const equity=(s,h)=>percent(range(s,h).eq);
export const fold=(s,h)=>rate(s.id,'F',h);
export const flat=(s,h)=>rate(s.id,'C',h);
export const raise=(s,h)=>rate(s.id,s.raise,h);
export const push=(s,h)=>rate(s.id,s.jam,h);
export const callValue=(s,h)=>gap(s.id,h,'C','F');
export const raiseEdge=(s,h)=>gap(s.id,h,s.raise,'C');
export const jamEdge=(s,h)=>gap(s.id,h,s.jam,'C');
export const cost=s=>percent(pair(s.table,s.preset.hero,s.preset.villain).rp);

export function rows(spots,hands,read){
  const keys=['left','opener','hero'].filter(k=>spots.some(s=>s[k]!==spots[0][k]));
  return spots.flatMap(s=>(hands.length?hands:[undefined]).map(h=>{
    const parts=keys.map(k=>k==='left'?s[k]+' 人':s[k]);
    if(hands.length>1||!parts.length)parts.push(h);
    return [parts.join(' '),read(s,h)];
  }));
}
