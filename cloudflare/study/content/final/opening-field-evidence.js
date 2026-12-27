import nodes from '../../data.js';
import {seatOrder} from '../../notation.js';
import {handClass} from '../../hand-classes.js';
import {actionShares} from '../../strategy-profile.js';
import {gap} from '../../frequency.js';
import {premium,points,ev} from './seat-evidence.js';
import {chart,afterSetup} from '../../lesson-chart.js';

const table=id=>+id.match(/\d+/)[0];
const actor=id=>seatOrder.indexOf(nodes[id].actor);

export function opener(slug,holding,tables,tags,body,villain='BB'){
  const focus=handClass(holding),first=tables[0][0],hero=actor(first);
  const nodeIds=[...new Set([...tables.map(t=>t[0]),...tables.map(t=>t[1]).filter(Boolean)])];
  return {
    id:'opening-field-'+slug,focus,holding,nodeIds,
    tags:[...new Set(['決賽桌','一般賽','ICM','翻前','開池',focus,...tables.map(([id])=>nodes[id].actor),...tags])],
    rotation:{id:'t'+table(first),hero,villain:seatOrder.indexOf(villain),metric:'rp'},
    ...body,
  };
}

// Each row uses the same seat and stacks for ICM and Chip EV. Separate the
// action frequency from its EV: the highest non-fold EV includes every size.
function value(id,h,kind){
  const n=nodes[id];
  if(kind==='ev')return Math.max(...n.actions.filter(a=>a.code!=='F').map(a=>gap(id,h,a.code,'F')));
  const f=actionShares(n,h);
  return +(100*(kind==='enter'?1-f.fold:f[kind])).toFixed(2);
}

export function series(tables,hands,kind='enter',chip=false){
  const list=hands?hands.split(' '):[undefined];
  const seen=new Set();
  return tables.flatMap(([source,ref,label,marker])=>{
    const id=chip?ref:source;
    if(!id||seen.has(id))return [];
    seen.add(id);
    if(kind==='risk'||kind==='reverse'){
      const stack=i=>seatOrder[i]+' '+nodes[id].stacks[i]+'bb';
      const extra=marker?'，'+stack(seatOrder.indexOf(marker)):'';
      return list.map(other=>{
        const opening=actor(id),opponent=seatOrder.indexOf(other);
        const [a,b]=kind==='risk'?[opening,opponent]:[opponent,opening];
        return [stack(a)+' 對 '+stack(b)+extra,premium(table(id),a,b)];
      });
    }
    const name=chip?label.replace(/^(千人|200人) /,''):label;
    return list.map(h=>[list.length>1?name+' '+h:name,value(id,h,kind)]);
  });
}

export function panel(title,paragraphs,label,rows,insight,style='raise'){
  const unit=style==='ev'?ev:style==='risk'?points:'%';
  const colors=unit==='%'?style:null;
  return {title,paragraphs,chart:chart(label,rows,insight,colors,unit,afterSetup(paragraphs))};
}
