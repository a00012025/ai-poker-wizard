import nodes from '../../data.js';
import {available,classes,classSize,handFrequency} from '../../hand-classes.js';
import {caller,opening,round} from './short-report-study.js';

function frequency(n,action){
  const i=n.actions.findIndex(a=>a.code===action&&!a.jam&&a.freq>0);
  if(i<0)throw Error('Unavailable '+n.actor+' action '+action);
  return classes.map(h=>{
    const p=handFrequency(h,n.hands[h])?.[i];
    if(!Number.isFinite(p))throw Error('Missing '+h+' at '+n.depth+'bb for '+n.actor);
    return p;
  });
}

// Fresh cards for SB and BB, ignoring the six prior folds. Deal the first
// seat before weighting the 1,225 remaining BB pairs. The inputs are the
// conditional class strategies, not the rounded seat-wide percentages.
export function blindReach(m){
  const id=caller(m),bb=nodes[id],sb=nodes[opening(m)];
  const price=bb?.line[0].split('-').at(-1);
  if(sb?.actor!=='SB'||bb?.actor!=='BB'||bb.parent!==opening(m)||!/^R\d/.test(price)||
     bb.line[0]!==sb.line[0]+'-'+price)throw Error('Expected SB open and BB decision');
  const open=frequency(sb,price),call=frequency(bb,'C');
  let both=0;
  for(const [i,h] of classes.entries()){
    if(!open[i])continue;
    let calls=0;
    for(const [j,k] of classes.entries()){
      if(call[j])calls+=available(h,k)*call[j];
    }
    both+=classSize(h)*open[i]*calls;
  }
  return round(1e4*both/(1326*1225));
}
