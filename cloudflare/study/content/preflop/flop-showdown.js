import nodes from '../../data.js';
import {deck} from '../../board.js';
import {classes,classSize,handClass} from '../../hand-classes.js';
import {comboWeight} from '../../third-weights.js';
import {showdownRates} from '../../runout.js';
import {percent} from '../core/defence-ranges.js';

// A check-down illustration, not a postflop solution. The action belongs to
// the opponent. Their preflop reach is split evenly across suits before we
// remove the flop and the hero's cards. The folded seats are not modeled.
export function onFlop(id,action,board,hero,omit=[]){
  const n=nodes[id],index=n.actions.findIndex(a=>a.code===action);
  const hands=n.hands;
  if(n.street!=='preflop'||index<0||!n.mass||
    n.mass.some((v,i)=>v>0&&!hands[classes[i]]))throw Error('Incomplete preflop range '+id+' '+action);
  const weights=new Map();
  for(const [name,hand] of Object.entries(hands)){
    if(!omit.includes(name))weights.set(name,comboWeight(name,hand,index)/classSize(name));
  }
  const cards=deck.filter(c=>!board.includes(c)&&!hero.includes(c));
  const pairs=[],mass=[];
  for(let x=0;x<cards.length;x++)for(let y=0;y<x;y++){
    const combo=cards[x]+cards[y],w=weights.get(handClass(combo));
    if(w>0){pairs.push(combo);mass.push(w);}
  }
  if(!pairs.length)throw Error('No lawful matchup at '+id);
  const equity=showdownRates(board,hero,pairs);
  return percent(equity.reduce((s,e,i)=>s+mass[i]*e,0)/mass.reduce((s,w)=>s+w,0));
}
