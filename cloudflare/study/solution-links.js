import tables from './icm.json' with {type:'json'};
import catalogue from './solutions.json' with {type:'json'};
import nodes from './data.js';
import {historyText} from './notation.js';
import {seats} from './pair-grid.js';

const signature=(tree,stacks)=>tree+'|'+stacks.join(',');

function inCourse(n){
  if(n.street!=='preflop'||n.board)return false;
  const moves=n.line[0]?n.line[0].split('-'):[];
  const first=moves.findIndex(code=>code!=='F');
  if(first>=0)return first>=6||moves[first]!=='C';
  return moves.length>=6||!n.actions.some(a=>a.code==='C');
}

function decisionName(n){
  return n.line[0].split('-').every(a=>!a||a==='F')?n.actor+' 第一家進池':historyText(n);
}

// The directory only needs names and links. Keep the solver order, include
// only exact table matches, and defer captions until a link is shown or built.
export function solutionLinks(){
  const byTree=new Map();
  for(const [id,n] of Object.entries(nodes)){
    if(!inCourse(n))continue;
    const key=signature(n.gametype,n.stacks);
    if(!byTree.has(key))byTree.set(key,[]);
    byTree.get(key).push({id,actor:n.actor,get label(){return decisionName(n)}});
  }
  const byId=new Map(tables.map(t=>[t.id,t]));
  const links={};
  for(const {mode,field,remaining,gametype,solutions} of catalogue){
    for(const s of solutions){
      const pressure=byId.get('t'+s.id);
      // Never reuse the ICM pressure matrix on a PKO table with the same stacks.
      const matched=mode==='ICM'&&pressure?.field===field&&pressure.remaining===remaining
        &&pressure.stacks.join(',')===s.stacks.join(',')&&Number.isFinite(pressure.bf?.[47])
        &&Number.isFinite(pressure.rp?.[47]);
      const lines=byTree.get(signature(gametype,s.stacks));
      if(matched||lines)links[s.id]={pressure:matched?pressure.id:null,lines};
    }
  }
  return {seats,links};
}
