import {turnCompare} from './turn-compare.js';
import {jointDeal} from './deal-mass.js';
import {listedSuitDecision} from './suit-decisions.js';
import nodes from './data.js';

// The strategy denominator is the acting range. Pairing each holding with
// legal opponents (row.p) answers a different question about showdown.
function strategy(row){
  const seat=jointDeal(row.id).find(s=>s.pos===row.actor);
  if(!seat)return null;
  const check=nodes[row.id].actions.findIndex(a=>a.code==='X');
  if(check<0)return null;
  const hands=new Map();
  let coverage=0,measured=0;
  for(const h of seat.rows){
    const decision=listedSuitDecision(row.id,h.combo);
    if(!decision)continue;
    const mass=h.weight,bet=1-decision.freq[check];
    hands.set(h.combo,{mass,bet});
    coverage+=mass;
    measured+=mass*bet;
  }
  return {hands,total:{solver:row.bet,coverage,measured,excess:0}};
}

// Match the lesser share of each physical combination. The common piece
// holds weights fixed. Everything left over keeps its own action frequency.
// A missing decision stays unmeasured, including sub-cutoff combinations.
export function turnChange(first,second){
  if(!first||!second||first===second)return null;
  const view=turnCompare(first);
  if(!view)return null;
  const peer=view.byRoute.find(r=>r.id===second)||view.byTurn.find(r=>r.id===second);
  if(!peer)return null;
  const left=strategy(view.current),right=strategy(peer);
  if(!left||!right)return null;
  const a=left.total,b=right.total,rows=[];
  let increase=0,decrease=0,shared=0;
  for(const [combo,x] of left.hands){
    const key=right.hands.has(combo)?combo:combo.slice(2)+combo.slice(0,2);
    const y=right.hands.get(key)??null;
    const overlap=y?Math.min(x.mass,y.mass):0;
    const delta=y?overlap*(y.bet-x.bet):0;
    shared+=overlap;
    a.excess+=(x.mass-overlap)*x.bet;
    if(y){
      b.excess+=(y.mass-overlap)*y.bet;
      right.hands.delete(key);
    }
    if(delta>=0)increase+=delta;
    else decrease-=delta;
    rows.push({combo,a:x,b:y,overlap,delta});
  }
  for(const [combo,y] of right.hands){
    b.excess+=y.mass*y.bet;
    rows.push({combo,a:null,b:y,overlap:0,delta:0});
  }
  return {a,b,rows,shared,increase,decrease};
}
