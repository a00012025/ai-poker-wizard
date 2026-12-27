import {handClass} from '../../hand-classes.js';
import {percent} from '../core/defence-ranges.js';
import {callEV} from '../core/rfi-evidence.js';
import {at,compare,duel,range} from './jam-small-evidence.js';

export const early=['UTG','UTG+1'];
export const late=['CO','BTN'];
export const middle=['UTG+1','CO','BTN'];

export function grid(depths,pushers,...seats){
  return depths.flatMap(d=>pushers.flatMap(p=>at(p,[d],...seats)));
}

export function start(slug,holding,first,spots,hands){
  const focus=handClass(holding);
  return {
    id:'tiny-blinds-'+slug,holding,focus,
    tags:[...new Set(['翻前','Chip EV','open jam','跟注全下',focus,...hands,
      ...spots.flatMap(s=>[s.depth,s.seat,s.pusher])])],
    nodeIds:[...new Set([first.id,...spots.map(s=>s.id),...spots.map(s=>s.jam)])],
  };
}

// Heads-up estimate only. Never use an SB call EV to infer equity against the opener.
export function estimates(spots,hands){
  return ()=>compare(spots,hands,(s,h)=>percent(range(s,h).eq));
}

export function duels(spot,hands,opponents){
  return ()=>opponents.flatMap(k=>hands.map(h=>[h+' 對 '+k,duel(spot,h,k)]));
}

export const last=r=>r.steps.at(-1);
export const round=x=>+x.toFixed(3);

// The blind has already posted 1bb. A fold keeps exactly the uncommitted stack.
export function foldPrices(table,hands,prefix=''){
  return hands.flatMap(h=>{
    const ev=table.pot*last(table.hands[h]).equity-table.call;
    return [[prefix+h+' 試算',round(ev)],[prefix+h+' 原解',callEV(table.decision,h)]];
  });
}
