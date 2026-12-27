import nodes from '../../data.js';
import {handClass} from '../../hand-classes.js';
import {rate} from '../../third-weights.js';
import {gap,handCombos} from '../../frequency.js';
export {step,ev} from './field-follow-evidence.js';

const series={100:['t3280','k3254'],30:['t3316','k3185'],20:['t3295','k3226']};
export const pair=(depth,...spots)=>spots.flatMap(s=>series[depth].map(t=>t+'-'+s));
export const regular=(depth,...spots)=>spots.map(s=>series[depth][0]+'-'+s);
export const knockout=(depth,...spots)=>spots.map(s=>series[depth][1]+'-'+s);

// Keep table-wide frequencies separate from action frequencies for a single hand.
// Group a non-all-in raise by its actual size, including CO's distinct opening.
const size=id=>nodes[id].actions.find(a=>a.code.startsWith('R')&&!a.jam).code;
const action=(id,code)=>code==='raise'?size(id):code;
export const freq=(code,h)=>(id)=>rate(id,action(id,code),h);
export const delta=(code,h,other='F')=>id=>gap(id,h,action(id,code),action(id,other));
export const mass=(code,h)=>id=>handCombos(id,h,action(id,code));
const format=id=>nodes[id].mode==='PKO'?'PKO':'一般';
export function lines(ids,read,labels){
  return ()=>ids.map((id,i)=>{
    const seat=id.split('-').at(-1);
    return [labels?.[i]??(ids.length>2?seat+' ':'')+format(id),read(id)];
  });
}
export function lesson(key,holding,ids,tags,body){
  const focus=handClass(holding),n=nodes[ids[0]];
  const {metric='raise',study=ids.find(id=>nodes[id].mode==='PKO'),...copy}=body;
  return {
    id:'compact-field-'+key,holding,focus,nodeIds:ids,
    tags:['翻前','ICM',...(study?['PKO']:[]),'200 人賽','對稱碼量',n.stacks[0]+'bb',
      n.stage==='START'?'開賽':'剩 33 人',focus,...tags],
    ...(study?{bountyStudy:{id:study,hand:focus,metric}}:{}),
    ...copy,
  };
}
