import {reportFor} from '../../links.js';
import {spr} from '../../matchups.js';
import {caller,opening,group,range,count,portion,round,flow,flopLead} from './short-report-study.js';
import {chart} from '../../lesson-chart.js';
import {boardText} from '../../notation.js';
import {deck} from '../../board.js';
import {showdownRates} from '../../runout.js';
import {pct} from '../../frequency.js';

export const spot=(depth,opener,defender,family,role='oop',spread)=>({
  depth,pot:'SRP',opener,defender,role,family,...(spread?{spread}:{})
});

export function lesson(slug,m,flat,open,tags,{decisions,lead,...body}){
  const afterCheck=m.role==='ip'&&lead?.hero!==reportFor(caller(m)).oop.actor;
  const focusByNode={[caller(m)]:flat,[opening(m)]:open,...decisions};
  return {
    id:'ring-single-'+slug,matchup:m,flopLead:flopLead(m,{afterCheck,...lead}),focus:flat,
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

// Undo floating-point noise from SPR × pot before comparing an all-in
// against a stated chip amount (for example, 30bb less a 2.1bb open).
const flopStack=report=>round(spr(report)*report.potBb,9);

export function validateRaise(report,bet,to){
  const behind=flopStack(report);
  if(!(bet>0&&to>bet&&to<=behind&&(to>=2*bet||to===behind)))throw new RangeError('Invalid raise size');
  return behind;
}

// The announced flop bet belongs to the pot. A call completes both stacks.
export function shovePrice(m,bet){
  const report=reportFor(caller(m));
  const behind=flopStack(report);
  return round(100*(behind-bet)/(report.potBb+2*behind));
}

// Frequency is measured before seeing the shove. Gain is conditional on
// facing it. Keep both unrounded, including very rare preflop traps.
export function shoveCall(m,seat,board,hero,invested,shove){
  const report=reportFor(caller(m)),behind=flopStack(report);
  if(!(invested>=0&&invested<behind))throw new RangeError('Invalid amount already committed');
  const cards=[],weights=[];
  let total=0,mass=0;
  for(const r of range(m,seat,board,hero)){
    total+=r.weight;
    const p=Number(shove(r));
    if(!(p>=0&&p<=1))throw new RangeError('Invalid shove frequency');
    if(!p)continue;
    cards.push(r.combo);
    weights.push(r.weight*p);
    mass+=r.weight*p;
  }
  if(!mass)throw new RangeError('No hands shove');
  const rates=showdownRates(board,hero,cards);
  const equity=rates.reduce((sum,x,i)=>sum+x*weights[i],0)/mass;
  const frequency=mass/total;
  const gain=equity*(report.potBb+2*behind)-(behind-invested);
  return {frequency,equity,gain,average:frequency*gain};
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
  const pot=reportFor(caller(m)).potBb;
  return betResult(board,hero,rows,pot,bet,call).shown;
}

function betResult(board,hero,rows,pot,bet,call){
  const scores=showdownRates(board,hero,rows.map(r=>r.combo));
  let total=0,called=0,wins=0,folds=0;
  for(const [i,row] of rows.entries()){
    total+=row.weight;
    if(call(row,board)){
      called+=row.weight;
      wins+=row.weight*scores[i];
    }else{
      folds+=row.weight*(1-scores[i]);
    }
  }
  const protection=pot*folds/total;
  const value=bet*(2*wins-called)/total;
  const shown={
    called:called?round(100*wins/called):null,
    frequency:round(100*called/total),
    gain:round(protection+value,3),value:round(value,3),protection:round(protection,3)
  };
  return {total,gain:protection+value,shown,scores};
}

// Compare a lead with checking down. First count every continuing hand as
// a call. Where villain raises instead, hero must decide once for that
// whole range whether to match the raise or surrender the pot.
export function leadAndRespond(m,opponent,board,hero,bet,to,call,raise){
  const rows=range(m,opponent,board,hero);
  const report=reportFor(caller(m)),pot=report.potBb;
  validateRaise(report,bet,to);
  const base=betResult(board,hero,rows,pot,bet,r=>raise(r)||call(r));
  let raised=0,won=0;
  for(const [i,r] of rows.entries()){
    if(!raise(r))continue;
    raised+=r.weight;
    won+=r.weight*base.scores[i];
  }
  const match=(to-bet)*(2*won-raised);
  const fold=-(pot+2*bet)*won;
  return {
    flat:base.shown.gain,gain:round(base.gain+Math.max(match,fold)/base.total,3),
    price:round(100*(to-bet)/(pot+2*to)),raised:round(100*raised/base.total),
    equity:raised?round(100*won/raised):null
  };
}

// The exercise gives IP a second check on every turn. Decide whether to
// bet only after summing calls and folds across the whole remaining range.
// Each flop combo contributes 45 turns. Postpone rounding until the end.
export function delayedBet(m,opponent,board,hero,bet,call,checked){
  const available=range(m,opponent,board,hero);
  const rows=checked?available.filter(checked):available;
  const pot=reportFor(caller(m)).potBb;
  const cards=[];
  let total=0,bets=0,gain=0;
  for(const card of deck){
    if(board.includes(card)||hero.includes(card))continue;
    const rest=rows.filter(r=>!r.combo.includes(card));
    if(!rest.length)continue;
    const x=betResult(board+card,hero,rest,pot,bet,call);
    cards.push({card,...x.shown});
    total+=x.total;
    if(x.gain>0){
      bets+=x.total;
      gain+=x.total*x.gain;
    }
  }
  if(!total)throw new RangeError('No hands reach the turn');
  return {cards,bet:round(100*bets/total),gain:round(gain/total,3)};
}

export function river(seats,board,hero,opponents,initial,title,paragraphs,insight){
  const label=boardText(board)+'，'+seats[0]+' 拿 '+boardText(hero)+' 對 '+seats[1]+' 的攤牌權益';
  const part=step(title,paragraphs,label,()=>duels(board,hero,...opponents),insight);
  return {...part,riverStudy:{board,seats,hands:[[hero],opponents],initial}};
}
