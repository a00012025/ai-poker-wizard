import {reportExample} from './short-report-study.js';
import nodes from '../../data.js';
import {reportFor} from '../../links.js';
import {distribution} from '../../report-outliers.js';
import {showdownRates} from '../../runout.js';
import {classes,classSize} from '../../hand-classes.js';
import {comboWeight} from '../../third-weights.js';
import {shapes} from '../../postcombo.js';
import {legalReplies} from '../../reply-weights.js';

export const round=(v,digits=2)=>+v.toFixed(digits);
export const deep=(opener,defender,pot,role,family,spread='matched')=>
  ({depth:80,opener,defender,pot,role,family,spread});
const price={SRP:2,'3bet':3,'4bet':4};
export const caller=(m,pot=m.pot,depth=m.depth)=>'d'+depth+'-'+m.opener+'-'+m.defender+'-'+price[pot];
export const open=m=>nodes[caller(m,'SRP')].parent;
export const group=(m,pot=m.pot,depth=m.depth,role=m.role)=>reportFor(caller(m,pot,depth))[role].groups[m.family];
export const pair=m=>distribution(reportFor(caller(m)),m.role,m.family,m.spread);
export const larger=x=>round(x.bet-x.small);

// Count a named subset of the last preflop action. A [hand, live] entry
// removes specified public or private blockers before rounding the total.
export function count(id,code,...subset){
  const n=nodes[id],index=n.actions.findIndex(a=>a.code===code);
  return round(subset.reduce((sum,key)=>{
    const [hand,live]=Array.isArray(key)?key:[key,classSize(key)];
    return sum+comboWeight(hand,n.hands[hand],index)*live/classSize(hand);
  },0),3);
}

// A single exposed matchup freezes both hands. It does not reconstruct
// the range after a flop action or estimate any hand's betting frequency.
export function showdown(board,hero,villain){
  return round(100*showdownRates(board,hero,[villain])[0]);
}

// The second seat has all 169 preflop rows for both the flat and the
// 8bb reraise. This comparison stops before either flop action.
export function lateRange(m,board,hero){
  const n=nodes[caller(m,'SRP')];
  const action=n.actions.findIndex(a=>a.code===(m.pot==='SRP'?'C':'R8'));
  const opponent=[];
  for(const h of classes){
    const w=comboWeight(h,n.hands[h],action)/classSize(h);
    if(!w)continue;
    for(const {combo} of shapes({board},h))opponent.push({combo,w});
  }
  return hero?legalReplies(hero,opponent):opponent;
}

export function againstLate(m,board,hero){
  const live=lateRange(m,board,hero);
  const equity=showdownRates(board,hero,live.map(r=>r.combo));
  let total=0,share=0,ahead=0,strong=0;
  for(const [i,{w}] of live.entries()){
    total+=w;
    share+=w*equity[i];
    if(equity[i]<.5)ahead+=w;
    if(equity[i]<=.2)strong+=w;
  }
  return {equity:round(100*share/total),ahead:round(100*ahead/total),strong:round(100*strong/total)};
}

export function deepLesson(slug,matchup,focus,{tags,extra=[],...body}){
  const {pot,opener,defender}=matchup;
  const first=caller(matchup);
  return {id:'deep-'+slug,matchup,focus,tags:['Chip EV','80bb',pot,opener,defender,...tags],
    nodeIds:[first,nodes[first].parent,...extra],...reportExample(matchup,body)};
}
