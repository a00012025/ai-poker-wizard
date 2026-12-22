import {classes,classSize,handClass,ranks} from '../../hand-classes.js';

const deck=[...ranks].flatMap(rank=>[...'shdc'].map(suit=>rank+suit));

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
