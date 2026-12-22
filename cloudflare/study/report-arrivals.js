import {classes,classSize,handFrequency} from './hand-classes.js';

// Only the published hand-level reach and frequency are exact enough here.
// A blank EV row may still have a coloured tile (rounded to 5% steps).
function weight(node,hand,column){
  const detail=node.hands[hand];
  const frequency=handFrequency(hand,detail)?.[column];
  if(!Number.isFinite(frequency)||!Number.isFinite(detail.reach))return;
  return detail.reach*frequency;
}

// Both seats are sampled immediately after the final preflop action of each.
// Include intervening and closing folds when matching the report. A 3bet
// caller is the opener, while in a 4bet pot it is the original 3bettor.
function actionPair(m,caller,raiser){
  const exact=n=>n?.street==='preflop'&&!n.board&&n.mode==='ChipEV'&&n.hands&&
    n.gametype===m.gametype&&n.depth===m.depth&&n.stacks.every(s=>s===m.depth);
  if(!exact(caller)||!exact(raiser))return null;
  const [aggressor,flat]=m.pot==='3bet'?[m.defender,m.opener]:[m.opener,m.defender];
  const seats=[m.oop.actor,m.ip.actor];
  if(caller.actor!==flat||raiser.actor!==aggressor||!seats.includes(flat)||!seats.includes(aggressor))return null;
  const history=caller.line[0];
  if(!/-C(-F)*$/.test(m.line)||m.line.replace(/-C(-F)*$/,'')!==history)return null;
  const played=history.split('-').filter(c=>c!=='F');
  const prices={SRP:1,'3bet':2,'4bet':3};
  if(played.length!==prices[m.pot]||played.some(c=>!/^R\d/.test(c)))return null;
  const actions=history.replace(/(-F)+$/,'').split('-');
  const last=actions.pop();
  if(actions.join('-')!==raiser.line[0])return null;
  const selected=(n,code)=>n.actions.findIndex(a=>a.code===code&&!a.jam&&a.freq>0);
  const call=selected(caller,'C'),raise=selected(raiser,last);
  return call===-1||raise===-1?null:{call,raise,price:last.slice(1)};
}

// Flag the stated action at its own decision. Its frequency does not include
// the probability of the opener reaching this point or the next seat calling.
export function thinRaise(m,caller,raiser){
  const pair=actionPair(m,caller,raiser);
  if(!pair)return null;
  const {raise,price}=pair,rate=raiser.actions[raise].freq;
  if(rate>=.01)return null;
  const jam=raiser.actions.find(a=>a.jam&&a.code.startsWith('R'))?.freq;
  const result={seat:raiser.actor,price,rate,jam};
  let combos=0;
  const active=[];
  for(const hand of classes){
    const mass=weight(raiser,hand,raise);
    if(mass==null)return result;
    if(mass>0){
      active.push(hand);
      combos+=mass;
    }
  }
  if(active.length===1)result.hand=active[0];
  if(combos)result.combos=combos;
  return result;
}

export function reportArrivals(m,caller,raiser){
  const pair=actionPair(m,caller,raiser);
  if(!pair)return null;
  const {call,raise,price}=pair;
  const result=[];
  for(const hand of classes){
    // Missing detail on one side conveys nothing about the other player's
    // action. Keep null distinct from a verified zero through JSON packing.
    const a=weight(raiser,hand,raise)??null,b=weight(caller,hand,call)??null;
    if(!(a>0||b>0))continue;
    result.push(raiser.actor===m.oop.actor?[hand,a,b]:[hand,b,a]);
  }
  return result.length?{rows:result,price,aggressor:raiser.actor,caller:caller.actor}:null;
}

// Apply only the three public blockers, assuming interchangeable suits
// within each preflop class. A suited class containing a made flush cannot
// be described solely by its ranks, so leave it out on both sides.
function available(board,[a,b,s]){
  const ca=board.filter(c=>c[0]===a),cb=board.filter(c=>c[0]===b);
  const left=4-ca.length;
  if(a===b)return left*(left-1)/2;
  const same=4-new Set([...ca,...cb].map(c=>c[1])).size;
  if(s!=='s')return left*(4-cb.length)-same;
  if(same===4&&board.every(c=>c[1]===board[0][1]))return 0;
  return same;
}

export function survivingPairs(rows,a,b){
  const left=a.match(/../g),right=b.match(/../g);
  const byRanks=new Map();
  for(const [hand,oop,ip] of rows){
    const n=available(left,hand),m=available(right,hand);
    if(!n||!m)continue;
    // Never collapse AKs into AKo if one of the two totals is unknown.
    const key=oop==null||ip==null?hand:hand.slice(0,2);
    const row=byRanks.get(key)??{name:hand,left:[0,0],right:[0,0]};
    if(row.name!==hand)row.name=key;
    const size=classSize(hand);
    for(const [i,mass] of [oop,ip].entries()){
      row.left[i]=mass==null?null:row.left[i]+mass*n/size;
      row.right[i]=mass==null?null:row.right[i]+mass*m/size;
    }
    byRanks.set(key,row);
  }
  return [...byRanks.values()];
}
