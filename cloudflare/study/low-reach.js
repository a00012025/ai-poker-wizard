// Some final responses have a tiny positive weight below the grid's
// reporting precision. Use the separately verified excerpt for these
// classes only, keeping existing hands (and their display order) intact.
export function includeLowReach(actions,excerpts){
  let out=actions;
  for(const [key,excerpt] of Object.entries(excerpts)){
    const n=actions[key];
    if(!n)continue;
    for(const field of ['parent','actor','depth','line','pot','url','actions','unit']){
      if(JSON.stringify(n[field])!==JSON.stringify(excerpt[field]))throw Error('Mismatched '+field+' at '+key);
    }
    const missing=Object.entries(excerpt.hands).filter(([hand])=>!n.hands[hand]);
    if(!missing.length)continue;
    if(out===actions)out={...actions};
    out[key]={...n,hands:{...n.hands,...Object.fromEntries(missing)}};
  }
  return out;
}
