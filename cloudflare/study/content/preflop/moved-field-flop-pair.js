import {versus} from '../core/defence-ranges.js';

// Condition on both players' holdings. No inference about cards folded before this action.
export const hitByBlocked=[1-45*44/(48*47),3/48,0];

export function hitOnFlop(id,pair,action){
  const {weight,kept}=versus(id,pair,action);
  return kept.reduce((sum,{name,w})=>{
    const blocked=name===pair?2:name.includes(pair[0])?1:0;
    return sum+w*hitByBlocked[blocked];
  },0)/weight;
}
