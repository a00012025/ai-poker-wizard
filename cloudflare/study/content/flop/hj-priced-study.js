import nodes from '../../data.js';
import {dealLesson} from '../../lesson-study.js';
import {handClass} from '../../hand-classes.js';
import {showdownRates,riverOutcomes} from '../../runout.js';
import {boardText} from '../../notation.js';
import {pct} from '../turn/seated-evidence.js';

// Trace each bet back to the actual preflop flat. The same two players can
// trade roles, so choose each range example by seat, not depth in the tree.
export function decision(slug,ids,holding,other,{tags,...body}){
  const [id]=ids;
  const order=new Set(ids);
  const focusByNode={};
  for(const start of ids){
    for(let key=start;key;key=nodes[key].parent){
      const n=nodes[key];
      order.add(key);
      focusByNode[key]=n.actor===nodes[id].actor?handClass(holding):other;
      if(key==='c30-HJ')break;
    }
  }
  order.delete(id);
  return dealLesson(id,holding,[...order],{
    id:'hj-priced-'+slug,topic:nodes[id].actor==='BTN'?'ip_field':'oop_field',holding,focusByNode,
    tags:['Chip EV','SRP','HJ','BTN','30bb','翻牌',...tags],...body,
  });
}

export const fixed=(id,hero,villain,turn='')=>pct(showdownRates(nodes[id].board+turn,hero,[villain])[0]);
export const riverWins=(id,hero,villain,turn)=>riverOutcomes(nodes[id].board+turn,hero,villain).filter(r=>r.result>0).length;
export function trial(id,turn,ours,theirs,initial){
  const {parent,board,actor}=nodes[id];
  return {board:board+turn,seats:[actor,nodes[parent].actor],hands:[ours,theirs],initial};
}
export const across=(ids,read)=>ids.map(id=>[boardText(nodes[id].board),read(id)]);
