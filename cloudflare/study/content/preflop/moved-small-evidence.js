import nodes from '../../data.js';
import {gap} from '../../frequency.js';
import {handClass} from '../../hand-classes.js';
import {rate} from '../../third-weights.js';
import {size} from '../core/rfi-evidence.js';
import {percent,versus} from '../core/defence-ranges.js';

export function spot(table,seat,code='R2'){
  const id='ft-'+table+'-'+seat+'-SB-'+code.replace('.','p');
  return {id,seat,code,open:nodes[id].parent};
}

export function lesson(slug,holding,spots,tags,body,extra=[]){
  const focus=handClass(holding);
  return {
    id:'moved-small-'+slug,focus,holding,
    tags:[...new Set(['翻前','Chip EV','非對稱碼量','SB','BB','小盲',focus,...spots.map(s=>s.seat),...tags])],
    nodeIds:[...new Set([...spots.map(s=>s.id),...spots.map(s=>s.open),...extra])],
    ...body,
  };
}

export const rows=(spots,names,read)=>()=>spots.flatMap((s,i)=>
  read(s,i).map(([k,v])=>[names[i]+(k?' · '+k:''),v]));
export const hands=(spots,names,holdings,read)=>rows(spots,names,s=>holdings.map(h=>[h,read(s,h)]));
export const jam=s=>nodes[s.id].actions.find(a=>a.jam&&a.code.startsWith('R')).code;
export const push=(s,h)=>rate(s.id,jam(s),h);
export const flat=(s,h)=>rate(s.id,'C',h);
export const raise=(s,h)=>rate(s.id,size(s.id),h);
export const gain=(s,h)=>gap(s.id,h,jam(s),'C');
export const bet=(s,h)=>gap(s.id,h,size(s.id),'C');
export const call=(s,h)=>gap(s.id,h,'C','F');
export const opening=s=>+(100*nodes[s.open].actions.find(a=>a.code===s.code).freq).toFixed(4);
export const range=(s,h)=>versus(s.open,h,s.code);
export const equity=(s,h)=>percent(range(s,h).eq);
export const blocked=(s,h)=>+(range(s,h).raw-range(s,h).weight).toFixed(2);
export const duel=(s,h,key)=>percent(range(s,h).kept.find(r=>r.name===key).eq);
export const left=(s,h,key)=>+(range(s,h).kept.find(r=>r.name===key)?.w??0).toFixed(2);

// Heads-up after BB releases the blind. The smaller stack sets the cap
// even when the SB must announce a larger shove to put BB all in.
export function alone(s){
  const cap=Math.min(nodes[s.id].depth,nodes[s.open].depth);
  return {cap,call:cap-.5,pot:2*cap+2};
}
export function price(s){
  const {call,pot}=alone(s);
  return percent(call/pot);
}
export function direct(s,h){
  const {call,pot}=alone(s);
  return +(range(s,h).eq*pot-call).toFixed(3);
}

// A fixed, illustrative call range, restricted to hands that actually open.
// The published SB EV also includes BB and the real opener's responses.
const tight=new Set(['AA','KK','QQ','JJ','AKs','AKo','AQs']);
export function example(s,h){
  const {call,pot}=alone(s);
  let mass=0,win=0;
  for(const t of range(s,h).kept)if(tight.has(t.name)){
    mass+=t.w;
    win+=t.w*t.eq;
  }
  if(!mass)throw Error('Missing comparison at '+s.id);
  const eq=win/mass;
  return {mass:+mass.toFixed(2),eq:percent(eq),result:+(eq*pot-call).toFixed(3)};
}
