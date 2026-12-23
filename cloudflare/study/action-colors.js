// Each action serves as both a mark on a dark chart and a tile behind light labels.
export const actionColors={fold:'#6b6159',call:'#087e6b',raise:'#ca374c',jam:'#8c50d0'};
function baseColor({code,jam}){
  if(code==='C'||code==='X')return actionColors.call;
  if(code==='F')return actionColors.fold;
  return jam||code==='RAI'?actionColors.jam:actionColors.raise;
}

export function actionColor(action,node){
  const color=baseColor(action);
  if(color!==actionColors.raise||!node)return color;
  const sizes=node.actions.filter(a=>baseColor(a)===actionColors.raise);
  const index=sizes.findIndex(a=>a.code===action.code);
  return index<0?color:raiseShade(index,sizes.length);
}

// Size lists are ordered from the smallest bet to the largest non-all-in bet.
export function raiseShade(index,count){
  if(index===count-1)return actionColors.raise;
  if(index===0)return 'var(--raise-light)';
  return `color-mix(in srgb,${actionColors.raise} ${100*index/(count-1)}%,var(--raise-light))`;
}
