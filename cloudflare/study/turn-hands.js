import nodes from './data.js';
import charts from './equity.json' with {type:'json'};
import deals from './deals.json' with {type:'json'};
import decisions from './suit-decisions.json' with {type:'json'};
import {classes,handClass} from './hand-classes.js';
import {jointDeal} from './deal-mass.js';
import {handEffect} from './deal-projection.js';
import {suitDecision} from './suit-decisions.js';
import {betRate} from './family-compare.js';

// A missing class can also be physically impossible, e.g. a pocket pair
// when three cards of that rank are already on the board.
function collides(board,hand,combo){
  if(combo)return board.includes(combo.slice(0,2))||board.includes(combo.slice(2));
  for(const a of 'shdc')for(const b of 'shdc'){
    if((a===b)!==(hand[2]==='s'))continue;
    if(!board.includes(hand[0]+a)&&!board.includes(hand[1]+b))return false;
  }
  return true;
}

/** A player's mass is unpaired reach. Equity conditions on legal opposing
 * holdings. Only the strategy and EVs use the published per-suit cutoff. */
export function turnHand(id,hand,combo=''){
  const n=nodes[id];
  if(typeof id!=='string'||n?.street!=='turn'||!['','X'].includes(n.line[2])||
    !classes.includes(hand)||typeof combo!=='string'||combo&&(
      !/^(?:[2-9TJQKA][cdhs]){2}$/.test(combo)||combo.slice(0,2)===combo.slice(2)||
      handClass(combo)!==hand))return null;

  const actor=n.actor;
  const result={status:'unavailable',actor,hand,combo,combos:[],mass:null,strategyMass:null,
    equity:null,check:null,bet:null,actions:[]};
  if(!deals[id]||!charts[id]?.players[actor]?.rows)return result;
  const cards=jointDeal(id),side=cards.findIndex(s=>s.pos===actor);
  const variants=cards[side].rows.filter(r=>r.key===hand);
  result.combos=variants.map(r=>r.combo);
  const reversed=combo.slice(2)+combo.slice(0,2);
  const selected=combo?variants.filter(r=>r.combo===combo||r.combo===reversed):variants;
  if(!selected.length){
    result.status=collides(n.board,hand,combo)?'blocked':'absent';
    result.mass=result.strategyMass=0;
    return result;
  }

  // A fixed holding already has the equity against its legal opponents.
  // Only average when several holdings can actually occur.
  const one=selected.length===1?selected[0]:null;
  if(combo)result.combo=one.combo;
  const sample=one||handEffect(cards,side,hand);
  result.mass=one?one.reach:sample.mass;
  // Some unbeatable hands are a fraction above 1 in the source snapshot.
  if(sample.equity!==null)result.equity=Math.max(0,Math.min(1,sample.equity));
  const strategyMass=selected.reduce((sum,r)=>sum+(r.reach>=.005?r.reach:0),0);
  if(!strategyMass)return {...result,status:'thin',strategyMass};
  const strategy=combo?decisions[id]&&suitDecision(id,result.combo):n.hands?.[hand];
  if(!strategy)return result;
  const actions=n.actions.map(({code,jam},i)=>({code,jam,freq:strategy.freq[i],ev:strategy.ev[i]}));
  return {...result,status:'ready',strategyMass,check:actions.find(a=>a.code==='X').freq,bet:betRate(actions),actions};
}
