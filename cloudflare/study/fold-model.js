const round=x=>+x.toFixed(3);

// The interactive window and the text version must use the same boards,
// folded seats and call price. Both start with the unconditioned deck.
export function foldFigure(data,foldSeat,label,insight){
  return build(data.spots,data.call,{label,insight,foldSeat,foldHand:data.hand});
}

export function callFigure(data,hands,label,insight,caller='BTN',pusher='BB'){
  const items=Object.fromEntries(hands.map(h=>[h,{...data.hands[h],pot:data.pot}]));
  return build(items,data.call,{label,insight,after:1,foldSeat:pusher,foldOpener:caller,foldHand:hands[0]});
}

function build(items,call,chart){
  const folds={},rows=[];
  for(const [key,spot] of Object.entries(items)){
    const levels=[{folds:0,equity:spot.base,margin:0},...spot.steps];
    folds[key]=levels.map(({folds:count,equity,margin})=>{
      rows.push([key+' · '+(count?count+' 家蓋牌':'只看兩家'),round(100*equity)]);
      return {count,equity,margin,price:call/spot.pot,profit:round(spot.pot*equity-call)};
    });
  }
  return {...chart,unit:'%',folds,rows};
}
