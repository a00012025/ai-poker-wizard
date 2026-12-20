// Both the suit trail and the download plan follow the actual decision tree.
// An opponent can act twice across the flop/turn boundary before this seat acts.
export function priorDecision(nodes,target){
  let id=target.parent;
  while(nodes[id]?.board&&nodes[id].actor!==target.actor)id=nodes[id].parent;
  return nodes[id]?.board?id:undefined;
}
