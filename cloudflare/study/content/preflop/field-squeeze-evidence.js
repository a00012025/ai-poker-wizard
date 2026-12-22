import nodes from '../../data.js';
import {classes,classSize} from '../../hand-classes.js';
import {available} from '../../opposition.js';
import {comboWeight} from '../../third-weights.js';

// Apply card removal to each class before summing. A reply's reach already
// includes the earlier open or flat, so never multiply that action in again.
export function combinations(id,code,hands=classes,hero){
  const n=nodes[id],index=n.actions.findIndex(a=>a.code===code);
  return hands.reduce((sum,h)=>{
    const w=comboWeight(h,n.hands[h],index);
    return sum+(hero?w*available(hero,h)/classSize(h):w);
  },0);
}
export const round=(x,digits=3)=>+x.toFixed(digits);

export function withSqueezeStudy(lesson){
  return {...lesson,squeezeStudy:['extra','sq',lesson.nodeIds[0],lesson.focus].join('/')};
}
