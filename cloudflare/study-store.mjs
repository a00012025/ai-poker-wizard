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
  function decisions(ids,extra=[]){
    return assets([...extra,...ids.map(id=>files.$chunks[id]).filter(Boolean)]);
  }
  return {files,assets,decisions};
}
