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
  const code=3+(delta<0?-2*delta-1:2*delta);
  if(!Number.isSafeInteger(units)||!Object.is(units/100000,value)||!Number.isSafeInteger(code)){
    return digits[2]+uint(exceptions.index(value));
  }
  previous[column]=units;
  return uint(code);
}

function packNodes(name,data,append){
  const schemas=dictionary(),layouts=dictionary(),masses=dictionary(),strategies=dictionary();
  const mixNames=dictionary(),mixStrategies=dictionary(),fragments=dictionary();
  const reaches=dictionary(),exceptions=dictionary();
  const ids=[],shapes=[],columns={},offsets=[];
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
    const previous=Array(node.actions.length).fill(0);
    let text='';
    for(const hand of keys){
      const row=node.hands[hand];
      if(Object.keys(row).length!==3||row.freq.length!==node.actions.length||row.ev.length!==node.actions.length)
        throw new Error('Unexpected study hand shape '+name+' / '+id+' / '+hand);
      text+=uint(reaches.index(row.reach))+uint(strategies.index(row.freq));
      for(let a=0;a<row.ev.length;a++)text+=packEV(row.ev[a],a,previous,exceptions);
    }
    offsets.push(append(text));
  }
  // Adjacent links and mixes compress better together than between EV tables.
  for(const field of ['url','mixes']){
    if(columns[field])columns[field]=columns[field].map(v=>typeof v==='string'?append(v):v);
  }
  return {ids,shapes,schemas:schemas.values,columns,layouts:layouts.values,masses:masses.values,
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

function packEquity(data,append){
  const charts={};
  for(const [id,scene] of Object.entries(data)){
    const players={};
    for(const [seat,p] of Object.entries(scene.players)){
      players[seat]={...p,rows:packRows(p.rows,append)};
    }
    charts[id]={...scene,players};
  }
  return charts;
}

// One line of JSON metadata followed by a single ASCII payload. Store offsets
// rather than parsing another copy of every encoded table on Worker startup.
export function packStudy(files){
  const groups={},plain={},chunks=[];
  let offset=0;
  function append(text){
    const start=offset;
    chunks.push(text);
    offset+=text.length;
    return start;
  }
  for(const [name,data] of Object.entries(files)){
    const first=Object.values(data)[0];
    if(first?.hands&&first.actions)groups[name]=packNodes(name,data,append);
    else plain[name]=name==='equity.json'?packEquity(data,append):data;
  }
  const header=stringify({digits,cards,groups,plain}).replaceAll('`','\\u0060').replaceAll('$','\\u0024');
  return header+'\n'+chunks.join('');
}

// bundle-site serializes this function into both runtimes. The browser owns
// the expanded tables. A Worker only retains them for one synchronous request.
export function unpackStudy(text,memo){
  const start=text.indexOf('\n')+1;
  const {digits,cards,groups,plain}=JSON.parse(text.slice(0,start));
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
  function lazy(node,key,read){
    const set=value=>Object.defineProperty(node,key,{value,writable:true,enumerable:true,configurable:true});
    Object.defineProperty(node,key,{enumerable:true,configurable:true,set,get(){
      if(memo?.has(read))return memo.get(read);
      const value=read();
      if(memo)memo.set(read,value);
      else set(value);
      return value;
    }});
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
  function readHands(group,index,keys,count){
    const {next}=reader(group.offsets[index]);
    const previous=Array(count).fill(0),hands={};
    for(const key of keys){
      const reach=group.reaches[next()],freq=group.strategies[next()].slice(),ev=[];
      for(let a=0;a<count;a++){
        const code=next();
        if(code<3){
          ev.push(code===0?null:code===1?-0:group.exceptions[next()]);
          continue;
        }
        const n=code-3;
        previous[a]+=n%2?-(n+1)/2:n/2;
        ev.push(previous[a]/100000);
      }
      hands[key]={reach,freq,ev};
    }
    return hands;
  }
  for(const scene of Object.values(plain['equity.json']||{})){
    for(const player of Object.values(scene.players)){
      const offset=player.rows;
      if(typeof offset==='number')lazy(player,'rows',()=>readRows(offset));
    }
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
      const keys=layouts[node.hands],count=node.actions.length;
      lazy(node,'hands',()=>readHands(group,i,keys,count));
    }
    plain[name]=nodes;
  }
  return plain;
}
