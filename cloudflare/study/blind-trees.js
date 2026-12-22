import {depths,openingID} from './opening-book.js';
import {steps} from './journey.js';
import {actionColor} from './action-colors.js';
import {actionLabel} from './evidence.js';
import {classes,handFrequency} from './hand-classes.js';
import nodes from './data.js';

const roots=Object.fromEntries(depths.map(d=>[d,openingID('multi',d,'SB')]));
const snapshots=new Map();

// The first tree travels with the article. Publish each other depth as a
// static file so a new selection brings only the decisions for that depth.
export function blindTree(depth=30){
  if(!Object.hasOwn(roots,depth))throw Error('Unknown blind depth');
  if(snapshots.has(depth))return snapshots.get(depth);
  const decisions={};
  function visit(id){
    const n=nodes[id];
    const edges=steps(id).filter(s=>!s.board&&!s.rest.length);
    const actions=n.actions.map(a=>{
      const next=edges.find(s=>s.code===a.code)?.id;
      if(next)visit(next);
      return {label:actionLabel(a,n),color:actionColor(a,n),rate:a.freq,next,fold:a.code==='F'||undefined};
    });
    const hands={};
    let complete=n.mass?.length===classes.length;
    for(const [i,key] of classes.entries()){
      const h=n.hands[key];
      if(h?.reach>0)hands[key]={reach:h.reach,freq:handFrequency(key,h),ev:h.ev};
      else if(n.mass?.[i]>0)complete=false;
    }
    decisions[id]={actor:n.actor,pot:n.pot,hands,actions,complete};
  }
  visit(roots[depth]);
  const data={roots,depth,decisions};
  snapshots.set(depth,data);
  return data;
}

export function* blindFiles(){
  const {depth:start}=blindTree();
  for(const d of depths)if(d!==start)yield ['/study/blinds/'+d+'.json','application/json',JSON.stringify(blindTree(d).decisions)];
}
