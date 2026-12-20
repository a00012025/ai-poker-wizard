import {approximate} from './evidence.js';

// Include the complete action history, in particular each raise size. Only the
// Single Size chip reference lacks an FT stage, so callers must opt into it.
export const decisionKey=(n,tree=n.gametype,stage=n.stage)=>
  [tree,stage,n.stacks,...n.line,n.actor].join('/');

export const actionKind=a=>a.code==='F'?'fold':
  a.code==='C'||a.code==='X'?'call':a.jam?'jam':'raise';

export function actionShares(n,hand){
  const result={fold:0,call:0,raise:0,jam:0};
  const freq=hand&&(n.hands[hand]?.freq||approximate(n,hand));
  if(hand&&!freq)return null;
  n.actions.forEach((a,i)=>{
    result[actionKind(a)]+=hand?freq[i]:a.freq;
  });
  return result;
}
