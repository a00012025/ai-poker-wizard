import nodes from '../../data.js';
import tables from '../../icm.json' with {type:'json'};
import {seatOrder} from '../../notation.js';
import {opposition} from '../../opposition.js';
import {pair} from '../../pressure-pair.js';

export const points=' 個百分點',ev=' GTOW EV',combos=' 組';
export function opening(table,hero,villain,focus,metric,tags,nodeIds,focusByNode={}){
  const id='t'+table,actor=seatOrder[hero];
  return {
    focus,nodeIds,focusByNode,tags:['決賽桌','翻前','ICM','Chip EV',actor,focus,...tags],
    strategyStudy:['strategy',id,hero,villain,actor,focus,metric].join('/'),
    rotation:{id,hero,villain,metric:'rp'},
  };
}

export function premium(table,hero,villain){
  const {rp}=pair(tables.find(t=>t.id==='t'+table),hero,villain);
  if(!Number.isFinite(rp))throw Error('Missing risk premium '+[table,hero,villain]);
  return +(100*rp).toFixed(2);
}

export function versus(id,hero,action,key){
  const g=opposition(nodes[id],hero).find(a=>a.code===action);
  const value=g?.[key];
  if(!Number.isFinite(value))throw Error('Missing reply '+[id,hero,action,key]);
  return +((key==='weight'?1:100)*value).toFixed(2);
}
