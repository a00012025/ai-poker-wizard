import {priceToContinue} from '../../approach-returns.js';
import nodes from '../../data.js';
import tables from '../../icm.json' with {type:'json'};
import {handClass} from '../../hand-classes.js';
import {pair} from '../../pressure-pair.js';
import {percent,versus} from '../core/defence-ranges.js';
import {round} from '../core/rfi-evidence.js';

// Several actions are stored under reused aliases, so identify the table
// by the tournament stage and the whole lineup, not by parsing the node ID.
export function fieldTable(id){
  const n=nodes[id];
  const t=tables.find(t=>t.field===1000&&t.stage===n.stage&&t.stacks.every((s,i)=>s===n.stacks[i]));
  if(!t)throw Error('Unknown blind table '+id);
  return t;
}

export const stage=id=>fieldTable(id).remaining+' 人';
export const side=(id,h)=>versus(nodes[id].parent,h,nodes[id].line[0].split('-').at(-1));
export const headsUp=(id,h)=>percent(side(id,h).eq);
export const opponents=(id,h)=>round(side(id,h).weight);
export const held=(id,h,k)=>round(side(id,h).kept.find(r=>r.name===k)?.w??0);
export const fromBB=id=>percent(pair(fieldTable(id),7,6).rp);
export const fromSB=id=>percent(pair(fieldTable(id),6,7).rp);

// Reprice a heads-up blind shove in chips, holding both ranges fixed.
export function chipEstimate(id,h){
  const n=nodes[id],pot=nodes[n.parent].pot;
  const fold=versus(id,h,'F'),call=versus(id,h,'C');
  const {final}=priceToContinue(n);
  return round(pot*fold.share+call.share*(final*call.eq-(n.pot-pot)));
}

export const timeline=(ids,hands,read)=>hands.flatMap(h=>ids.map(id=>[
  stage(id)+(hands.length>1?' '+h:''),read(id,h),
]));

export function field(slug,holding,ids,tags,body){
  const {other=[],...lesson}=body;
  const nodeIds=[...new Set([...ids,...ids.map(id=>nodes[id].parent),...other])];
  const id=ids[0],n=nodes[id],{track,remaining}=fieldTable(id);
  const focus=handClass(holding),hero=n.positions.indexOf(n.actor);
  return {
    id:'blind-field-'+slug,holding,focus,nodeIds,
    tags:[...new Set(['ICM','千人賽','翻前','BvB','SB','BB',n.stacks[6]+'bb',n.stacks[7]+'bb',focus,...tags])],
    pressurePreset:{track,remaining,hero,villain:hero===7?6:7},
    ...lesson,
  };
}
