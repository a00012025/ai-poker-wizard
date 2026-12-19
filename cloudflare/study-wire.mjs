// A node can use the same list of hands at hundreds of decision points.
// Store each hand layout once and put measurements in contiguous columns.
function dictionary(){
  const seen=new Map(),values=[];
  return {
    values,
    index(row){
      const key=JSON.stringify(row);
      if(!seen.has(key)){
        seen.set(key,values.length);
        values.push(row);
      }
      return seen.get(key);
    }
  };
}

export function packStudy(files){
  const groups={};
  const plain={};
  for(const [name,data] of Object.entries(files)){
    const first=Object.values(data)[0];
    if(!first?.hands||!first.actions){
      plain[name]=data;
      continue;
    }
    const layouts=dictionary(),masses=dictionary();
    const nodes={},reach=[],frequency=[],ev=[];
    for(const [key,node] of Object.entries(data)){
      const keys=Object.keys(node.hands);
      nodes[key]={...node,hands:layouts.index(keys)};
      if(node.mass)nodes[key].mass=masses.index(node.mass);
      for(const hand of keys){
        const row=node.hands[hand];
        if(Object.keys(row).length!==3||row.freq.length!==node.actions.length||row.ev.length!==node.actions.length)
          throw new Error('Unexpected study hand shape '+name+' / '+key+' / '+hand);
        reach.push(row.reach);
        frequency.push(row.freq);
        ev.push(row.ev);
      }
    }
    groups[name]={nodes,layouts:layouts.values,masses:masses.values,reach,frequency,ev};
  }
  return JSON.stringify({groups,plain},(_,value)=>Object.is(value,-0)?JSON.rawJSON('-0'):value);
}

// This self-contained function also runs in the browser. Only the module's own
// fresh JSON.parse result is mutated, never a shared training snapshot.
export function unpackStudy({groups,plain}){
  for(const [name,group] of Object.entries(groups)){
    const {nodes,layouts,masses,reach,frequency,ev}=group;
    let i=0;
    for(const node of Object.values(nodes)){
      const keys=layouts[node.hands];
      node.hands={};
      if(typeof node.mass==='number')node.mass=masses[node.mass].slice();
      for(const key of keys){
        node.hands[key]={reach:reach[i],freq:frequency[i],ev:ev[i]};
        i++;
      }
    }
    plain[name]=nodes;
  }
  return plain;
}
