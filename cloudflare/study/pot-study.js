import nodes from './data.js';
import {potLayers} from './pot-layers.js';
import {planReplay} from './replay-motion.js';

const cache=new WeakMap();

// Only an all-in (including a covering shove) closes the tree with calls
// and folds. A player who already committed everything stays in every case.
export function potData(spec){
  if(cache.has(spec))return cache.get(spec);
  const node=nodes[spec.id];
  const state=planReplay(node).steps.at(-1);
  const order=state.seats;
  const i=order.findIndex(s=>s.name===node.actor);
  const jam=node.actions.find(a=>a.jam&&a.code.startsWith('R'));
  if(i<0||state.board||!jam)throw Error('Expected a preflop shove at '+spec.id);
  const hero=order[i];
  const price=jam.code==='RAI'?hero.stack:Number(jam.code.slice(1));
  const seats=order.slice(i+1).concat(order.slice(0,i))
    .filter(s=>!s.out&&s.behind>0)
    .map(s=>({seat:s.name,cap:Math.min(price,s.stack)}));
  if(!spec.calls.every(s=>seats.some(p=>p.seat===s)))throw Error('Invalid caller at '+spec.id);
  const variants=Array.from({length:2**seats.length},(_,mask)=>potLayers(order.map(({name,paid,out})=>{
    if(name===hero.name)return {seat:name,paid:price,folded:false};
    const j=seats.findIndex(s=>s.seat===name);
    if(j<0)return {seat:name,paid,folded:out};
    const call=mask&(1<<j);
    return {seat:name,paid:call?seats[j].cap:paid,folded:!call};
  })));
  const initial=seats.reduce((n,s,j)=>spec.calls.includes(s.seat)?n|(1<<j):n,0);
  const data={actor:hero.name,price,seats,variants,initial};
  cache.set(spec,data);
  return data;
}

export function potText(spec){
  const {actor,price,seats,variants,initial}=potData(spec);
  const line=mask=>seats.map(({seat},i)=>seat+(mask&(1<<i)?' 跟注':' 棄牌')).join('、');
  return [
    '#### '+actor+' 推到 '+price+'bb，誰能贏哪一池？',
    '正文假設'+line(initial)+'。下表逐一改變跟注方，包含 1bb 前注。列出的金額不含退回的籌碼，沒有按實際跟注率加權。',
    '回應 | 底池 | 主池與邊池（有資格贏的玩家） | 未跟注的部分\n--- | ---: | --- | ---\n'+
    variants.map(({total,pots,refund},mask)=>[line(mask),total+'bb',
      pots.map(p=>p.amount+'bb（'+p.eligible.join('、')+'）').join('＋'),
      refund?refund.seat+' 收回 '+refund.amount+'bb':'無',
    ].join(' | ')).join('\n')
  ].join('\n\n');
}
