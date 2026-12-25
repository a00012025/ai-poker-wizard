// A spot, flop or turn comparison reads the selected decision. A curve
// also shows the action line and the same seat's suit continuations.
export function decisionAssets({chunks,related},id,mode){
  if(!Object.hasOwn(chunks,id))return [];
  const key=chunks[id],keys=[key];
  if(mode&&related?.[id])keys.push(...related[id]);
  return keys;
}

export const decisionMenu=key=>key?.startsWith('b-')?'meta-boards':key?.startsWith('p-')?'meta':
  key?.startsWith('spread-')?'matchups':null;

// A store belongs to one document. HTTP handles reuse between visits, while
// this map coalesces simultaneous selections and keeps a cache hit synchronous.
export function studyStore(paths,request,unpack,apply,files={},decisionOrder=[],pause=yieldTask){
  const pending=new Map();
  const loaded=new Set();
  // The browser exports this object once. Populate it in data.js spread
  // order even if a later navigation starts with the other catalogue.
  const nodes={};
  Object.defineProperty(files,'$nodes',{value:nodes});
  function reindex(){
    for(const id of Object.keys(nodes))delete nodes[id];
    for(const name of decisionOrder)Object.assign(nodes,files[name]);
  }
  if(files.$chunks){
    for(const key of Object.values(files.$chunks)){
      const name=decisionMenu(key);
      if(name)loaded.add(name);
    }
    reindex();
  }
  async function download(key){
    const urls=Object.hasOwn(paths,key)?paths:files.$paths;
    if(!urls||!Object.hasOwn(urls,key))throw new Error('Unknown study slice');
    const response=await request(urls[key]);
    if(!response.ok)throw new Error('Study data unavailable ('+response.status+')');
    return response.text();
  }
  async function read(key,ready){
    // Direct visits preload their selection in HTML. On a tool switch,
    // its URL may still be in the incoming catalogue.
    if(ready&&!Object.hasOwn(paths,key))await ready;
    const [body]=await Promise.all([download(key),ready]);
    // Publish a complete catalogue atomically. While an expansion yields,
    // unrelated requests can finish and selections still share this promise.
    const chunk=key==='meta'?await unpack(body,undefined,pause):unpack(body);
    apply(files,chunk);
    if(key==='meta'||key==='meta-boards')reindex();
    loaded.add(key);
  }
  function load(key){
    if(loaded.has(key))return null;
    if(pending.has(key))return pending.get(key);
    // Fetch the first selection alongside its menu, and wait only for
    // that menu before installing the selection's lazy fields.
    const parent=decisionMenu(key);
    const ready=parent&&Object.hasOwn(paths,parent)?load(parent):null;
    const task=read(key,ready).finally(()=>pending.delete(key));
    pending.set(key,task);
    return task;
  }
  function assets(keys){
    const requests=[];
    for(const key of new Set(keys)){
      const task=load(key);
      if(task)requests.push(task);
    }
    return requests.length?Promise.all(requests):null;
  }
  function decisions(ids,extra=[],mode){
    const layout={chunks:files.$chunks??{},related:files.$related};
    const selected=assets([...extra,...ids.flatMap(id=>decisionAssets(layout,id,mode))]);
    if(ids.some(id=>!Object.hasOwn(layout.chunks,id))){
      // A navigation can arrive before its lookup table. Start known rows
      // now and retry the missing IDs once a pending catalogue is available.
      const menus=['meta','meta-boards'].map(key=>pending.get(key)).filter(Boolean);
      if(menus.length){
        const missing=ids.filter(id=>!Object.hasOwn(layout.chunks,id));
        return Promise.all([selected,Promise.any(menus).then(()=>decisions(missing,[],mode))]);
      }
    }
    return selected;
  }
  return {files,assets,decisions};
}

export function yieldTask(){
  return globalThis.scheduler?.yield?.()??new Promise(resolve=>setTimeout(resolve,0));
}
