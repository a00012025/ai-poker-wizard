import nodes from '../../data.js';
import {pct,handEV,gap} from '../../frequency.js';
import {handFrequency} from '../../hand-classes.js';

export const tags=['翻前','Chip EV','非對稱'];

function actionIndex(id,code){
  const i=nodes[id].actions.findIndex(a=>a.code===code);
  if(i<0)throw new Error('Unavailable action '+id+' '+code);
  return i;
}

export function rate(id,code,hand){
  const action=nodes[id].actions[actionIndex(id,code)];
  return pct(id,a=>a.code===action.code,hand);
}

export const value=(id,hand,code)=>+handEV(id,hand,code).toFixed(3);
export const delta=(id,hand,code,other)=>+gap(id,hand,code,other).toFixed(3);

// Composition of an action before conditioning on the next player's cards.
// Use unrounded reach here, including fractional combinations from earlier splits.
export function share(id,code,include){
  const i=actionIndex(id,code);
  let numerator=0,denominator=0;
  for(const [name,detail] of Object.entries(nodes[id].hands)){
    if(!detail.reach)continue;
    const combos=detail.reach*handFrequency(name,detail)[i];
    denominator+=combos;
    if(include(name))numerator+=combos;
  }
  if(!denominator)throw new Error('Empty action range '+id+' '+code);
  return +(100*numerator/denominator).toFixed(1);
}
