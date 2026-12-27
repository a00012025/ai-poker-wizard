import nodes from '../../data.js';
import {gap} from '../../frequency.js';
import {handClass,handFrequency} from '../../hand-classes.js';
import {chart} from '../../lesson-chart.js';
import {actionKind} from '../../strategy-profile.js';
import {comboWeight} from '../../third-weights.js';
import {duels} from '../preflop/single-moved-evidence.js';
import {combos,ev} from '../final/seat-evidence.js';

export function lesson(key,holding,spots,tags,body){
  const focus=handClass(holding),nodeIds=spots.map(([id])=>id);
  return {id:'endgame-table-'+key,holding,focus,nodeIds,
    tags:[...new Set(['千人賽','翻前','PKO','賞金','最後三桌','最後兩桌',focus,...tags])],
    ...body};
}

// Calls marked all-in still belong to the call column. These pairs have at
// most one non-all-in raise each, though the amount can change between stages.
function action(n,kind){
  const matches=n.actions.filter(a=>actionKind(a)===kind);
  if(matches.length!==1)throw Error('Ambiguous endgame action '+[n.gametype,n.line[0],kind]);
  return matches[0];
}
function detail(id,h){
  const n=nodes[id],item=n.hands[h];
  if(!(item?.reach>0)||!n.actions.every((_,i)=>Number.isFinite(item.ev?.[i])&&Number.isFinite(item.freq?.[i])))
    throw Error('Missing endgame hand '+id+' '+h);
  return item;
}

export const frequency=kind=>({unit:'%',color:kind,read:(id,h)=>{
  const n=nodes[id],a=action(n,kind);
  if(!h)return +(100*a.freq).toFixed(4);
  const f=handFrequency(h,detail(id,h))[n.actions.indexOf(a)];
  return +(100*f).toFixed(2);
}});
export const margin=(kind,base='fold')=>({unit:ev,read:(id,h)=>{
  detail(id,h);
  return gap(id,h,action(nodes[id],kind).code,action(nodes[id],base).code);
}});
export const weight=kind=>({unit:combos,color:kind,read:(id,h)=>{
  const item=detail(id,h),n=nodes[id];
  const w=kind?comboWeight(h,item,n.actions.indexOf(action(n,kind))):item.reach;
  return +w.toFixed(4);
}});

export function view(title,paragraphs,label,spots,hands,metric,insight){
  const names=hands?hands.split(' '):[undefined];
  const rows=()=>spots.flatMap(([id,name])=>names.map(h=>[
    names.length>1?name+' '+h:name,metric.read(id,h),
  ]));
  return {title,paragraphs,chart:chart(label,rows,insight,metric.color,metric.unit,0)};
}

// Verify each side of the example, including the actual action of the
// opponent. Only pairwise equity is needed. Never rebuild a partial range.
export function matchup(title,paragraphs,label,[id],hands,[against],kind,others,insight){
  const rows=()=>{
    const hero=hands.split(' '),villain=others.split(' ');
    for(const h of hero)detail(id,h);
    const n=nodes[against],i=n.actions.indexOf(action(n,kind));
    for(const h of villain)if(!detail(against,h).freq[i])throw Error('Impossible matchup '+against+' '+h);
    return duels(hero,villain);
  };
  return {title,paragraphs,chart:chart(label,rows,insight,null,'%',0)};
}
