import decisions from './suit-decisions.json' with {type:'json'};
import charts from './equity.json' with {type:'json'};
import nodes from './data.js';
import {handClass} from './hand-classes.js';
import {suitRows} from './suit-rows.js';

// Keep each decoded decision only as long as the corresponding published range.
const tables=new WeakMap();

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

export function suitDecision(id,combo){
  if(typeof combo!=='string'||combo.length!==4)return null;
  return lookup(table(id),combo);
}

// A preview is valid for an onward label only. Previous actions, EVs
// and the active decision always come from the original decision table.
export function nextSuitOutcome(id,combo){
  const holder=charts[id]?.players[nodes[id].actor];
  if(!holder?.rows&&holder?.outcomes)return lookup(holder.outcomes,combo);
  return suitDecision(id,combo);
}

export function suitDecisions(id,hand){
  const rows=table(id);
  if(!rows)return [];
  const all=[...rows.values()];
  return hand===undefined?all:all.filter(r=>handClass(r.combo)===hand);
}
