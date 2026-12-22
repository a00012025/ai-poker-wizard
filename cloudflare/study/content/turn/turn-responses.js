import nodes from '../../data.js';
import {replyEquity} from '../../reply-equity.js';
import {jointDeal} from '../../deal-mass.js';
import {boardText} from '../../notation.js';
import {madeCategory,showdownRates} from '../../runout.js';
import {encodeReply,legalReplies,weightReply,withThinReplies} from '../../reply-weights.js';
import {suitDecisions} from '../../suit-decisions.js';
import thin from '../../thin-replies.json' with {type:'json'};
const mass=rows=>rows.reduce((s,r)=>s+r.reach,0);
const pct=x=>+(100*x).toFixed(2);

// These condition on the acting player's two cards at the current decision.
// No bet has yet been applied to the other player's reach.
export function matchups(id,hands,groups){
  const {board,actor}=nodes[id];
  const other=jointDeal(id).find(p=>p.pos!==actor);
  return hands.flatMap(h=>{
    const rows=legalReplies(h,other.rows);
    return groups.map(([label,accept])=>{
      const chosen=rows.filter(r=>accept(r.combo,madeCategory(board,r.combo)));
      const rates=showdownRates(board,h,chosen.map(r=>r.combo));
      const points=chosen.reduce((s,r,i)=>s+r.reach*rates[i],0);
      return [boardText(h)+' 對 '+label,pct(points/mass(chosen))];
    });
  });
}

// Only BTN combos whose turn decisions were recorded; normalize within the
// named subset after removing BB's two cards, not across all BTN bets.
export function betAfterCheck(id,hero,keep=()=>true){
  const legal=legalReplies(hero,suitDecisions(id)).filter(r=>keep(r.combo));
  const check=nodes[id].actions.findIndex(a=>a.code==='X');
  return pct(legal.reduce((s,r)=>s+r.reach*(1-r.freq[check]),0)/mass(legal));
}


// Keep rare replies when a lesson asks which hands call or raise. A hypothetical
// bet can still quote the opponent’s policy even when this exact bettor never bets.
export function answers(id,hero){
  const {actor,board,actions}=nodes[id];
  const source={actor,board,actions:actions.map(a=>a.code)};
  const rows=withThinReplies(source,suitDecisions(id),thin[id]);
  return legalReplies(hero,rows);
}

// A rare or hypothetical bet can fall below the bettor display threshold.
// Keep the solved response fixed and recompute the bettor's showdown shares.
// This does not estimate a strategy frequency for the missing bettor.
export function fixedReply(id,hero){
  const solved=replyEquity(id,hero);
  if(solved)return solved;
  const {board,actions}=nodes[id],codes=actions.map(a=>a.code);
  const rows=answers(id,hero);
  const rates=showdownRates(board,hero,rows.map(r=>r.combo));
  return weightReply(codes,rows,encodeReply(codes,rows,rates));
}

// On 7d6c5c9c an eight makes the board a straight. A non-club hero
// can play that nine-high straight, extend it with a ten, or use JT.
// No board pair is possible, so only a flush can outrank the last one.
export function shareOnEight(hero,river,rows){
  const high=c=>c.includes('T')?(c.includes('J')?2:1):0;
  const ours=high(hero);
  let total=0,points=0;
  for(const {combo,reach} of rows){
    if(combo.includes(river))continue;
    total+=reach;
    if(river==='8c'?combo.includes('c'):combo[1]==='c'&&combo[3]==='c')continue;
    points+=reach*(1+Math.sign(ours-high(combo)))/2;
  }
  return points/total;
}
