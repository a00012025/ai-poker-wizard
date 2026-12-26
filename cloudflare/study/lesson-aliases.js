// Legacy #lesson links need a synchronous exact match before tool navigation.
// Sort once at build time and keep only the suffix that changes between IDs.
export function encodeAliases(ids){
  let previous='';
  return [...ids].sort().map(id=>{
    let prefix=0;
    while(prefix<id.length&&previous[prefix]===id[prefix])prefix++;
    previous=id;
    return prefix+':'+id.slice(prefix);
  });
}

export function decodeAliases(entries){
  let previous='';
  return entries.map(entry=>{
    const split=entry.indexOf(':');
    previous=previous.slice(0,Number(entry.slice(0,split)))+entry.slice(split+1);
    return previous;
  });
}
