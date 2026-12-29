import {strategyRows,actionLabel,pct} from './evidence.js';
import {actionColor} from './action-colors.js';
import {response,tone} from './comparison-insights.js';
import nodes from './data.js';

export const squeezeLabels={fold:'棄牌',call:'跟注',raise:'加注',jam:'全下'};

function readDepth({id,depth,price},hand){
  const n=nodes[id];
  const raises=n.actions.filter(a=>response(a)==='raise').map(a=>a.code.slice(1));
  const jamOnly=!raises.length&&n.actions.some(a=>response(a)==='shove');
  const detail=n.hands[hand]?.reach>0?strategyRows(n,hand):null;
  const moves=detail?.map(({action,freq,ev,loss})=>({
    kind:tone[response(action)],label:actionLabel(action,n),freq,ev,loss,color:actionColor(action,n)
  }))||[];
  const lead=[...moves].sort((a,b)=>b.freq-a.freq)[0];
  const tree=n.gametype==='MTTMRonlyGeneral'?'短碼樹':'一般樹';
  return {id,depth,tree,price,raises,jamOnly,moves,lead};
}

// Only align actions that exist at both depths. A legal jam played at 0%
// retains its EV. A missing option has neither a percentage nor an EV.
function contrast(a,b){
  if(a.moves.length!==b.moves.length)return;
  const shifts=[];
  for(const move of a.moves){
    const next=b.moves.find(m=>m.kind===move.kind);
    if(!next)return;
    shifts.push({move,next,delta:next.freq-move.freq});
  }
  shifts.sort((x,y)=>y.delta-x.delta);
  return {a,b,gain:shifts[0],drop:shifts.at(-1),distance:shifts.reduce((s,x)=>s+Math.abs(x.delta),0)};
}

function versus(x,y){
  const amount=Math.abs(x.ev-y.ev);
  if(!amount)return '在顯示精度內相同';
  return (x.ev>y.ev?'多':'少')+(amount<.0005?'不到 0.001bb':' '+amount.toFixed(3)+'bb');
}

function evLine(row,move,other){
  if(!Number.isFinite(move.ev)||!Number.isFinite(other?.ev))return '';
  const start='在 '+row.depth+'bb，'+move.label;
  if(move.ev===other.ev)return start+'和'+other.label+'的 EV 都顯示為 '+move.ev.toFixed(3)+'bb。';
  return start+'的 EV 比'+other.label+versus(move,other)+'。';
}

function differentSizes(picked,peers,hand){
  const other=peers.filter(r=>Boolean(r.raises.length)!==Boolean(picked.raises.length))
    .sort((a,b)=>Math.abs(a.depth-picked.depth)-Math.abs(b.depth-picked.depth))[0];
  if(!other)return;
  const [closed,open]=picked.raises.length?[other,picked]:[picked,other];
  const jam=closed.moves.find(m=>m.kind==='jam');
  const smaller=open.moves.find(m=>m.kind==='raise');
  if(!jam||!smaller)return;
  const alternative=smaller===open.lead?open.moves.find(m=>m.kind===closed.lead.kind):open.lead;
  const main=m=>m.freq===1?'一律'+m.label:'最常'+m.label+'（'+pct(m.freq)+'）';
  const before=closed.depth+'bb 的解只提供全下這個加注選項，'+hand+' '+main(closed.lead)+'。';
  const after=open.depth+'bb 可以'+smaller.label+'，'+(smaller.freq?
    (smaller.freq===1?'這手改用這個尺寸（100%）。':'這手有 '+pct(smaller.freq)+' 選這個尺寸。'):
    '但這手'+(open.lead.kind===closed.lead.kind?'仍':'')+main(open.lead)+'。');
  return before+after+evLine(open,smaller,alternative);
}

// Look for a local exception only if the same action was available at all
// three points. The low and high stacks must both use the same pure strategy.
function middleMix(rows,picked,hand){
  const at=rows.indexOf(picked);
  for(let i=Math.max(1,at-1);i<=Math.min(at+1,rows.length-2);i++){
    const a=rows[i-1],b=rows[i],c=rows[i+1];
    if(![a,b,c].every(r=>r.tree===picked.tree&&r.price===picked.price&&r.lead))continue;
    if(a.lead.freq!==1||c.lead.freq!==1||a.lead.kind!==c.lead.kind)continue;
    const base=b.moves.find(m=>m.kind===a.lead.kind);
    const top=b.moves.filter(m=>m!==base&&m.freq>0).sort((x,y)=>y.freq-x.freq)[0];
    if(!base||!top||![a,c].every(r=>r.moves.some(m=>m.kind===top.kind)))continue;
    return '同樣開到 '+b.price+'bb，'+hand+' 在 '+a.depth+'bb 和 '+c.depth+'bb 都只選'+
      squeezeLabels[base.kind]+'，'+b.depth+'bb 卻有 '+pct(top.freq)+' 會'+top.label+'。'+evLine(b,top,base);
  }
}

function reading(rows,id,hand){
  const picked=rows.find(r=>r.id===id);
  if(!picked.lead)return hand+' 在這個碼量沒有可比較的明細。';
  const exception=middleMix(rows,picked,hand);
  if(exception)return exception;
  const valid=r=>r.lead&&new Set(r.moves.map(m=>m.kind)).size===r.moves.length;
  const others=rows.filter(r=>r.id!==id&&valid(r));
  const same=others.filter(r=>r.tree===picked.tree);
  const peers=same.length?same:others;
  const pairs=valid(picked)?peers.map(r=>r.depth<picked.depth?contrast(r,picked):contrast(picked,r)).filter(Boolean):[];
  // Compare the selected stack with the largest observed change, including
  // intermediate peaks. No path frequencies or EVs across nodes are combined.
  const best=pairs.sort((x,y)=>y.distance-x.distance)[0];
  if(!best?.distance){
    const changed=differentSizes(picked,peers,hand);
    if(changed)return changed;
    if(!best)return '各碼量可用的行動或手牌明細不齊，先核對 '+hand+' 能選擇的尺寸。';
    const lead=picked.lead;
    const start=hand+' 在'+(same.length?picked.tree:'兩套解')+'可比較的 '+(pairs.length+1)+' 種碼量都'+
      (lead.freq===1?'只選'+squeezeLabels[lead.kind]:'採取相同的行動比例')+'。';
    const alt=picked.moves.filter(m=>m!==lead&&Number.isFinite(m.ev)).sort((x,y)=>y.ev-x.ev)[0];
    if(!alt||!Number.isFinite(lead.ev))return start;
    return start+picked.depth+'bb 時，把「'+alt.label+'」換成「'+lead.label+'」，EV '+versus(lead,alt)+'。';
  }
  const {a,b,gain,drop}=best;
  const more=squeezeLabels[gain.move.kind],less=squeezeLabels[drop.move.kind];
  const start=(a.price===b.price?'同樣開到 '+a.price+'bb，':'')+hand+' 的'+more+'從 '+
    a.depth+'bb 的 '+pct(gain.move.freq)+' 增至 '+b.depth+'bb 的 '+pct(gain.next.freq)+'。';
  if(![gain.move,drop.move,gain.next,drop.next].every(m=>Number.isFinite(m.ev)))return start+less+'減少。';
  return start+'把'+less+'改成'+more+'，'+a.depth+'bb 的 EV '+versus(gain.move,drop.move)+
    '，'+b.depth+'bb 則'+versus(gain.next,drop.next)+'。';
}

export function squeezeComparison(depths,id,hand){
  const rows=depths.map(d=>readDepth(d,hand));
  const note=(rows.some(r=>r.jamOnly)?'「限全下」表示這份解沒有非全下加注選項。':'')+
    '只列已收錄的碼量。解樹或尺寸不同時，差異不能全歸因於碼量。'+
    (rows.some(r=>r.lead?.loss>0)?'最常用的打法的 EV 有時略低，可能是收斂或取整誤差。':'');
  return {rows,insight:reading(rows,id,hand),note};
}
