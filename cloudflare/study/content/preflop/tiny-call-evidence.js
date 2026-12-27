import {handClass} from '../../hand-classes.js';
import {at,range} from './jam-small-evidence.js';
import {percent} from '../core/defence-ranges.js';

export const utg=d=>at('UTG',[d],'UTG+1','LJ','HJ','CO','BTN');
export const second=d=>at('UTG+1',[d],'LJ','HJ','CO','BTN');
export const estimate=(s,h)=>percent(range(s,h).eq);

export function tiny(slug,holding,spots,hands,{pushed,focusByNode,...body},after=[]){
  const focus=handClass(holding);
  return {
    id:'tiny-call-'+slug,holding,focus,
    tags:[...new Set(['翻前','Chip EV','open jam','跟注全下',focus,pushed,...hands,...spots.flatMap(s=>[s.pusher,s.seat,s.depth])])],
    nodeIds:[...new Set([...spots.map(s=>s.id),...after,...spots.map(s=>s.jam)])],
    focusByNode:{...Object.fromEntries(spots.map(s=>[s.jam,pushed])),...focusByNode},
    ...body,
  };
}
