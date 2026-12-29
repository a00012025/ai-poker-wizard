import nodes from '../../data.js';
import {suitDecision} from '../../suit-decisions.js';
import reports from '../../matchups.json' with {type:'json'};
import {lookup} from '../../matchups.js';
import {distribution} from '../../report-outliers.js';
import {pathFor} from '../../links.js';
import {reportArrivals} from '../../report-arrivals.js';
import {deck} from '../../board.js';
import {classSize,handClass} from '../../hand-classes.js';
import {madeCategory,showdownRates} from '../../runout.js';

export const spot=(opener,defender,family,role='oop',spread='matched')=>({
  depth:20,pot:'SRP',opener,defender,role,family,spread
});
export const opening=({opener,depth})=>'c'+depth+'-'+opener;
const report=(m,depth=m.depth)=>lookup(reports,depth,m.pot,m.opener,m.defender);
export const caller=m=>pathFor(report(m));

// Report examples can stop at the deal or at IP's decision after a check.
// A report supplies the preflop path, not a hand-specific flop strategy.
export function flopLead(m,{board,hero,afterCheck=false}={}){
  const table=report(m),source=nodes[pathFor(table)];
  const side=table[m.role];
  const seat=hero??side.actor;
  return {
    positions:source.positions,stacks:source.stacks,mode:source.mode,stage:source.stage,
    gametype:table.gametype,depth:table.depth,line:[table.line,afterCheck?'X':'',''],
    actor:afterCheck?table.ip.actor:table.oop.actor,hero:seat,board:board??side.groups[m.family].board,
  };
}

// The report can study IP betting after a check while the reader holds
// OOP's cards. Keep the seat, the action and any concrete cards independent.
export function reportExample(matchup,{lead,...body}){
  if(!lead)return body;
  return {...body,flopLead:flopLead(matchup,lead)};
}

export const group=(m,depth,role=m.role)=>report(m,depth)[role].groups[m.family];
export const sample=m=>distribution(report(m),m.role,m.family,m.spread);
export const round=(n,places=2)=>+n.toFixed(places);
export const larger=x=>round(x.bet-x.small);

// first and second count decisions per 100 deals on one exact board.
// An IP cell already assumes an OOP check. Keep the joint family data separate.
export function flow(m,row){
  const [lead,ip]=m.role==='ip'?[row.other,row.bet]:[row.bet,row.other];
  const after=(100-lead)*ip/100;
  return {first:round(lead),second:round(after),checked:round(100-lead-after)};
}

export function sizes(m,left,right){
  const {peer:a,item:b}=sample(m);
  return [[left+' 小注',a.small],[right+' 小注',b.small],
    [left+' 大於四成',larger(a)],[right+' 大於四成',larger(b)]];
}

// Each cell in the validated preflop report contains reach × action frequency.
// Distribute that mass equally across the suits, then remove the known cards.
// Only positive weights published for this seat enter the estimate. Missing
// opposite-seat details neither remove those weights nor prove a zero.
// No later bet, check or folded seat is inferred from these marginal ranges.
export function range(m,seat,board,hero=''){
  // A range needs the last two preflop decisions, even when the report
  // after a flop check is incomplete and no matched sample is available.
  const line=report(m),flat=nodes[pathFor(line)];
  const arrivals=reportArrivals(line,flat,nodes[flat?.parent]);
  const col=seat===line.oop.actor?1:seat===line.ip.actor?2:undefined;
  if(!col||!arrivals)throw Error('Unavailable preflop range for '+seat+' at '+caller(m));
  if(hero){
    madeCategory(board,hero);
    const key=handClass(hero),own=col===1?2:1;
    if(!arrivals.rows.some(row=>row[0]===key&&row[own]>0))throw Error('No verified arrival for '+key+' at '+caller(m));
  }
  const byHand=new Map();
  for(const row of arrivals.rows){
    if(row[col]>0)byHand.set(row[0],row[col]/classSize(row[0]));
  }
  if(!byHand.size)throw Error('Missing preflop weights for '+seat+' at '+caller(m));
  const deckLeft=deck.filter(c=>!board.includes(c)&&!hero.includes(c));
  const rows=[];
  for(let i=0;i<deckLeft.length;i++)for(let j=0;j<i;j++){
    const combo=deckLeft[i]+deckLeft[j],hand=handClass(combo);
    const weight=byHand.get(hand);
    if(weight)rows.push({hand,combo,weight,category:madeCategory(board,combo)});
  }
  return rows;
}

const sum=rows=>rows.reduce((s,row)=>s+row.weight,0);
export const count=(rows,keep)=>round(sum(rows.filter(keep)),3);
export const portion=(rows,keep)=>round(100*sum(rows.filter(keep))/sum(rows));

// Unplayed benchmark: deal all 990 legal turn/river pairs for each opponent.
// The caller supplies a preflop range, never the conditional flop range.
export function equity(m,opponent,board,hero,keep){
  let rows=range(m,opponent,board,hero);
  if(keep)rows=rows.filter(keep);
  if(!rows.length)throw Error('Empty '+opponent+' range at '+caller(m));
  const scores=showdownRates(board,hero,rows.map(row=>row.combo));
  const share=rows.reduce((s,row,i)=>s+row.weight*scores[i],0);
  return round(100*share/sum(rows));
}

function boards({peer,item}){
  return [peer,item].map(row=>({...row,label:row.board.replace(/[shdc]/g,'')}));
}

export function firstBets(m){
  const d=sample(m),rows=boards(d);
  return [d.oopSeat,d.ipSeat].flatMap((seat,i)=>rows.map(row=>
    [seat+' '+row.label,flow(m,row)[i?'second':'first']]));
}

export function versus(m,opponent,hands){
  const rows=boards(sample(m));
  return hands.flatMap(([label,c])=>rows.map(row=>
    [label+' · '+row.label,equity(m,opponent,row.board,c)]));
}

export function shares(m,keep){
  return boards(sample(m)).flatMap(({board,label})=>[m.opener,m.defender].map(seat=>
    [seat+' '+label,portion(range(m,seat,board),row=>keep(row,board))]));
}

// Use only for unpaired boards in descending order.
export const topPair=({hand,category},board)=>category===1&&hand.includes(board[0]);

export function reply(id,combo,code){
  const index=nodes[id].actions.findIndex(a=>a.code===code);
  return round(100*suitDecision(id,combo).freq[index]);
}

export function lesson(slug,matchup,focus,{tags,extra=[],...body}){
  return {
    id:'short-report-'+slug,matchup,focus,
    tags:['Chip EV','20bb','SRP',matchup.opener,matchup.defender,...tags],
    nodeIds:[caller(matchup),opening(matchup),...extra],...reportExample(matchup,body)
  };
}
