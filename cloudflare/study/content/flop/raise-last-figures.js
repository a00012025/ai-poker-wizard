import nodes from '../../data.js';
import {handClass} from '../../hand-classes.js';
import {replyEquity} from '../../reply-equity.js';
import {planReplay} from '../../replay-motion.js';
import {showdownRates} from '../../runout.js';
import {mass,pct,range,round} from '../turn/seated-evidence.js';

function path(bet,raise){
  const raised=bet+'-vs-R'+raise;
  return {bet,raised,all:raised+'-vs-RAI'};
}

export const ace=path('f80-lj-sb-Ad6s2h-B','22p8');
export const low=path('f80-lj-sb-7d6c5c-B','22p8');
export const hijack=path('hj3-7d6c5c-X-vs-R3p8','16p3');
export const cutoff=path('f80-co-btn-7d6c5c-B','33p1');

export function study({bet,raised,all},combo,other,extra=[]){
  return {focus:handClass(combo),nodeIds:[bet,raised,all,...extra],
    focusByNode:{[raised]:other},spectrum:bet,replyStudy:{id:raised,combo}};
}

// Each of these heads-up spots has equal starting stacks. The dealer has
// already counted the first flop bet toward the shove, and the check-raise
// toward the last call. Replay the actual chips, including dead money.
export function price({bet,raised,all}){
  const n=nodes[all],end=planReplay(n).steps.at(-1);
  const call=end.seats.find(s=>s.name===n.actor).behind;
  const risk=n.pot-nodes[raised].pot;
  return {raise:nodes[raised].pot-nodes[bet].pot,call,risk,final:n.pot+call};
}

// One fixed combo, one change to the opposing range. Hold every other
// strategy constant and condition on the surviving reach after blockers.
export function sensitivity(line,hero,keep){
  const rows=range(line.all,hero).filter(keep);
  const equities=showdownRates(nodes[line.all].board,hero,rows.map(row=>row.combo));
  const share=rows.reduce((sum,row,i)=>sum+row.reach*equities[i],0)/mass(rows);
  const {final,call}=price(line);
  return {equity:pct(share),gain:round(final*share-call)};
}

// Separate taking the pot now from the outcome when the all-in is called.
export function shoveParts(line,hero){
  const {fold,call}=replyEquity(line.all,hero);
  const {risk,final}=price(line);
  return [['對手棄牌',round(fold.share*nodes[line.raised].pot)],
    ['對手跟注',round(call.share*(final*call.equity-risk))]];
}
