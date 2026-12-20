// Each key selects one browser entry and its required menus. Decisions
// themselves are still requested by the controls or by first-assets.js.
export function toolGroup(name){
  if(['ranges','pair','extra'].includes(name))return 'preflop';
  if(['depth','ladder','payout'].includes(name))return 'opening';
  if(name==='jam')return 'jam';
  if(name==='approach')return 'approach';
  if(name==='third')return 'third';
  if(name==='turns')return 'turns';
  if(name==='solutions')return 'catalogue';
  if(['icm','final','pressure','strategy','bounty'].includes(name))return 'events';
  if(name==='equity')return 'equity';
  if(['families','flops','flop','board','matchups','report','compare-flops'].includes(name))return 'flops';
  if(name==='line'||name==='tree')return 'tree';
  if(name==='spot'||name==='hands')return 'hands';
  return '';
}

export function toolAssets(name){
  if(name==='index')return [];
  if(name==='approach')return ['meta','icm'];
  if(name==='third')return ['meta','third'];
  if(name==='solutions')return ['solutions'];
  if(name==='equity'||name==='turns'||name==='compare-flops')return ['meta-boards'];
  if(['matchups','report'].includes(name))return ['matchups'];
  if(['flops','flop'].includes(name))return ['flops-data'];
  if(['board','families'].includes(name))return ['partition','flops-data'];
  const assets=['meta'];
  const group=toolGroup(name);
  if(group==='events'||group==='tree')assets.push('solutions');
  if(group==='hands'||group==='tree')assets.push('meta-boards');
  if(['icm','final','pressure','strategy'].includes(name))assets.push('icm');
  return assets;
}

export function currentTool(){
  return location.hash.slice(1).split('/')[0]||location.pathname.split('/')[2];
}

export function preloadCode(programs,name){
  const key=toolGroup(name);
  return key?programs[key]:programs.root;
}

export function preloadModules(urls){
  for(const url of urls){
    if(document.querySelector('link[rel=modulepreload][href="'+url+'"]'))continue;
    const link=document.createElement('link');
    link.rel='modulepreload';
    link.href=url;
    document.head.append(link);
  }
}

// A failed entry needs a fresh URL. A failed static import may stay in the
// document's module map even then. Only a deliberate retry can reload the
// document, preserving the selected tool or embedded panel.
export async function loadModule(url,attempt,failed){
  try{
    return await import(url+(attempt?'?retry='+attempt:''));
  }catch(error){
    failed();
    throw Object.assign(new Error('Study module unavailable',{cause:error}),{moduleRetry:attempt>0});
  }
}
