export const bootAssets=['meta','solutions','partition'];

// Shared by the initial module fetch, history navigation and article panels.
// Only the reports show complete matchup data. Other tools use route labels.
export function toolAssets(name){
  if(['icm','final','pressure','strategy','solutions'].includes(name))return ['icm'];
  if(['matchups','report'].includes(name))return ['matchups','flops-data'];
  if(['flops','flop','families','board'].includes(name))return ['flops-data'];
  return [];
}

export function currentAssets(){
  return toolAssets(location.hash.slice(1).split('/')[0]||location.pathname.split('/')[2]);
}
