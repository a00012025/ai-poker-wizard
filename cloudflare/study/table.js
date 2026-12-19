import {describe,historyText,replay,stageText,boardText} from './notation.js';
import {actionColor} from './action-colors.js';
import {icon} from './navigation.js';

export function sceneAt(node,step){
  const {frames}=replay(node);
  const count=frames.length;
  step=Math.min(count,Math.max(0,step??count));
  const seats=node.positions.map((name,i)=>({name,stack:node.stacks[i],out:false}));
  let board='';
  for(const frame of frames.slice(0,step)){
    if(frame.deal){
      board=frame.deal;
      for(const seat of seats)seat.action=undefined;
    }else for(const event of frame.folds||[frame]){
      const seat=seats.find(s=>s.name===event.seat);
      seat.action=event;
      if(event.code==='F')seat.out=true;
    }
  }
  const next=frames[step];
  const actor=next?next.seat||next.folds?.[0].seat:node.actor;
  return {seats,board,count,step,actor,last:frames[step-1]};
}

function paint(node,scene,opening){
  const {board,actor,seats,last,step,count}=scene;
  const deal=board.match(/../g)||[];
  const status=step===count?'輪到 '+actor:!step?'翻前開始':describe(last);
  const seatHTML=seats.map(({name,stack,action,out},i)=>{
    const current=name===actor;
    const bet=action&&!out&&(action.code==='C'||action.code.startsWith('R'));
    const text=out?'棄牌':action?action.verb:stack+'bb';
    const target=opening?.seats.includes(name)&&step===count;
    return `<li class="place p${i} ${current?'acting':out?'out':''}" style="--move:${action?actionColor(action):'var(--dim)'}">
      ${target?`<button class="seat" data-seat="${name}" aria-pressed="${current}" aria-label="換到 ${name}"></button>`:''}
      <b>${name}</b><span>${text}</span>
      ${bet?`<i aria-hidden="true" class="${action===last?'moving':''}"></i>`:''}
    </li>`;
  }).join('');
  return `<div class="table-scene">
      <div class="cloth">
        ${opening&&step===count?holding(opening.key):''}
        <div class="community">${deal.map((c,i)=>`<b class="ink-${c[1]} ${last?.deal&&(deal.length===3||i===3)?'dealt':''}">${boardText(c)}</b>`).join('')}</div>
        <div class="pot-size">${step===count?'底池 '+node.pot+'bb':['翻前','翻牌','轉牌'][last?.street??0]}</div>
      </div>
      <ol class="places">${seatHTML}</ol>
    </div>
    <div class="table-line" aria-live="polite">${step===count?historyText(node)+(opening?'，後面還有 '+(seats.filter(s=>!s.out).length-1)+' 家':''):status+(actor?'，輪到 '+actor:'')}</div>`;
}

function holding(key){
  const first=key[0]+'s',second=key[1]+(key[2]==='s'?'s':'d');
  return `<div class="pocket" aria-label="底牌範例 ${boardText(first+second)}">
    <b class="ink-s">${boardText(first)}</b><b class="ink-${second[1]}">${boardText(second)}</b>
  </div>`;
}

// Disclose more of the prior action only when the shorter label is ambiguous.
export function tableChoices(nodes){
  const contexts=nodes.map(n=>{
    const active=replay(n).events.filter(a=>a.code!=='F');
    const head=[n.actor+' '+n.depth+'bb',boardText(n.board),stageText(n)].filter(Boolean);
    const detail=active.map(describe);
    return [head,detail,n.stacks];
  });
  let labels;
  for(const level of [0,1,2]){
    const next=contexts.map(([head,detail,stacks],i)=>{
      if(level&&labels.indexOf(labels[i])===labels.lastIndexOf(labels[i]))return labels[i];
      const history=level===0?detail.slice(-1):detail;
      const extra=level===2?['兩盲 '+stacks.slice(-2).join(' / ')+'bb']:[];
      return [...head,...history,...extra].join(' · ');
    });
    labels=next;
    if(new Set(labels).size===nodes.length)break;
  }
  return labels;
}

export function tableMarkup(nodes,opening){
  const n=nodes[0];
  const options=nodes.length>1&&tableChoices(nodes);
  const label=opening?'換座位':'切換情境';
  const side=opening?'點座位試試看':new Set(n.stacks).size===1?'全桌 '+n.depth+'bb':'起始碼量';
  return `<div class="replay">
    <div class="replay-head">${options?`<label>${label}<select aria-label="切換牌局情境">${options.map((name,i)=>`<option value="${i}">${i+1}. ${name}</option>`).join('')}</select></label>`:'<b>牌局推演</b>'}
      <span class="table-note">${side}</span></div>
    <div class="snapshot">${paint(n,sceneAt(n),opening)}</div>
    <div class="playback" ${replay(n).frames.length?'':'hidden'}>
      <button type="button" data-step="play">重播行動</button>
      <input type="range" aria-label="行動進度" min="0" step="1">
      <button type="button" data-step="-1" aria-label="上一步">${icon('next',16)}</button>
      <button type="button" data-step="1" aria-label="下一步">${icon('next',16)}</button>
    </div>
  </div>`;
}

export function table(el,nodes,opening){
  if(!el.querySelector('.replay'))el.innerHTML=tableMarkup(nodes,opening);
  const select=el.querySelector('select');
  const slider=el.querySelector('input');
  const bar=el.querySelector('.playback');
  const [play,prev,next]=bar.querySelectorAll('button');
  let index=0,step,count,timer;
  function stop(){clearTimeout(timer);timer=null}
  function playLabel(){play.textContent=timer?'暫停':step===count?'重播行動':'繼續播放'}
  function show(to){
    const node=nodes[index];
    const scene=sceneAt(node,to);
    ({step,count}=scene);
    const equal=new Set(node.stacks).size===1;
    el.querySelector('.table-note').textContent=opening?'點座位試試看':equal?'全桌 '+node.depth+'bb':'起始碼量';
    el.querySelector('.snapshot').innerHTML=paint(node,scene,opening);
    slider.max=count;
    slider.value=step;
    slider.setAttribute('aria-valuetext',step?describe(scene.last):'翻前開始');
    prev.disabled=step===0;
    next.disabled=step===count;
    bar.hidden=count===0;
    playLabel();
  }
  function seek(to){stop();show(to)}
  function change(i){
    index=i;
    select.value=index;
    seek();
    opening?.onchange?.(nodes[index].actor);
  }
  if(select)select.onchange=()=>change(+select.value);
  if(opening)el.addEventListener('click',event=>{
    const seat=event.target.dataset.seat;
    if(!seat)return;
    change(opening.seats.indexOf(seat));
    el.querySelector('[data-seat="'+seat+'"]').focus({preventScroll:true});
  });
  slider.oninput=()=>seek(+slider.value);
  prev.onclick=()=>seek(step-1);
  next.onclick=()=>seek(step+1);
  function advance(){
    if(!el.isConnected||el.closest('details:not([open])')){stop();playLabel();return}
    show(step+1);
    if(step<count)timer=setTimeout(advance,1100);
    else{stop();playLabel()}
  }
  play.onclick=()=>{
    if(timer)stop();
    else{
      if(step===count)show(0);
      timer=setTimeout(advance,800);
    }
    playLabel();
  };
  show();
  if(opening)return (seat,key)=>{
    opening.key=key;
    index=opening.seats.indexOf(seat);
    select.value=index;
    seek();
  };
}
