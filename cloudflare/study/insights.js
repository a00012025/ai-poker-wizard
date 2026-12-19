const ranks='23456789TJQKA';

function adjacent(a,b){
  if(a[2]!==b[2])return false;
  const high=ranks.indexOf(b[0])-ranks.indexOf(a[0]);
  const low=ranks.indexOf(b[1])-ranks.indexOf(a[1]);
  return Math.abs(high)+Math.abs(low)===1 ||
    high===low && Math.abs(high)===1;
}

// Keep the comparison within one decision. Only display sampled hands with full EVs.
export function boundary(node,key){
  if(node.board)return null;
  const hands=node.hands;
  const keys=Object.keys(hands).filter(k=>hands[k].reach>0 &&
    node.actions.every((_,i)=>Number.isFinite(hands[k].ev[i]) && Number.isFinite(hands[k].freq[i])));
  let best=null;
  for(const [index,a] of keys.entries()){
    for(const b of keys.slice(index+1)){
      if(!adjacent(a,b))continue;
      const local=a===key||b===key;
      if(best?.local&&!local)continue;
      for(const [i,action] of node.actions.entries()){
        const pair=b===key?[b,a]:[a,b];
        const freq=pair.map(k=>hands[k].freq[i]);
        if(Math.abs(freq[0]-freq[1])<.2)continue;
        const loss=pair.map(k=>Math.max(...hands[k].ev)-hands[k].ev[i]);
        const score=Math.abs(loss[0]-loss[1]);
        if(!best||local&&!best.local||score>best.score)
          best={keys:pair,action,freq,loss,score,local};
      }
    }
  }
  return best;
}
