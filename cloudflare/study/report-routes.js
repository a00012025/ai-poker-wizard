// Navigation needs the exact preflop line and which families were solved
// for each actor. Keep all numeric report cells in the report asset.
export function matchupRoutes(matches){
  const summary=({actor,groups,status})=>groups
    ?{actor,groups:Object.fromEntries(Object.keys(groups).map(key=>[key,true]))}
    :{actor,status};
  return matches.map(({depth,opener,defender,pot,line,potBb,gametype,oop,ip})=>({
    depth,opener,defender,pot,line,potBb,gametype,oop:summary(oop),ip:summary(ip)
  }));
}

// Match the exact price and intervening actions. The report includes the
// final call and any subsequent folds, the decision stops before that call.
export function callerIndex(tables){
  const paths=new Map();
  const key=(n,line)=>[n.gametype,n.depth,line].join('/');
  for(const table of tables)for(const [id,n] of Object.entries(table)){
    if(n.board||n.mode!=='ChipEV'||!n.actions.some(a=>a.code==='C'&&a.freq>0))continue;
    paths.set(key(n,n.line[0]),id);
  }
  return m=>paths.get(key(m,m.line.replace(/-C(-F)*$/,'')));
}

// Family membership and suit multiplicity are independent of the opener.
export function sampleCounts(samples){
  return Object.fromEntries(Object.entries(samples['30-BTN-ip'].groups)
    .map(([family,{n,count}])=>[family,{n,count}]));
}
