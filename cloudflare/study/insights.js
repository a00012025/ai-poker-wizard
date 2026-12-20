import {handFrequency} from './hand-classes.js';
import nodes from './data.js';
import {events} from './notation.js';

const ranks='23456789TJQKA';

// Whole-range frequencies are conditional on reaching each decision. A
// sequence does not have a probability equal to any single action rate.
export function thinRange(node){
  const weight=(node.mass||[]).reduce((sum,n)=>sum+n,0)/100;
  const actions=events(node);
  let rare=null;
  for(let parent=nodes[node.parent];parent;parent=nodes[parent.parent]){
    const at=parent.line.reduce((n,s)=>s?n+s.split('-').length:n,0);
    const move=actions[at];
    if(!move||move.seat!==parent.actor||move.code==='F')continue;
    const freq=parent.actions.find(a=>a.code===move.code)?.freq;
    if(freq>0&&freq<(rare?.freq??.01))rare={move,freq};
  }
  const small=weight>0&&weight<1;
  if(!rare&&!small)return '';
  const note=[];
  if(rare){
    const {move,freq}=rare;
    const round=['翻前','翻牌','轉牌'][move.street];
    note.push(`${round} ${move.seat} ${move.verb}，只用到當時範圍的 ${+(freq*100).toFixed(4)}%。`);
  }
  if(small)note.push(`輪到 ${node.actor}，整個範圍加權後只剩約 ${weight} 組。`);
  return note.join('')+'這裡的比例只適用於走到這一步的牌，換成常見的打法要重新比較。';
}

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
  const mixes=Object.fromEntries(keys.map(k=>[k,handFrequency(k,hands[k])]));
  let best=null;
  for(const [index,a] of keys.entries()){
    for(const b of keys.slice(index+1)){
      if(!adjacent(a,b))continue;
      const local=a===key||b===key;
      if(best?.local&&!local)continue;
      for(const [i,action] of node.actions.entries()){
        const pair=b===key?[b,a]:[a,b];
        const freq=pair.map(k=>mixes[k][i]);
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
