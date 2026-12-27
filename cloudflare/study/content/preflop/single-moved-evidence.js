import nodes from '../../data.js';
import {classes,handClass} from '../../hand-classes.js';
import showdown from '../../showdown.json' with {type:'json'};
import {gap} from '../../frequency.js';
import {comboWeight,rate} from '../../third-weights.js';
import {showdownRates} from '../../runout.js';
import {percent} from '../core/defence-ranges.js';

export function seat(table,actor,label){
  const id='f'+table+'-'+actor;
  const n=nodes[id],at=n.positions.indexOf(actor),depth=n.stacks[at];
  const jam=n.actions.find(a=>a.jam).code;
  const small=n.actions.find(a=>a.code.startsWith('R')&&!a.jam)?.code;
  const cap=Math.min(depth,Math.max(...n.stacks.slice(at+1)));
  return {id,actor,depth,cap,jam,small,label:label||actor+' '+depth+'bb'};
}

export const push=(s,h)=>gap(s.id,h,s.jam,'F');
export const raise=(s,h)=>gap(s.id,h,s.small,'F');
export const extra=(s,h)=>gap(s.id,h,s.jam,s.small);
export const jamRate=(s,h)=>rate(s.id,s.jam,h);
export const raiseRate=(s,h)=>rate(s.id,s.small,h);

export function duels(hands,opponents){
  return hands.flatMap(h=>opponents.map(v=>[
    h+' 對 '+v,showdown.matrix[classes.indexOf(h)][classes.indexOf(v)]/100,
  ]));
}

// Compare the same unopened deals, before giving any player specific cards.
// Net change alone hides classes that enter as others leave.
export function exchanged(a,b){
  const [left,right]=[a,b].map(s=>{
    const n=nodes[s.id],i=n.actions.findIndex(x=>x.code===s.small);
    return h=>comboWeight(h,n.hands[h],i);
  });
  let removed=0,added=0;
  for(const h of classes){
    const diff=right(h)-left(h);
    if(diff>0)added+=diff;
    else removed-=diff;
  }
  return [['減少的組合',+removed.toFixed(2)],['增加的組合',+added.toFixed(2)]];
}

// The two hands in each column are alternative holdings, not a multiway pot.
export function flop(board,hands,opponents){
  const cards=opponents.map(([,cards])=>cards);
  return hands.flatMap(([label,hero])=>{
    const shares=showdownRates(board,hero,cards);
    return opponents.map(([other],i)=>[label+' 對 '+other,percent(shares[i])]);
  });
}

export function compare(spots,hands,read){
  if(!hands.length)return spots.map(s=>[s.label,read(s)]);
  return spots.flatMap(s=>hands.map(h=>{
    const label=spots.length===1?h:hands.length===1?s.label:s.label+' '+h;
    return [label,read(s,h)];
  }));
}

export function moved(key,holding,spots,tags,body){
  const focus=handClass(holding);
  return {
    id:'single-moved-'+key,focus,holding,
    tags:[...new Set(['翻前','Chip EV','Single Size','非對稱碼量',focus,
      ...spots.map(s=>s.actor),...tags])],
    nodeIds:[...new Set(spots.map(s=>s.id))],...body,
  };
}
