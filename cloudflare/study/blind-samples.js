import {depths,openingID} from './opening-book.js';
import {steps} from './journey.js';
import {actionColor} from './action-colors.js';
import {actionLabel} from './evidence.js';
import {handFrequency} from './hand-classes.js';
import nodes from './data.js';

// Only this compact set travels with the lesson. The full matrix of each
// decision is available on demand in the existing tree viewer.
const samples=['66','AA','44','A5s','AKo','KJo','KQo','JTo','JTs','87s'];
let snapshot;
function build(){
  const decisions={};
  function visit(id){
    const n=nodes[id];
    const edges=steps(id).filter(s=>!s.board&&!s.rest.length);
    const actions=n.actions.map(a=>{
      const next=edges.find(s=>s.code===a.code)?.id;
      if(next)visit(next);
      return {label:actionLabel(a,n),color:actionColor(a,n),rate:a.freq,next};
    });
    const hands={};
    for(const key of samples){
      const h=n.hands[key];
      if(h)hands[key]={reach:h.reach,freq:handFrequency(key,h),ev:h.ev};
    }
    decisions[id]={actor:n.actor,pot:n.pot,hands,actions};
    return id;
  }
  const roots=Object.fromEntries(depths.map(d=>[d,visit(openingID('multi',d,'SB'))]));
  return {roots,decisions,samples};
}

export function blindSample(){
  return snapshot??=build();
}
