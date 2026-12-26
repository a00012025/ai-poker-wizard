import nodes from '../../data.js';
import {classes,classSize,handClass} from '../../hand-classes.js';
import {deck} from '../../board.js';
import {comboWeight} from '../../third-weights.js';

// Each combination is equally likely within a preflop class. Convert the
// class's reach and action mass back to weights for one exact pair of cards.
function holdings(id,cards,code){
  const {hands,actions}=nodes[id];
  const action=actions.findIndex(a=>a.code===code);
  if(action<0)throw Error('Missing action '+id+' '+code);
  const result=[];
  for(let i=0;i<cards.length;i++)for(let j=i+1;j<cards.length;j++){
    const name=handClass(cards[i]+cards[j]),detail=hands[name];
    if(!detail)continue;
    const size=classSize(name);
    result.push({i,j,name,key:i*cards.length+j,reach:detail.reach/size,mass:comboWeight(name,detail,action)/size});
  }
  return result;
}

// For each possible first hand, subtract the second player's combinations
// containing either card from the total without enumerating every pairing,
// then restore the one combination that was subtracted twice.
function joint(first,second,key){
  const cards=new Float64Array(deck.length);
  const pairs=new Map();
  let total=0,legal=0;
  for(const h of second){
    const w=h[key];
    total+=w;
    cards[h.i]+=w;
    cards[h.j]+=w;
    pairs.set(h.key,w);
  }
  for(const h of first){
    // If a card is present in every possible second hand, this first
    // hand is impossible. Subtracting the overlap can leave roundoff.
    if(cards[h.i]===total||cards[h.j]===total)continue;
    legal+=h[key]*(total-cards[h.i]-cards[h.j]+(pairs.get(h.key)??0));
  }
  return legal;
}

// The second decision only applies when the first player folds. Both reach
// weights precede those decisions. Earlier players' unknown folds are not modeled.
export function jointFolds(first,second,hero){
  const cards=deck.filter(card=>!hero.includes(card));
  const a=holdings(first,cards,'F'),b=holdings(second,cards,'F');
  return joint(a,b,'mass')/joint(a,b,'reach');
}

// Conditional on an open and one response. No later response is assumed.
function dealsAfterOpen(responseId,knownCards,action){
  const response=nodes[responseId],opener=nodes[response.parent];
  const prior=response.line[0].split('-').filter(c=>c!=='F');
  if(prior.length!==1||!prior[0].startsWith('R')||prior[0]==='RAI'||
    ![opener,response].every(n=>n?.street==='preflop'&&Object.keys(n.hands).length===classes.length))
    throw Error('Expected an open and a complete first response '+responseId);
  const dead=knownCards.match(/../g)??[];
  const cards=deck.filter(card=>!dead.includes(card));
  if(![4,10].includes(knownCards.length)||cards.length!==deck.length-dead.length)
    throw Error('Expected two hole cards and an optional flop');
  const a=holdings(response.parent,cards,prior[0]),b=holdings(responseId,cards,action);
  const total=joint(a,b,'mass');
  if(!total)throw Error('No legal response '+responseId+' '+action);
  return {a,b,cards,total};
}

// For a single union, only the complement needs another pass.
export function eitherPlayerHas(responseId,knownCards,matches,action='C'){
  const {a,b,cards,total}=dealsAfterOpen(responseId,knownCards,action);
  const misses=h=>h.mass>0&&!matches(h.name,cards[h.i]+cards[h.j]);
  return 1-joint(a.filter(misses),b.filter(misses),'mass')/total;
}

// Marginal chances conditional on both actions. Count the overlap once.
export function holdingShares(responseId,knownCards,matches,action='C'){
  return shares(dealsAfterOpen(responseId,knownCards,action),matches);
}

function shares({a,b,cards,total},matches){
  const hit=h=>h.mass>0&&matches(h.name,cards[h.i]+cards[h.j]);
  const x=a.filter(hit),y=b.filter(hit);
  const opener=joint(x,b,'mass')/total,response=joint(a,y,'mass')/total,both=joint(x,y,'mass')/total;
  return {opener,response,both,either:opener+response-both};
}

// The known hand opened. The other two players have now 3bet and cold
// called. Their action weights must be conditioned on legal joint deals.
function dealsAfterColdCall(raiseId,callId,hero){
  const raise=nodes[raiseId],call=nodes[callId];
  const code=call.line[0].slice(raise.line[0].length+1);
  const cards=deck.filter(c=>!hero.includes(c));
  if(!call.line[0].startsWith(raise.line[0]+'-')||!/^R\d+(\.\d+)?$/.test(code)||
    hero.length!==4||cards.length!==deck.length-2)throw Error('Invalid cold call '+callId);
  const a=holdings(raiseId,cards,code).filter(h=>h.mass>0);
  const b=holdings(callId,cards,'C').filter(h=>h.mass>0);
  const total=joint(a,b,'mass');
  if(!total)throw Error('No legal cold call '+callId);
  return {a,b,cards,total};
}

export function eitherAfterColdCall(raiseId,callId,hero,matches){
  return shares(dealsAfterColdCall(raiseId,callId,hero),matches).either;
}

// Index by the number of cards of the opener's pocket pair rank left in
// the deck. The two opponents hold four cards between them.
export function livePairCards(raiseId,callId,hero){
  if(hero[0]!==hero[2])throw Error('Expected a pocket pair '+hero);
  const {a,b,total}=dealsAfterColdCall(raiseId,callId,hero);
  const count=h=>Number(h.name[0]===hero[0])+Number(h.name[1]===hero[0]);
  const a0=a.filter(h=>!count(h)),b0=b.filter(h=>!count(h));
  const two=joint(a0,b0,'mass');
  const one=joint(a0,b.filter(h=>count(h)===1),'mass')+joint(a.filter(h=>count(h)===1),b0,'mass');
  return [Math.max(0,total-two-one)/total,one/total,two/total];
}
