import {postedBlind,replay,seatOrder} from './notation.js';

// Preserve the default peers of existing opener URLs.
const additional=seatOrder.slice(1,4);
export const openers=['UTG','CO','BTN',...additional];
export const stack=(n,seat)=>n.stacks[n.positions.indexOf(seat)];
export const amount=(code,depth)=>code==='RAI'?depth:+code.slice(1);
const raises=a=>a.code.startsWith('R');
const chips=(n,move)=>amount(move.code,stack(n,move.seat));
const bb=x=>+x.toFixed(5)+'bb';
const buttonSlot=(n,a)=>'cold-BTN-'+amount(a.code,n.depth);
export const buttonReturn=slot=>slot.startsWith('cold-BTN-');

// The same branch may start in a published opening defence and finish in
// a later batch. IDs are opaque. Refuse duplicate continuations of a parent.
export function coldIndex(nodes){
  const index=new Map();
  for(const [id,n] of Object.entries(nodes)){
    if(!n?.parent||n.board||n.street!=='preflop'||!/^(?:F-){0,5}R2(?:-|$)/.test(n.line[0]))continue;
    const key=n.parent+'/'+n.line[0];
    index.set(key,index.has(key)?null:id);
  }
  return index;
}

const fold=row=>row?.n.actions.find(a=>a.code==='F');
const positive=action=>action?.freq>0;
function preflop(n){
  return n&&!n.board&&n.street==='preflop'&&!n.line.slice(1).some(Boolean)&&
    String(n.positions)===String(seatOrder)&&n.depth===stack(n,n.actor);
}
function matches(n,source){
  return preflop(n)&&n.gametype===source.gametype&&n.stage===source.stage&&n.mode===source.mode&&
    String(n.positions)===String(source.positions)&&String(n.stacks)===String(source.stacks)&&
    (n.mode!=='PKO'||String(n.bounties)===String(source.bounties));
}

// The opener can be the stored parent of SB even when the intervening
// responses were exported separately. Check every available fold, not just
// the action at the end of the collapsed line.
function advanceIn(rows,nodes,index){
  return function advance(from,action,slot,actor,folds=0){
    if(!from||!positive(action))return;
    const {n:source,key}=from;
    let line=[source.line[0],action.code].filter(Boolean).join('-');
    for(let i=0;i<folds;i++){
      const path=from.id+'/'+line;
      if(index.has(path)){
        const skipped=nodes[index.get(path)];
        if(!matches(skipped,source)||skipped.actor!==seatOrder[line.split('-').length]||
          skipped.pot!==source.pot+2||!skipped.actions.some(a=>a.code==='F'&&positive(a)))return;
      }
      line+='-F';
    }
    const existing=rows.get(slot),path=from.id+'/'+line;
    const id=index.has(path)?index.get(path):existing?.id;
    if(!id||(existing&&existing.id!==id))return;
    const n=existing?.n||nodes[id];
    if(!matches(n,source)||n.parent!==from.id||n.actor!==actor||n.line[0]!==line)return;
    const {events:moves,next}=replay(n),move=moves[from.moves.length];
    if(next!==actor||move?.seat!==source.actor||move.jam!==action.jam)return;
    const earlier=from.moves.find(m=>m.seat===source.actor&&raises(m));
    const paid=earlier?chips(source,earlier):postedBlind(source.actor);
    const added=raises(action)?amount(action.code,source.depth)-paid:0;
    if(!(Math.abs(n.pot-source.pot-added)<1e-6))return;
    const row=existing||{key,slot,id,n,moves};
    rows.set(slot,row);
    return row;
  };
}

// CO opens, BTN 3bets, both blinds fold. A BTN reply belongs to the
// complete price history, not just the amount of the final raise.
function connectCold(rows,advance){
  const co=rows.get('CO');
  if(co.n.actor!=='CO'||co.n.line[0]!=='F-F-F-F')return;
  const btn=advance(co,co.n.actions.find(a=>a.code==='R2'&&!a.jam),'CO-BTN','BTN');
  if(!btn)return;
  const sizes=btn.n.actions.filter(a=>raises(a)&&!a.jam&&a.freq>0);
  if(sizes.length!==1)return;
  const sb=advance(btn,sizes[0],'cold-SB','SB');
  const bb=advance(sb,fold(sb),'cold-BB','BB');
  const back=advance(bb,fold(bb),'cold-CO','CO');
  if(!back)return;
  const actions=back.n.actions.filter(a=>raises(a)&&a.freq>0);
  for(const action of actions){
    const slot=buttonSlot(back.n,action);
    if(actions.some(a=>a!==action&&buttonSlot(back.n,a)===slot))continue;
    advance(back,action,slot,'BTN');
  }
}

function firstDefence(rows,opener,advance){
  const slot=opener+'-SB',listed=rows.get(slot);
  if(!listed&&!additional.includes(opener))return;
  const root=rows.get(opener),n=root?.n,i=seatOrder.indexOf(opener);
  if(!root)return listed; // A subtree can already start at SB.
  if(!preflop(n)||n.actor!==opener||n.pot!==2.5||n.line[0]!==Array(i).fill('F').join('-'))return;
  const open=n.actions.find(a=>a.code==='R2'&&!a.jam);
  if(opener==='CO'&&listed.n.parent!==root.id){
    const btn=advance(root,open,'CO-BTN','BTN');
    return advance(btn,fold(btn),slot,'SB');
  }
  return advance(root,open,slot,'SB',seatOrder.indexOf('SB')-i-1);
}

// The dispersed 10bb table's historical -BB/-back links mean a shove.
// A separate positive non-all-in must have its own price in both URLs.
function mainPrice(rows,opener,sb){
  const prior=rows.get(opener+'-BB');
  if(prior)return prior.moves.at(-1)?.code;
  const live=sb.n.actions.filter(a=>raises(a)&&positive(a));
  const jam=live.find(a=>a.jam);
  if(sb.n.depth===10)return jam?.code;
  return (live.filter(a=>!a.jam).sort((a,b)=>b.freq-a.freq)[0]||jam)?.code;
}

export function connectReplies(rows,nodes,index=coldIndex(nodes)){
  const advance=advanceIn(rows,nodes,index);
  if(rows.has('CO'))connectCold(rows,advance);
  for(const opener of openers){
    const sb=firstDefence(rows,opener,advance);
    if(!sb)continue;
    const main=mainPrice(rows,opener,sb);
    for(const action of sb.n.actions.filter(raises)){
      const lane=action.code===main?opener:opener+'-'+(action.jam?'jam':amount(action.code,sb.n.depth));
      const big=advance(sb,action,lane+'-BB','BB');
      if(!big)continue;
      const back=advance(big,fold(big),lane+'-back',opener);
      if(action.jam){
        rows.set(opener+'-jam-BB',big);
        if(back)rows.set(opener+'-jam-back',back);
      }else if(back){
        const push=back.n.actions.find(a=>raises(a)&&a.jam);
        advance(back,push,lane+'-catch','SB');
      }
    }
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
  if(active.length===2&&active[0].seat===n.actor&&active[1].seat==='SB'&&!active[1].jam&&n.actions.some(a=>a.code==='C')){
    const paid=chips(n,active[0]),size=chips(n,active[1]),cost=size-paid;
    const behind=Math.min(n.depth,stack(n,'SB'))-size;
    return 'BB 已棄牌。'+n.actor+' 已投入 '+bb(paid)+'，跟注再補 '+bb(cost)+'，跟完底池 '+bb(n.pot+cost)+
      '。翻後有效後手還有 '+bb(behind)+'。';
  }
  const button=buttonReturn(row.slot),co=stack(n,'CO');
  if(button&&!active.at(-1).jam){
    const paid=chips(n,active[1]),size=chips(n,active.at(-1)),cost=size-paid;
    return 'BTN 已投入 '+paid+'bb，跟注再補 '+bb(cost)+'，跟完底池 '+bb(n.pot+cost)+'。翻後有效後手還有 '+
      bb(Math.min(co,n.depth)-size)+'。';
  }
  const price=replyPrice(row);
  if(!price)return '';
  const {paid,cost,refund,final}=price;
  const back=refund?'退回 '+active.at(-1).seat+' 沒人能跟的 '+bb(refund)+'，':'';
  const cover=!button?'BB 已棄牌。':co===n.depth?'雙方的碼量相同，跟注後輸的一方會被淘汰。':
    co<n.depth?'BTN 跟完還剩 '+bb(n.depth-co)+'，有機會淘汰 CO。':
      'CO 有 '+co+'bb，推到 '+n.depth+'bb 就足以讓 BTN 打光。只有 BTN 可能被淘汰。';
  const baseline=n.mode==='ChipEV'?'':n.mode==='PKO'?'賞金與名次獎金還會改變跟注的價值。':'ICM 下仍要比較跟注和棄牌的獎金 EV。';
  return cover+n.actor+' 已投入 '+paid+'bb，跟注再補 '+bb(cost)+'。'+back+'跟完底池 '+bb(final)+'，'+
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
  if(row.slot==='cold-CO')return n.actions.filter(raises).map(a=>edge(a,rows.get(buttonSlot(n,a)),'BTN'));
  if(role==='SB')return n.actions.filter(raises).map(a=>{
    const big=get('BB');
    const next=a.jam?get('jam-BB'):big?.moves.at(-1)?.code===a.code?big:get(amount(a.code,n.depth)+'-BB');
    return edge(a,next,'BB');
  });
  if(role==='BB'||role.endsWith('-BB')){
    const pass=fold(row);
    return pass?[edge(pass,get(role.replace(/BB$/,'back')),opener)]:[];
  }
  if((role==='back'||role.endsWith('-back'))&&!row.moves.some(e=>e.jam)){
    const push=n.actions.find(a=>raises(a)&&a.jam);
    return push?[edge(push,get(role.replace(/back$/,'catch')),'SB')]:[{title:'這組解沒有 4bet jam 選項'}];
  }
  return [];
}
