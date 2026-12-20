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
