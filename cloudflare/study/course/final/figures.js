import {articleById} from '../../catalog.js';
import {comparison} from '../../lesson-comparison.js';
import {chart} from '../../lesson-chart.js';
import nodes from '../../data.js';
import {handFrequency} from '../../hand-classes.js';

// Keep the original calculation (including any blocker or split-pot model)
// while identifying the two sides of the comparison in this chapter.
export function exhibit(article,section,label,insight,{names,after=0}={}){
  const source=articleById.get(article).lesson.sections[section].chart;
  return chart(label,()=>{
    if(!names)return source.rows;
    if(names.length!==source.rows.length)throw Error('Final table labels '+article+' '+section);
    return source.rows.map(([,value],i)=>[names[i],value]);
  },insight,source.colors,source.unit,after);
}

// Pair each selector with its label at the call site to preserve point order.
export function matrix(label,hand,choices,after=0){
  return {label,hand,labels:choices.map(([name])=>name),ids:choices.map(([,id])=>id),after};
}

// Distinguish the solver's effective all-in from another legal raise.
// One table can offer two raises with chips behind, another only one.
const actions={
  fold:a=>a.code==='F',call:a=>a.code==='C'||a.code==='X',
  raise:a=>a.code.startsWith('R')&&!a.jam&&a.code!=='RAI',
  jam:a=>a.code.startsWith('R')&&(a.jam||a.code==='RAI')
};

export function distribution(label,choices,columns,insight,after=0){
  return comparison(label,['情境',...columns.map(([name])=>name)],()=>choices.map(([name,id,hand])=>{
    const node=nodes[id];
    const mix=hand?handFrequency(hand,node.hands[hand]):node.actions.map(a=>a.freq);
    const values=columns.map(([,action])=>node.actions.reduce((p,a,i)=>actions[action](a)?p+mix[i]:p,0));
    return [name,values];
  }),insight,{after,columnColors:columns.map(([,key])=>key)});
}
