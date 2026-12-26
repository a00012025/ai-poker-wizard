import nodes from '../../data.js';
import {dealLesson} from '../../lesson-study.js';
import {equity,pct,round} from '../turn/seated-evidence.js';

export const before=id=>nodes[id].parent;
export const eq=(id,h)=>pct(equity(id,h));

// Only for the first bet of a heads-up street. A check-raise requires
// subtracting chips already paid and is handled separately in the lesson.
export function calling(id,h){
  const pot=nodes[before(id)].pot,paid=nodes[id].pot-pot;
  if(!/^(X-)?R[^-]+$/.test(nodes[id].line[1]))throw Error('Expected an opening bet '+id);
  const final=pot+2*paid;
  return {paid,final,needed:pct(paid/final),checkdown:round(equity(id,h)*final-paid,3)};
}

export function priced(slug,hero,[id,...others],{tags,extra=[],...text}){
  const ids=[id,...others],parents=ids.map(before);
  const seats=[...new Set([...ids,...parents].map(k=>nodes[k].actor))];
  const refs=[...new Set([...others,...parents,...extra])].filter(k=>k!==id);
  return dealLesson(id,hero,refs,{id:'priced-four-'+slug,holding:hero,
    tags:['80bb','Chip EV','4bet','翻牌',...seats,...tags],...text});
}
