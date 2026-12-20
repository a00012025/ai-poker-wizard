const round=x=>+x.toFixed(3);

// The interactive window and the text version must use the same boards,
// folded seats and call price. Both start with the unconditioned deck.
export function foldFigure(data,foldSeat,label,insight){
  const folds={},rows=[];
  for(const [seat,spot] of Object.entries(data.spots)){
    const levels=[{folds:0,equity:spot.base,margin:0},...spot.steps];
    folds[seat]=levels.map(({folds:count,equity,margin})=>{
      rows.push([seat+' · '+(count?count+' 家蓋牌':'只看兩家'),round(100*equity)]);
      return {count,equity,margin,price:data.call/spot.pot,profit:round(spot.pot*equity-data.call)};
    });
  }
  return {label,unit:'%',folds,foldHand:data.hand,foldSeat,rows,insight};
}
