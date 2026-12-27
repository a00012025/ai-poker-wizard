import nodes from '../../data.js';
import {dealLesson} from '../../lesson-study.js';
import {riverOutcomes} from '../../runout.js';
import {jointDeal} from '../../deal-mass.js';
import {legalReplies} from '../../reply-weights.js';
import {suitDecision} from '../../suit-decisions.js';
import {round} from '../turn/seated-evidence.js';

export const riverWins=(board,h,v)=>riverOutcomes(board,h,v).filter(r=>r.result===1).length;
export const missesAJ8=r=>r.key.length===3&&!/[AJ8]/.test(r.key);

// Each comparison starts at one observed board. The same ranks in a
// neighbouring preflop line do not imply coverage of a board family.
export function spot(slug,id,hero,refs,{tags,...text}){
  return dealLesson(id,hero,refs,{
    id:'same-board-'+slug,holding:hero,tags:['Chip EV','翻牌',nodes[id].depth+'bb',...tags],...text,
  });
}

// Condition on the bettor's two known cards. The responder's marginal
// probability already averages all possible blockers, so use raw reach here.
// Only selected hand classes need their suit-specific action table.
export function responseCount(id,bettor,keep,choose){
  const {actor,actions}=nodes[id],seats=jointDeal(id);
  const other=seats.find(s=>s.pos!==actor);
  if(!other?.rows.some(r=>r.combo===bettor))throw Error('Missing bet '+id+' '+bettor);
  const rows=legalReplies(bettor,seats.find(s=>s.pos===actor).rows);
  let n=0;
  for(const row of rows){
    if(!keep(row))continue;
    const detail=suitDecision(id,row.combo);
    if(!detail)throw Error('Missing reply '+id+' '+row.combo);
    actions.forEach((a,i)=>{
      if(choose(a.code))n+=row.reach*detail.freq[i];
    });
  }
  return round(n,3);
}
