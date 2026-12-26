import stages from './content/icm/button-prize-stages.json' with {type:'json'};
import samples from './content/icm/button-reshove-folds.json' with {type:'json'};

export const prizeSeats=['SB','BB'];
export const prizeHands=['K5s','A9o'];
export const prizeRanks=[1,3,8,27,100,150];

// Only the blind's fold is unconditional. Split pots lead to a distinct
// stack distribution, so assigning half the probability of a win is wrong.
export function prizePaths(seat,hand){
  if(!prizeSeats.includes(seat)||!prizeHands.includes(hand))throw Error('Invalid button prize matchup');
  const {foldKnown,winVsCalls,splitVsCalls,lossVsCalls}=samples[seat.toLowerCase()].hands[hand];
  const call=1-foldKnown;
  const weights={s:foldKnown,w:call*winVsCalls,t:call*splitVsCalls,l:call*lossVsCalls};
  return Object.entries(weights).map(([code,weight])=>{
    const {end,top}=stages[seat][code];
    return {code,weight,stack:end[0],top};
  });
}

export function buttonPrize(seat,hand,top){
  if(!prizeRanks.includes(top))throw Error('Invalid button prize cutoff');
  const paths=prizePaths(seat,hand);
  const fold=stages[seat].f.top[top];
  const jam=paths.reduce((sum,path)=>sum+path.weight*path.top[top],0);
  return {fold,jam,delta:jam-fold};
}
