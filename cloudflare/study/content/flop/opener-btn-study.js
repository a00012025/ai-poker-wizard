import {caller,opening,sample,count,range as arrived,reportExample} from './short-report-study.js';
import nodes from '../../data.js';
import {pct as actionPercent} from '../../frequency.js';
import {showdownRates} from '../../runout.js';
import {range,mass,pct} from '../turn/seated-evidence.js';

export const spot=(depth,opener,family)=>({
  depth,pot:'SRP',opener,defender:'BTN',role:'oop',family,spread:'matched'
});

export function boards(m){
  const {peer,item}=sample(m);
  return [peer,item].map(row=>({...row,label:row.board.replace(/[shdc]/g,'')}));
}

export const flat=(m,h)=>actionPercent(caller(m),a=>a.code==='C',h);

// On a monotone board count a straight flush only in the flush group.
export const straightMass=(m,keep=()=>true)=>boards(m).flatMap(({label,board})=>[m.opener,'BTN'].map(p=>
  [label+' · '+p,count(arrived(m,p,board),r=>r.category===4&&keep(r,board))]));

// Conditional on facing the actual wager, before any further play. With
// the hero known use only the other player's reach, not its deal marginal.
export function againstBet(id,hero,{turn,keep}){
  const rows=range(id,hero).filter(r=>(!turn||!r.combo.includes(turn))&&(!keep||keep(r)));
  const board=nodes[id].board+(turn??'');
  const scores=showdownRates(board,hero,rows.map(r=>r.combo));
  return pct(rows.reduce((sum,row,i)=>sum+row.reach*scores[i],0)/mass(rows));
}

// Each example gives the BTN hand and the opener's different hand. A
// comparison can point at a fold to explain an absent arrival on the flop.
export function lesson(slug,examples,{tags,extraHands,...body}){
  const [[matchup,focus]]=examples;
  const focusByNode={
    ...Object.fromEntries(examples.flatMap(([m,button,first])=>[
      [caller(m),button],[opening(m),first]
    ])),
    ...extraHands
  };
  return {
    id:'opener-btn-'+slug,matchup,focus,focusByNode,nodeIds:Object.keys(focusByNode),
    tags:[...new Set(['Chip EV','SRP','BTN',...examples.flatMap(([m])=>[m.opener,m.depth+'bb']),...tags])],
    ...reportExample(matchup,body)
  };
}
