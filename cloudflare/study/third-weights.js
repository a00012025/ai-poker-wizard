import nodes from './data.js';
import {handFrequency} from './hand-classes.js';

export function rate(id,code,hand){
  const n=nodes[id],i=n.actions.findIndex(a=>a.code===code);
  const frequency=hand?handFrequency(hand,n.hands[hand])[i]:n.actions[i].freq;
  return +(100*frequency).toFixed(2);
}

// A group can contain dozens of partial combinations. Round only its total.
export function comboWeight(hand,detail,index){
  return detail.reach*handFrequency(hand,detail)[index];
}
