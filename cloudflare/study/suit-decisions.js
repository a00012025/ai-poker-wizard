import decisions from './suit-decisions.json' with {type:'json'};
import charts from './equity.json' with {type:'json'};
import nodes from './data.js';
import {handClass} from './hand-classes.js';
import {suitRows,pricedRows} from './suit-rows.js';

// Keep each decoded decision only as long as the corresponding published range.
const tables=new WeakMap();
const prices=new WeakMap();

export function hasSuitDecision(id){
  return Object.hasOwn(decisions,id);
}

function table(id){
  if(!hasSuitDecision(id))return null;
  return suitRows(id,nodes[id],charts[id],decisions[id],tables);
}

function lookup(rows,combo){
  return rows?.get(combo)??rows?.get(combo.slice(2)+combo.slice(0,2))??null;
}

export function listedSuitDecision(id,combo){
  if(typeof combo!=='string'||combo.length!==4)return null;
  return lookup(table(id),combo);
}

export function suitDecision(id,combo){
  const found=listedSuitDecision(id,combo);
  if(found||!decisions[id]?.priced||typeof combo!=='string'||combo.length!==4)return found;
  const listed=table(id);
  if(!prices.has(listed))prices.set(listed,pricedRows(id,decisions[id],listed));
  return lookup(prices.get(listed),combo);
}

// A preview is valid for an onward label only. Previous actions, EVs
// and the active decision always come from the original decision table.
export function nextSuitOutcome(id,combo){
  const holder=charts[id]?.players[nodes[id].actor];
  if(!holder?.rows&&holder?.outcomes)return lookup(holder.outcomes,combo);
  return listedSuitDecision(id,combo);
}

export function suitDecisions(id,hand){
  const rows=table(id);
  if(!rows)return [];
  const all=[...rows.values()];
  return hand===undefined?all:all.filter(r=>handClass(r.combo)===hand);
}

// Earlier street decisions can leave very different weights within a class.
// Keep enough precision to distinguish a rare call from no calls at all.
export function weightedClasses(rows){
  const totals=new Map();
  for(const {combo,reach,freq} of rows){
    if(!(reach>0))continue;
    const hand=handClass(combo);
    const row=totals.get(hand)??{mass:0,mix:freq.map(()=>0)};
    row.mass+=reach;
    freq.forEach((v,i)=>row.mix[i]+=reach*v);
    totals.set(hand,row);
  }
  for(const row of totals.values())row.mix=row.mix.map(x=>+(x/row.mass).toFixed(6));
  return totals;
}

const averages=new WeakMap();
export function suitFrequency(id,hand){
  const decoded=table(id);
  if(!decoded)return;
  if(!averages.has(decoded))averages.set(decoded,weightedClasses(decoded.values()));
  return averages.get(decoded).get(hand)?.mix;
}
