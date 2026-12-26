import {classes,classSize,handClass,ranks} from '../../hand-classes.js';
import nodes from '../../data.js';
import {comboWeight} from '../../third-weights.js';

const deck=[...ranks].flatMap(rank=>[...'shdc'].map(suit=>rank+suit));

// The earlier action selects the first player's range. A subset instead asks
// what fraction of the specified response comes from the named hand classes.
export function afterAction(first,action){
  const opener=nodes[first],index=opener.actions.findIndex(a=>a.code===action);
  const previous=h=>comboWeight(h,opener.hands[h],index);
  return (hole,id,code,subset)=>{
    const n=nodes[id],i=n.actions.findIndex(a=>a.code===code);
    const mass=right=>pairedMass(hole,previous,right);
    const play=h=>comboWeight(h,n.hands[h],i);
    const part=subset?mass(h=>subset.includes(h)?play(h):0):mass(play);
    const total=subset?mass(play):mass(h=>n.hands[h].reach);
    if(!(total>0&&Number.isFinite(part)))throw Error('No response after '+first+' / '+id);
    return +(100*part/total).toFixed(2);
  };
}

// Number of legal ordered deals to two seats once hero's cards are fixed.
// Each callback gives counts for an entire hand class before card removal.
export function pairedMass(hole,left,right){
  const weights=new Map(classes.map(h=>[h,[left(h)/classSize(h),right(h)/classSize(h)]]));
  const cards=deck.filter(c=>!hole.includes(c));
  const first=new Float64Array(cards.length),second=new Float64Array(cards.length);
  let a=0,b=0,identical=0;
  for(let x=1;x<cards.length;x++)for(let y=0;y<x;y++){
    const [l,r]=weights.get(handClass(cards[x]+cards[y]));
    a+=l;
    b+=r;
    identical+=l*r;
    first[x]+=l;
    first[y]+=l;
    second[x]+=r;
    second[y]+=r;
  }
  // Subtract all pairs sharing a card, adding back the deals subtracted twice.
  return a*b+identical-first.reduce((sum,w,k)=>sum+w*second[k],0);
}
