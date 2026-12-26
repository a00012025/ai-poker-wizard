// Five matched snapshots of one eight-handed table. Additional defences
// and price-specific branches have their own ids in the relevant lesson.
import nodes from '../../data.js';
import tables from '../../icm.json' with {type:'json'};
import {chart} from '../../lesson-chart.js';
import {pair} from '../../pressure-pair.js';
import {opposition,reconstructionWarning} from '../../opposition.js';

const roots={
  equal:['f7979','i25','t10237','t11594','i15'],
  near:['s17657','i25a','t10246','t11623','t11617'],
  far:['s17636','t9572','t9524','t11588','t11601'],
};
const stages=['Chip EV','剩 25%','剩 18%','剩 16%','剩 15.2%'];
export const five=(track,spot,chip)=>roots[track].map((root,i)=>i===0&&chip?chip:root+'-'+spot);

export function progression(label,ids,read,insight,color){
  return chart(label,()=>ids.map((id,i)=>[stages[i],read(id)]),insight,color);
}

export function premium(track,hero,villain,remaining=152){
  const table=tables.find(t=>t.track===track&&t.field===1000&&t.remaining===remaining);
  const {rp}=pair(table,hero,villain);
  return +(100*rp).toFixed(2);
}

// Only use this for a specified opponent action. Its conditional equity
// is not a pot-odds threshold, realized EV or the chance everyone folds.
export function opponentGroup(id,hand,action){
  const node=nodes[id];
  const groups=opposition(node,hand);
  const warning=reconstructionWarning(node,groups);
  if(warning)throw Error(id+' '+warning);
  return groups.find(g=>g.code===action);
}

export function against(id,hand,action,field='eq'){
  return +(100*opponentGroup(id,hand,action)[field]).toFixed(2);
}
