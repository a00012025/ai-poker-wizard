import {replyEquity} from '../../reply-equity.js';
import {legalReplies} from '../../reply-weights.js';
import nodes from '../../data.js';
import {jointDeal} from '../../deal-mass.js';
import {dealLesson} from '../../lesson-study.js';
import {suitDecision} from '../../suit-decisions.js';
import reports from '../../matchups.json' with {type:'json'};
import {lookup} from '../../matchups.js';

export function scene(topic,slug,id,combo,refs,{tags,...article}){
  return dealLesson(id,combo,refs,{id:'core-board-'+slug,topic,tags:['翻牌','Chip EV',...tags],...article});
}

export const percent=rate=>+(rate*100).toFixed(2);

// A hand can be an exact two-card holding or a rank class. Only an omitted
// hand should ever fall back to the actor's entire range.
export function rate(id,code,hand){
  const node=nodes[id];
  const frequencies=hand&&(hand.length===4?suitDecision(id,hand):node.hands[hand]).freq;
  let rate=0,matched=false;
  for(const [i,a] of node.actions.entries()){
    if(code==='bet'?!a.code.startsWith('R'):a.code!==code)continue;
    matched=true;
    rate+=frequencies?frequencies[i]:a.freq;
  }
  if(!matched)throw new Error('Missing action '+id+' '+code);
  return percent(rate);
}

// Use legal pairs of hands to weight the distribution. A single player's
// normalised reach is not the probability of that deal after card removal.
export function portion(id,seat,accept){
  const rows=jointDeal(id).find(p=>p.pos===seat).rows;
  return percent(rows.reduce((sum,row)=>accept(row)?sum+row.p:sum,0));
}

export function family({depth,pot,opener,defender,role,family}){
  return lookup(reports,depth,pot,opener,defender)[role].groups[family];
}

export function dealEquity(id,combo){
  return jointDeal(id).find(p=>p.pos===nodes[id].actor).rows.find(row=>row.combo===combo).equity;
}

// The OOP player holds combo. Count the remaining IP combinations.
export function remaining(id,combo,keys){
  const rows=legalReplies(combo,jointDeal(id)[0].rows);
  return +rows.reduce((sum,r)=>keys.includes(r.key)?sum+r.reach:sum,0).toFixed(2);
}

// In the fold branch only, compare winning the pot to running both hands
// to showdown without further betting. Raises and calls do not contribute.
export function deniedShare(id,combo){
  const {fold}=replyEquity(id,combo);
  const pot=nodes[nodes[id].parent].pot;
  return +(pot*fold.share*(1-fold.equity)).toFixed(3);
}
