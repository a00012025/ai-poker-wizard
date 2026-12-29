import nodes from './data.js';
import replies from './reply-equity.json' with {type:'json'};
import {hasReplyEquity} from './reply-equity.js';
import {replyLine} from './reply-weights.js';
import {suitDecision} from './suit-decisions.js';
import {describe} from './notation.js';

// Preserve publication order for old links. Index ids once on first use,
// then replay only the wagers belonging to the selected decision.
let choices;
function prices(from){
  if(!choices){
    choices=new Map();
    for(const id of Object.keys(nodes)){
      if(!hasReplyEquity(id))continue;
      const parent=nodes[id].parent;
      if(!choices.has(parent))choices.set(parent,{ids:[]});
      choices.get(parent).ids.push(id);
    }
  }
  const group=choices.get(from);
  if(!group)return [];
  return group.lines??=group.ids.map(price);
}

function price(id){
  const {from,hero,index,last}=replyLine(id,nodes);
  // Pot delta is the chips pushed on this action, including any call.
  // It remains well defined after a raise, unlike an inferred stack size.
  const added=nodes[id].pot-nodes[from].pot;
  const verb=last.jam&&added>0?'全下 '+(+added.toFixed(3))+'bb':last.verb;
  return {id,from,hero,index,code:last.code,move:describe({...last,verb}),verb,jam:last.jam};
}

// At the response node the bettor is bound to the price already paid.
// The other seat may be choosing a fresh raise from the very same node.
export function replyLines(id,seat){
  if(nodes[id]?.actor===seat)return prices(id);
  return prices(nodes[id]?.parent).filter(line=>line.id===id&&line.hero===seat);
}
const matches=(line,key)=>line.id===key||line.code===key;
export function replyChild(id,seat,key){
  return replyLines(id,seat).find(line=>matches(line,key))?.id;
}

// A new response to a wager the selected hand never makes should not
// redirect a check line. An explicitly shared wager is still authoritative.
export function trailPrice(menu,pinned){
  if(!menu?.combo||!pinned&&menu.current.reason)return '';
  return menu.current.id;
}

// Walking back across a raise can skip over the next actor's decision.
// Recover the first edge on that exact path, not an equal-sized wager elsewhere.
export function priorPrice(id,descendant){
  let k=descendant;
  while(nodes[k]?.board&&k!==id){
    if(nodes[k].parent===id)return replyChild(id,nodes[id]?.actor,k);
    k=nodes[k].parent;
  }
}

// Each holding occupies exactly four characters. A hit spanning the end
// of one holding and the start of the next is not a reachable combo.
function contains(cards,combo){
  for(let i=cards.indexOf(combo);i>=0;i=cards.indexOf(combo,i+1)){
    if(i%4===0)return true;
  }
  return false;
}

function option(line,row){
  const {id,from,index}=line;
  const action=nodes[from].actions[index];
  const rate=row?.freq[index],ev=row?.ev[index];
  let reason='';
  if(!row)reason='absent';
  else if(!rate)reason='zero';
  else{
    // An estimate rounded on either side of 0.5% cannot tell us whether
    // the physical combo was actually retained in this child range.
    // This compact index is available in the same board slice. No need
    // to decode every other price's equity rows to populate a menu.
    const target=replies[id]?.combos;
    const reverse=row.combo.slice(2)+row.combo.slice(0,2);
    if(!target)reason='missing';
    else if(!contains(target,row.combo)&&!contains(target,reverse)){
      const estimated=row.reach*rate;
      // The parent tables round action rates. Some hands on either side
      // of the cut therefore display the exact same estimated reach.
      reason=estimated===.005?'boundary':estimated<.005?'thin':'missing';
    }
  }
  return {...line,range:action.freq,rate,ev,reason};
}

// The first published price remains the default for old links whenever
// reachable. Sort the menu by the solver's action order, independently.
export function replySizes(id,seat,combo,requested=''){
  const list=replyLines(id,seat);
  if(!list.length||requested&&!list.some(line=>matches(line,requested)))return null;
  const {from}=list[0];
  if(!combo&&list.length===1)return null;
  const row=suitDecision(from,combo);
  const options=list.map(line=>option(line,row));
  const original=options.find(v=>!v.reason)??options[0];
  const current=requested?options.find(v=>matches(v,requested)):original;
  return {from,seat,combo:row?.combo||combo,priced:row?.priced,current,original,options:options.sort((a,b)=>a.index-b.index)};
}
