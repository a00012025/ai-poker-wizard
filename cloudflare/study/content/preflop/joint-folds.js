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
function joint(first,second,key,other=key){
  const cards=new Float64Array(deck.length);
  const pairs=new Map();
  let total=0,legal=0;
  for(const h of second){
    const w=h[other];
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

// One opponent has already acted. Sample the other player's next decision
// conditional on that action and on hero's two cards, not on earlier folds.
export function conditionalReply(first,move,second,reply,hero){
  const cards=deck.filter(card=>!hero.includes(card));
  if(cards.length!==deck.length-2)throw Error('Expected two different hole cards');
  const a=holdings(first,cards,move),b=holdings(second,cards,reply);
  const total=joint(a,b,'mass','reach');
  if(!(total>0))throw Error('No shared deals at '+first+' and '+second);
  return joint(a,b,'mass')/total;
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

// QQ+ or AK means either two cards from the A/K pool or two queens.
// Count only deals that miss, drawing the remaining seats without replacement.
function noPremium(n,ak,q,seats){
  if(!seats)return 1;
  const low=n-ak-q;
  const draw=(a,b,ways)=>ways?ways*noPremium(n-2,ak-a,q-b,seats-1):0;
  return (draw(0,0,low*(low-1)/2)+draw(1,0,ak*low)+
    draw(0,1,q*low)+draw(1,1,ak*q))/(n*(n-1)/2);
}

// Condition on hero, the open and the flat, ignoring intervening folds.
// Nobody behind hero has acted yet. This is a holding, not a calling range.
export function premiumAtTable(flatId,hero,behind){
  const flat=nodes[flatId];
  const max=flat.positions.length-flat.positions.indexOf(flat.actor)-2;
  if(hero.length!==4||!Number.isInteger(behind)||behind<0||behind>max)
    throw Error('Invalid seats behind the squeeze');
  const {a,b,cards,total}=dealsAfterOpen(flatId,hero,'C');
  const misses=hands=>Object.values(Object.groupBy(
    hands.filter(h=>h.mass>0&&!/^(?:[AK]{2}|QQ)/.test(h.name)),
    h=>[/[AK]/.test(h.name),h.name.includes('Q')].join('/')
  )).map(group=>({
    hands:group,ak:Number(/[AK]/.test(group[0].name)),q:Number(group[0].name.includes('Q'))
  }));
  const x=misses(a),y=misses(b);
  const ak=cards.filter(c=>'AK'.includes(c[0])).length,q=cards.filter(c=>c[0]==='Q').length;
  let mass=0;
  for(const opened of x)for(const called of y){
    const safe=noPremium(cards.length-4,ak-opened.ak-called.ak,q-opened.q-called.q,behind);
    mass+=joint(opened.hands,called.hands,'mass')*safe;
  }
  return 1-mass/total;
}

function shares({a,b,cards,total},matches){
  const hit=h=>h.mass>0&&matches(h.name,cards[h.i]+cards[h.j]);
  const x=a.filter(hit),y=b.filter(hit);
  const opener=joint(x,b,'mass')/total,response=joint(a,y,'mass')/total,both=joint(x,y,'mass')/total;
  return {opener,response,both,either:opener+response-both};
}

// Condition on two consecutive actions, with no intervening folds. In a
// squeeze pot both players may already have chips in front of them.
function dealsAfterRaiseCall(raiseId,callId,hero){
  const raise=nodes[raiseId],call=nodes[callId];
  const code=call.line[0].slice(raise.line[0].length+1);
  const cards=deck.filter(c=>!hero.includes(c));
  if(!call.line[0].startsWith(raise.line[0]+'-')||!/^R(?:AI|\d+(?:\.\d+)?)$/.test(code)||
    call.gametype!==raise.gametype||call.stacks.join()!==raise.stacks.join()||
    hero.length!==4||cards.length!==deck.length-2)throw Error('Invalid raise and call '+callId);
  const a=holdings(raiseId,cards,code).filter(h=>h.mass>0);
  const b=holdings(callId,cards,'C').filter(h=>h.mass>0);
  const total=joint(a,b,'mass');
  if(!total)throw Error('No legal raise and call '+callId);
  return {a,b,cards,total};
}

export function raiseCallShares(raiseId,callId,hero,matches){
  return shares(dealsAfterRaiseCall(raiseId,callId,hero),matches);
}

// Index by the number of cards of the opener's pocket pair rank left in
// the deck. The two opponents hold four cards between them.
export function livePairCards(raiseId,callId,hero){
  if(hero[0]!==hero[2])throw Error('Expected a pocket pair '+hero);
  const {a,b,total}=dealsAfterRaiseCall(raiseId,callId,hero);
  const count=h=>Number(h.name[0]===hero[0])+Number(h.name[1]===hero[0]);
  const a0=a.filter(h=>!count(h)),b0=b.filter(h=>!count(h));
  const two=joint(a0,b0,'mass');
  const one=joint(a0,b.filter(h=>count(h)===1),'mass')+joint(a.filter(h=>count(h)===1),b0,'mass');
  return [Math.max(0,total-two-one)/total,one/total,two/total];
}
