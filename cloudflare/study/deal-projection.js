import {jointDeal} from './deal-mass.js';
import {ranks} from './hand-classes.js';

export const dealPhases={deal:'拆開花色',solo:'單看各家',joint:'兩家配牌'};
export const inDeal=mode=>Object.hasOwn(dealPhases,mode);

// Use a fixed slot for each physical hand, even when its neighbouring suits
// are blocked. Space the twelve offsuit hands as 4 columns of 3.
const suits='sdhc';
export function gridSlot(key,combo){
  const pair=key.length===2,off=key[2]==='o';
  const i=ranks.indexOf(key[0]),j=ranks.indexOf(key[1]);
  const row=off?j:i,column=off?i:j;
  let a=suits.indexOf(combo[1]),b=suits.indexOf(combo[3]);
  if(pair&&a>b)[a,b]=[b,a];
  const index=pair?[0,3,5][a]+b-a-1:off?a*3+b-Number(b>a):a;
  const cols=off?4:pair?3:2,lines=off?3:2;
  const x=(off?Math.floor(index/3):index%cols)+.5;
  const y=(off?index%3:Math.floor(index/cols))+.5;
  return {row,column,x:column+.1+.8*x/cols,y:row+.1+.8*y/lines};
}

// Positions on the curve are midpoints of probability mass. Keep the solver
// precision for cutoffs. Only paint bounded values for float noise at 100%.
export function pairedView(id,mode,colors=[]){
  const final=mode==='joint';
  return jointDeal(id).map((seat,side)=>{
    const byClass={},bins=Array(10).fill(0);
    let start=0;
    const list=[...seat.rows].sort((a,b)=>a.equity-b.equity).map(row=>{
      const {key,combo,reach}=row;
      const eq=Math.min(100,Math.max(0,100*row.equity));
      const p=final?row.p:row.weight;
      const point={combo,key,w:reach*100,eq,p,x:start+p/2,slot:gridSlot(key,combo)};
      start+=p;
      (byClass[key]??=[]).push(point);
      bins[Math.min(9,Math.floor(eq/10))]+=p;
      return point;
    });
    return {pos:seat.pos,equity:100*(final?seat.equity:seat.plainEquity),list,byClass,bins,...colors[side]};
  });
}

export function handEffect(cards,side,key,combo=''){
  const rows=cards[side].rows.filter(r=>r.key===key&&(!combo||combo===r.combo));
  if(!rows.length)return null;
  let weight=0,p=0,remaining=0,plainPoints=0,points=0;
  for(const row of rows){
    weight+=row.weight;
    p+=row.p;
    remaining+=row.weight*row.available;
    plainPoints+=row.weight*row.equity;
    points+=row.p*row.equity;
  }
  return {weight,p,remaining:remaining/weight,other:cards[1-side].mass,plain:plainPoints/weight,equity:p?points/p:null};
}
