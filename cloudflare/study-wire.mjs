import {packReport} from './study-report-wire.mjs';

// JSON normally merges +0 and -0. Keep both the wire and dictionary keys exact.
const stringify=value=>JSON.stringify(value,(_,v)=>Object.is(v,-0)?JSON.rawJSON('-0'):v);

function dictionary(){
  const seen=new Map(),values=[];
  return {
    values,
    index(row){
      const key=stringify(row);
      if(!seen.has(key)){
        seen.set(key,values.length);
        values.push(row);
      }
      return seen.get(key);
    },
  };
}

// Five bits per digit, with the sixth bit indicating a continuation. All digits
// are safe in both a URL and a raw JavaScript template literal.
const digits='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
const cards=[...'23456789TJQKA'].flatMap(rank=>[...'shdc'].map(suit=>rank+suit));
const zigzag=n=>n<0?-2*n-1:2*n;
function uint(n){
  let s='';
  while(n>=32){
    s+=digits[32+n%32];
    n=Math.floor(n/32);
  }
  return s+digits[n];
}

// Compare the same action across successive hands. Reserve 0/1/2 for null,
// signed zero and values which don't round-trip through a five-decimal integer.
function packEV(value,column,previous,exceptions){
  if(value===null)return digits[0];
  if(Object.is(value,-0))return digits[1];
  const units=Math.round(value*100000);
  const delta=units-previous[column];
  const code=3+zigzag(delta);
  if(!Number.isSafeInteger(units)||!Object.is(units/100000,value)||!Number.isSafeInteger(code)){
    return digits[2]+uint(exceptions.index(value));
  }
  previous[column]=units;
  return uint(code);
}

function packNodes(name,data,append,actionCounts){
  const schemas=dictionary(),layouts=dictionary(),masses=dictionary(),strategies=dictionary();
  const mixNames=dictionary(),mixStrategies=dictionary(),fragments=dictionary();
  const reaches=dictionary(),exceptions=dictionary();
  const ids=[],shapes=[],columns={},offsets=[],widths=actionCounts?[]:undefined;
  for(const [id,node] of Object.entries(data)){
    const keys=Object.keys(node.hands);
    ids.push(id);
    shapes.push(schemas.index(Object.keys(node)));
    for(const [field,raw] of Object.entries(node)){
      let value=raw;
      if(field==='hands')value=layouts.index(keys);
      if(field==='mass'&&raw)value=masses.index(raw);
      if(field==='url'&&typeof raw==='string'){
        // Split the original text verbatim. URLSearchParams could normalize
        // escaping, repeated parameters or empty fields in a solver link.
        const parts=raw.split('&');
        value=uint(parts.length)+parts.map(s=>uint(fragments.index(s))).join('');
      }
      if(field==='mixes'&&raw){
        const entries=Object.entries(raw);
        let text=uint(entries.length);
        for(const [hand,mix] of entries)text+=uint(mixNames.index(hand))+uint(mixStrategies.index(mix));
        value=text;
      }
      (columns[field]??=[]).push(value);
    }
    // A detail slice only needs the action count. Its labels and frequencies
    // already live on the corresponding node in the catalogue.
    const count=node.actions?.length??actionCounts[id];
    if(widths)widths.push(count);
    // Keep one offset per decision for lazy reads. Runs of identical
    // reaches, strategies or fold EVs then compress independently of the
    // varying values in neighbouring actions, even in small slices.
    const previous=Array(count).fill(0);
    const runs=Array(count+2).fill('');
    for(const hand of keys){
      const row=node.hands[hand];
      if(Object.keys(row).length!==3||row.freq.length!==count||row.ev.length!==count)
        throw new Error('Unexpected study hand shape '+name+' / '+id+' / '+hand);
      runs[0]+=uint(reaches.index(row.reach));
      runs[1]+=uint(strategies.index(row.freq));
      for(let a=0;a<count;a++)runs[a+2]+=packEV(row.ev[a],a,previous,exceptions);
    }
    offsets.push(append(runs.join('')));
  }
  // Adjacent links and mixes compress better together than between EV tables.
  for(const field of ['url','mixes']){
    if(columns[field])columns[field]=columns[field].map(v=>typeof v==='string'?append(v):v);
  }
  return {ids,shapes,schemas:schemas.values,columns,widths,layouts:layouts.values,masses:masses.values,
    fragments:fragments.values,mixNames:mixNames.values,mixStrategies:mixStrategies.values,
    offsets,reaches:reaches.values,strategies:strategies.values,exceptions:exceptions.values};
}

function packRows(rows,append){
  let text=uint(rows.length),previous=0;
  for(const row of rows){
    const [combo,eq,weight]=row;
    const a=cards.indexOf(combo.slice(0,2)),b=cards.indexOf(combo.slice(2));
    // The public extract is sorted by equity. Keep any unfamiliar row format
    // as ordinary JSON instead of rounding it or changing the order.
    if(row.length!==3||a<0||b<0||!Number.isSafeInteger(eq)||eq<previous||Object.is(eq,-0)
      ||!Number.isSafeInteger(weight)||weight<0||Object.is(weight,-0))return rows;
    // Each card keeps its original slot. 100 is the most common weight.
    text+=digits[a]+digits[b]+uint(eq-previous)+uint(weight===100?0:weight<100?weight+1:weight);
    previous=eq;
  }
  return append(text);
}

// A fixed-width token in the ASCII payload is read by offset, not parsed
// into thousands of strings at startup. Keep other spellings in plain JSON.
const decimal=/^-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?$/;

function packDealRows(rows,decimals,append,ranges){
  if(typeof rows!=='string'||!rows.startsWith('[[')||!rows.endsWith(']]'))return rows;
  const lines=rows.slice(2,-2).split('],[');
  let hands=uint(lines.length),reaches='',equities='',last=0,prev=0;
  for(const line of lines){
    const [hand,reach,eq,extra]=line.split(',');
    const a=cards.indexOf(hand.slice(1,3)),b=cards.indexOf(hand.slice(3,5));
    if(extra!==undefined||!decimal.test(reach)||!decimal.test(eq))return rows;
    if(a<0||b<0||hand!=='"'+cards[a]+cards[b]+'"')return rows;
    const key=a*cards.length+b;
    hands+=uint(zigzag(key-last));
    last=key;
    reaches+=uint(decimals.index(reach));
    // Adjacent suit combinations often have similar equities. Accept the
    // delta only if decoding reproduces the exact original decimal token.
    const units=Math.round(Number(eq)*1e9);
    const code=zigzag(units-prev)+1;
    if(Number.isSafeInteger(units)&&Number.isSafeInteger(code)&&String(units/1e9)===eq){
      equities+=uint(code);
      prev=units;
    }else equities+=uint(0)+uint(decimals.index(eq));
  }
  // A bet narrows the bettor's range. The other player's cards and
  // weights can recur at several prices, with different showdown equities.
  const range=hands+reaches;
  if(!ranges.has(range))ranges.set(range,append(range));
  return append(uint(ranges.get(range))+equities);
}

function packEquity(data,encode){
  const charts={};
  for(const [id,scene] of Object.entries(data)){
    const players={};
    for(const [seat,p] of Object.entries(scene.players)){
      players[seat]={...p,rows:encode(p.rows)};
    }
    charts[id]={...scene,players};
  }
  return charts;
}

// These rows are JSON *strings*. Preserve the original reach spelling (1.0,
// 0.9999999999999999, etc.) and only encode canonical integer columns. Leave
// unfamiliar rows, including signed zero or missing EVs, verbatim in plain.
function packSuitRows(node,decimals){
  const {rows,actions}=node;
  if(!Array.isArray(actions)||typeof rows!=='string'||!rows.startsWith('[[')||!rows.endsWith(']]'))return;
  const width=1+2*actions.length,lines=rows.slice(2,-2).split('],[');
  const columns=Array(width).fill(''),previous=Array(width).fill(0);
  let text=uint(lines.length);
  for(const line of lines){
    const [hand,reach,...values]=line.split(',');
    const a=cards.indexOf(hand.slice(1,3)),b=cards.indexOf(hand.slice(3,5));
    if(a<0||b<0||hand!=='"'+cards[a]+cards[b]+'"'||values.length!==width||!decimal.test(reach))return;
    text+=digits[a]+digits[b]+uint(decimals.index(reach));
    for(let i=0;i<width;i++){
      const value=Number(values[i]);
      if(!Number.isSafeInteger(value)||String(value)!==values[i])return;
      // Adjacent EVs tend to move together. Store their gaps, then delta
      // encode each column across the hands in the source's equity order.
      const units=i>actions.length+1?value-Number(values[i-1]):value;
      const code=zigzag(units-previous[i]);
      if(!Number.isSafeInteger(units)||!Number.isSafeInteger(code))return;
      previous[i]=units;
      columns[i]+=uint(code);
    }
  }
  return text+columns.join('');
}

// Menus recur across positions. Preserve unfamiliar actions as-is, including
// extra fields or a different key order. Never round frequencies in the index.
const menuUnits=1000000;
function packMenu(actions,menus,book){
  if(!actions.every(a=>a&&typeof a.code==='string'&&typeof a.jam==='boolean'&&
    Object.keys(a).join(',')==='code,jam,freq'))return [null,...actions];
  const rates=[];
  let left=menuUnits;
  for(const {freq} of actions){
    if(!Number.isFinite(freq)||freq<0||freq>1||Object.is(freq,-0))return [null,...actions];
    const units=Math.round(freq*menuUnits);
    if(units/menuUnits!==freq)return [null,...actions];
    rates.push(units);
    left-=units;
  }
  const index=menus.index(actions.map(a=>[a.code,a.jam]));
  // Independently rounded columns can miss one by a few millionths.
  // Keep only nonzero signed remainders beside their menu ID. The rates
  // before each final action form one contiguous stream in decision order.
  if(book){
    rates.pop();
    book.units.push(...rates);
    return left?[index,left]:index;
  }
  if(left===0)rates.pop();
  return [index,...rates];
}

// A board and its prices share most of the solver link. Keep the exact
// spelling of the two halves, including duplicate or empty parameters.
function packScene(scene,prefixes){
  const {board,family,url,line,depth,mode,players}=scene;
  if(typeof url!=='string'||Object.keys(scene).join(',')!=='board,family,url,line,depth,mode,players')return scene;
  const at=url.indexOf('&board=');
  if(at<0)return scene;
  return [board,family,prefixes.index(url.slice(0,at)),url.slice(at),line,depth,mode,players];
}

// Parent offsets may refer to a later import. Keep the independent layout
// if literal data would collide with an offset or a one-street line.
function decisionOffsets(files,decisions){
  const offsets=new Map();
  for(const name of decisions){
    for(const [id,node] of Object.entries(files[name])){
      if(typeof node.parent==='number'||typeof node.line==='string')return;
      offsets.set(id,offsets.size);
    }
  }
  return offsets;
}

// Table shapes recur across different stack distributions. Store each key
// order once, separating fixed table properties from per-decision values.
function packCatalogue({files,decisions,chunks,deferred,ordered,...rest}){
  const layouts=dictionary(),shapes=dictionary(),menus=dictionary(),shards=dictionary();
  const shared=new Set(['mode','gametype','stage','stacks','positions','bounties','unit','street',
    ...deferred.filter(key=>key!=='hands')]);
  const packed={...files};
  // Pool each street's columns across imports so repeated seat patterns stay
  // adjacent, leaving each table's exclusive end in its original slot.
  const offsets=decisionOffsets(files,decisions);
  const book=offsets?.size?{prefixes:[],rows:[[],[],[],[]],units:[]}:undefined;
  for(const name of decisions){
    const rows=book?.rows??[[],[],[],[]];
    const [ids,layoutIds,shardIds,columns]=rows;
    for(const [id,node] of Object.entries(files[name])){
      const template={},fields=[],fixed=[],table=[],values=[];
      // A shared solver link usually has the same board and actions. Verify
      // both before omitting those columns from the decision's shape.
      const chart=node.url===true&&files['equity.json']?.[id];
      const same=chart&&node.board===chart.board&&Array.isArray(chart.line)&&Array.isArray(node.line)&&
        node.line.length===chart.line.length&&node.line.every((s,i)=>typeof s==='string'&&s===chart.line[i]);
      for(const [key,value] of Object.entries(node)){
        template[key]=null;
        if(same&&(key==='line'||key==='board'))continue;
        if((key==='board'&&value==='')||(key==='url'&&(value===null||value===true))){
          template[key]=value;
        }else if(shared.has(key)){
          fixed.push(key);
          table.push(value);
        }else{
          fields.push(key);
          if(key==='actions')values.push(packMenu(value,menus,book));
          else if(key==='parent'&&offsets?.has(value))values.push(offsets.get(value)-ids.length);
          else if(book&&key==='line'&&Array.isArray(value)&&value.length===3&&
            typeof value[0]==='string'&&value[1]===''&&value[2]==='')values.push(value[0]);
          else values.push(value);
        }
      }
      const shape=shapes.index([template,fields,fixed]);
      layoutIds.push(layouts.index([shape,...table]));
      shardIds.push(shards.index(chunks[id]));
      // Adjacent rows tend to use the same field order. Index by decision
      // even when an earlier row had fewer fields, so no later value shifts.
      for(let i=0;i<values.length;i++)(columns[i]??=[])[ids.length]=values[i];
      if(book){
        // d30-UTG-BB and d50-UTG-BB have the same suffix. Cut at the first
        // number followed by "-" and keep both pieces verbatim.
        const split=id.search(/\d-/)+1;
        book.prefixes.push(id.slice(0,split));
        ids.push(id.slice(split));
      }else ids.push(id);
    }
    packed[name]=book?ids.length:rows;
  }
  const orders=dictionary(),prefixes=dictionary(),charts=files['equity.json'];
  // A deal, a curve and a reply can all use different orders, but they
  // name the same decisions. Consecutive keys are usually one slot apart.
  function order(ids){
    if(!book||!ids.every(id=>offsets.has(id)))return orders.index(ids);
    let last=0;
    return orders.index(ids.map(id=>{
      const slot=offsets.get(id),step=slot-last;
      last=slot;
      return step;
    }));
  }
  const keys=Object.keys(charts||{});
  if(keys.length)packed['equity.json']=[order(keys),keys.map(id=>packScene(charts[id],prefixes))];
  for(const name of ordered)packed[name]=order(files[name]);
  for(const name of ['related','dealKeys']){
    const map=rest[name];
    if(book&&map&&Object.keys(map).length)rest[name]=[order(Object.keys(map)),Object.values(map)];
  }
  return {files:packed,decisions,deferred,ordered,...rest,book,shapes:shapes.values,layouts:layouts.values,
    menus:menus.values,menuUnits,shards:shards.values,orders:orders.values,prefixes:prefixes.values};
}

// A price menu only needs the exact combo order. Keep it separate from
// equities, which are integers already, sorted by the bettor's holding.
// Encode adjacent differences within each action. Code 0 denotes no sample
// and does not update the last value. Never coerce a new or unfamiliar row.
function packReplies({actions,combos,rows,kept},append){
  if(!Array.isArray(actions)||!actions.length||!Array.isArray(rows)||!Array.isArray(kept)||
    typeof combos!=='string'||combos.length!==4*rows.length||rows.length!==kept.length||
    !rows.every(row=>Array.isArray(row)&&row.length===actions.length))return;
  let hands=uint(rows.length),matrix=uint(rows.length),totals=uint(rows.length);
  for(let i=0;i<combos.length;i+=2){
    const card=cards.indexOf(combos.slice(i,i+2));
    if(card<0)return;
    hands+=digits[card];
  }
  for(let j=0;j<=actions.length;j++){
    let last=0,column='';
    for(let i=0;i<rows.length;i++){
      const value=j===actions.length?kept[i]:rows[i][j];
      if(value===null){column+=digits[0];continue;}
      if(!Number.isInteger(value)||Object.is(value,-0)||value<0||value>100000)return;
      column+=uint(zigzag(value-last)+1);
      last=value;
    }
    if(j===actions.length)totals+=column;
    else matrix+=column;
  }
  return [append(hands),append(matrix),append(totals)];
}

// A continuation link only shows the equity and all most frequent actions.
// Keep ties, the original physical card order and the actual row membership.
function packOutcomes(rows){
  let hands=uint(rows.length),equities='',choices='',prior=0;
  for(const {combo,equity,top,leaders} of rows){
    const a=cards.indexOf(combo.slice(0,2)),b=cards.indexOf(combo.slice(2));
    const q=Math.round(equity*1000),rate=Math.round(top*100000);
    const mask=leaders.reduce((m,i)=>m+2**i,0);
    if(a<0||b<0||!Number.isSafeInteger(mask)||!mask||rate<0||rate>100000||
        rate/100000!==top||q/1000!==equity)throw new Error('Invalid suit outcome '+combo);
    hands+=digits[a]+digits[b];
    equities+=uint(zigzag(q-prior));
    prior=q;
    choices+=uint(mask)+uint(100000-rate);
  }
  return hands+equities+choices;
}

// One line of JSON metadata followed by a single ASCII payload. Store offsets
// rather than parsing another copy of every encoded table on Worker startup.
export function packStudy(files,{actionCounts,meta,report,trails,arrivals}={}){
  const groups={},plain={},chunks=[],decimals=dictionary();
  let offset=0,suits,replies;
  function append(text){
    const start=offset;
    chunks.push(text);
    offset+=text.length;
    return start;
  }
  const outcomes=trails&&Object.fromEntries(Object.entries(trails).map(
    ([id,{actor,rows}])=>[id,[actor,append(packOutcomes(rows))]]));
  for(const [name,data] of Object.entries(files)){
    const first=Object.values(data)[0];
    if(first?.hands&&(first.actions||actionCounts))groups[name]=packNodes(name,data,append,actionCounts);
    else if(name==='reply-equity.json'){
      replies={};
      plain[name]={...data};
      for(const [id,node] of Object.entries(data)){
        const offsets=node&&packReplies(node,append);
        if(!offsets)continue;
        replies[id]=offsets;
        plain[name][id]={...node,combos:null,rows:null,kept:null};
      }
    }else if(name==='suit-decisions.json'){
      suits={};
      plain[name]={...data};
      for(const [id,node] of Object.entries(data)){
        const text=node&&packSuitRows(node,decimals);
        if(!text)continue;
        suits[id]=append(text);
        plain[name][id]={...node,rows:null};
      }
    }else if(name==='deals.json'){
      const ranges=new Map();
      plain[name]=packEquity(data,rows=>packDealRows(rows,decimals,append,ranges));
    }else if(name==='equity.json'){
      plain[name]=packEquity(data,rows=>packRows(rows,append));
    }else if((name==='matchups.json'||name==='flops-data.json')&&report){
      const layouts=dictionary();
      plain[name]=packReport(data,layouts,{append,cards,digits});
      report={...report,layouts:layouts.values};
    }else plain[name]=data;
  }
  // Reach tokens recur in both suit decisions and joint deals.
  const width=decimals.values.reduce((n,s)=>Math.max(n,s.length),0);
  const pool=append(decimals.values.map(s=>s.padEnd(width)).join(''));
  // Route indexes and menus have no encoded stream. Preflop hand classes
  // use numeric tokens, but never refer to an individual card by its suit.
  const alphabet=offset?{digits}:{};
  if(suits||replies||outcomes||report?.layouts?.some(layout=>layout.length>2)||plain['deals.json']||plain['equity.json'])alphabet.cards=cards;
  const header=stringify({...alphabet,groups,plain,suits,replies,outcomes,pool,width,report,arrivals,meta:meta&&packCatalogue(meta)})
    .replaceAll('`','\\u0060').replaceAll('$','\\u0024');
  return header+'\n'+chunks.join('');
}

// bundle-site serializes this function into both runtimes. The browser owns
// the expanded tables. A Worker only retains them for one synchronous request.
export function unpackStudy(text,memo,pause){
  const start=text.indexOf('\n')+1;
  const {digits,cards,groups,plain,suits,replies,outcomes,pool,width,meta,report,arrivals}=JSON.parse(text.slice(0,start));
  // Both roles share the same preflop arrivals. Keep the projection on the
  // lazily decoded report, outside the raw family table's public keys.
  if(arrivals)for(const [id,groups] of Object.entries(plain['report-spread.json'])){
    Object.defineProperty(groups,'$arrivals',{value:arrivals[id.slice(0,id.lastIndexOf('/'))]});
  }
  if(report){
    const matches=plain['matchups.json'];
    const flops=plain['flops-data.json'];
    if(report.layouts)for(const seat of matches?matches.flatMap(m=>[m.oop,m.ip]):Object.values(flops)){
      const columns=seat?.groups;
      if(!Array.isArray(columns))continue;
      const [families,fields,scales,stride,offset]=report.layouts[columns[0]];
      const slot=columns[1];
      lazy(seat,'groups',()=>{
        const rows=families.map(()=>({}));
        // Three digits in adjacent columns. A board extreme adds its own rate.
        let p=start+offset+slot;
        function read(scale){
          const a=digits.indexOf(text[p]),b=digits.indexOf(text[p+stride]),c=digits.indexOf(text[p+2*stride]);
          p+=3*stride;
          if(Math.min(a,b,c)<0)throw new Error('Invalid study snapshot');
          return scale?(a*4096+b*64+c)/scale:cards[a]+cards[b]+cards[c];
        }
        for(let j=0;j<fields.length;j++)for(let i=0;i<rows.length;i++){
          rows[i][fields[j]]=typeof slot!=='number'?columns[j+1][i]
            :scales[j]===-1?{board:read(0),bet:read(100)}:read(scales[j]);
        }
        return Object.fromEntries(families.map((family,i)=>[family,rows[i]]));
      });
    }
    if(matches){
      Object.defineProperty(matches,'$counts',{value:report.counts});
      if(report.spreads){
        Object.defineProperty(matches,'$spreads',{value:report.spreads});
        Object.defineProperty(plain,'$paths',{value:report.paths});
      }
      matches.forEach((row,i)=>Object.defineProperties(row,{
        $caller:{value:report.callers[i]},
        $thinRaise:{value:report.thinRaises?.[i]??null},
      }));
    }
    for(const [id,info] of Object.entries(report.flopRaises??{})){
      Object.defineProperty(flops[id],'$thinRaise',{value:info});
    }
  }
  if(meta){
    // Preserve the original field order, including slots still to arrive.
    // Menu predicates are non-enumerable, outside the public solver schema.
    const {files,decisions,deferred,ordered,orders,prefixes,shapes,layouts,menus,menuUnits=1,shards,book}=meta;
    const scenes=files['equity.json'],chunks={};
    if(book){
      const ids=book.rows[0];
      for(let i=0;i<ids.length;i++)ids[i]=book.prefixes[i]+ids[i];
      for(const order of orders){
        if(typeof order[0]!=='number')continue;
        let slot=0;
        for(let i=0;i<order.length;i++){
          slot+=order[i];
          if(ids[slot]===undefined)throw new Error('Invalid study menu order');
          order[i]=ids[slot];
        }
      }
    }
    if(Array.isArray(scenes)&&scenes.length){
      const charts=files['equity.json']={},keys=orders[scenes[0]];
      for(let i=0;i<keys.length;i++){
        const row=scenes[1][i];
        charts[keys[i]]=Array.isArray(row)?{
          board:row[0],family:row[1],url:prefixes[row[2]]+row[3],line:row[4],depth:row[5],mode:row[6],players:row[7],
        }:row;
      }
    }
    const charts=files['equity.json'];
    const yes={value:true},no={value:false};
    for(let i=0;i<layouts.length;i++){
      const row=layouts[i],[base,fields,fixed]=shapes[row[0]],template={...base};
      for(let j=0;j<fixed.length;j++)template[fixed[j]]=row[j+1];
      for(const key of deferred)if(key!=='grid'&&Object.hasOwn(template,key))template[key]=undefined;
      layouts[i]=[template,fields];
    }
    function* expand(){
      let count=0,offset=0,unit=0;
      for(const name of decisions){
        const [ids,layoutIds,shardIds,columns]=book?.rows??files[name];
        const end=book?files[name]:ids.length,nodes=files[name]={};
        for(let j=offset;j<end;j++){
          const id=ids[j],[template,fields]=layouts[layoutIds[j]];
          chunks[id]=shards[shardIds[j]];
          const n=nodes[id]={...template};
          for(let i=0;i<fields.length;i++)n[fields[i]]=columns[i][j];
          if(book&&typeof n.parent==='number')n.parent=ids[j+n.parent];
          if(book&&typeof n.line==='string')n.line=[n.line,'',''];
          // Table arrays and actions must remain local to one decision.
          if(n.positions)n.positions=n.positions.slice();
          if(n.stacks)n.stacks=n.stacks.slice();
          if(n.bounties)n.bounties=n.bounties.slice();
          const rates=n.actions,exact=typeof rates==='number',menu=menus[exact?rates:rates[0]];
          let left=book&&menu&&!exact?menuUnits-rates[1]:menuUnits;
          n.actions=menu?menu.map((a,i)=>{
            const units=book?(i+1===menu.length?left:book.units[unit++]):rates[i+1]??left;
            left-=units;
            return {code:a[0],jam:a[1],freq:units/menuUnits};
          }):rates.slice(1);
          Object.defineProperty(n,'hasMass',n.hands>0?yes:no);
          Object.defineProperty(n,'fullMass',n.hands===2?yes:no);
          if(typeof n.grid==='boolean'){
            Object.defineProperty(n,'fullGrid',n.grid?yes:no);
            n.grid=undefined;
          }
          n.hands=undefined;
          if(n.url===true){
            const chart=charts[id];
            n.url=chart.url;
            if(n.board===null){
              n.board=chart.board;
              n.line=chart.line.slice();
            }
          }else if(!n.board&&Object.hasOwn(n,'url'))n.url=undefined;
          if(pause&&++count===1024){count=0;yield;}
        }
        if(book)offset=end;
      }
      if(book&&unit!==book.units.length)throw new Error('Invalid study menu length');
    }
    for(const id in charts){
      const scene=charts[id];
      for(const seat in scene.players){
        const p=scene.players[seat];
        Object.defineProperty(p,'thin',{value:p.rows});
        p.rows=undefined;
      }
    }
    for(const name of ordered){
      const ids=orders[files[name]],table=files[name]={};
      for(const id of ids)table[id]=undefined;
    }
    if(meta.routes)Object.defineProperty(files['matchups.json'],'$routes',{value:meta.routes});
    if(meta.boardRoutes)Object.defineProperty(files['matchups.json'],'$boardRoutes',{value:meta.boardRoutes});
    if(meta.positions)Object.defineProperty(files,'$boardOrder',{value:{decisions,positions:meta.positions}});
    files.$chunks=chunks;
    if(meta.paths)files.$paths=meta.paths;
    function links(map){
      if(!Array.isArray(map))return map;
      const [order,values]=map;
      return Object.fromEntries(orders[order].map((id,i)=>[id,values[i]]));
    }
    files.$related=links(meta.related);
    files.$dealKeys=links(meta.dealKeys);
    // A Worker drains the iterator synchronously. The browser can yield to
    // navigation and input between batches, keeping unfinished rows private.
    const iterator=expand();
    const resume=()=>iterator.next().done?files:pause().then(resume);
    return resume();
  }
  const signed=n=>n%2?-(n+1)/2:n/2;
  function reader(offset){
    let i=start+offset;
    const digit=()=>digits.indexOf(text[i++]);
    function next(){
      let value=0,scale=1,d;
      do{
        d=digit();
        if(d<0)throw new Error('Invalid study snapshot');
        value+=(d%32)*scale;
        scale*=32;
      }while(d>=32);
      return value;
    }
    return {next,card:()=>cards[digit()]};
  }
  function lazy(node,key,read,enumerable=true){
    // A browser can mount this descriptor on an existing menu object.
    function set(value){Object.defineProperty(this,key,{value,writable:true,enumerable,configurable:true});}
    Object.defineProperty(node,key,{enumerable,configurable:true,set,get(){
      if(memo?.has(read))return memo.get(read);
      const value=read();
      if(memo)memo.set(read,value);
      else set.call(this,value);
      return value;
    }});
  }
  function readOutcomes(offset){
    const {next,card}=reader(offset),count=next();
    const rows=Array.from({length:count},()=>({combo:card()+card()}));
    let q=0;
    for(const row of rows){
      q+=signed(next());
      row.equity=q/1000;
    }
    const result=new Map();
    for(const row of rows){
      let mask=next();
      if(!Number.isSafeInteger(mask)||!mask)throw new Error('Invalid suit outcome');
      row.top=(100000-next())/100000;
      row.leaders=[];
      for(let i=0;mask;i++,mask=Math.floor(mask/2))if(mask%2)row.leaders.push(i);
      result.set(row.combo,row);
    }
    return result;
  }
  function readCombos(offset){
    const {card,next}=reader(offset),count=next();
    let text='';
    for(let i=0;i<count;i++)text+=card()+card();
    return text;
  }
  function readReplies(offset,columns){
    const {next}=reader(offset),count=next();
    const rows=columns?Array.from({length:count},()=>Array(columns)):Array(count);
    for(let j=0;j<(columns||1);j++){
      let last=0;
      for(let i=0;i<count;i++){
        const code=next();
        if(code)last+=signed(code-1);
        const value=code?last:null;
        if(columns)rows[i][j]=value;
        else rows[i]=value;
      }
    }
    return rows;
  }
  function readRows(offset){
    const {next,card}=reader(offset),count=next(),rows=[];
    let eq=0;
    for(let i=0;i<count;i++){
      const combo=card()+card();
      eq+=next();
      const w=next();
      rows.push([combo,eq,w===0?100:w<=100?w-1:w]);
    }
    return rows;
  }
  function decimal(index){
    const i=start+pool+width*index;
    return text.slice(i,i+width).trimEnd();
  }
  function readDealRows(offset,numeric=false){
    const equities=reader(offset);
    const {next}=reader(equities.next()),count=next(),rows=Array(count);
    let key=0;
    for(let i=0;i<count;i++){
      key+=signed(next());
      const combo=cards[Math.floor(key/cards.length)]+cards[key%cards.length];
      rows[i]=numeric?[combo]: '["'+combo+'",';
    }
    for(let i=0;i<count;i++){
      const reach=decimal(next());
      if(numeric)rows[i].push(+reach);
      else rows[i]+=reach+',';
    }
    let units=0;
    for(let i=0;i<count;i++){
      const code=equities.next();
      if(code)units+=signed(code-1);
      const eq=code?units/1e9:decimal(equities.next());
      if(numeric)rows[i].push(+eq);
      else rows[i]+=eq+']';
    }
    return numeric?rows:'['+rows.join(',')+']';
  }
  function readSuitRows(offset,count){
    const {next,card}=reader(offset);
    const rows=Array.from({length:next()},()=>['"'+card()+card()+'"',decimal(next())]);
    for(let i=0;i<1+2*count;i++){
      let units=0;
      for(const row of rows){
        units+=signed(next());
        row.push(i>count+1?units+row.at(-1):units);
      }
    }
    return '[['+rows.map(row=>row.join(',')).join('],[')+']]';
  }
  function readHands(group,index,keys,count){
    const {next}=reader(group.offsets[index]);
    const hands={};
    const rows=keys.map(()=>({reach:group.reaches[next()],freq:null,ev:[]}));
    for(let i=0;i<rows.length;i++){
      rows[i].freq=group.strategies[next()].slice();
      hands[keys[i]]=rows[i];
    }
    for(let a=0;a<count;a++){
      let previous=0;
      for(const {ev} of rows){
        const code=next();
        if(code<3){
          ev.push(code===0?null:code===1?-0:group.exceptions[next()]);
          continue;
        }
        previous+=signed(code-3);
        ev.push(previous/100000);
      }
    }
    return hands;
  }
  for(const [name,decode] of [['equity.json',readRows],['deals.json',readDealRows]]){
    for(const scene of Object.values(plain[name]||{})){
      for(const player of Object.values(scene.players)){
        const offset=player.rows;
        if(typeof offset!=='number')continue;
        lazy(player,'rows',()=>decode(offset));
        // Snapshot exports keep their exact decimal spelling. Computation
        // consumes the packed values without joining and re-parsing JSON.
        if(name==='deals.json')Object.defineProperty(player,'readDeal',{value:()=>decode(offset,true)});
      }
    }
  }
  if(outcomes){
    const charts=plain['equity.json']??={};
    for(const [id,[actor,offset]] of Object.entries(outcomes)){
      const scene=charts[id]??={players:{}};
      const holder=scene.players[actor]??={};
      lazy(holder,'outcomes',()=>readOutcomes(offset),false);
    }
  }
  for(const [id,[combos,rows,kept]] of Object.entries(replies||{})){
    const node=plain['reply-equity.json'][id],count=node.actions.length;
    lazy(node,'combos',()=>readCombos(combos));
    lazy(node,'rows',()=>readReplies(rows,count));
    lazy(node,'kept',()=>readReplies(kept,0));
  }
  for(const [id,offset] of Object.entries(suits||{})){
    const node=plain['suit-decisions.json'][id],count=node.actions.length;
    lazy(node,'rows',()=>readSuitRows(offset,count));
  }
  for(const [name,group] of Object.entries(groups)){
    const {ids,shapes,schemas,columns,layouts,masses,fragments,mixNames,mixStrategies}=group;
    const nodes={},index={};
    for(const key of Object.keys(columns))index[key]=0;
    for(let i=0;i<ids.length;i++){
      const node=nodes[ids[i]]={};
      for(const field of schemas[shapes[i]])node[field]=columns[field][index[field]++];
      const mass=node.mass,row=node.mixes,url=node.url;
      if(typeof mass==='number')lazy(node,'mass',()=>masses[mass].slice());
      if(typeof url==='number')lazy(node,'url',()=>{
        const {next}=reader(url);
        return Array.from({length:next()},()=>fragments[next()]).join('&');
      });
      if(typeof row==='number'){
        lazy(node,'mixes',()=>{
          const {next}=reader(row),count=next(),mixes={};
          for(let j=0;j<count;j++)mixes[mixNames[next()]]=mixStrategies[next()].slice();
          return mixes;
        });
      }
      const keys=layouts[node.hands],count=node.actions?.length??group.widths[i];
      lazy(node,'hands',()=>readHands(group,i,keys,count));
    }
    plain[name]=nodes;
  }
  return plain;
}
