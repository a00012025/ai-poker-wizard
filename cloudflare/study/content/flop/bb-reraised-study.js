import {boards} from './small-depth-study.js';
import {flow,round,sample} from './short-report-study.js';

export const bbPot=(depth,opener,family,role='oop',pot='3bet')=>({
  depth,opener,defender:'BB',family,role,pot,spread:'matched'
});

// These low paired boards have the singleton first. A pocket pair also
// makes two pair but never counts as pairing that card.
export const pairedTop=(r,b)=>r.category===2&&r.hand.includes(b[0])&&r.hand.length===3;

// On each exact board, compare the IP decision to its rate per deal.
// A family instead requires the sum of products already stored in flow.after.
export function afterCheck(m){
  const pair=boards(m);
  return [...pair.map(x=>[x.label+' 過牌後',round(m.role==='ip'?x.bet:x.other)]),
    ...pair.map(x=>[x.label+' 每百次',flow(m,x).second])];
}

export function familyFlow(m){
  const {lead,after}=sample(m).flow;
  return [['大盲先打',round(lead)],[m.opener+' 先打',round(after)],['都過牌',round(100-lead-after)]];
}
