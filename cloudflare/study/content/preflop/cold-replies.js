import {size} from '../core/rfi-evidence.js';
import {percent} from '../core/defence-ranges.js';
import {matchPrice,seats,thirdSeat} from './cold-field-lines.js';

// Price to match the last raise, assuming no further bets or calls.
export function breakEven(id){
  const {cost,pot}=matchPrice(id);
  return percent(cost/pot);
}

// All players behind the cold 4bettor fold before LJ responds. CO acts
// on the line where LJ also folds. Keep those decisions on the same branch.
function replies(depth,seat,allIn){
  const third=thirdSeat(depth,seat);
  const lj=third+'-'+(allIn?'RAI':size(third))+'-F'.repeat(seats.length-seats.indexOf(seat)-1);
  return {seat,third,lj,co:lj+'-F'};
}

export const quarterReply=replies(25,'BTN',true);
export const thirtyButton=replies(30,'BTN',true);
export const thirtyBlind=replies(30,'BB',true);
export const fortyReplies=seats.map(seat=>replies(40,seat,true));
export const fiftyReplies=seats.map(seat=>{
  const line=replies(50,seat,false);
  return {...line,last:line.co+'-RAI'};
});
