import {classes,classSize,handFrequency,excessWeight} from './hand-classes.js';
import {actionKind} from './strategy-profile.js';

// Only compare the first voluntary action outside the blinds. A 3bet or
// a limp followed by a raise must never be reported as an opening range.
function unopened(node){
  const seat=node.positions?.indexOf(node.actor);
  return seat>=0&&seat<node.positions.length-2&&node.street==='preflop'&&!node.board&&
    node.line?.[0]===Array(seat).fill('F').join('-')&&
    node.actions.every(a=>a.code==='F'||a.code.startsWith('R'));
}

function actionWeights(node,kind){
  const {mass,hands,actions}=node??{};
  if(!Array.isArray(mass)||mass.length!==classes.length||!hands||!Array.isArray(actions))return null;
  if((kind==='open'&&!unopened(node))||excessWeight(node))return null;
  const selected=actions.map(a=>kind==='open'?a.code.startsWith('R'):actionKind(a)===kind);
  if(!selected.includes(true))return null;

  return (hand,i)=>{
    // The range index is in hundredths of a combo. Use it only to check
    // coverage, never to replace a mixed hand's more precise reach.
    const detail=hands[hand],reach=detail?detail.reach:0;
    if(!Number.isSafeInteger(mass[i])||mass[i]<0||!Number.isFinite(reach)||reach<0||
       Math.abs(mass[i]-reach*100)>.500001)return null;
    if(!reach)return kind==='open'?null:{reach:0,count:0};
    const freq=handFrequency(hand,detail);
    if(!Array.isArray(freq)||freq.length!==actions.length)return null;
    let rate=0,total=0,jam=0;
    for(let j=0;j<freq.length;j++){
      if(!Number.isFinite(freq[j])||freq[j]<0||freq[j]>1)return null;
      if(selected[j])rate+=freq[j];
      total+=freq[j];
      if(actions[j].jam)jam+=freq[j];
    }
    if(kind==='open'){
      // Every class is intact before its own first action. Independent
      // rounding of raise and shove cannot make 12 combos into 12.0012.
      if(Math.abs(total-1)>.00005)return null;
      const size=classSize(hand);
      return {reach:size,count:size*(rate/total),jam:jam/total};
    }
    return {reach,count:reach*rate};
  };
}

export function overlapParts(a,b){
  const common=Math.min(a,b);
  // Adding individual sizes can be a few floating-point units off the
  // same total in a single action. Keep even the smallest real excess.
  if(Math.abs(a-b)<=4*Number.EPSILON*Math.max(a,b))return {common,lost:0,added:0};
  return {common,lost:a-common,added:b-common};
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
    const {common,lost,added}=overlapParts(a.count,b.count);
    result.common+=common;
    result.lost+=lost;
    result.added+=added;
    result.before+=a.count;
    result.after+=b.count;
    const row={hand,before:a.count,after:b.count,beforeReach:a.reach,afterReach:b.reach};
    if(kind==='open'){
      row.beforeJam=a.jam;
      row.afterJam=b.jam;
    }
    result.rows.push(row);
  }
  return result;
}
