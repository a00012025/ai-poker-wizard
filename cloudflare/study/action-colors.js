export const actionColors={fold:'#657996',call:'#087b69',raise:'#ad263e',jam:'#713bb1'};
export function actionColor({code,jam}){
  if(code==='C'||code==='X')return actionColors.call;
  if(code==='F')return actionColors.fold;
  return jam||code==='RAI'?actionColors.jam:actionColors.raise;
}
