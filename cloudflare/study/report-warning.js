export const fineRate=n=>+(100*n).toFixed(4)+'%';

// Both report formats carry the frequency at the preflop decision.
// This is neither a fraction of the resulting flop range nor a deal count.
export function rareRaiseNote(r){
  if(!r)return '';
  const jam=r.jam>0?`，直接全下則有 ${+(100*r.jam).toFixed(2)}%`:'';
  const mix=r.combos?`${r.hand?'逐手表裡只有 '+r.hand+' 走這條線，':'把每手牌的加注組數加起來，'}加權約 ${+r.combos.toFixed(3)} 組。`:'';
  return `輪到 ${r.seat} 時，加到 ${r.price}bb 只占 ${fineRate(r.rate)}${jam}。${mix}這份翻牌策略只適用於這個加注尺寸。`;
}
