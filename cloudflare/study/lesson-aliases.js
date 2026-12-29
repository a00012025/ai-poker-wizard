// Hash navigation must be an exact, synchronous match, including on a cold
// article visit. Reuse prefixes, then compress repeated words like "queen"
// and "blind". A literal colon is always escaped by encodeURIComponent.
export function encodeAliases(ids){
  let previous='';
  const counts=new Map();
  const rows=[...ids].sort().map(id=>{
    const segment=encodeURIComponent(id);
    let prefix=0;
    while(prefix<35&&prefix<segment.length&&previous[prefix]===segment[prefix])prefix++;
    previous=segment;
    const words=segment.slice(prefix).split('-');
    for(const word of words)counts.set(word,(counts.get(word)??0)+1);
    return [prefix.toString(36),words];
  });
  if(!rows.length)return [];
  const keys=new Map();
  for(const [w,n] of [...counts].sort((a,b)=>b[1]-a[1])){
    const ref=':'+keys.size.toString(36);
    if((w.length-ref.length)*n>w.length+1)keys.set(w,ref);
  }
  return [[...keys.keys()].join('-'),rows.map(([prefix,words])=>
    prefix+words.map(w=>keys.get(w)??w).join('-')).join('/')];
}

export function decodeAliases([dictionary,index]){
  if(!index)return [];
  const words=dictionary.split('-');
  let previous='';
  return index.split('/').map(entry=>{
    const tail=entry.slice(1).replace(/:([0-9a-z]+)/g,(_,i)=>words[parseInt(i,36)]);
    previous=previous.slice(0,parseInt(entry[0],36))+tail;
    return decodeURIComponent(previous);
  });
}
