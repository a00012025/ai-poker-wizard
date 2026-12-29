import nodes from '../../data.js';
import {available,classes,classSize,requireUsableWeights} from '../../hand-classes.js';
import {comboWeight} from '../../third-weights.js';

// Apply card removal to each class before summing. A reply's reach already
// includes the earlier open or flat, so never multiply that action in again.
export function combinations(id,code,hands=classes,hero){
  const n=nodes[id],index=n.actions.findIndex(a=>a.code===code);
  if(index<0)throw new RangeError('Unavailable action '+id+' '+code);
  requireUsableWeights(n);
  return hands.reduce((sum,h)=>{
    const detail=n.hands[h];
    if(!detail){
      // A class that never took the preceding action has no conditional row.
      // A published colour without the detailed weight cannot prove a count.
      const i=classes.indexOf(h);
      if(n.mass?.[i]===0&&n.grid?.[i]==='-')return sum;
      throw new RangeError('Missing exact reach '+id+' '+h);
    }
    const w=comboWeight(h,detail,index);
    return sum+(hero?w*available(hero,h)/classSize(h):w);
  },0);
}
export const round=(x,digits=3)=>+x.toFixed(digits);

export function withSqueezeStudy(lesson){
  return {...lesson,squeezeStudy:['extra','sq',lesson.nodeIds[0],lesson.focus].join('/')};
}
