import nodes from '../../data.js';
import {pct} from '../../frequency.js';
import {actionOverlap} from '../../action-overlap.js';
import {seatOrder} from '../../notation.js';
import {premium} from '../final/seat-evidence.js';
import {lesson,enter} from '../final/prize-open-evidence.js';
import {handClass} from '../../hand-classes.js';

export function deal(key,holding,pairs,copy){
  return lesson(key,handClass(holding),pairs,{id:'final-open-'+key,holding,...copy});
}

// A raise one blind short can appear next to both the minimum raise and a shove.
export const size=code=>(id,hand)=>{
  if(!nodes[id].actions.some(a=>a.code===code))throw Error('Unavailable opening price '+id+' '+code);
  return pct(id,a=>a.code===code,hand);
};
export const across=(pairs,labels,hand,read=enter)=>()=>pairs.map(([,id],i)=>[labels[i],read(id,hand)]);
export const among=(pairs,labels,hands,read=enter)=>()=>hands.flatMap(h=>
  pairs.map(([,id],i)=>[labels[i]+' '+h,read(id,h)]));
export const shift=(pairs,labels)=>()=>pairs.flatMap(([a,b],i)=>{
  const {lost,added}=actionOverlap(nodes[a],nodes[b],'open');
  return [[labels[i]+' 多開',+added.toFixed(2)],[labels[i]+' 少開',+lost.toFixed(2)]];
});

// The ordinary FT counterpart has a pairwise risk premium. Never impute it to PKO.
export function risk([ordinary],opponent){
  const hero=seatOrder.indexOf(nodes[ordinary].actor),villain=seatOrder.indexOf(opponent);
  if(villain<=hero)throw Error('Expected a live seat after the opener');
  return premium(+ordinary.slice(1,6),hero,villain);
}
export function compare([from,to],hand,title,paragraphs){
  return {title,openingOverlap:{from,to,hand},paragraphs};
}
