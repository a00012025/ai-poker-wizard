import {seatOrder} from './notation.js';
import {decisionKey} from './strategy-profile.js';

// A saved parent can be the opener, or a seat that folded on the way.
// Verify the observed actions without requiring nodes for intervening folds.
function reachable(node,opener,nodes){
  const codes=node.line[0].split('-');
  let end=codes.length;
  while(end>opener){
    const parent=nodes[node.parent];
    const i=seatOrder.indexOf(parent?.actor);
    if(i<opener||i>=end||parent.board||parent.mode!==node.mode||
      parent.gametype!==node.gametype||parent.stage!==node.stage||
      String(parent.stacks)!==String(node.stacks)||String(parent.positions)!==String(seatOrder)||
      parent.line[0]!==codes.slice(0,i).join('-')||
      !parent.actions.some(a=>a.code===codes[i]&&!a.jam&&a.freq>0))return false;
    node=parent;
    end=i;
  }
  return true;
}

// Only this tool groups these first responses. Do not add them to the
// shared pressure tables or fall back to an equal-stack Multi Size price.
export function defenceIndex(nodes){
  const index=new Map();
  for(const [id,node] of Object.entries(nodes)){
    if(node.board||node.street!=='preflop'||node.actor==='BB'||node.pot!==4.5||
      node.mode!==(node.stage?'ICM':'ChipEV')||String(node.positions)!==String(seatOrder))continue;
    const codes=node.line[0].split('-');
    const opener=codes.indexOf('R2');
    if(opener<0||codes.some((code,i)=>i!==opener&&code!=='F')||
      seatOrder[codes.length]!==node.actor||!reachable(node,opener,nodes))continue;
    const key=decisionKey(node);
    // Ambiguous aliases cannot establish a unique strategy.
    index.set(key,index.has(key)?null:{id,node});
  }
  return index;
}

export function* firstResponses(index,tables,steps){
  const {stacks}=tables[0];
  for(let a=1;a<seatOrder.indexOf('BB');a++){
    const actor=seatOrder[a];
    for(let i=0;i<a;i++){
      const codes=Array(a).fill('F');
      codes[i]='R2';
      const target={actor,stacks,line:[codes.join('-'),'','']};
      const points=[];
      for(const step of steps){
        const table=tables.find(t=>String(t.remaining)===step);
        if(step!=='chip'&&(!table||String(table.stacks)!==String(stacks)))continue;
        const tree=table?'MTTGeneral_ICM8m1000PT'+table.stage:'MTTGeneral_8m';
        const match=index.get(decisionKey(target,tree,table?.stage??''));
        if(match)points.push({...match,step,table});
      }
      if(points.length)yield {spot:actor+'-'+seatOrder[i],points};
    }
  }
}
