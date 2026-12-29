import {articleById,seriesByKey} from '../../catalog.js';
import nodes from '../../data.js';
import {handClass,handFrequency} from '../../hand-classes.js';
import {chart} from '../../lesson-chart.js';
import {comparison} from '../../lesson-comparison.js';
import {combinations} from '../../content/preflop/field-squeeze-evidence.js';
import {versus} from '../../content/core/defence-ranges.js';

export const stages=['Chip EV','25%','18%','16%','15.2%'];
export const edge=['16%','15.2%'];
export const bubble=['Chip EV','15.2%'];
export const equal=['f7979','i25','t10237','t11594','i15'];
export const mixed=['s17657','i25a','t10246','t11623','t11617'];
export const short=['s17636','t9572','t9524','t11588','t11601'];
export const line=(fields,spot)=>fields.map(t=>t+'-'+spot);

export function lesson(unit,id,sources,start,holding,content){
  const all=sources.flatMap(key=>key.startsWith('@')
    ?seriesByKey.get(key.slice(1)).list.map(l=>l.id):[key]);
  const nodeIds=[...new Set([start,...(content.evidence??[]),...content.sections.flatMap(s=>s.range?.ids??[])])];
  const {evidence,...article}=content;
  return {id,unit,sources:all.filter(key=>key!==id),nodeIds,holding,focus:handClass(holding),...article};
}

export function range(label,ids,labels,hand,after=0){
  return {label,ids,labels,hand,after};
}

// A call with the last chip may be flagged as all-in. It never counts as a shove.
const actions={
  fold:a=>a.code==='F',
  call:a=>a.code==='C',
  check:a=>a.code==='X',
  raise:a=>a.code.startsWith('R')&&!a.jam,
  minraise:a=>a.code==='R2'&&!a.jam,
  jam:a=>a.code.startsWith('R')&&a.jam,
  play:a=>a.code!=='F',
};
const color={play:'call',check:'call',minraise:'raise'};
export function share(id,kind,hand){
  const n=nodes[id];
  const freq=hand?handFrequency(hand,n.hands[hand]):undefined;
  if(hand&&!freq)throw Error('No hand at '+id+' '+hand);
  return n.actions.reduce((s,a,i)=>actions[kind](a)?s+(freq?freq[i]:a.freq):s,0);
}

export function actionsTable(label,ids,labels,choices,note,after=0){
  return comparison(label,['行動',...labels],()=>choices.map(([name,kind])=>
    [name,ids.map(id=>share(id,kind)),color[kind]??kind]),note,{after,baseline:labels===stages});
}

export function handsTable(label,ids,labels,hands,kind,note,after=0){
  return comparison(label,['手牌',...labels],()=>hands.map(h=>
    [h,ids.map(id=>share(id,kind,h)),color[kind]??kind]),note,{after,baseline:labels===stages});
}

// One column per possible reply. Earlier actions are already reflected in the respondent's reach.
export function replyCounts(label,hero,hands,columns,note,after=0){
  return comparison(label,['手牌',...columns.map(([name])=>name)],()=>hands.map(h=>
    [h,columns.map(([,id,code])=>combinations(id,code,[h],hero))]),
    note,{after,unit:'組',columnColors:columns.map(([,id,code])=>{
      if(code==='C')return 'call';
      if(code==='F')return 'fold';
      return nodes[id].actions.find(a=>a.code===code).jam?'jam':'raise';
    })});
}

export function callGroups(label,hero,axis,rows,groups,note,after=0){
  return comparison(label,[axis,...groups.map(([name])=>name),'全部跟注'],()=>rows.map(([name,id])=>{
    const {kept,weight}=versus(id,hero,'C');
    const counts=groups.map(([,hands])=>kept.reduce((sum,x)=>sum+(hands.includes(x.name)?x.w:0),0));
    return [name,[...counts,weight],'call'];
  }),note,{unit:'組',after});
}

// Retain the calculation behind a reviewed example when moving it into a new comparison.
export function evidence(id,index,label,note,after=0){
  const plot=articleById.get(id).lesson.sections[index].chart;
  return chart(label,()=>plot.rows,note,plot.colors,plot.unit,after);
}
