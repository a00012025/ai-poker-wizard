import nodes from '../../data.js';
import {classify} from '../../board.js';
import {jointDeal} from '../../deal-mass.js';
import {dealLesson} from '../../lesson-study.js';
import {legalReplies} from '../../reply-weights.js';
import {suitDecision} from '../../suit-decisions.js';
import {showdownRates} from '../../runout.js';
import {round} from './short-report-study.js';

// Put the actual decision first so the replay, suit and range view describe
// the same deal. The nearby population report covers the SB's opening action.
export function blindFlop(slug,id,combo,refs,{tags,...text}){
  const {depth,board}=nodes[id];
  const family=classify(board.match(/../g));
  return dealLesson(id,combo,refs,{
    id:'ring-four-'+slug,holding:combo,tags:['Chip EV','4bet','BvB','SB','BB',depth+'bb',...tags],
    matchup:{depth,opener:'SB',defender:'BB',pot:'4bet',role:'oop',family},...text,
  });
}

// Use the full opposing range, including the combinations omitted from the
// suit selector. These are conditional on the street history at this node.
function opponents(id,hero,keep=()=>true,other){
  const {rows}=jointDeal(id).find(seat=>other?seat.pos===other:seat.pos!==nodes[id].actor);
  return legalReplies(hero,rows).filter(keep);
}
const mass=rows=>rows.reduce((s,r)=>s+r.reach,0);
export function left(id,hero,keep,other){
  return round(mass(opponents(id,hero,keep,other)),3);
}

// Fraction of legal opponent weight, without rounding either mass for display.
export function fraction(id,hero,keep){
  const rows=opponents(id,hero);
  return mass(rows.filter(keep))/mass(rows);
}

// A named subset is a checkdown exercise, never the actual policy for a bet.
export function against(id,hero,keep){
  const rows=opponents(id,hero,keep);
  if(!rows.length)throw Error('No opponents for '+id+' '+hero);
  const split=showdownRates(nodes[id].board,hero,rows.map(r=>r.combo));
  return round(100*rows.reduce((s,r,i)=>s+r.reach*split[i],0)/mass(rows));
}

export function value(id,hand,code){
  const node=nodes[id];
  const row=hand.length===4?suitDecision(id,hand):node.hands[hand];
  const ev=row?.ev[node.actions.findIndex(a=>a.code===code)];
  if(!Number.isFinite(ev))throw Error('No EV for '+[id,hand,code].join(' '));
  return ev;
}

// Fix the BB before comparing SB reach. The exact child range contains
// even checks too rare to appear in the parent's suit selector.
export function facingCheck(id,hero){
  const prior=nodes[id].parent;
  const bb=key=>jointDeal(key).find(s=>s.pos==='BB').rows.find(r=>r.combo===hero);
  const before=bb(prior),after=bb(id);
  const chance=100*after.available/before.available;
  const check=nodes[id].actions.findIndex(a=>a.code==='X');
  return {before:before.equity,chance:round(chance),through:round(chance*suitDecision(id,hero).freq[check])};
}
