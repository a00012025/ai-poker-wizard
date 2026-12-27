import nodes from '../../data.js';
import {gap} from '../../frequency.js';
import {handClass} from '../../hand-classes.js';
import {pairIds} from '../../preflop-index.js';
import {versus} from '../core/defence-ranges.js';
import {allInEquity} from './reraise-experiments.js';

// The closing decision follows the opener's 4bet. A non-all-in 4bet
// still leaves future betting, so it must not use the all-in threshold.
export function face(depth,open,seat,four='RAI'){
  const id=pairIds(depth,open,seat,four==='RAI'?'4jam':'4')
    .find(i=>nodes[i].line[0].split('-').at(-1)===four);
  const reply=nodes[id].parent;
  const raise=nodes[reply].line[0].split('-').filter(c=>c.startsWith('R'))[1];
  return {id,open,seat,depth,four,raise,reply,prior:nodes[reply].parent};
}

export const edge=(t,h)=>gap(t.id,h,'C','F');
export function price(t,h){
  if(t.four!=='RAI')throw Error('Not a closed all-in '+t.id);
  return allInEquity(t.id,h,2);
}
export const reach=(t,h)=>nodes[t.id].hands[h].reach;
export function mass(t,h,classes){
  const {kept}=versus(t.reply,h,t.four);
  return +kept.filter(r=>classes.includes(r.name)).reduce((s,r)=>s+r.w,0).toFixed(3);
}
export const highAces=['AKo','AKs','AQo','AQs','AJo','AJs','ATo','ATs'];
export const lowPairs=['88','77','66','55','44','33','22'];

export function rows(tables,read){
  const vary=k=>tables.some(t=>t[k]!==tables[0][k]);
  const depth=vary('depth'),opener=vary('open'),actor=vary('seat'),size=vary('four');
  return tables.map(t=>{
    const label=[depth&&t.depth+'bb',opener&&t.open+' 開',actor&&t.seat+' 防守',
      size&&(t.four==='RAI'?'全下':t.four.slice(1)+'bb')].filter(Boolean);
    return [label.join(' '),read(t)];
  });
}

export function lesson(slug,holding,tables,tags,body){
  const focus=handClass(holding);
  return {
    id:'last-price-'+slug,holding,focus,
    tags:[...new Set(['翻前','Chip EV','4bet',focus,...tables.flatMap(t=>[t.depth+'bb',t.open,t.seat]),...tags])],
    nodeIds:tables.map(t=>t.id),
    ...body,
  };
}
