function decode(id,count,[combo,reach,q,...values]){
  if(values.length!==2*count||!values.every(Number.isSafeInteger)||
     !Number.isInteger(q)||q<0||q>1000||!Number.isFinite(reach))
    throw new Error('Mismatched suit row '+id+' '+combo);
  const freq=values.slice(0,count).map(v=>v/100000);
  const ev=values.slice(count).map(v=>v/100000);
  return {combo,reach,equity:q/1000,freq,ev};
}

// Both the browser's full strategy and the build-time continuation preview
// must match the same actor, board, physical card order and action columns.
export function suitRows(id,node,chart,source,cache){
  const rows=chart?.players[node?.actor]?.rows;
  if(!rows||node.mode!=='ChipEV'||chart.mode!==node.mode||chart.url!==node.url||
     source.actor!==node.actor||source.depth!==node.depth||source.board!==node.board||
     chart.depth!==node.depth||chart.board!==node.board||chart.line.join('/')!==node.line.join('/')||
     source.line.join('/')!==node.line.join('/')||
     source.actions.join('/')!==node.actions.map(a=>a.code).join('/')){
    throw new Error('Mismatched suit decision '+id);
  }
  if(cache?.has(rows))return cache.get(rows);

  // Each row holds the physical cards, full reach, equity in thousandths,
  // then the frequencies and EVs in action order, both scaled by 100,000.
  const records=JSON.parse(source.rows),count=node.actions.length;
  if(records.length!==rows.length)throw new Error('Incomplete suit decision '+id);
  const table=new Map();
  for(const [i,record] of records.entries()){
    const [combo,reach,q]=record;
    const [expected,eq,weight]=rows[i];
    if(combo!==expected||table.has(combo)||Math.abs(q-10*eq)>5||Math.abs(reach*100-weight)>0.500001){
      throw new Error('Mismatched suit row '+id+' '+combo);
    }
    table.set(combo,decode(id,count,record));
  }
  cache?.set(rows,table);
  return table;
}

// A price may expose a specific hand below the ordinary chart cutoff.
// Keep these lookups separate from class averages and continuation previews.
export function pricedRows(id,source,listed){
  const rows=new Map();
  for(const record of JSON.parse(source.priced)){
    const row=decode(id,source.actions.length,record);
    const {reach,combo,freq}=row,a=combo.slice(0,2),b=combo.slice(2);
    if(!/^(?:[AKQJT2-9][cdhs]){2}$/.test(combo)||a===b||source.board.includes(a)||source.board.includes(b)||
       !(reach>0&&reach<.005)||[listed,rows].some(t=>t.has(combo)||t.has(b+a))||
       freq.some(x=>x<0||x>1)||Math.abs(freq.reduce((sum,f)=>sum+f,0)-1)>freq.length*.0000051)
      throw new Error('Invalid priced suit row '+id+' '+combo);
    rows.set(combo,{...row,priced:true});
  }
  return rows;
}

export function suitOutcome({combo,equity,freq}){
  const top=Math.max(...freq);
  return {combo,equity,top,leaders:freq.flatMap((v,i)=>v===top?[i]:[])};
}
