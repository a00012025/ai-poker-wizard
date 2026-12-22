import nodes from '../../data.js';
import {classSize,handClass,ranks} from '../../hand-classes.js';
import {comboWeight} from '../../third-weights.js';

const deck=[...ranks].flatMap(rank=>[...'shdc'].map(suit=>rank+suit));

// Each combination is equally likely within a preflop class. Convert the
// class's reach and fold mass back to weights for one exact pair of cards.
function holdings(id,cards){
  const {hands,actions}=nodes[id];
  const fold=actions.findIndex(a=>a.code==='F');
  const result=[];
  for(let i=0;i<cards.length;i++)for(let j=i+1;j<cards.length;j++){
    const name=handClass(cards[i]+cards[j]),detail=hands[name];
    if(!detail)continue;
    const size=classSize(name);
    result.push({i,j,key:i*cards.length+j,reach:detail.reach/size,fold:comboWeight(name,detail,fold)/size});
  }
  return result;
}

// Sum CO × BTN pairings without enumerating their Cartesian product.
// For a fixed CO hand subtract BTN combinations containing either card,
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
    legal+=h[key]*(total-cards[h.i]-cards[h.j]+(pairs.get(h.key)??0));
  }
  return legal;
}

// BTN's response only applies once CO folds. The denominator uses both
// players' pre-shove reach. Other players' unknown folds are not modeled.
export function squeezeFolds(opener,caller,hero){
  const cards=deck.filter(card=>!hero.includes(card));
  const co=holdings(opener,cards),btn=holdings(caller,cards);
  return joint(co,btn,'fold')/joint(co,btn,'reach');
}
