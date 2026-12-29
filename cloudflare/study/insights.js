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

// The action tree only compares the selected hand with a neighbor at this decision.
export function boundary(node,key){
  if(node.board)return null;
  const {hands,actions}=node;
  const complete=h=>h?.reach>0&&actions.every((_,i)=>Number.isFinite(h.ev[i])&&Number.isFinite(h.freq[i]));
  if(!complete(hands[key]))return null;
  const first=handFrequency(key,hands[key]);
  let best=null;
  for(const other of Object.keys(hands)){
    if(!adjacent(key,other)||!complete(hands[other]))continue;
    const second=handFrequency(other,hands[other]);
    for(const [i,action] of actions.entries()){
      if(Math.abs(first[i]-second[i])<.2)continue;
      const keys=[key,other],loss=keys.map(k=>Math.max(...hands[k].ev)-hands[k].ev[i]);
      const score=Math.abs(loss[0]-loss[1]);
      if(!best||score>best.score)best={keys,action,freq:[first[i],second[i]],loss,score};
    }
  }
  return best;
}
