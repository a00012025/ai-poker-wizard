import nodes from '../../data.js';
import {handClass} from '../../hand-classes.js';
import {rate} from '../../third-weights.js';
import {gap} from '../../frequency.js';
import {tables} from './squeeze-small-evidence.js';
import {withSqueezeStudy} from './field-squeeze-evidence.js';

export function spots(ids){
  const entries=tables(ids).map(t=>({...t,third:nodes[t.id].actor}));
  const varies=k=>entries.some(t=>t[k]!==entries[0][k]);
  return entries.map(t=>({...t,label:[
    varies('depth')&&t.depth+'bb',varies('open')&&t.open+' 開',
    varies('flat')&&t.flat+' 跟',varies('third')&&('你在 '+t.third),
  ].filter(Boolean).join(' ')}));
}

export function fieldLesson(slug,holding,group,keywords,body){
  const focus=handClass(holding),depths=new Set(group.map(t=>t.depth+'bb'));
  return withSqueezeStudy({
    id:'squeeze-deep-field-'+slug,focus,holding,nodeIds:group.map(t=>t.id),
    tags:['翻前','Chip EV','擠壓','squeeze',...depths,focus,...keywords],...body
  });
}

export const byTable=(group,read)=>group.map(t=>[t.label,read(t)]);
export const frequency=(group,hand,action)=>byTable(group,t=>rate(t.id,action??t.raise,hand));
export const gain=(group,hand,base='F',action)=>byTable(group,t=>gap(t.id,hand,action??t.raise,base));
