import {deck} from '../../board.js';
import {reportFor} from '../../links.js';
import {showdownRates} from '../../runout.js';
import {caller,range,round} from './short-report-study.js';

// Two decisions in a stated exercise. Facing a flop lead, call or fold.
// After a check the pot is shown down. Facing a second bet, call or fold
// using the aggregate remaining range for this turn, never the actual combo.
// Each legal (turn, opponent) pair has its preflop weight: there are exactly
// 45 turns per combo, but the total weight varies across the 47 visible turns.
export function secondShot(m,opponent,board,hero,bet,first,nextBet,again){
  const rows=range(m,opponent,board,hero).filter(first);
  if(!rows.length)throw new RangeError('Empty flop bet range');
  const pot=reportFor(caller(m)).potBb+2*bet;
  let total=0,check=0,betMass=0,betAtShowdown=0,callMass=0,secondValue=0;
  const cards=[];
  for(const card of deck){
    if(board.includes(card)||hero.includes(card))continue;
    const available=rows.filter(r=>!r.combo.includes(card));
    if(!available.length)continue;
    const turn=board+card;
    const rates=showdownRates(turn,hero,available.map(r=>r.combo));
    let mass=0,barrel=0,share=0;
    for(const [i,r] of available.entries()){
      mass+=r.weight;
      if(again(r,turn,card)){
        barrel+=r.weight;
        share+=r.weight*rates[i];
      }else check+=pot*r.weight*rates[i];
    }
    total+=mass;
    if(!barrel)continue;
    const call=share*(pot+2*nextBet)-barrel*nextBet;
    betMass+=barrel;
    betAtShowdown+=pot*share;
    if(call>=0){
      callMass+=barrel;
      secondValue+=call;
    }
    cards.push({card,barrel:round(100*barrel/mass),equity:round(100*share/barrel),value:round(call/barrel,3)});
  }
  return {
    once:round((check+betAtShowdown)/total-bet,3),twice:round((check+secondValue)/total-bet,3),
    barrel:round(100*betMass/total),defend:betMass?round(100*callMass/betMass):null,cards
  };
}
