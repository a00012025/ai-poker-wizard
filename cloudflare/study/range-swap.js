import {classes} from './hand-classes.js';
import {replay} from './notation.js';

function invalid(reason){
  throw Error('Invalid range swap: '+reason);
}

const probability=x=>Number.isFinite(x)&&x>=0&&x<=1;

// Require the same heads-up single-raised pot after BB checks. A changed
// actor may move along the table, but the actions, stacks and cards cannot.
function context(n){
  if(n?.mode!=='ChipEV'||n.unit!=='bb'||n.street!=='flop'||!Number.isFinite(n.pot)||n.pot<=0||
    !/^(?:[AKQJT2-9][shdc]){3}$/.test(n.board)||new Set(n.board.match(/../g)).size!==3||
    !n.positions?.includes(n.actor)||n.stacks?.length!==n.positions.length||
    !n.stacks.every(s=>s===n.depth&&s>0)||n.line?.[1]!=='X'||n.line[2])invalid('flop');
  const {events,next}=replay(n);
  const active=events.filter(e=>e.code!=='F'),[open,call,check]=active;
  if(active.length!==3||open.seat!==n.actor||open.jam||!open.code.startsWith('R')||
    call.seat!=='BB'||call.code!=='C'||check.seat!=='BB'||check.code!=='X'||next!==n.actor)
    invalid('expected an open, a BB call and a BB check');
  const menu=n.actions.map(a=>a.code);
  if(menu.length<2||!menu.includes('X')||new Set(menu).size!==menu.length||
    !n.actions.every(a=>probability(a.freq)&&(a.jam?a.code==='RAI':a.code==='X'||/^R\d+(?:\.\d+)?$/.test(a.code))))
    invalid('bet sizes');
  return [n.gametype,n.positions.join(','),n.depth,n.pot,n.board,open.code,...menu.sort()].join('/');
}

export function sameCheckedFlop(left,right){
  return context(left)===context(right);
}

function range(n){
  const hands=new Map(),weights=n.actions.map(()=>0);
  const check=n.actions.findIndex(a=>a.code==='X');
  let mass=0,betMass=0;
  for(const [hand,{reach,freq}] of Object.entries(n.hands??{})){
    if(!classes.includes(hand)||!Number.isFinite(reach)||reach<0)invalid(hand);
    if(!reach)continue;
    if(!Array.isArray(freq)||freq.length!==weights.length||!freq.every(probability)||
      Math.abs(freq.reduce((a,b)=>a+b,0)-1)>freq.length*.000005+1e-9)invalid(hand);
    let bet=0;
    for(const [i,p] of freq.entries()){
      weights[i]+=reach*p;
      if(i!==check)bet+=p;
    }
    // Each size has five decimal places. A pure bet split over several
    // sizes can sum to 1.00001 in the export (e.g. A9s on A96).
    const pct=100*Math.min(bet,1);
    hands.set(hand,{reach,pct});
    mass+=reach;
    betMass+=reach*pct;
  }
  // Compare every weighted column with its independently exported total.
  // Five-place class and six-place node rounding both contribute error.
  if(!mass||weights.some((w,i)=>Math.abs(w/mass-n.actions[i].freq)>.000005501))invalid('incomplete range');
  return {hands,summary:{count:hands.size,mass,pct:betMass/mass}};
}

// Percentages are on a 0–100 scale. Each row contributes percentage points
// to the change from the first range to the borrowed strategy, in that order.
export function rangeSwap(left,right){
  if(!sameCheckedFlop(left,right))invalid('incompatible decisions');
  const a=range(left),b=range(right),rows=[];
  let borrowed=0;
  for(const [hand,first] of a.hands){
    const second=b.hands.get(hand);
    if(!second)invalid('missing '+hand+' at '+right.actor);
    const pp=first.reach/a.summary.mass*(second.pct-first.pct);
    rows.push({hand,fromMass:first.reach,toMass:second.reach,fromPct:first.pct,toPct:second.pct,pp});
    borrowed+=first.reach*second.pct;
  }
  return {from:a.summary,borrowedPct:borrowed/a.summary.mass,to:b.summary,rows};
}
