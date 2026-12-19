// Store each repeated layout or strategy once. JSON.stringify normally merges
// +0 and -0, which must remain distinct both in dictionary keys and on the wire.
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
    }
  };
}

// Solver EVs usually have at most five decimal places. Keep an integer column
// only when it round-trips exactly. Longer decimals use their full text instead.
function packEV(value){
  if(value===null)return null;
  const n=Math.round(value*100000);
  return Number.isSafeInteger(n)&&Object.is(n/100000,value)?n:String(value);
}

function packNodes(name,data){
  const schemas=dictionary(),layouts=dictionary(),masses=dictionary(),strategies=dictionary();
  const mixNames=dictionary(),mixStrategies=dictionary(),mixSlots=[],mixValues=[];
  const ids=[],shapes=[],columns={},reach=[],frequency=[],ev=[];
  for(const [id,node] of Object.entries(data)){
    const keys=Object.keys(node.hands);
    ids.push(id);
    shapes.push(schemas.index(Object.keys(node)));
    for(const [field,raw] of Object.entries(node)){
      let value=raw;
      if(field==='hands')value=layouts.index(keys);
      if(field==='mass'&&raw)value=masses.index(raw);
      if(field==='mixes'&&raw){
        const entries=Object.entries(raw);
        value=mixSlots.length;
        mixSlots.push(entries.map(([k])=>mixNames.index(k)));
        mixValues.push(entries.map(([,v])=>mixStrategies.index(v)));
      }
      (columns[field]??=[]).push(value);
    }
    for(const hand of keys){
      const row=node.hands[hand];
      if(Object.keys(row).length!==3||row.freq.length!==node.actions.length||row.ev.length!==node.actions.length)
        throw new Error('Unexpected study hand shape '+name+' / '+id+' / '+hand);
      reach.push(row.reach);
      frequency.push(strategies.index(row.freq));
      row.ev.forEach((value,i)=>(ev[i]??=[]).push(packEV(value)));
    }
  }
  return {ids,shapes,schemas:schemas.values,columns,layouts:layouts.values,masses:masses.values,
    mixSlots,mixValues,mixNames:mixNames.values,mixStrategies:mixStrategies.values,
    reach,frequency,strategies:strategies.values,ev};
}

export function packStudy(files){
  const groups={},plain={};
  for(const [name,data] of Object.entries(files)){
    const first=Object.values(data)[0];
    if(first?.hands&&first.actions)groups[name]=packNodes(name,data);
    else plain[name]=data;
  }
  // The same JSON is parsed directly in the Worker and inside a String.raw
  // template in the browser. Do the escaping once, at build time.
  return stringify({groups,plain}).replaceAll('`','\\u0060').replaceAll('$','\\u0024');
}

// This self-contained function also runs in the browser. Only the module's own
// fresh JSON.parse result is mutated, never a shared training snapshot.
export function unpackStudy({groups,plain}){
  function readEV(v){
    if(v===null)return null;
    return typeof v==='string'?Number(v):v/100000;
  }
  // Most lessons use a small slice of the decision tree. Materialize each
  // hand table on first use, retaining its identity on subsequent reads.
  function lazy(node,key,read){
    const set=value=>Object.defineProperty(node,key,{value,writable:true,enumerable:true,configurable:true});
    Object.defineProperty(node,key,{enumerable:true,configurable:true,set,get(){
      const value=read();
      set(value);
      return value;
    }});
  }
  for(const [name,group] of Object.entries(groups)){
    const {ids,shapes,schemas,columns,layouts,masses,mixSlots,mixValues,mixNames,mixStrategies,
      reach,frequency,strategies,ev}=group;
    const nodes={},index={},offset=ev.map(()=>0);
    let rowStart=0;
    for(const key of Object.keys(columns))index[key]=0;
    for(let i=0;i<ids.length;i++){
      const node=nodes[ids[i]]={};
      for(const field of schemas[shapes[i]])node[field]=columns[field][index[field]++];
      if(typeof node.mass==='number')node.mass=masses[node.mass].slice();
      if(typeof node.mixes==='number'){
        const row=node.mixes;
        lazy(node,'mixes',()=>{
          const mixes={};
          mixSlots[row].forEach((key,i)=>{mixes[mixNames[key]]=mixStrategies[mixValues[row][i]].slice();});
          return mixes;
        });
      }
      const keys=layouts[node.hands],start=offset.slice(0,node.actions.length),first=rowStart;
      rowStart+=keys.length;
      for(let j=0;j<start.length;j++)offset[j]+=keys.length;
      lazy(node,'hands',()=>{
        const hands={};
        for(let k=0;k<keys.length;k++){
          const pos=first+k;
          hands[keys[k]]={reach:reach[pos],freq:strategies[frequency[pos]].slice(),
            ev:start.map((base,a)=>readEV(ev[a][base+k]))};
        }
        return hands;
      });
    }
    plain[name]=nodes;
  }
  return plain;
}
