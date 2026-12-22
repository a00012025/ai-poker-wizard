import nodes from '../../data.js';
import {actionOverlap} from '../../action-overlap.js';

const round=x=>+x.toFixed(2);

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
