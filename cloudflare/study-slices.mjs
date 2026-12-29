import {createHash} from 'node:crypto';
import {decisionMenu} from './study-store.mjs';
import {packStudy} from './study-wire.mjs';
import {chipBook} from './study/opening-strategy.js';
import {squeezeOpening} from './study/coverage.js';
import {firstLadder} from './study/tool-starts.js';
import {isPayoutDecision} from './study/payout-decisions.js';
import {classes,gridCoverage} from './study/hand-classes.js';
import {fractionalRange} from './study/equity-weight.js';
import {callerIndex,matchupRoutes,sampleCounts,spreadIndex,spreadRoute} from './study/report-routes.js';
import {reportArrivals,thinRaise} from './study/report-arrivals.js';
import {priorDecision} from './study/seat-history.js';
import {suitRows,suitOutcome} from './study/suit-rows.js';

const exact=['deals.json','suit-decisions.json','reply-equity.json','thin-replies.json'];
const deferred=['hands','mass','mixes','costs','grid'];
const equity='equity.json',spreadName='report-spread.json';
// On the published preflop trees this keeps a typical request under 100 KB
// compressed. Separate first responses from later actions on large trees.
const cellsPerSlice=38000;

const firstIn=({actor,line})=>actor!=='BB'&&(!line[0]||/^F(?:-F)*$/.test(line[0]));

// The default ladder's seat and stack, plus 20bb and the 30bb tree/payout
// seats, share one transfer. Switching books from 17bb lands on 16bb.
// A locked hand then needs a row and a column, never the opposite quadrant.
function openingSlice(node){
  const single=chipBook(node)==='single';
  const key=single?'p-single':'p-open';
  const {actor,depth}=node;
  if(actor===firstLadder.seat||(single?depth===16:[firstLadder.depth,20,30].includes(depth)))return key;
  return key+(depth<30?'-short':'-deep')+(['CO','SB'].includes(actor)?'-late':'-early');
}

// Start with an entire board (including turns), or an entire preflop table.
function family(node){
  const {mode,depth,board,line,stacks}=node;
  if(board)return ['b',[depth,line[0],board.slice(0,6)]];
  if(mode!=='ChipEV'||!stacks.every(n=>n===stacks[0])){
    // Time series and FT rotations move together. This is a transport key
    // only: keep every decision's actual seats, field and model intact.
    const kind=mode==='ChipEV'?'p-asym':mode==='PKO'?'p-pko':'p-icm';
    return [kind,[...stacks].sort((a,b)=>a-b)];
  }
  if(firstIn(node))return [openingSlice(node)];
  // Keep the same opener and caller together across depths and third seats.
  // Ordinary 3bet decisions at these depths do not need the squeeze grids.
  const squeeze=squeezeOpening(node);
  if(squeeze)return ['p-sq-'+squeeze.seats];
  return ['p-equal',depth];
}

// Opening comparisons visit a dozen boards and only need the two opening
// seats. On a curve keep all same-street prices, but a turn beyond the
// active flop needs only the player's outcome for each reachable hand.
function splitBoard(ids,nodes,files,{chunks,related,dealKeys,trails}){
  const charts=files[equity],deals=files['deals.json']??{},suits=files['suit-decisions.json'];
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
    // Both seats are compared before any bet on this street. A curve
    // additionally needs every response to a bet on that same line.
    const line=n.line[flop?1:2];
    const opening=!line||line==='X';
    const group=lane+(opening?'-opening':'-prices');
    if(!groups.has(group)){
      // The -d resource still identifies the complete starting turn deal.
      groups.set(group,base+'-'+groups.size+(!flop&&opening?'-d':''));
    }
    chunks[id]=groups.get(group);
    lanes.get(lane).add(chunks[id]);
  }
  // A turn hand needs the complete deal for the selected seat. Leave its
  // rows beside that decision. A flop comparison only shows the published
  // holdings, so its complete deals ride with the prices for the curve.
  const flopDeals=groups.get('flop-prices')||base+'-d';
  for(const {id,lane} of links){
    if(lane!=='flop'||!Object.hasOwn(deals,id))continue;
    dealKeys[id]=flopDeals;
    lanes.get(lane).add(flopDeals);
  }
  // One preview per source: never load the other seat's trail or bring
  // along a turn's EVs and priced replies just to show the onward links.
  const needs=new Map(),previews=new Map();
  for(const {id,lane} of links)needs.set(id,new Set(lanes.get(lane)));
  for(const {id,from} of links){
    if(!needs.has(from))continue;
    needs.get(id).add(chunks[from]);
    if(nodes[from].board.length===6&&nodes[id].board.length===8&&suits?.[from]&&suits[id]){
      if(!previews.has(from))previews.set(from,base+'-t'+previews.size);
      const key=previews.get(from);
      (trails[key]??=[]).push(id);
      needs.get(from).add(key);
    }else needs.get(from).add(chunks[id]);
  }
  for(const [id,keys] of needs){
    keys.delete(chunks[id]);
    related[id]=[...keys];
  }
}

function preflopPart(kind,group,node){
  // The opening comparison sweeps every seat, including SB versus BB.
  // Squeezes and responses to 3bets need none of those hand-level EVs.
  if(kind==='p-equal'){
    const active=node.line[0].split('-').filter(a=>a!=='F');
    if(active.length===1)return chipBook(node)==='single'?'-single':'-defend';
    // The jam explorer also needs the opener's response, but never the
    // squeezes, calls or non-all-in branches at the same stack depth.
    if(active.length===2&&active[0].startsWith('R')&&active[1]==='RAI')return '-jam';
    return '';
  }
  const large=group.weight>cellsPerSlice;
  if(!large&&!group.payout&&!group.timeline)return '';
  if(firstIn(node)){
    // A final-table rotation follows one stack across seats in a single view.
    if(!large||!group.timeline||group.rotates)return '-open';
    return ['CO','BTN','SB'].includes(node.actor)?'-open-late':'-open-early';
  }
  if(!large)return '-reply';
  // Keep each opener's prices and tournament stages together. Adjacent
  // openers share a transfer for LJ/HJ and the paired CO/BTN shove view.
  const opener=node.line[0].split('-').findIndex(code=>code!=='F');
  return '-reply-'+Math.floor(opener/2);
}

const seatOrder=n=>JSON.stringify([n.positions,n.stacks]);

// The third-player comparison follows one opener to SB, BB and back,
// repricing exactly the same eight seats across tournaments. A BTN call
// after CO opens leads to the cold raise / squeeze routes instead.
function thirdSlice(orders,order,slot){
  if(!orders.has(order))orders.set(order,orders.size);
  const [opener,role]=slot.split('-');
  const branch=['UTG','CO','BTN'].includes(opener)&&role!=='BTN'?opener:'multi';
  return 'p-third-'+orders.get(order)+'-'+branch;
}

function groupNodes(files,decisions){
  const layout={chunks:{},related:{},dealKeys:{},trails:{}};
  const {chunks}=layout,boards={},families=new Map();
  const slots=new Map(),orders=new Map();
  for(const table of Object.values(files['third.json']??{})){
    for(const [slot,id] of Object.entries(table))slots.set(id,slot);
  }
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
      }else if(slots.has(id)&&!firstIn(n)){
        group.timeline=seatOrder(n);
        chunks[id]=thirdSlice(orders,group.timeline,slots.get(id));
      }else group.ids.push([id,n]);
      // Count the whole cohort so extracting comparison rows does not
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
      const group=tables.get(key),{ids,weight,timeline}=group;
      if(size&&(kind==='b'||size+weight>cellsPerSlice)){index++;size=0;}
      group.rotates=timeline&&ids.some(([,n])=>firstIn(n)&&seatOrder(n)!==timeline);
      const base=kind+'-'+index;
      for(const [id,n] of ids)chunks[id]=kind==='b'?base:base+preflopPart(kind,group,n);
      if(kind==='b')splitBoard(ids.map(([id])=>id),boards,files,layout);
      size+=Math.max(1,weight);
    }
  }
  return {layout,boards};
}

function packTrail(ids,nodes,files){
  const trails={};
  for(const id of ids){
    const node=nodes[id];
    const rows=suitRows(id,node,files[equity][id],files['suit-decisions.json'][id]);
    trails[id]={actor:node.actor,rows:Array.from(rows.values(),suitOutcome)};
  }
  return packStudy({},{trails});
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

// Either catalogue can start a document. Both provide the original import
// containers, but a decision and its menu fields travel in just one of them.
export function sliceStudy(files){
  const manifest=Object.keys(files);
  const decisions=manifest.filter(name=>{
    const first=Object.values(files[name])[0];
    return first?.hands&&first.actions;
  });
  const {layout,boards:boardNodes}=groupNodes(files,decisions);
  const {chunks,related,dealKeys,trails}=layout,bodies={},actionCounts={};
  const meta={files:{},decisions,deferred,ordered:[],chunks,related:{},dealKeys:{}};
  const boards={files:{},decisions,deferred,ordered:[],chunks,related,dealKeys,positions:{}};
  const matches=files['matchups.json'];
  const spreads={},spreadMenu={};
  if(Object.keys(files[spreadName]??{}).length){
    spreadMenu.spreads=spreadIndex(matches??[],files[spreadName]);
    for(const [id,key] of Object.entries(spreadMenu.spreads)){
      (spreads[key]??={})[id]=files[spreadName][id];
    }
  }
  const tables=decisions.map(name=>files[name]);
  const callers=matches?.map(callerIndex(tables));
  const decision=id=>tables.find(t=>Object.hasOwn(t,id))?.[id];
  const arrivals={},thinRaises={},flopRaises={};
  matches?.forEach((m,i)=>{
    const caller=decision(callers[i]),raiser=decision(caller?.parent);
    const info=thinRaise(m,caller,raiser);
    if(info)thinRaises[i]=info;
    if(info&&m.pot==='SRP'&&m.defender==='BB'&&m.opener!=='SB'){
      for(const role of ['bb','ip']){
        const id=[m.depth,m.opener,role].join('-');
        if(files['flops-data.json']?.[id])flopRaises[id]=info;
      }
    }
    if(!spreadMenu.spreads)return;
    const route=spreadRoute(m);
    const key=spreadMenu.spreads[route+'/ip']??spreadMenu.spreads[route+'/oop'];
    if(!key)return;
    (arrivals[key]??={})[route]=reportArrivals(m,caller,raiser);
  });
  if(matches){
    meta.routes=matchupRoutes(matches);
    // Compare-flops needs only the routes with a solved flop. Resolve the
    // exact preflop price here without sending the entire preflop menu.
    const parents=new Set(Object.values(boardNodes).filter(n=>!n.line[1]).map(n=>n.parent));
    boards.boardRoutes=meta.routes.flatMap((m,i)=>
      callers[i]&&parents.has(callers[i])?[{...m,$caller:callers[i]}]:[]);
  }
  for(const [name,source] of Object.entries(files)){
    const solver=decisions.includes(name),ordered=exact.includes(name);
    meta.files[name]=Array.isArray(source)?[]:{};
    boards.files[name]=Array.isArray(source)?[]:{};
    if(name===spreadName)continue;
    if(!solver&&!ordered&&name!==equity){
      // Keep each supplementary table with its menu without merging its records.
      const key=name==='report-checks.json'?'matchups':
        name==='approach-pressure.json'?'icm':name.replace(/\.json$/,'');
      if(key==='meta'||key==='meta-boards'||/^[pb]-/.test(key))throw new Error('Reserved study slice name '+name);
      (bodies[key]??={})[name]=source;
      continue;
    }
    if(ordered){
      boards.ordered.push(name);
      boards.files[name]=Object.keys(source);
    }
    const positions=[];
    let count=0;
    for(const [id,value] of Object.entries(source)){
      let key=chunks[id];
      if(!key||(!solver&&!key.startsWith('b-')))throw new Error('Unmatched study board '+name+' / '+id);
      if(name==='deals.json')key=dealKeys[id]??key;
      const slice=bodies[key]??={};
      const out=slice[name]??={};
      if(ordered)out[id]=value;
      else if(solver){
        const board=key.startsWith('b-');
        const catalogue=(board?boards:meta).files[name];
        if(board)positions.push(count);
        count++;
        [catalogue[id],out[id]]=splitDecision(value,files[equity]?.[id]);
        actionCounts[id]=value.actions.length;
      }else [boards.files[name][id],out[id]]=splitEquity(value);
    }
    // Only mixed tables need interleaving. Store offsets, not a second ID list.
    if(positions.length&&positions.length<count)boards.positions[name]=positions;
  }
  const parts=[],index={},paths={},versions={},rootPaths={},menus={meta,'meta-boards':boards,matchups:spreadMenu};
  let offset=0;
  function append(key,text){
    const version=versions[key]=createHash('sha256').update(text).digest('hex');
    const path=paths[key]='/study/assets/'+key+'/'+version.slice(0,24)+'.txt';
    const menu=menus[decisionMenu(key)];
    if(menu)(menu.paths??={})[key]=path;
    else rootPaths[key]=path;
    parts.push(text);
    index[key]=[offset,offset+text.length];
    offset+=text.length;
  }
  // Only the report menu advertises its distribution URLs. Neither the
  // site shell nor a decision catalogue needs these charts on first paint.
  for(const [key,rows] of Object.entries(spreads))append(key,packStudy({[spreadName]:rows},{arrivals:arrivals[key]}));
  for(const [key,body] of Object.entries(bodies)){
    const report=body['matchups.json']?{
      callers,thinRaises,...spreadMenu,
      counts:sampleCounts(files['flops-data.json']),
    }:body['flops-data.json']?{flopRaises}:undefined;
    append(key,packStudy(body,{actionCounts,report}));
  }
  for(const [key,ids] of Object.entries(trails))append(key,packTrail(ids,boardNodes,files));
  // Resolve immutable URLs before packing their owning menu. The server
  // retains every path for direct preloads, the shell needs only the roots.
  append('meta',packStudy({},{meta}));
  if(boards.paths)append('meta-boards',packStudy({},{meta:boards}));
  return {data:parts.join(''),index,manifest,chunks,related,paths,versions,rootPaths,reportSpreads:spreadMenu.spreads};
}

// Both functions are embedded by bundle-site. Merge only existing containers
// (notably decisions, equity players and imported arrays). Copy descriptors
// without invoking late readers on either side, regardless of response order.
export function applySlice(files,chunk){
  const joining=files.$chunks&&chunk.$chunks&&(files.$boardOrder||chunk.$boardOrder);
  const importsFirst=chunk.$chunks&&!joining&&Object.keys(files).length>0;
  function moveToEnd(target,ids){
    for(const id of ids){
      const value=target[id];
      delete target[id];
      target[id]=value;
    }
  }
  function fill(target,source){
    for(const [key,field] of Object.entries(Object.getOwnPropertyDescriptors(source))){
      // The other catalogue's empty placeholder must not truncate a menu
      // already populated by its own slice. Preserve any menu properties.
      if(key==='length'&&Array.isArray(source)&&!source.length&&target.length)continue;
      if(field.value&&typeof field.value==='object'){
        const prior=Object.getOwnPropertyDescriptor(target,key)?.value;
        if(prior&&typeof prior==='object'){
          // The two indexes have disjoint rows. Transfer whole row objects,
          // including their flags, without enumerating every field again.
          if(joining&&!Array.isArray(prior))Object.assign(prior,field.value);
          else fill(prior,field.value);
          continue;
        }
      }
      Object.defineProperty(target,key,field);
    }
  }
  fill(files,chunk);
  // Only imported data files participate in source order. A report can
  // already own the shared, non-configurable $paths URL map.
  if(importsFirst)moveToEnd(files,Object.keys(chunk).filter(name=>!name.startsWith('$')));
  if(joining){
    const {decisions,positions}=files.$boardOrder;
    for(const [name,offsets] of Object.entries(positions)){
      const rows=files[name],pre=[],post=[];
      for(const id of Object.keys(rows)){
        const group=files.$chunks[id].startsWith('b-')?post:pre;
        group.push([id,rows[id]]);
        delete rows[id];
      }
      let p=0,b=0;
      for(let i=0;i<pre.length+post.length;i++){
        const [id,node]=i===offsets[b]?post[b++]:pre[p++];
        rows[id]=node;
      }
    }
    // Keep the original manifest order on this lookup object too.
    for(const name of decisions)moveToEnd(files.$chunks,Object.keys(files[name]));
  }
  return files;
}

export function readSlices(text,index,manifest,unpackStudy,memo=new Map()){
  const decode=(key,cache)=>unpackStudy(text.slice(...index[key]),cache);
  const files=decode('meta'),slices=new Map();
  if(index['meta-boards'])applySlice(files,decode('meta-boards'));
  if(index.matchups)applySlice(files,decode('matchups',memo));
  // The two menus already list all independently stored decision slices.
  // Read a table only when a render actually needs one of its hand fields.
  const paths=files.$paths??{};
  for(const key of Object.keys(index)){
    if(key==='meta'||key==='meta-boards'||key==='matchups')continue;
    if(!Object.hasOwn(paths,key)){
      applySlice(files,decode(key,memo));
      continue;
    }
    // Each decoded index owns its packed strings, even when the initial
    // selection uses just one hand. Drop it with its rows after the render.
    const load=()=>decode(key);
    slices.set(key,()=>{
      if(!memo.has(load))memo.set(load,load());
      return memo.get(load);
    });
  }
  function defer(target,key,read){
    Object.defineProperty(target,key,{enumerable:true,configurable:true,get:read});
  }
  // The permanent catalogue only points to a loader. Never mount a decoded
  // hand here: memo.clear() must release even a previously read combo list.
  for(const name of manifest){
    const table=files[name];
    for(const id of Object.keys(table)){
      const key=files.$chunks[id];
      const load=slices.get(name==='deals.json'?(files.$dealKeys[id]??key):key);
      if(!load)continue;
      const node=table[id];
      if(node===undefined){
        defer(table,id,()=>load()[name][id]);
      }else if(name==='equity.json'){
        for(const [seat,p] of Object.entries(node.players)){
          defer(p,'rows',()=>load()[name][id].players[seat].rows);
        }
      }else if(node&&Object.hasOwn(node,'hands')){
        for(const [field,value] of Object.entries(node)){
          if(value===undefined)defer(node,field,()=>load()[name][id][field]);
        }
      }
    }
  }
  const spreads=files['matchups.json']?.$spreads;
  for(const [id,key] of Object.entries(spreads??{})){
    defer(files['report-spread.json'],id,()=>slices.get(key)()['report-spread.json'][id]);
  }
  const sources=Object.fromEntries(manifest.map(name=>[name,files[name]]));
  return Object.defineProperties(sources,{
    $chunks:{value:files.$chunks},$related:{value:files.$related},
  });
}
