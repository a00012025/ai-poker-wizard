import nodes from './data.js';
import {classes,classSize,handClass,handFrequency,ranks,requireUsableWeights} from './hand-classes.js';
import {suits} from './notation.js';
import {comboWeight} from './third-weights.js';

// A class carries the same action weight for every suit combination. Keep
// the physical cards until all of the other players have been dealt in.
function pairsAfter(holding){
  const deck=[...ranks].flatMap(r=>Object.keys(suits).map(s=>r+s));
  const cards=holding.match(/../g);
  if(holding.length!==4||cards[0]===cards[1]||!cards.every(c=>deck.includes(c)))
    throw Error('Expected two different hole cards');
  const pairs=Object.fromEntries(classes.map(k=>[k,[]]));
  for(const [i,a] of deck.entries()){
    if(cards.includes(a))continue;
    for(let j=i+1;j<deck.length;j++){
      const b=deck[j];
      if(!cards.includes(b))pairs[handClass(a+b)].push([i,j]);
    }
  }
  return pairs;
}

function actionRange([id,code],pairs){
  const n=nodes[id],index=n.actions.findIndex(a=>a.code===code);
  if(n.board||index<0)throw Error('Missing preflop action '+id+' '+code);
  requireUsableWeights(n);
  const choices=[];
  for(const k of classes){
    const detail=n.hands[k];
    if(!detail)throw Error('Incomplete preflop range '+id+' '+k);
    const weight=comboWeight(k,detail,index)/classSize(k);
    if(!Number.isFinite(weight)||weight<0)throw Error('Invalid combo weight '+id+' '+k);
    if(weight>0&&pairs[k].length)choices.push({name:k,pairs:pairs[k],weight});
  }
  return {seat:n.actor,choices};
}

// Enumerate labelled seats, with no ordering inside each two-card hand.
// Each range includes its own prior reach. Other seats (e.g. early folds)
// supply no likelihood term unless explicitly included in the line.
export function jointActions(holding,line){
  const pairs=pairsAfter(holding);
  const ranges=line.map(entry=>actionRange(entry,pairs));
  if(!ranges.length||new Set(ranges.map(r=>r.seat)).size!==ranges.length)
    throw Error('Expected one preflop action per seat');
  const rows=[],hands={},selected=[],used=new Uint8Array(52);
  let mass=0,count=0;
  function deals(i){
    if(i===selected.length)return 1;
    let n=0;
    for(const [a,b] of selected[i]){
      if(used[a]||used[b])continue;
      used[a]=used[b]=1;
      n+=deals(i+1);
      used[a]=used[b]=0;
    }
    return n;
  }
  function choose(i,product){
    if(i===ranges.length){
      const n=deals(0);
      if(n){
        rows.push({hands:{...hands},count:n,weight:n*product});
        count+=n;
        mass+=n*product;
      }
      return;
    }
    const {seat,choices}=ranges[i];
    for(const row of choices){
      hands[seat]=row.name;
      selected[i]=row.pairs;
      choose(i+1,product*row.weight);
    }
  }
  choose(0,1);
  if(!mass)throw Error('No legal deal');
  return {rows,count,mass};
}

function foldsByPair(n,pairs){
  const fold=n.actions.findIndex(a=>a.code==='F');
  if(fold<0)throw Error('Missing fold strategy');
  const live=[];
  for(const k of classes){
    const row=n.hands[k],p=handFrequency(k,row)?.[fold];
    if(!Number.isFinite(p)||p<0||p>1||Math.abs(row.reach/classSize(k)-1)>.001)
      throw Error('Expected first decision for all starting hands at '+n.actor);
    if(p>0)for(const [a,b] of pairs[k])live.push({a,b,p});
  }
  return live;
}

// Given four exposed cards, subtract each blocked pair once. A pair
// consisting of two exposed cards was subtracted twice, so add it back.
function remainingMass(range){
  const card=new Float64Array(52),pair=new Float64Array(52*52);
  let total=0;
  for(const {a,b,p} of range){
    total+=p;
    card[a]+=p;
    card[b]+=p;
    pair[52*a+b]=pair[52*b+a]=p;
  }
  return (a,b,c,d)=>total-card[a]-card[b]-card[c]-card[d]+pair[52*a+b]+pair[52*a+c]
    +pair[52*a+d]+pair[52*b+c]+pair[52*b+d]+pair[52*c+d];
}

// Cumulative probability that each remaining seat folds to a CO/BTN open.
// Earlier folds are intentionally not conditioned on. All named seats are
// making their first decision, so use conditional frequencies, not reach.
export function openFolds(holding,ids){
  const pairs=pairsAfter(holding),first=nodes[ids[0]];
  const line=first?.line[0],seats=['BTN','SB','BB'].slice(-ids.length);
  const prefix='F-'.repeat(7-ids.length);
  if(ids.length<2||ids.length>3||!line?.startsWith(prefix)||!/^R(AI|\d+(\.\d+)?)$/.test(line.slice(prefix.length)))
    throw Error('Expected a CO or BTN open');
  const [one,two,three]=ids.map((id,i)=>{
    const n=nodes[id];
    if(!n||n.board||n.actor!==seats[i]||n.line[0]!==line+'-F'.repeat(i)||
       n.gametype!==first.gametype||String(n.stacks)!==String(first.stacks))
      throw Error('Expected a consecutive fold on the same table');
    return foldsByPair(n,pairs);
  });
  const remaining=three&&remainingMass(three);
  let left=0,both=0,all=0;
  for(const {a,b,p} of one){
    left+=p;
    for(const {a:c,b:d,p:q} of two){
      if(a===c||a===d||b===c||b===d)continue;
      both+=p*q;
      if(remaining)all+=p*q*remaining(a,b,c,d);
    }
  }
  const pairsIn=n=>n*(n-1)/2;
  const mass=pairsIn(50)*pairsIn(48);
  const result=[left/pairsIn(50),both/mass];
  if(remaining)result.push(all/(mass*pairsIn(46)));
  return result;
}
