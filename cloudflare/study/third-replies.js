import {replay} from './notation.js';

export const openers=['UTG','CO','BTN'];
export const stack=(n,seat)=>n.stacks[n.positions.indexOf(seat)];
export const amount=(code,depth)=>code==='RAI'?depth:+code.slice(1);
const raises=a=>a.code.startsWith('R');
const chips=(n,move)=>amount(move.code,stack(n,move.seat));

// The three-player panel already names the preceding nodes. Match a single
// further action, using metadata only. In particular, R9.9 cannot stand in
// for R10, and a BB fold in another tree cannot complete a partial branch.
function child(rows,nodes,prior,action,slot,actor,existing){
  if(!prior||!(action?.freq>0))return;
  const {key,n:source}=prior;
  const id=existing?.id||'cold-'+key+'-'+slot;
  const n=existing?.n||nodes[id];
  if(!n||n.board||n.street!=='preflop'||n.parent!==prior.id||
    n.gametype!==source.gametype||n.stage!==source.stage||n.mode!==source.mode||
    n.positions.join()!==source.positions.join()||n.stacks.join()!==source.stacks.join()||
    n.actor!==actor||n.depth!==stack(n,actor)||n.line[0]!==source.line[0]+'-'+action.code)return;
  const {events:moves,next}=replay(n),last=moves.at(-1);
  if(next!==actor||last.seat!==source.actor||last.jam!==action.jam)return;
  const row=existing||{key,slot,id,n,moves};
  rows.set(slot,row);
  return row;
}

// A response may be the original lane (short SB), a separate price (deep
// SB), or absent. Never fetch the 169 hand details to populate navigation.
export function connectReplies(rows,nodes){
  for(const opener of openers){
    const get=role=>rows.get(opener+'-'+role);
    const sb=get('SB'),bb=get('BB'),back=get('back');
    if(!sb)continue;
    const price=bb?.moves.at(-1);
    const shove=sb.n.actions.find(a=>raises(a)&&a.jam);
    const same=shove&&price?.code===shove.code;
    const big=child(rows,nodes,sb,shove,opener+'-jam-BB','BB',same?bb:null);
    const fold=big?.n.actions.find(a=>a.code==='F');
    child(rows,nodes,big,fold,opener+'-jam-back',opener,same?back:null);
    if(!back||!price||price.jam||price.seat!=='SB'||!raises(price))continue;
    // A 4bet belongs to the selected small 3bet, with BB's intervening
    // fold, even when the shove amount alone looks identical.
    const raise=sb.n.actions.find(a=>a.code===price.code);
    const small=child(rows,nodes,sb,raise,bb.slot,'BB',bb);
    const pass=bb.n.actions.find(a=>a.code==='F');
    const facing=child(rows,nodes,small,pass,back.slot,opener,back);
    const push=back.n.actions.find(a=>raises(a)&&a.jam);
    child(rows,nodes,facing,push,opener+'-catch','SB');
  }
}

// Only quote pot odds when calling ends the betting. In particular, BB
// cannot price a heads-up call while the original raiser is still live.
export function replyPrice({n,moves}){
  const active=moves.filter(raises),last=active.at(-1);
  if(!last?.jam||n.actor==='BB'||!moves.some(m=>m.seat==='BB'&&m.code==='F'))return null;
  const before=active.find(m=>m.seat===n.actor);
  if(!before)return null;
  const paid=chips(n,before),price=chips(n,last),matched=Math.min(n.depth,price);
  const cost=matched-paid,refund=price-matched;
  return {paid,cost,refund,final:n.pot+cost-refund};
}

export function replyNote(row){
  const {n,moves}=row,active=moves.filter(raises);
  if(n.actor==='BB'&&active.at(-1)?.jam){
    const price=Math.min(n.depth,chips(n,active.at(-1)));
    return 'BB 已下 1bb，跟注要再補 '+(price-1)+'bb。'+active[0].seat+' 還能回應，先別用單挑的底池賠率決定跟棄。';
  }
  const price=replyPrice(row);
  if(!price)return '';
  const {paid,cost,refund,final}=price;
  const back=refund?'退回 SB 沒人能跟的 '+refund+'bb，':'';
  const baseline=n.mode==='ChipEV'?'':n.mode==='PKO'?'賞金與名次獎金還會改變跟注的價值。':'ICM 下仍要比較跟注和棄牌的獎金期望值。';
  return 'BB 已棄牌。'+n.actor+' 已投入 '+paid+'bb，跟注再補 '+cost+'bb。'+back+'跟完底池 '+final+'bb，'+
    '只看籌碼，攤牌門檻為 '+cost+' ÷ '+final+' ≈ '+ +(cost/final*100).toFixed(2)+'%。'+baseline;
}

// Offer navigation by price, never by ordinal. Keep unreachable actions
// distinct from an available positive-frequency edge with no exported child.
export function replySteps(row,rows){
  const opener=row.slot.split('-')[0],role=row.slot.slice(opener.length+1);
  const get=slot=>rows.get(opener+'-'+slot);
  const {n}=row;
  const edge=(action,next,actor)=>{
    const size=amount(action.code,n.depth);
    const move=action.code==='F'?'棄牌':(action.jam?'全下到 ':'加到 ')+size+'bb';
    const title=n.actor+' '+move;
    if(!(action.freq>0))return {title:title+' · '+(action.freq===0?'全範圍頻率為 0':'行動頻率未提供')};
    return next?{title:title+' → '+actor,next}:{title:title+' · '+actor+' 未收錄'};
  };
  if(role==='SB')return n.actions.filter(raises).map(a=>{
    const big=get('BB');
    const next=a.jam?get('jam-BB'):big?.moves.at(-1)?.code===a.code?big:null;
    return edge(a,next,'BB');
  });
  if(role==='BB'||role==='jam-BB'){
    const fold=n.actions.find(a=>a.code==='F');
    return fold?[edge(fold,get(role==='BB'?'back':'jam-back'),opener)]:[];
  }
  if(role==='back'&&!row.moves.some(e=>e.jam)){
    const push=n.actions.find(a=>raises(a)&&a.jam);
    return push?[edge(push,get('catch'),'SB')]:[{title:'這組解沒有 4bet 全下選項'}];
  }
  return [];
}
