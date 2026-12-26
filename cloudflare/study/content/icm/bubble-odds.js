import experiment from '../../bubble-folds.json' with {type:'json'};
import {outcomeRows} from '../../split-window.js';
import {gap} from '../../frequency.js';

export const outcomes=Object.fromEntries(Object.entries(experiment.hands).map(([h,result])=>
  [h,outcomeRows(result)]));

// All three hands face exactly the same two stacks. Relative to busting,
// call EV minus fold EV is winRate * W + splitRate * S - F.
// Subtract the 33 equation first to remove F. No payout table is inferred.
export function fit(count){
  const base=outcomes['33'][count];
  const edge=hand=>gap(experiment.decision,hand,'C','F');
  function difference(hand){
    const row=outcomes[hand][count];
    return {win:row.win-base.win,split:row.split-base.split,ev:edge(hand)-edge('33')};
  }
  const a=difference('55'),b=difference('A3o');
  const det=a.win*b.split-b.win*a.split;
  if(Math.abs(det)<1e-9)throw new Error('Indistinguishable all-in outcomes');
  const win=(a.ev*b.split-b.ev*a.split)/det;
  const split=(a.win*b.ev-b.win*a.ev)/det;
  return {count,win,split,fold:base.win*win+base.split*split-edge('33')};
}

export function estimate({count,win,split,fold},hand,scenarios=outcomes){
  const row=scenarios[hand][count];
  return row.win*win+row.split*split-fold;
}
