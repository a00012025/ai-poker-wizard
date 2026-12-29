import {seriesByKey} from '../../catalog.js';
import nodes from '../../data.js';
import {handFrequency} from '../../hand-classes.js';
import {comparison} from '../../lesson-comparison.js';
import {chart} from '../../lesson-chart.js';
import {rowLinks} from '../range-links.js';
import {pct} from '../../frequency.js';

// Resolve each source once. A retained ID can also be the first case in its series.
export function unit(id,lessons){
  return lessons.map(l=>{
    const sources=l.sources.split(/\s+/).filter(Boolean).flatMap(key=>
      key.startsWith('@')?seriesByKey.get(key.slice(1)).list.map(x=>x.id):key);
    return {...l,unit:id,sources:sources.filter(key=>key!==l.id)};
  });
}

export {range as grid,exhibit as figure} from '../review-tools.js';

// Each column may be a different caller, or the same caller after a different action.
export function callTable(label,columns,choices,note,options){
  const table=comparison(label,columns,()=>choices.map(([name,ids,hand=name])=>
    [name,ids.map(id=>pct(id,a=>a.code==='C',hand)/100),'call']),note,options);
  table.cellLinks=choices.map(([name,ids,hand=name])=>rowLinks(ids.map(id=>[id,hand])));
  return table;
}

// A row always represents the distribution conditioned on one decision, never on a random deal.
export function distribution(label,choices,columns,note,after=0){
  const names=Object.keys(columns);
  const types=Object.values(columns);
  const matches=(a,t)=>t==='raise'?a.code.startsWith('R')&&!a.jam:t==='jam'?a.jam&&a.code.startsWith('R'):
    a.code===({fold:'F',call:'C',check:'X'}[t]??t);
  const read=()=>Object.entries(choices).map(([name,source])=>{
    const [id,hand]=Array.isArray(source)?source:[source];
    const n=nodes[id];
    const probs=hand?handFrequency(hand,n.hands[hand]):n.actions.map(a=>a.freq);
    return [name,types.map(t=>n.actions.reduce((s,a,i)=>s+(matches(a,t)?probs[i]:0),0))];
  });
  const table=comparison(label,['',...names],read,note,{columnColors:types,after});
  table.links=rowLinks(choices);
  return table;
}

export function gains(label,choices,note,after=0){
  const plot=chart(label,()=>Object.entries(choices).map(([name,[id,hand,action,base='F']])=>{
    const n=nodes[id],ev=n.hands[hand].ev;
    const value=code=>ev[n.actions.findIndex(a=>a.code===code)];
    return [name,+(value(action)-value(base)).toFixed(5)];
  }),note,null,'bb',after);
  plot.links=rowLinks(choices);
  return plot;
}
