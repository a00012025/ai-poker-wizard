import nodes from '../../data.js';
import {dealLesson} from '../../lesson-study.js';
import {replyEquity,replyPercent} from '../../reply-equity.js';
import {answers} from '../turn/turn-responses.js';
import {handClass} from '../../hand-classes.js';
import {round} from '../turn/seated-evidence.js';

export function example(slug,ids,combo,tags,text){
  const [start]=ids;
  const others=new Set(ids.flatMap(id=>[id,nodes[id].parent]));
  others.delete(start);
  const seats=ids.flatMap(id=>[nodes[id].actor,nodes[nodes[id].parent].actor,nodes[id].depth+'bb']);
  return dealLesson(start,combo,[...others],{
    id:'priced-three-'+slug,holding:combo,
    tags:[...new Set(['翻牌','Chip EV','3bet',...seats,...tags])],...text
  });
}

// The class frequency is conditional on reaching the decision. Do not
// average the four suit rows when one card is on the board or rarely arrives.
export function frequency(id,code,hand){
  const {actions,hands}=nodes[id];
  const j=actions.findIndex(a=>a.code===code);
  const value=hand?hands[hand]?.freq[j]:actions[j]?.freq;
  if(!Number.isFinite(value))throw Error('Missing action at '+id+' '+code+' '+hand);
  return replyPercent(value);
}

export const bb=(board,line)=>'c30-BB3-'+board+'-'+line;
export const before=id=>nodes[id].parent;

// Equity belongs to the bettor. The responding hand may arrive with a
// tiny weight, so count even the rows below the strategy table cutoff.
export function versus(id,combo,code,stat='equity'){
  const row=replyEquity(id,combo)?.actions.find(a=>a.code===code);
  if(!Number.isFinite(row?.[stat]))throw Error('No reply for '+[id,combo,code].join(' '));
  return replyPercent(row[stat]);
}
export function arrivals(id,combo,code,accept,d=2){
  const j=nodes[id].actions.findIndex(a=>a.code===code);
  if(j<0)throw Error('No '+code+' at '+id);
  const rows=answers(id,combo).filter(r=>accept(handClass(r.combo),r.combo));
  return round(rows.reduce((s,r)=>s+r.reach*r.freq[j],0),d);
}
export const hj=(board,line)=>'hj3-'+board+'-'+line;

export const later=(depth,board,line)=>'three'+depth+'-hj-btn-'+board+'-'+line;
