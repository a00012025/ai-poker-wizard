import {packStudy} from './study-wire.mjs';
import {chipBook} from './study/opening-strategy.js';
import {isPayoutDecision} from './study/payout-decisions.js';
import {classes,gridCoverage} from './study/hand-classes.js';
import {fractionalRange} from './study/equity-weight.js';
import {matchupRoutes} from './study/report-routes.js';
import {priorDecision} from './study/seat-history.js';

const exact=['deals.json','suit-decisions.json','reply-equity.json','thin-replies.json'];
const deferred=['hands','mass','mixes','costs','grid'];
const equity='equity.json';
// On the published preflop trees this keeps a typical request under 100 KB
// compressed. Separate first responses from later actions on large trees.
const cellsPerSlice=38000;

const firstIn=({actor,line})=>actor!=='BB'&&(!line[0]||/^F(?:-F)*$/.test(line[0]));

// Start with an entire board (including turns), or an entire preflop table.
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

// Opening comparisons visit a dozen boards and only need the two opening
// seats. In large trees keep those together, separate the responses, and
// group turns that appear side by side in the same player's suit trail.
function splitBoard(ids,nodes,charts,chunks,related,deals,dealKeys){
  const rows=ids.reduce((sum,id)=>sum+Object.values(charts?.[id]?.players??{})
    .reduce((n,p)=>n+p.rows.length,0),0);
  // Roughly 60 KB compressed. Keep small solves in a single round trip.
  if(ids.length<3||rows<3600)return;
  const base=chunks[ids[0]],groups=new Map(),lanes=new Map(),links=[];
  for(const id of ids){
    const n=nodes[id],flop=n.board.length===6,from=priorDecision(nodes,n);
    const lane=flop?'flop':n.board+'/'+n.line[1];
    if(!lanes.has(lane))lanes.set(lane,new Set());
    links.push({id,lane,from});
    // Even a response to a turn lead can be the first action by IP on
    // this turn. Its previous decision belongs to the flop in that case.
    let group=lane;
    if(flop)group=n.line[1]&&n.line[1]!=='X'?'prices':'opening';
    else if(nodes[from]?.board.length===6)group='from/'+from+'/'+n.line[1];
    if(!groups.has(group))groups.set(group,base+'-'+groups.size);
    chunks[id]=groups.get(group);
    lanes.get(lane).add(chunks[id]);
  }
  // Plot all physical holdings on the current street. Flop curves always
  // include the prices, so they can carry this data without another fetch.
  // A turn opens its own deal table. Following a suit into another turn
  // needs its strategy, not every opponent holding on that turn.
  const byLane=new Map();
  for(const {id,lane} of links){
    if(!Object.hasOwn(deals,id))continue;
    if(!byLane.has(lane)){
      const prices=lane==='flop'&&groups.get('prices');
      byLane.set(lane,prices||base+'-'+byLane.size+'-d');
    }
    dealKeys[id]=byLane.get(lane);
    lanes.get(lane).add(dealKeys[id]);
  }
  // One hop only. The equity rail can change prices on the same street.
  // The suit panel needs the previous and next decisions by the same seat,
  // but it never recursively expands the next player's whole street.
  const needs=new Map();
  for(const {id,lane} of links)needs.set(id,new Set(lanes.get(lane)));
  for(const {id,from} of links){
    if(!needs.has(from))continue;
    needs.get(id).add(chunks[from]);
    needs.get(from).add(chunks[id]);
  }
  for(const [id,keys] of needs){
    keys.delete(chunks[id]);
    related[id]=[...keys];
  }
}

function preflopPart(kind,payout,node){
  // The opening comparison sweeps every seat, including SB versus BB.
  // Squeezes and responses to 3bets need none of those hand-level EVs.
  if(kind==='p-equal'){
    const active=node.line[0].split('-').filter(a=>a!=='F');
    if(active.length===1)return '-defend';
    // The jam explorer also needs the opener's response, but never the
    // squeezes, calls or non-all-in branches at the same stack depth.
    if(active.length===2&&active[0].startsWith('R')&&active[1]==='RAI')return '-jam';
  }
  // A timeline follows the same decision through the other stages.
  if(payout)return firstIn(node)?'-open':'-reply';
  return '';
}

function groupNodes(files,decisions){
  const chunks={},related={},dealKeys={},boards={},families=new Map();
  for(const name of decisions){
    for(const [id,n] of Object.entries(files[name])){
      if(Object.hasOwn(chunks,id))throw new Error('Duplicate study decision '+id);
      const [kind,table]=family(n);
      chunks[id]=kind;
      if(kind==='b')boards[id]=n;
      if(table===undefined)continue;
      if(!families.has(kind))families.set(kind,new Map());
      const tables=families.get(kind),key=JSON.stringify(table);
      if(!tables.has(key))tables.set(key,{ids:[],weight:0});
      const group=tables.get(key);
      // Leave ChipEV in the shared opening/depth books. Payout can switch
      // seats and models without also downloading every stage's responses.
      if((kind==='p-icm'||kind==='p-pko')&&isPayoutDecision(id,n)){
        chunks[id]=kind+'-payout';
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
      for(const [id,n] of ids)chunks[id]=kind+'-'+index+preflopPart(kind,payout,n);
      if(kind==='b')splitBoard(ids.map(([id])=>id),boards,files[equity],chunks,related,files['deals.json']??{},dealKeys);
      size+=Math.max(1,weight);
    }
  }
  return {chunks,related,dealKeys};
}

function splitDecision(node,scene){
  const head={...node},body={};
  for(const field of deferred){
    if(!Object.hasOwn(head,field))continue;
    if(field==='grid'){
      const coverage=gridCoverage(node);
      // Keep a short or empty matrix literal for its actual menu semantics.
      // Booleans in this slot are reserved for a real grid's coverage.
      if(coverage===undefined&&typeof head.grid==='string')continue;
      body.grid=node.grid;
      head.grid=coverage??null;
      continue;
    }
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
  const {chunks,related,dealKeys}=groupNodes(files,decisions),bodies={},actionCounts={};
  const meta={files:{},decisions,deferred,ordered:[],chunks,related,dealKeys};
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
      let key=chunks[id];
      if(!key||(!solver&&!key.startsWith('b-')))throw new Error('Unmatched study board '+name+' / '+id);
      if(name==='deals.json')key=dealKeys[id]??key;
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
  return {data:parts.join(''),index,manifest,chunks,related};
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
      const key=files.$chunks[id];
      const board=boards.get(name==='deals.json'?(files.$dealKeys[id]??key):key);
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
  const sources=Object.fromEntries(manifest.map(name=>[name,files[name]]));
  return Object.defineProperties(sources,{
    $chunks:{value:files.$chunks},$related:{value:files.$related},
  });
}
