import {strategyRows,actionLabel,pct} from './evidence.js';
import {actionColor} from './action-colors.js';
import {response,tone} from './comparison-insights.js';
import nodes from './data.js';

export const squeezeLabels={fold:'棄牌',call:'跟注',raise:'加注',jam:'全下'};

function readDepth({id,depth,price},hand){
  const n=nodes[id];
  const raises=n.actions.filter(a=>response(a)==='raise').map(a=>a.code.slice(1));
  const detail=n.hands[hand]?.reach>0?strategyRows(n,hand):null;
  const moves=detail?.map(({action,freq,ev,loss})=>({
    kind:tone[response(action)],label:actionLabel(action,n),freq,ev,loss,color:actionColor(action,n)
  }))||[];
  const lead=[...moves].sort((a,b)=>b.freq-a.freq)[0];
  return {id,depth,price,raises,moves,lead};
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

function reading(rows,id,hand){
  const picked=rows.find(r=>r.id===id);
  if(!picked.lead)return hand+' 在這個碼量沒有可比較的明細。';
  const comparable=rows.filter(r=>r.lead&&new Set(r.moves.map(m=>m.kind)).size===r.moves.length);
  const pairs=comparable.filter(r=>r.id!==id)
    .map(r=>r.depth<picked.depth?contrast(r,picked):contrast(picked,r)).filter(Boolean);
  if(!comparable.includes(picked)||!pairs.length)
    return '各碼量可用的行動或手牌明細不齊，先核對 '+hand+' 能選擇的尺寸。';
  // Compare the selected stack with the largest observed change, including
  // intermediate peaks. No path frequencies or EVs across nodes are combined.
  const {a,b,gain,drop,distance}=pairs.sort((x,y)=>y.distance-x.distance)[0];
  if(!distance){
    const lead=picked.lead;
    const start=hand+' 在可比較的 '+(pairs.length+1)+' 種碼量都'+
      (lead.freq===1?'只選'+squeezeLabels[lead.kind]:'採取相同的行動比例')+'。';
    const alt=picked.moves.filter(m=>m!==lead&&Number.isFinite(m.ev)).sort((x,y)=>y.ev-x.ev)[0];
    if(!alt||!Number.isFinite(lead.ev))return start;
    return start+picked.depth+'bb 時，把「'+alt.label+'」換成「'+lead.label+'」，EV '+versus(lead,alt)+'。';
  }
  const more=squeezeLabels[gain.move.kind],less=squeezeLabels[drop.move.kind];
  const start=(a.price===b.price?'同樣開到 '+a.price+'bb，':'')+hand+' 的'+more+'從 '+
    a.depth+'bb 的 '+pct(gain.move.freq)+' 增至 '+b.depth+'bb 的 '+pct(gain.next.freq)+'。';
  if(![gain.move,drop.move,gain.next,drop.next].every(m=>Number.isFinite(m.ev)))return start+less+'減少。';
  return start+'把'+less+'改成'+more+'，'+a.depth+'bb 的 EV '+versus(gain.move,drop.move)+
    '，'+b.depth+'bb 則'+versus(gain.next,drop.next)+'。';
}

export function squeezeComparison(depths,id,hand){
  const rows=depths.map(d=>readDepth(d,hand));
  return {rows,insight:reading(rows,id,hand)};
}
