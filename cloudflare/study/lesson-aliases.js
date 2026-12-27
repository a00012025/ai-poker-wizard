// Legacy #lesson links need a synchronous exact match before tool navigation.
// One base-36 digit gives the number of characters to reuse from the previous
// URL segment. A longer common prefix stays in the suffix from character 36.
export function encodeAliases(ids){
  let previous='';
  return [...ids].sort().map(id=>{
    const segment=encodeURIComponent(id);
    let prefix=0;
    while(prefix<35&&prefix<segment.length&&previous[prefix]===segment[prefix])prefix++;
    previous=segment;
    return prefix.toString(36)+segment.slice(prefix);
  }).join('/');
}

export function decodeAliases(index){
  if(!index.length)return [];
  let previous='';
  return index.split('/').map(entry=>{
    previous=previous.slice(0,parseInt(entry[0],36))+entry.slice(1);
    return decodeURIComponent(previous);
  });
}
