import {flopLead} from '../../content/flop/short-report-study.js';
import {chart} from '../../lesson-chart.js';
import {comparison} from '../../lesson-comparison.js';
import matches from '../../matchups.json' with {type:'json'};
import {lookup} from '../../matchups.js';
import nodes from '../../data.js';
import {suitDecision} from '../../suit-decisions.js';
import {replyEquity} from '../../reply-equity.js';
import {boardText} from '../../notation.js';

export {range as grid,exhibit} from '../review-tools.js';

// Only use an ordinary bet size at a first-bet decision. A raise is to a
// total, so this split would misstate the price at a later decision.
export function firstBets(label,examples,note,after=0){
  return comparison(label,['情境','過牌','≤40%','>40%'],()=>Object.entries(examples).map(([name,id])=>{
    const n=nodes[id];
    if(!n||n.street!=='flop'||!['','X'].includes(n.line[1]))throw Error('Not a first bet '+id);
    const cells=[0,0,0];
    for(const a of n.actions){
      const index=a.code==='X'?0:a.jam||a.code==='RAI'||+a.code.slice(1)>.4*n.pot?2:1;
      cells[index]+=a.freq;
    }
    return [name,cells];
  }),note,{after,columnColors:['call','raise','raise']});
}

export function defence(label,examples,note,after=0){
  return comparison(label,['情境','棄牌','跟注','加注'],()=>Object.entries(examples).map(([name,id])=>{
    const n=nodes[id];
    if(!n?.actions.some(a=>a.code==='F'))throw Error('Not facing a bet '+id);
    const cells=[0,0,0];
    for(const a of n.actions)cells[a.code==='F'?0:a.code==='C'?1:2]+=a.freq;
    return [name,cells];
  }),note,{after,columnColors:['fold','call','raise']});
}

export function comboEV(label,examples,note,after=0){
  return chart(label,()=>examples.map(([name,id,combo,move,other])=>{
    const {ev}=suitDecision(id,combo);
    const value=code=>ev[nodes[id].actions.findIndex(a=>a.code===code)];
    const diff=value(move)-value(other);
    if(!Number.isFinite(diff))throw Error('Missing combo EV '+id+' '+combo);
    return [name,+diff.toFixed(4)];
  }),note,null,' bb',after);
}

// All three columns condition on the same two cards. The final column
// pools all raises, including a shove. The values are showdown shares.
export function afterWager(label,reply,combos,note,{jamOnly=false}={}){
  return comparison(label,['大盲','出手前','被跟注',jamOnly?'對全下':'被加注'],()=>combos.map(combo=>{
    const result=replyEquity(reply,combo);
    const values=[result?.total.equity,result?.call.equity,result?.raise.equity];
    if(!values.every(Number.isFinite)||result.hero!=='BB')throw Error('Missing BB reply '+reply+' '+combo);
    return [boardText(combo),values];
  }),note,{after:1,columnColors:['fold','call',jamOnly?'jam':'raise']});
}

// Report percentages are conditional on the actor reaching this decision.
// Name the actor explicitly to avoid attributing a checked-to bet to the
// preflop aggressor when a seat or an extra raise changes the betting order.
export function reportBets(label,examples,note,after=0){
  return comparison(label,['情境','過牌','≤40%','>40%'],()=>examples.map(
    ([name,depth,pot,open,defend,actor,family])=>{
      const r=lookup(matches,depth,pot,open,defend);
      const g=[r?.ip,r?.oop].find(side=>side?.actor===actor)?.groups?.[family];
      if(!g||!Number.isFinite(g.bet-g.small))throw Error('Missing report '+name+' '+actor+' '+family);
      return [name,[(100-g.bet)/100,g.small/100,(g.bet-g.small)/100]];
    }
  ),note,{after,columnColors:['call','raise','raise']});
}

export function buttonDepth(label,family,note,after=0){
  return reportBets(label,[20,30,50,80].map(depth=>
    [depth+'bb',depth,'SRP','BTN','BB','BTN',family]
  ),note,after);
}

// At publication, link a solved example only to the identical preflop
// tree. A check-raise still belongs to IP's bet-after-check report.
export function withFlopReport(lesson){
  if(lesson.family||lesson.matchup)return lesson;
  const first=nodes[lesson.replayFrom??lesson.nodeIds?.[0]];
  if(!first?.board)return lesson;
  const found=matches.filter(m=>m.depth===first.depth&&m.line===first.line[0]);
  if(found.length!==1)return lesson;
  const {depth,pot,opener,defender}=found[0];
  const role=first.line[1].startsWith('X')?'ip':'oop';
  return {...lesson,matchup:{depth,pot,opener,defender,role}};
}

export function dealReport(matchup,example){
  const hand=flopLead(matchup,example);
  const role=hand.line[1]==='X'||hand.actor!==hand.hero?'ip':'oop';
  return {flopLead:hand,matchup:{...matchup,role}};
}
