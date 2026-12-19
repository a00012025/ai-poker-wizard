import {matrixCells} from './evidence.js';
import nodes from './data.js';

// The six positions here use one common non-all-in opening size.
// Exact hand data takes priority over the compact five-point range grid.
export function openingExample(lesson){
  if(lesson.topic!=='rfi')return;
  return {key:lesson.focus,seats:lesson.nodeIds.map(id=>nodes[id].actor)};
}

function frequencies(n){
  const index=n.actions.findIndex(action=>action.code==='R2.1');
  return new Map(matrixCells(n).map(({name,index:principal})=>{
    const sample=n.hands[name];
    const probability=sample?.freq[index]??(n.mixes?.[name]?n.mixes[name][index]/20:+(Number(principal)===index));
    return [name,{probability,rounded:!sample}];
  }));
}
const pct=({probability:p,rounded})=>(rounded?'約 ':'')+(+(100*p).toFixed(1))+'%';

function detail(seat,values,key){
  const selected=values.get(key);
  const suited=key.endsWith('s');
  const pair=key.length===2;
  const opposite=key.slice(0,2)+(suited?'o':'s');
  const hint=pair?'四張同點數的牌任選兩張，一共有六種組合。':
    (suited?'同花有四種組合。':'不同花有十二種組合。')+opposite+' 在同一個位置開 '+pct(values.get(opposite))+'。';
  return `<b class="opening-key">${seat} · ${key} 開池 ${pct(selected)}</b><span>${hint}</span>`;
}

function square(name,value,key){
  const p=value.probability;
  return `<button type="button" data-slot="${name}" tabindex="${name===key?0:-1}" aria-pressed="${name===key}"
    aria-label="${name} 開池 ${pct(value)}" data-mix="${p===1?'raise':p===0?'fold':'mixed'}" style="--open:${100*p}%">${name}</button>`;
}

export function openingMap(lesson){
  const {key,seats}=openingExample(lesson);
  const values=frequencies(nodes[lesson.nodeIds[0]]);
  return `<div class="opening-map">
    <div class="open-positions" role="group" aria-label="開池位置">${seats.map((seat,i)=>`<button type="button" data-open="${seat}" aria-pressed="${i===0}">${seat}</button>`).join('')}</div>
    <div class="open-range" role="group" aria-label="選擇起手牌">${Array.from(values,([name,value])=>square(name,value,key)).join('')}</div>
    <div class="open-legend"><span>開到 2.1bb</span><span>混合</span><span>棄牌</span></div>
    <output aria-live="polite">${detail(seats[0],values,key)}</output>
    <small>點選任一手牌，再換位置比較。標「約」的頻率以 5 個百分點為一格。</small>
  </div>`;
}

export function enableOpening(el,lesson,state,show){
  const root=el.querySelector('.opening-map');
  const grid=root.querySelector('.open-range');
  const pools=new Map(lesson.nodeIds.map(id=>[nodes[id].actor,frequencies(nodes[id])]));
  let seat=state.seats[0];
  state.onchange=pos=>{
    root.querySelectorAll('[data-open]').forEach(btn=>btn.setAttribute('aria-pressed',btn.dataset.open===pos));
    seat=pos;
    grid.innerHTML=Array.from(pools.get(pos),([name,value])=>square(name,value,state.key)).join('');
    root.querySelector('output').innerHTML=detail(pos,pools.get(pos),state.key);
  };
  function pin(next){
    if(!next)return;
    const prev=grid.querySelector('[aria-pressed="true"]');
    prev.tabIndex=-1;
    prev.setAttribute('aria-pressed',false);
    next.tabIndex=0;
    next.setAttribute('aria-pressed',true);
    state.key=next.dataset.slot;
    root.querySelector('output').innerHTML=detail(seat,pools.get(seat),state.key);
    show(seat,state.key);
  }
  root.onclick=event=>{
    const {open,slot}=event.target.dataset;
    if(open){
      state.onchange(open);
      show(open,state.key);
    }else if(slot)pin(event.target);
  };
  grid.onkeydown=event=>{
    const delta={ArrowUp:-13,ArrowDown:13,ArrowLeft:-1,ArrowRight:1}[event.key];
    if(!delta)return;
    event.preventDefault();
    const next=grid.children[Array.prototype.indexOf.call(grid.children,event.target)+delta];
    if(!next)return;
    pin(next);
    next.focus();
  };
}
