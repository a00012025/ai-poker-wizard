// All copied charts retain their original solver-backed calculation, but each
// caption and placement belongs to its new argument.
import {articleById,seriesByKey} from '../../catalog.js';
import {chart} from '../../lesson-chart.js';
import {comparison} from '../../lesson-comparison.js';
import {jointDeal} from '../../deal-mass.js';
import nodes from '../../data.js';

export function evidence(id,index,label,note,after=0){
  const {chart:original}=articleById.get(id).lesson.sections[index];
  return chart(label,()=>original.rows,note,original.colors,original.unit,after);
}

export function others(first){
  const {list}=seriesByKey.get(first);
  return list.filter(l=>l.id!==first).map(l=>l.id);
}

// Use the solver's own action mix, not the joint-deal weights for both seats.
export function sizeTable(label,ids,rows,columns,actions,note,after=0){
  return comparison(label,['',...columns],()=>ids.map((id,i)=>{
    const n=nodes[id];
    const mix=actions.map((code,j)=>{
      const key=Array.isArray(code)?code[i]:code;
      if(key==='bet')return 1-n.actions.find(a=>a.code==='X').freq;
      const action=n.actions.find(a=>a.code===key);
      if(!action)throw Error('Unknown sizing '+id+' '+columns[j]);
      return action.freq;
    });
    return [rows[i],mix];
  }),note,{after,columnColors:actions.map(action=>(
    action==='X'?'check':action==='C'?'call':action==='F'?'fold':action==='RAI'?'jam':'raise'
  ))});
}

// Here the opponent also needs a legal hand. Probability of holding 80%+
// equity differs from the solver's raw strategy frequency above.
export function strongShare(id,position,cutoff=.8){
  return jointDeal(id).find(p=>p.pos===position).rows
    .reduce((sum,r)=>sum+(r.equity>=cutoff?r.p:0),0);
}
