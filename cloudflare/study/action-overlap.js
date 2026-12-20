import {classes,handFrequency} from './hand-classes.js';
import {actionKind} from './strategy-profile.js';

function actionWeights(node,kind){
  const {mass,hands,actions}=node??{};
  if(!Array.isArray(mass)||mass.length!==classes.length||!hands||!Array.isArray(actions))return null;
  const selected=actions.map(a=>actionKind(a)===kind);
  if(!selected.includes(true))return null;

  return (hand,i)=>{
    // The range index is in hundredths of a combo. Use it only to check
    // coverage, never to replace a mixed hand's more precise reach.
    const detail=hands[hand],reach=detail?detail.reach:0;
    if(!Number.isSafeInteger(mass[i])||mass[i]<0||!Number.isFinite(reach)||reach<0||
       Math.abs(mass[i]-reach*100)>.500001)return null;
    if(!reach)return {reach:0,count:0};
    const freq=handFrequency(hand,detail);
    if(!Array.isArray(freq)||freq.length!==actions.length)return null;
    let rate=0;
    for(let j=0;j<freq.length;j++){
      if(!Number.isFinite(freq[j])||freq[j]<0||freq[j]>1)return null;
      if(selected[j])rate+=freq[j];
    }
    return {reach,count:reach*rate};
  };
}

// Compare absolute action mass within each class. Both the starting ranges
// and the conditional strategy can change between the two decisions.
export function actionOverlap(before,after,kind){
  const left=actionWeights(before,kind),right=actionWeights(after,kind);
  if(!left||!right)return null;
  const result={common:0,lost:0,added:0,before:0,after:0,rows:[]};
  for(const [i,hand] of classes.entries()){
    const a=left(hand,i),b=right(hand,i);
    if(!a||!b)return null;
    result.common+=Math.min(a.count,b.count);
    result.lost+=Math.max(a.count-b.count,0);
    result.added+=Math.max(b.count-a.count,0);
    result.before+=a.count;
    result.after+=b.count;
    result.rows.push({hand,before:a.count,after:b.count,beforeReach:a.reach,afterReach:b.reach});
  }
  return result;
}
