import nodes from '../../data.js';
import {chart} from '../../lesson-chart.js';
import {gap} from '../../frequency.js';
import {showdownRates} from '../../runout.js';
import {reportFor} from '../../links.js';
import {spr} from '../../matchups.js';
import {flow,caller,count,equity,group,portion,range,round,flopLead} from './short-report-study.js';

export const has=(...hands)=>r=>hands.includes(r.hand);
export const share=(board,hero,villain)=>round(100*showdownRates(board,hero,[villain])[0]);
export const mass=(title,rows,note,colors=null)=>chart(title,rows,note,colors,' 組');
export const chips=(title,rows,note,colors=null)=>chart(title,rows,note,colors,'bb');

// The report is an aggregate decision. The two ranges are measured one
// street earlier, even for a lesson that links to the IP decision.
export function table(depth,opener,defender,family,role='oop'){
  const matchup={depth,opener,defender,pot:'4bet',family,role};
  const flat=caller(matchup),raise=nodes[flat].parent;
  const g=(key=family,side=role)=>group({...matchup,family:key},depth,side);
  const board=g().board;
  function seat(actor,key){
    const rows=(b=board,h='')=>range(matchup,actor,b,h);
    return {
      n:(keep,b,h)=>count(rows(b,h),keep),
      pct:(keep,b,h)=>portion(rows(b,h),keep),
      // Specify the opposing seat. This checkdown takes no later action as given.
      vs:(hero,keep,b=board)=>equity(matchup,actor,b,hero,keep),
      gap:(hand,action,other)=>gap(key,hand,action,other),
    };
  }
  function lesson(slug,callingHand,raisingHand,{tags,compare=[],spread,extra=[],lead,...body}){
    const lines=[{flat,raise},...compare];
    return {
      id:'ring-four-'+slug,matchup:spread?{...matchup,spread}:matchup,focus:callingHand,
      flopLead:flopLead(matchup,lead),
      nodeIds:[...lines.flatMap(x=>[x.flat,x.raise]),...extra],
      focusByNode:{[raise]:raisingHand},
      tags:['Chip EV',depth+'bb','4bet',opener,defender,...tags],...body,
    };
  }
  return {matchup,board,flat,raise,g,lesson,open:seat(opener,raise),call:seat(defender,flat)};
}

// This is an explicit what-if, never a recovered solver action. The initial
// pot is already on the table. Compare calling rules on identical legal deals.
export function shove(line,hero,accept){
  const report=reportFor(line.flat);
  const pot=report.potBb,risk=pot*spr(report);
  const rows=range(report,report.defender,line.board,hero);
  const scores=showdownRates(line.board,hero,rows.map(row=>row.combo));
  let total=0,called=0,won=0;
  rows.forEach((row,i)=>{
    total+=row.weight;
    if(accept(row)){
      called+=row.weight;
      won+=scores[i]*row.weight;
    }
  });
  const whenCalled=won/called*(pot+2*risk)-risk;
  return {
    frequency:round(100*called/total),equity:round(100*won/called),
    paid:round(whenCalled),ev:round(((total-called)*pot+called*whenCalled)/total),
  };
}

// A conditional IP percentage is usable here because both reported board
// exemplars coincide. Never multiply two family averages.
export function actions(line){
  const a=line.g(undefined,'oop'),b=line.g(undefined,'ip');
  if(a.board!==b.board)throw Error('Different flop examples for '+line.flat);
  const {first,second,checked}=flow({role:'oop'},{bet:a.exampleBet,other:b.exampleBet});
  return [['OOP 先打',first],['IP 先打',second],['雙方過牌',checked]];
}
