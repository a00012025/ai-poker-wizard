import {reportFor} from '../../links.js';
import {spr} from '../../matchups.js';
import {caller,opening,group,range,count,portion,round,flow,flopLead} from './short-report-study.js';
import {chart} from '../../lesson-chart.js';
import {boardText} from '../../notation.js';
import {showdownRates} from '../../runout.js';
import {pct} from '../../frequency.js';

export const spot=(depth,opener,defender,family,role='oop',spread)=>({
  depth,pot:'SRP',opener,defender,role,family,...(spread?{spread}:{})
});

export function lesson(slug,m,flat,open,tags,{decisions,lead,...body}){
  const focusByNode={[caller(m)]:flat,[opening(m)]:open,...decisions};
  return {
    id:'ring-single-'+slug,matchup:m,flopLead:flopLead(m,lead),focus:flat,
    focusByNode,nodeIds:Object.keys(focusByNode),
    tags:['Chip EV','SRP',m.depth+'bb',m.opener,m.defender,...tags],...body
  };
}

export function step(title,paragraphs,label,build,insight,unit='%',colors=null){
  return {title,paragraphs,chart:chart(label,build,insight,colors,unit,paragraphs.length>2?1:0)};
}

export const families=(m,keys,metric='bet')=>Object.entries(keys).map(([family,label])=>[
  label,group({...m,family})[metric]
]);

export const calls=(m,...hands)=>hands.map(h=>[h,pct(caller(m),a=>a.code==='C',h)]);

export function sharedFlop(m){
  const {oop,ip}=reportFor(caller(m));
  const a=oop.groups[m.family],b=ip.groups[m.family];
  if(!a.board||a.board!==b.board)throw new RangeError('Different SRP flops');
  const x=flow({role:'oop'},{bet:a.exampleBet,other:b.exampleBet});
  return [[oop.actor+' 先打',x.first],[ip.actor+' 先打',x.second],['雙方過牌',x.checked]];
}

// Each subset is counted after the board and (optionally) the other seat's hand.
// Fractions use this same conditional denominator, still before any flop action.
export function holdings(m,seat,board,subsets,hero='',measure=count){
  const rows=range(m,seat,board,hero);
  return Object.entries(subsets).map(([name,keep])=>[name,measure(rows,keep)]);
}

export function densities(m,board,subsets){
  return [m.opener,m.defender].flatMap(seat=>
    holdings(m,seat,board,subsets,'',portion).map(([name,x])=>[seat+' '+name,x]));
}

// Every row holds both players' cards fixed. Equity includes half the pot on ties.
export function duels(board,hero,...hands){
  const shares=showdownRates(board,hero,hands);
  return hands.map((h,i)=>[boardText(h),round(100*shares[i])]);
}

// Compare identical opponents under each alternative holding. Labels use
// physical suits so a blocker is visible even away from the text.
export function matchups(board,hands,...opponents){
  return hands.flatMap(h=>duels(board,h,...opponents).map(([label,x])=>[boardText(h)+' 對 '+label,x]));
}

// The announced flop bet belongs to the pot. A call completes both stacks.
export function shovePrice(m,bet){
  const report=reportFor(caller(m));
  const behind=spr(report)*report.potBb;
  return round(100*(behind-bet)/(report.potBb+2*behind));
}

// Counterfactual, always compared with checking down. Both players make
// exactly one remaining decision. No raises or later bets. Exercises
// can explicitly stipulate which hands check before an in-position bet.
// A fold concedes the other seat's share of the old pot. A call merely
// changes the distribution of the two new wagers. Average over all deals.
export function lastBet(m,opponent,board,hero,bet,call,checked){
  const available=range(m,opponent,board,hero);
  const rows=checked?available.filter(checked):available;
  if(!rows.length)throw new RangeError('No hands reach the proposed bet');
  const scores=showdownRates(board,hero,rows.map(r=>r.combo));
  const pot=reportFor(caller(m)).potBb;
  let total=0,called=0,wins=0,folds=0;
  for(const [i,row] of rows.entries()){
    total+=row.weight;
    if(call(row)){
      called+=row.weight;
      wins+=row.weight*scores[i];
    }else{
      folds+=row.weight*(1-scores[i]);
    }
  }
  const protection=pot*folds/total;
  const value=bet*(2*wins-called)/total;
  return {
    called:called?round(100*wins/called):null,
    frequency:round(100*called/total),
    gain:round(protection+value,3),value:round(value,3),protection:round(protection,3)
  };
}

export function river(seats,board,hero,opponents,initial,title,paragraphs,insight){
  const label=boardText(board)+'，'+seats[0]+' 拿 '+boardText(hero)+' 對 '+seats[1]+' 的攤牌權益';
  const part=step(title,paragraphs,label,()=>duels(board,hero,...opponents),insight);
  return {...part,riverStudy:{board,seats,hands:[[hero],opponents],initial}};
}
