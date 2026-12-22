import nodes from '../../data.js';
import {jointDeal} from '../../deal-mass.js';
import {legalReplies} from '../../reply-weights.js';
import {showdownRates} from '../../runout.js';

// The opponent jammed first on the flop. Group contributions must use
// the whole legal range as denominator, recalculated for each caller.
export function callDifference(id,before,after,labels,group){
  const {actor,parent,pot,board,line}=nodes[id];
  if(board.length!==6||line[1]!=='RAI')throw Error('Expected an opening flop shove '+id);
  const call=pot-nodes[parent].pot,final=pot+call;
  const opponent=jointDeal(id).find(p=>p.pos!==actor);
  function contributions(hand){
    const rows=legalReplies(hand,opponent.rows);
    const equity=showdownRates(board,hand,rows.map(r=>r.combo));
    const net=labels.map(()=>0);
    let mass=0;
    for(const [i,{reach,key}] of rows.entries()){
      net[group(key)]+=reach*(final*equity[i]-call);
      mass+=reach;
    }
    return net.map(value=>value/mass);
  }
  const a=contributions(before),b=contributions(after);
  return labels.map((label,i)=>[label,+(b[i]-a[i]).toFixed(3)]);
}
