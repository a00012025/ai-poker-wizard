import {deck} from './board.js';
import {suitDecision} from './suit-decisions.js';
import {showdownRates} from './runout.js';
import {replyEquity} from './reply-equity.js';
import {flopRaise} from './flop-raise.js';
import {answers} from './content/turn/turn-responses.js';

const cache=new WeakMap();

function invalid(){
  throw Error('Invalid next card or conditional range');
}

// Each legal pair of hands has exactly 45 possible turns. Conditional on a
// turn, remove opponents who hold it and renormalise the remaining mass.
// Averaging 47 turn equities without these weights need not recover the flop.
function line({node,raise,blind},id,combo){
  const response=replyEquity(node.parent,combo);
  const hero=response?.combo;
  if(!hero||!suitDecision(id,hero)?.reach)invalid();
  const code='R'+raise;
  const j=blind.actions.findIndex(a=>a.code===code);
  const before=response.actions.find(a=>a.code===code);
  if(!(j>=0&&before?.mass>0))invalid();
  const opponents=answers(node.parent,hero).filter(r=>r.reach*r.freq[j]>0);
  const turns={};
  let total=0,expected=0;
  for(const card of deck){
    if((node.board+hero).includes(card))continue;
    const rows=opponents.filter(r=>!r.combo.includes(card));
    const rates=showdownRates(node.board+card,hero,rows.map(r=>r.combo));
    let mass=0,points=0;
    for(const [k,r] of rows.entries()){
      const weight=r.reach*r.freq[j];
      mass+=weight;
      points+=rates[k]*weight;
    }
    if(!mass)continue;
    total+=mass;
    expected+=points;
    turns[card]=points/mass;
  }
  if(Math.abs(total/45-before.mass)>1e-7||
    Math.abs(expected/total-before.equity)>.00000501)invalid();
  return {hero,equity:before.equity,turns};
}

export function turnImpact(spec){
  if(cache.has(spec))return cache.get(spec);
  const {id,hands,turns}=spec;
  if(!Array.isArray(hands)||hands.length!==2||!Array.isArray(turns)||turns.length<2||
     turns.length>5||new Set(turns).size!==turns.length)invalid();
  const spot=flopRaise(id);
  const pair=hands.map(h=>line(spot,id,h));
  if(pair[0].hero===pair[1].hero||turns.some(c=>pair.some(p=>!Object.hasOwn(p.turns,c))))invalid();
  const {board,actor,depth,pot}=spot.flop;
  const data={bet:spot.bet,raise:spot.raise,actor,board,depth,pot,turns,pair};
  cache.set(spec,data);
  return data;
}
