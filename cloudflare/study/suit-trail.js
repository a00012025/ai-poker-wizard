import nodes from './data.js';
import {replay,describe} from './notation.js';
import {handClass} from './hand-classes.js';
import {actorChart} from './equity-lines.js';
import {hasSuitDecision,suitDecisions,suitDecision,listedSuitDecision,nextSuitOutcome} from './suit-decisions.js';
import {priorDecision} from './seat-history.js';

const peak=row=>row.freq.indexOf(Math.max(...row.freq));
const gap=(row,i,j)=>+(row.ev[i]-row.ev[j]).toFixed(5);
const suitOrder=code=>4*'sdhc'.indexOf(code[1])+'sdhc'.indexOf(code[3]);

// Maximise the change of the action mix first. Equal changes are broken
// by equity difference, then by the site's fixed suit order.
function compare(rows,pick){
  let current=pick??rows[0],peer=null,best=-1,spread=-1;
  for(const a of pick?[pick]:rows)for(const b of rows){
    if(a===b)continue;
    const distance=Math.round(a.freq.reduce((s,x,i)=>s+Math.abs(x-b.freq[i]),0)*100000);
    const eq=Math.abs(a.equity-b.equity);
    if(distance<best||distance===best&&eq<=spread)continue;
    best=distance;
    spread=eq;
    current=a;
    peer=b;
  }
  return !pick&&peer&&peer.equity>current.equity?[peer,current]:[current,peer];
}

function alternative(current,peer,i){
  if(peer&&peer.freq[peak(peer)]>peer.freq[i])return peak(peer);
  // When both prefer the same action, compare the nearest EV alternative
  // for the selected hand. Never compare EVs of two different hands.
  const candidates=current.ev.map((v,j)=>i===j?-Infinity:v);
  return candidates.indexOf(Math.max(...candidates));
}

export function suitComparison(id,hand,seat,combo=''){
  if(!hasSuitDecision(id))return null;
  const node=nodes[id],actor=node.actor;
  const blank={actor,current:null,hand};
  if(actor!==seat)return {...blank,reason:'opponent'};
  const pick=combo&&handClass(combo)===hand?suitDecision(id,combo):null;
  if(combo&&!pick)return {...blank,reason:'absent'};
  const rows=suitDecisions(id,hand).sort((a,b)=>suitOrder(a.combo)-suitOrder(b.combo));
  if(!pick&&!rows.length)return {...blank,reason:'absent'};
  const [current,peer]=compare(rows,pick);
  const first=peak(current),second=alternative(current,peer,first);
  return {actor,hand,pinned:!!pick,current,peer,first,second,
    currentGap:gap(current,first,second),peerGap:peer?gap(peer,first,second):null};
}

// Follow actual parent edges up to the last decision by this same seat.
// A change of public cards, line or seat cannot be inferred from the flop alone.
let parents,children;
function indexLines(){
  parents=new Map();
  children=new Map();
  for(const to of Object.keys(nodes).filter(hasSuitDecision)){
    const target=nodes[to];
    const from=priorDecision(nodes,target);
    if(!hasSuitDecision(from))continue;
    const source=nodes[from],base=replay(source).frames;
    const frames=replay(target).frames.slice(base.length);
    const index=source.actions.findIndex(a=>a.code===frames[0]?.code);
    if(!target.board.startsWith(source.board)||source.depth!==target.depth||
       index<0||frames[0].seat!==source.actor||frames.slice(1).some(f=>f.seat===source.actor))continue;
    const label=frames.map(describe).join(' → ');
    if(!children.has(from))children.set(from,[]);
    const link={index,label,from,to};
    children.get(from).push(link);
    parents.set(to,link);
  }
}

function follow({index,label,from,to},combo,back){
  const source=back?listedSuitDecision(from,combo):suitDecision(from,combo);
  if(!source)return null;
  const id=back?from:to;
  const card=nodes[to].board.slice(nodes[from].board.length);
  const blocked=card&&combo.match(/../g).includes(card);
  const target=blocked?null:back?suitDecision(to,combo):nextSuitOutcome(to,combo);
  const row=back?source:target;
  const path=row?actorChart(id,handClass(row.combo),row.combo):null;
  const freq=source.freq[index],estimate=source.reach*freq;
  const reason=target?null:blocked?'board':freq===0?'zero':estimate<.005?'thin':'absent';
  return {id,index,label,card,path,row,freq,estimate,reason};
}

export function suitTrace(id,combo){
  if(!hasSuitDecision(id)||typeof combo!=='string'||combo.length!==4)return null;
  if(!parents)indexLines();
  const previous=parents.get(id);
  return {previous:previous?follow(previous,combo,true):null,
    next:(children.get(id)??[]).map(link=>follow(link,combo,false)).filter(Boolean)};
}
