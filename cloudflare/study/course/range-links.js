const path=(id,hand)=>'/study/spot/'+id+'/'+hand;

// Inferred all-in replies only have the aggressor's original spot.
// An approximate grid cell also has no hand-level action EVs.
export function rangeEVPath(spot,hand){
  if(spot.sourceLabel||!spot.hands[hand]||spot.approx?.includes(hand))return null;
  return path(spot.id,hand);
}

// A chart can compare the same hand at different decisions, or different
// hands at the same decision. Keep the source associated with its row.
export function rowLinks(choices){
  return Object.values(choices).map(source=>{
    if(!Array.isArray(source)||!source[1])return null;
    const [id,hand]=source;
    return {href:path(id,hand),hand};
  });
}

export function rowHTML(name,link){
  if(!link)return name;
  const hint='另開 '+link.hand+' 的行動 EV 和完整範圍';
  return '<a class="hand-source" href="'+link.href+'" target="_blank" rel="noopener" title="'+hint+'" aria-description="'+hint+'">'+name+'</a>';
}

export function rowMarkdown(name,link){
  return link?'['+name+'](https://ai-poker-wizard.app'+link.href+'.md)':name;
}
