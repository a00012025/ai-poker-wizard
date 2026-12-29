// Inferred all-in replies only have the aggressor's original spot.
// An approximate grid cell also has no hand-level action EVs.
export function rangeEVPath(spot,hand){
  if(spot.sourceLabel||!spot.hands[hand]||spot.approx?.includes(hand))return null;
  return '/study/spot/'+spot.id+'/'+hand;
}
