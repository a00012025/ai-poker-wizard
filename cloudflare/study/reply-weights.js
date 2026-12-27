import {replay} from './notation.js';

// A matching board and wager are insufficient. On a turn shove, for example,
// the flop bet and call must also be the exact history of the parent range.
export function replyLine(id,nodes){
  const node=nodes[id],from=node?.parent,parent=nodes[from];
  if(!parent||node.mode!=='ChipEV'||![6,8].includes(node.board?.length))
    throw new Error('Invalid reply line '+id);
  const {events,street,next}=replay(node),last=events.at(-1);
  const before=node.line.slice();
  before[street]=before[street].split('-').slice(0,-1).join('-');
  const index=parent.actions.findIndex(a=>a.code===last?.code);
  const codes=node.actions.map(a=>a.code);
  if(last?.street!==street||!last.code.startsWith('R')||index<0||last.seat!==parent.actor||
     next!==node.actor||next===last.seat||parent.line.join('/')!==before.join('/')||
     ['mode','board','depth','gametype','stage'].some(k=>node[k]!==parent[k])||
     ['stacks','positions'].some(k=>node[k]?.join('/')!==parent[k]?.join('/'))||
     !codes.includes('F')||!codes.includes('C')||(last.jam&&codes.length!==2))
    throw new Error('Mismatched reply line '+id);
  return {id,from,hero:last.seat,actor:next,index,last,runouts:street===1?990:44};
}

// The bettor comes from the chart (reach >= 0.005). For the responder, restore
// all smaller positive reaches: a very rare check can hide most of the range.
const threshold=.005;
export function withThinReplies({actor,board,actions},published,thin){
  if(!thin||thin.actor!==actor||thin.board!==board||thin.actions.join('/')!==actions.join('/'))
    throw new Error('Mismatched thin replies');
  const seen=new Set(published.map(r=>r.combo));
  const extra=thin.rows.map(([combo,reach,...freq])=>{
    const a=combo.slice(0,2),b=combo.slice(2);
    if(!/^(?:[2-9TJQKA][shdc]){2}$/.test(combo)||a===b||board.includes(a)||board.includes(b)||
       seen.has(combo)||seen.has(b+a)||!Number.isFinite(reach)||!(reach>0&&reach<threshold)||freq.length!==actions.length||
       freq.some(f=>!Number.isFinite(f)||f<0||f>1)||Math.abs(freq.reduce((a,b)=>a+b,0)-1)>1e-6)
      throw new Error('Invalid thin reply '+combo);
    seen.add(combo);
    return {combo,reach,freq};
  });
  return published.concat(extra);
}

// Remove both hero cards before counting actions. Never apply the display
// threshold to reach * frequency, even for a very rare raise.
export function legalReplies(combo,opponents){
  const a=combo.slice(0,2),b=combo.slice(2);
  return opponents.filter(r=>!r.combo.includes(a)&&!r.combo.includes(b));
}

function tally(codes,opponents,rates){
  if(rates&&rates.length!==opponents.length)throw new Error('Missing showdown equity');
  const sums=codes.map(code=>({code,mass:0,points:0}));
  for(const [i,{reach,freq}] of opponents.entries()){
    if(freq.length!==codes.length)throw new Error('Wrong reply action count');
    if(rates&&!(rates[i]>=0&&rates[i]<=1))throw new Error('Invalid showdown equity');
    for(let j=0;j<codes.length;j++){
      const weight=reach*freq[j];
      sums[j].mass+=weight;
      if(rates)sums[j].points+=weight*rates[i];
    }
  }
  return sums;
}

// One unit is 0.001 percentage point. A folded hand's equity here is the
// counterfactual showdown share, not the actual payoff when the hand folds.
const scale=100000;
export function encodeReply(codes,opponents,rates){
  return tally(codes,opponents,rates).map(({mass,points})=>mass?Math.round(points/mass*scale):null);
}

function coverage(opponents,rates){
  let total=0,kept=0,points=0;
  for(const [i,{reach}] of opponents.entries()){
    total+=reach;
    if(reach<threshold)continue;
    kept+=reach;
    if(rates)points+=reach*rates[i];
  }
  return {total,kept,points};
}

export function encodeKept(opponents,rates){
  const {kept,points}=coverage(opponents,rates);
  return kept?Math.round(points/kept*scale):null;
}

function decode(value,mass,code){
  if(mass?(!Number.isInteger(value)||value<0||value>scale):value!==null)
    throw new Error('Invalid reply equity for '+code);
  return mass?value/scale:null;
}

export function weightReply(codes,opponents,values,keptValue){
  if(values.length!==codes.length)throw new Error('Wrong reply equity count');
  const sums=tally(codes,opponents);
  return aggregate(sums,opponents,({mass,code},i)=>decode(values[i],mass,code),keptValue);
}

// A counterfactual subset is computed locally, so keep its exact equity
// through the conversion back to chips. Only saved rows use the wire scale.
export function weightShowdowns(codes,opponents,rates){
  return aggregate(tally(codes,opponents,rates),opponents,
    ({mass,points})=>mass?points/mass:null);
}

function aggregate(sums,opponents,equity,keptValue){
  // Published frequencies are rounded independently. Normalise shares by
  // actual action mass, not by assuming each rounded row sums to exactly 1.
  const total=sums.reduce((sum,row)=>sum+row.mass,0);
  const share=mass=>total?mass/total:0;
  const actions=sums.map(({code,mass},i)=>({
    code,mass,share:share(mass),equity:equity(sums[i],i),
  }));
  function merge(rows){
    let mass=0,points=0;
    for(const r of rows){
      mass+=r.mass;
      if(r.mass)points+=r.mass*r.equity;
    }
    return {mass,share:share(mass),equity:mass?points/mass:null};
  }
  const range=coverage(opponents);
  return {
    actions,fold:actions.find(r=>r.code==='F'),call:actions.find(r=>r.code==='C'),
    raise:merge(actions.filter(r=>r.code.startsWith('R'))),total:merge(actions),
    keptShare:range.total?range.kept/range.total:null,
    keptEquity:keptValue===undefined?null:decode(keptValue,range.kept,'kept'),
  };
}
