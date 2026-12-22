import nodes from '../../data.js';
import {legalReplies,withThinReplies} from '../../reply-weights.js';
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
