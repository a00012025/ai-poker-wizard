import nodes from '../../data.js';
import {planReplay} from '../../replay-motion.js';
import {percent} from '../core/defence-ranges.js';

// Symmetric stacks only. The chips already in front of a player are in pot,
// even if that player folds. Add only the balances explicitly called here.
export function price(id,...overcalls){
  const n=nodes[id],{seats,pot}=planReplay(n).steps.at(-1);
  const live=seats.filter(s=>!s.out),hero=live.find(s=>s.name===n.actor);
  if(!hero?.behind||live.some(s=>s.stack!==hero.stack)||!live.some(s=>!s.behind)||
    !n.actions.some(a=>a.code==='C'))throw Error('Expected an all-in call at '+id);
  let final=pot+hero.behind;
  const remaining=live.filter(s=>s!==hero&&s.behind>0);
  for(const name of overcalls){
    const seat=remaining.find(s=>s.name===name);
    if(!seat||overcalls.filter(s=>s===name).length!==1)throw Error('Invalid overcall at '+id+' by '+name);
    final+=seat.behind;
  }
  return percent(hero.behind/final);
}
