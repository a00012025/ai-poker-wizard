import nodes from '../../data.js';
import {replyEquity} from '../../reply-equity.js';
import {showdownRates} from '../../runout.js';
import {encodeReply,legalReplies,weightReply,withThinReplies} from '../../reply-weights.js';
import {suitDecisions} from '../../suit-decisions.js';
import thin from '../../thin-replies.json' with {type:'json'};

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
