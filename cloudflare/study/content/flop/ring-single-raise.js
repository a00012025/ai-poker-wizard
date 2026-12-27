import {reportFor} from '../../links.js';
import {showdownRates} from '../../runout.js';
import {caller,range,round} from './short-report-study.js';
import {shovePrice,validateRaise} from './ring-single-study.js';

// Given a hypothetical flop bet, compare a flat call and a raise to 'to'.
// Remaining choices are fold, call or shove by the bettor. There is a single
// call/fold decision against the aggregate shove range. Both calls go straight
// to showdown. Values are relative to folding to the original bet.
export function raiseNow(m,opponent,board,hero,bet,to,response,first){
  const rows=range(m,opponent,board,hero).filter(first);
  if(!rows.length)throw new RangeError('Empty betting range');
  const report=reportFor(caller(m)),pot=report.potBb;
  const behind=validateRaise(report,bet,to);
  const rates=showdownRates(board,hero,rows.map(r=>r.combo));
  let total=0,flat=0,fold=0,call=0,called=0,jam=0,jammed=0;
  for(const [i,row] of rows.entries()){
    const w=row.weight,share=w*rates[i];
    total+=w;flat+=share;
    switch(response(row)){
      case 'fold':fold+=w;break;
      case 'call':call+=w;called+=share;break;
      case 'jam':
        if(to===behind)throw new RangeError('No chips left to re-raise');
        jam+=w;
        jammed+=share;
        break;
      default:throw new Error('Unknown response');
    }
  }
  const jamGain=jammed*(pot+2*behind)-jam*(behind-to);
  const stay=flat*(pot+2*bet)/total-bet;
  const raise=(fold*(pot+bet)+called*(pot+2*to)-call*to-jam*to+Math.max(0,jamGain))/total;
  return {
    flat:round(stay,3),raise:round(raise,3),delta:round(raise-stay,3),
    fold:round(100*fold/total),call:round(100*call/total),jam:round(100*jam/total),
    callEq:call?round(100*called/call):null,jamEq:jam?round(100*jammed/jam):null,
    price:shovePrice(m,to),jamGain:jam?round(jamGain/jam,3):null
  };
}
