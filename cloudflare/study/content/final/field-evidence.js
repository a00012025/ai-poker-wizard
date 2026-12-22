import nodes from '../../data.js';
import {actionOverlap} from '../../action-overlap.js';
import {jointFolds} from '../preflop/joint-folds.js';

const round=x=>+x.toFixed(2);

// Each pair is ordered SB, BB after the SB folds. Keep the two fields'
// legal opening sizes separate when estimating uncontested wins.
export const btn200=[2,10,15].map(size=>['SB','BB'].map(seat=>'ft-18776-BTN-'+seat+'-R'+size));
export const btn1000=[
  ['ft-17468-BTN-SB-R2','t17468-BB-BTN'],
  ['ft-17468-BTN-SB-R15','t17468-BB-BTN-jam'],
];
export function bothFold([sb,bb],cards){
  return round(100*jointFolds(sb,bb,cards));
}

// Both first-in ranges start at 1,326 combinations. Comparing folds keeps
// a hand that simply changes sizes on the inside of the opening range.
export function openingChanges(before,after){
  const {added,lost}=actionOverlap(nodes[before],nodes[after],'fold');
  return [['退出開池',round(added)],['加入開池',round(lost)]];
}

export function changesByHand(before,after,kind,hands){
  const {rows}=actionOverlap(nodes[before],nodes[after],kind);
  return hands.map(hand=>{
    const r=rows.find(h=>h.hand===hand);
    return [hand,round(r.after-r.before)];
  });
}
