import nodes from './data.js';
import charts from './equity.json' with {type:'json'};
import replies from './reply-equity.json' with {type:'json'};
import thin from './thin-replies.json' with {type:'json'};
import {suitDecisions} from './suit-decisions.js';
import {legalReplies,replyLine,weightReply,withThinReplies} from './reply-weights.js';

// Key by the decoded range so a Worker's request cache can release the table.
const ranges=new WeakMap();

// A saved point is 0.001 percentage point. Resolve the binary float
// residue first so a half step such as 67.665% rounds up consistently.
export const replyPercent=x=>Math.round(+(10000*x).toFixed(8))/100;

export function hasReplyEquity(id){
  return Object.hasOwn(replies,id);
}

/** Hero made the preceding bet or raise. Equity is Hero's showdown share
 * against the responder's conditional range, assuming no further betting.
 * Shares are 0..1; mass counts reach-weighted combinations after blockers. */
export function replyEquity(id,combo){
  if(!hasReplyEquity(id)||typeof combo!=='string'||combo.length!==4)return null;
  const source=replies[id],node=nodes[id],chart=charts[id];
  const {actor,hero,runouts}=replyLine(id,nodes);
  const {board,actions,combos}=source;
  const rows=chart?.players[hero]?.rows,other=chart?.players[actor]?.rows;
  if(!rows||!other||source.hero!==hero||source.actor!==actor||
     board!==node.board||source.depth!==node.depth||source.line.join('/')!==node.line.join('/')||
     actions.join('/')!==node.actions.map(a=>a.code).join('/')||rows.length!==source.rows.length||
     rows.length!==source.kept.length||combos.length!==4*rows.length)
    throw new Error('Mismatched reply node '+id);
  const reverse=combo.slice(2)+combo.slice(0,2);
  const index=rows.findIndex(([cards])=>cards===combo||cards===reverse);
  if(index<0)return null;
  const cards=rows[index][0];
  if(combos.slice(4*index,4*index+4)!==cards)throw new Error('Mismatched reply order '+id+' '+cards);
  if(!ranges.has(other))ranges.set(other,withThinReplies(source,suitDecisions(id),thin[id]));
  const legal=legalReplies(cards,ranges.get(other));
  const result=weightReply(actions,legal,source.rows[index],source.kept[index]);
  return {id,board,actor,hero,runouts,combo:cards,...result};
}
