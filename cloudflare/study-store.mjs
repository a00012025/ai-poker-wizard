// Preload and navigation need the same keys. Spot and family comparisons
// only read the requested node. A curve also shows the action line and
// physical suit continuations. Joint dealing uses the selected scene only.
export function decisionAssets({chunks,related,index},id,mode){
  if(!Object.hasOwn(chunks,id))return [];
  const key=chunks[id],keys=[key];
  if(mode&&related?.[id]){
    keys.push(...related[id]);
    if(['deal','solo','joint'].includes(mode)&&Object.hasOwn(index,key+'-d'))keys.push(key+'-d');
  }
  return keys;
}

// A store belongs to one document. HTTP handles reuse between visits, while
// this map coalesces simultaneous selections and keeps a cache hit synchronous.
export function studyStore(paths,request,unpack,apply,files={}){
  const pending=new Map();
  const loaded=new Set();
  async function read(key){
    if(!Object.hasOwn(paths,key))throw new Error('Unknown study slice');
    const response=await request(paths[key]);
    if(!response.ok)throw new Error('Study data unavailable ('+response.status+')');
    const body=await response.text();
    // Start downloading the first tool's indexes in parallel. Apply the
    // catalogue first so all imported arrays retain their object identity.
    if(key!=='meta'&&pending.has('meta'))await pending.get('meta');
    apply(files,unpack(body));
    loaded.add(key);
  }
  function assets(keys){
    const requests=[];
    for(const key of new Set(keys)){
      if(loaded.has(key))continue;
      if(!pending.has(key))pending.set(key,read(key).finally(()=>pending.delete(key)));
      requests.push(pending.get(key));
    }
    return requests.length?Promise.all(requests):null;
  }
  function decisions(ids,extra=[],mode){
    const layout={chunks:files.$chunks,related:files.$related,index:paths};
    return assets([...extra,...ids.flatMap(id=>decisionAssets(layout,id,mode))]);
  }
  return {files,assets,decisions};
}
