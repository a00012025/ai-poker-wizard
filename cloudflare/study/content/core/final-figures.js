import nodes from '../../data.js';
import tables from '../../icm.json' with {type:'json'};
import {pair} from '../../pressure-pair.js';
import {opposition} from '../../opposition.js';
import {rate} from '../../third-weights.js';
import {gap} from '../../frequency.js';

export const ev=' GTOW EV',points=' 個百分點';
const round=x=>+x.toFixed(2);

export function pressure(id,h,v,key='rp'){
  const value=pair(tables.find(t=>t.id==='t'+id),h,v)[key];
  if(!Number.isFinite(value))throw Error('Missing pressure for '+[id,h,v].join('/'));
  return round(key==='rp'?100*value:value);
}

export function versus(id,hand,code,key='eq'){
  const group=opposition(nodes[id],hand).find(g=>g.code===code);
  if(!Number.isFinite(group?.[key]))throw Error('Missing opponent range '+[id,hand,code,key].join('/'));
  return round(100*group[key]);
}

export const frequencies=(id,code,hands)=>hands.map(h=>[h,rate(id,code,h)]);
export const edges=(id,code,hands,other='F')=>hands.map(h=>[h,gap(id,h,code,other)]);
export const openingMix=(chip,ft,allIn)=>[
  ['ChipEV 2bb',rate(chip,'R2')],['ChipEV 推',rate(chip,allIn)],
  ['決賽桌 2bb',rate(ft,'R2')],['決賽桌推',rate(ft,allIn)]
];
