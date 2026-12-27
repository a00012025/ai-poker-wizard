import nodes from '../../data.js';
import tables from '../../icm.json' with {type:'json'};
import {gap} from '../../frequency.js';
import {handClass} from '../../hand-classes.js';
import {rate} from '../../third-weights.js';
import {equityWithout,percent,shareOf,versus} from '../core/defence-ranges.js';

export const ev=' GTOW EV',count=' 組';

// A blind can fold between the last raise and the decision to call.
// Trace to the raiser rather than treating that fold as the opponent's range.
export function decisions(ids){
  const rows=ids.map(id=>{
    const n=nodes[id],line=n.line[0].split('-');
    const at=line.findLastIndex(a=>a.startsWith('R'));
    let before=n.parent;
    while(nodes[before].line[0].split('-').filter(Boolean).length>at)before=nodes[before].parent;
    const action=line[at];
    if(!nodes[before].actions.some(a=>a.code===action&&a.freq>0))throw Error('Missing raise '+id);
    const t=tables.find(t=>t.stage===n.stage&&String(t.stacks)===String(n.stacks));
    if(!t)throw Error('Missing stage '+id);
    return {id,n,before,action,t,seat:n.actor};
  });
  const varies=rows.some(x=>x.seat!==rows[0].seat);
  return rows.map(x=>({...x,label:x.t.remaining+' 人'+(varies?' '+x.seat:'')}));
}

export function reply(slug,holding,group,tags,body){
  const focus=handClass(holding),{n,t,before}=group[0];
  const {refs=[],...text}=body;
  const hero=n.positions.indexOf(n.actor),villain=n.positions.indexOf(nodes[before].actor);
  return {id:'field-return-'+slug,holding,focus,tags:['翻前','ICM',focus,...tags],
    nodeIds:[...new Set([...group.map(x=>x.id),...group.map(x=>x.before),...refs])],
    pressurePreset:{track:t.track,remaining:t.remaining,hero,villain},...text};
}

export const across=(group,read)=>group.map(x=>[x.label,read(x)]);
export const compare=(group,hands,read)=>group.flatMap(x=>hands.map(h=>[x.label+' '+h,read(x,h)]));
export const reach=(x,h)=>+x.n.hands[h].reach.toFixed(2);
export const frequency=(x,h)=>rate(x.before,x.action,h);
export const call=(x,h)=>rate(x.id,'C',h);
export const gain=(x,h)=>gap(x.id,h,'C','F');
export const equity=(x,h)=>percent(versus(x.before,h,x.action).eq);
export const portion=(x,h,hands)=>shareOf(versus(x.before,h,x.action),hands);
export const without=(x,h,hands)=>equityWithout(versus(x.before,h,x.action),hands);
