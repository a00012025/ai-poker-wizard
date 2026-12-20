import decisions from './suit-decisions.json' with {type:'json'};
import charts from './equity.json' with {type:'json'};
import nodes from './data.js';
import {handClass} from './hand-classes.js';

// Keep each decoded decision only as long as the corresponding published range.
const tables=new WeakMap();

export function hasSuitDecision(id){
  return Object.hasOwn(decisions,id);
}

function table(id){
  if(!hasSuitDecision(id))return null;
  const source=decisions[id],node=nodes[id],chart=charts[id];
  const rows=chart?.players[node?.actor]?.rows;
  if(!rows||node.mode!=='ChipEV'||chart.mode!==node.mode||chart.url!==node.url||
     source.actor!==node.actor||source.depth!==node.depth||source.board!==node.board||
     chart.depth!==node.depth||chart.board!==node.board||chart.line.join('/')!==node.line.join('/')||
     source.line.join('/')!==node.line.join('/')||
     source.actions.join('/')!==node.actions.map(a=>a.code).join('/')){
    throw new Error('Mismatched suit decision '+id);
  }
  if(tables.has(rows))return tables.get(rows);

  // Each row holds the physical cards, full reach, equity in thousandths,
  // then the frequencies and EVs in action order, both scaled by 100,000.
  const records=JSON.parse(source.rows),count=node.actions.length;
  if(records.length!==rows.length)throw new Error('Incomplete suit decision '+id);
  const table=new Map();
  for(const [i,[combo,reach,q,...values]] of records.entries()){
    const [expected,eq,weight]=rows[i];
    if(combo!==expected||table.has(combo)||values.length!==2*count||
       !values.every(Number.isSafeInteger)||!Number.isInteger(q)||q<0||q>1000||
       Math.abs(q-10*eq)>5||!Number.isFinite(reach)||Math.abs(reach*100-weight)>0.500001){
      throw new Error('Mismatched suit row '+id+' '+combo);
    }
    const freq=values.slice(0,count).map(v=>v/100000);
    const ev=values.slice(count).map(v=>v/100000);
    table.set(combo,{combo,reach,equity:q/1000,freq,ev});
  }
  tables.set(rows,table);
  return table;
}

export function suitDecision(id,combo){
  if(typeof combo!=='string'||combo.length!==4)return null;
  const rows=table(id);
  return rows?.get(combo)??rows?.get(combo.slice(2)+combo.slice(0,2))??null;
}

export function suitDecisions(id,hand){
  const rows=table(id);
  if(!rows)return [];
  const all=[...rows.values()];
  return hand===undefined?all:all.filter(r=>handClass(r.combo)===hand);
}
