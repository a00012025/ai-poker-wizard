import {packStudy} from './study-wire.mjs';
import {chipBook} from './study/opening-strategy.js';
import {isPayoutDecision} from './study/payout-decisions.js';
import {classes} from './study/hand-classes.js';
import {fractionalRange} from './study/equity-weight.js';
import {matchupRoutes} from './study/report-routes.js';

const exact=['deals.json','suit-decisions.json','reply-equity.json','thin-replies.json'];
const deferred=['hands','mass','mixes','costs'];
const equity='equity.json';
// On the published preflop trees this keeps a typical request under 100 KB
// compressed. Keep whole tables except for the cross-format comparison.
const cellsPerSlice=38000;

const firstIn=({actor,line})=>actor!=='BB'&&(!line[0]||/^F(?:-F)*$/.test(line[0]));

// Group an entire board (including its turns), or an entire preflop table.
// A depth comparison visits every opening in one book, across many tables.
function family(node){
  const {mode,depth,board,line,stacks}=node;
  if(board)return ['b',[depth,line[0],board.slice(0,6)]];
  if(mode!=='ChipEV'||!stacks.every(n=>n===stacks[0])){
    // Time series and FT rotations move together. This is a transport key
    // only: keep every decision's actual seats, field and model intact.
    const kind=mode==='ChipEV'?'p-asym':mode==='PKO'?'p-pko':'p-icm';
    return [kind,[...stacks].sort((a,b)=>a-b)];
  }
  if(firstIn(node))
    return [chipBook(node)==='single'?'p-single':'p-open'];
  return ['p-equal',depth];
}

function groupNodes(files,decisions){
  const result={},families=new Map();
  for(const name of decisions){
    for(const [id,n] of Object.entries(files[name])){
      if(Object.hasOwn(result,id))throw new Error('Duplicate study decision '+id);
      const [kind,table]=family(n);
      result[id]=kind;
      if(table===undefined)continue;
      if(!families.has(kind))families.set(kind,new Map());
      const tables=families.get(kind),key=JSON.stringify(table);
      if(!tables.has(key))tables.set(key,{ids:[],weight:0});
      const group=tables.get(key);
      // Leave ChipEV in the shared opening/depth books. Payout can switch
      // seats and models without also downloading every stage's responses.
      if((kind==='p-icm'||kind==='p-pko')&&isPayoutDecision(id,n)){
        result[id]=kind+'-payout';
        group.payout=true;
      }else group.ids.push([id,n]);
      // Count the whole cohort so extracting the payout rows does not
      // repack unrelated tables into previously independent timelines.
      group.weight+=Object.keys(n.hands).length*(n.actions.length+1);
    }
  }
  for(const [kind,tables] of families){
    let index=0,size=0;
    // Large cohorts each occupy a slice. Pack the smaller ones consecutively
    // so the large ones do not interrupt several half-filled slices.
    const large=key=>Number(tables.get(key).weight>=cellsPerSlice);
    const order=[...tables.keys()].sort((a,b)=>large(b)-large(a)||a.localeCompare(b,'en',{numeric:true}));
    for(const key of order){
      const {ids,weight,payout}=tables.get(key);
      if(size&&(kind==='b'||size+weight>cellsPerSlice)){index++;size=0;}
      // A timeline follows the same decision through the other stages.
      // Keep those stages together but defer responses on first-in visits.
      for(const [id,n] of ids){
        result[id]=kind+'-'+index+(payout?(firstIn(n)?'-open':'-reply'):'');
      }
      size+=Math.max(1,weight);
    }
  }
  return result;
}

function splitDecision(node,scene){
  const head={...node},body={};
  for(const field of deferred){
    if(!Object.hasOwn(head,field))continue;
    body[field]=head[field];
    head[field]=null;
  }
  // A compact menu flag occupies the future hands slot until unpacking.
  head.hands=node.mass?.length===classes.length&&node.mass.every(m=>m>0)?2:
    node.mass?.some(m=>m>0)?1:0;
  if(!node.board&&Object.hasOwn(head,'url')){
    body.url=node.url;
    head.url=null;
  }else if(typeof node.url==='string'&&node.url===scene?.url)head.url=true;
  return [head,body];
}

function splitEquity(scene){
  const head={...scene,players:{}},body={players:{}};
  for(const [seat,p] of Object.entries(scene.players)){
    head.players[seat]={...p,rows:fractionalRange(p.rows)};
    body.players[seat]={rows:p.rows};
  }
  return [head,body];
}

// Only the tiny file-order manifest and slice bounds live outside the text
// module. The catalogue keeps the original file, decision and field order.
export function sliceStudy(files){
  const manifest=Object.keys(files);
  const decisions=manifest.filter(name=>{
    const first=Object.values(files[name])[0];
    return first?.hands&&first.actions;
  });
  const chunks=groupNodes(files,decisions),bodies={},actionCounts={};
  const meta={files:{},decisions,deferred,ordered:[],chunks};
  if(files['matchups.json'])meta.routes=matchupRoutes(files['matchups.json']);
  for(const [name,source] of Object.entries(files)){
    const solver=decisions.includes(name),ordered=exact.includes(name);
    if(!solver&&!ordered&&name!==equity){
      const key=name.replace(/\.json$/,'');
      if(key==='meta'||/^[pb]-/.test(key))throw new Error('Reserved study slice name '+name);
      bodies[key]={[name]:source};
      meta.files[name]=Array.isArray(source)?[]:{};
      continue;
    }
    if(ordered)meta.ordered.push(name);
    const catalogue=meta.files[name]=ordered?Object.keys(source):{};
    for(const [id,value] of Object.entries(source)){
      const key=chunks[id];
      if(!key||(!solver&&!key.startsWith('b-')))throw new Error('Unmatched study board '+name+' / '+id);
      const slice=bodies[key]??={};
      const out=slice[name]??={};
      if(ordered)out[id]=value;
      else if(solver){
        [catalogue[id],out[id]]=splitDecision(value,files[equity]?.[id]);
        actionCounts[id]=value.actions.length;
      }else [catalogue[id],out[id]]=splitEquity(value);
    }
  }
  const parts=[packStudy({},{meta})],index={meta:[0,parts[0].length]};
  let offset=parts[0].length;
  for(const [key,body] of Object.entries(bodies)){
    const text=packStudy(body,{actionCounts});
    parts.push(text);
    index[key]=[offset,offset+text.length];
    offset+=text.length;
  }
  return {data:parts.join(''),index,manifest};
}

// Both functions are embedded by bundle-site. Merge only existing containers
// (notably decisions, equity players and imported arrays). Copy descriptors
// without invoking late readers on either side, regardless of response order.
export function applySlice(files,chunk){
  function fill(target,source){
    for(const [key,field] of Object.entries(Object.getOwnPropertyDescriptors(source))){
      if(field.value&&typeof field.value==='object'){
        const prior=Object.getOwnPropertyDescriptor(target,key)?.value;
        if(prior&&typeof prior==='object'){
          fill(prior,field.value);
          continue;
        }
      }
      Object.defineProperty(target,key,field);
    }
  }
  fill(files,chunk);
  return files;
}

export function readSlices(text,index,manifest,unpackStudy,memo=new Map()){
  const decode=(key,cache)=>unpackStudy(text.slice(...index[key]),cache);
  const files=decode('meta'),boards=new Map();
  for(const key of Object.keys(index)){
    if(key==='meta')continue;
    // Preflop tables recur across articles. A board and all of its prices
    // usually serve one drill, so only that request should retain the data.
    if(!key.startsWith('b-')){
      applySlice(files,decode(key,memo));
      continue;
    }
    const load=()=>decode(key);
    boards.set(key,()=>{
      if(!memo.has(load))memo.set(load,load());
      return memo.get(load);
    });
  }
  function defer(target,key,read){
    Object.defineProperty(target,key,{enumerable:true,configurable:true,get:read});
  }
  // The permanent catalogue only points to a loader. Never mount a decoded
  // board here: memo.clear() must release even a previously read combo list.
  for(const name of manifest){
    const table=files[name];
    for(const id of Object.keys(table)){
      const board=boards.get(files.$chunks[id]);
      if(!board)continue;
      const node=table[id];
      if(node===undefined){
        defer(table,id,()=>board()[name][id]);
      }else if(name==='equity.json'){
        for(const [seat,p] of Object.entries(node.players)){
          defer(p,'rows',()=>board()[name][id].players[seat].rows);
        }
      }else if(node&&Object.hasOwn(node,'hands')){
        for(const [field,value] of Object.entries(node)){
          if(value===undefined)defer(node,field,()=>board()[name][id][field]);
        }
      }
    }
  }
  return Object.fromEntries(manifest.map(name=>[name,files[name]]));
}
