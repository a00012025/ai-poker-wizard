import {dealPhases} from './deal-projection.js';
import {dealStory,fraction} from './deal-story.js';
import {inlineCards} from './notation.js';

export const sequence=Object.keys(dealPhases);
export function dealControls(){
  return `<div class="deal-steps" role="group" aria-label="從兩家範圍推到實際配牌" hidden>
    ${sequence.map((mode,i)=>`<button type="button" data-deal-step="${mode}"><small>0${i+1}</small>${dealPhases[mode]}</button>`).join('')}
    <button type="button" data-deal-play aria-label="播放配牌過程" title="播放配牌過程">
      <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path class="deal-go" d="M6 3L21 12L6 21Z"/><path class="deal-stop" d="M6 4H10V20H6ZM14 4H18V20H14Z"/>
      </svg>
    </button>
  </div>`;
}

function legend(s,step){
  if(step==='deal')return s.pos+'　'+s.rows.length+' 組';
  return s.pos+'　'+fraction(step==='solo'?s.plainEquity:s.equity);
}

function readout(story,step){
  const {title,note,reason,info,takeaway,change,shift,thin}=story;
  if(step==='deal')return `<b>${inlineCards(title)}</b><p>${inlineCards(note)}</p>
    <small>同一格裡，每個點是一組花色。${info?.weight&&story.pinned?'白圈是手上的牌，對面打叉的是不可能一起發出的組合。':'點一組底牌，看看對手哪些牌會被排除。'}</small>`;
  if(step==='solo')return `<b>兩家各算一次，加起來有 ${story.total}</b>
    <p>${takeaway}</p><small>每組底牌的勝率由低到高排列。這一步先按各自到達的頻率分配寬度，還沒扣掉兩家拿到同一張牌的情形。</small>`;
  const transfer=info?`<div class="deal-move">
    <span>只看自己<b>${fraction(info.weight,3)}</b></span>
    <span aria-hidden="true">→</span>
    <span>配牌後<b>${fraction(info.p,3)}</b></span>
  </div>`:'';
  return `<b>${inlineCards(title)}</b><p>${inlineCards(note)}</p>${transfer}
    <small>${reason||''}</small><p>${shift}${change}</p>${thin?'<small>'+thin+'這張圖把它們全算了進來。</small>':''}`;
}

export function dealPanel(id,mode,side,key,combo,colors){
  const story={...dealStory(id,side,key,combo),pinned:!!combo};
  const label=mode==='deal'?'花色組合':mode==='solo'?'各家平均':'整體勝率';
  const summary=story.cards.map(s=>legend(s,mode));
  const caption=mode==='deal'?'按起手牌分格，排除撞牌':mode==='solo'?'只按到達權重排出勝率曲線':'按兩家可同時拿到的組合修正權益曲線';
  return {
    accessible:caption+'。'+summary.join('，'),
    legend:'<small>'+label+'</small>'+summary.map((text,i)=>`<b style="--side:${colors[i].color}">${text}</b>`).join(''),
    body:readout(story,mode)
  };
}

// A user action always takes precedence. The player never loops or advances
// after a lesson is closed, removed, or moved to the background.
export function dealPlayback(root,choose){
  const button=root.querySelector('[data-deal-play]');
  let timer,step=0,deadline=0,remainder=0;
  function onVisibility(){if(document.hidden)stop(true)}
  function stop(paused=false){
    clearTimeout(timer);timer=0;
    document.removeEventListener('visibilitychange',onVisibility);
    remainder=paused?Math.max(1,deadline-performance.now()):0;
    const label=paused?'繼續配牌過程':'播放配牌過程';
    button.setAttribute('aria-pressed','false');
    button.setAttribute('aria-label',label);
    button.title=label;
  }
  function toggle(){
    if(timer){stop(true);return}
    document.addEventListener('visibilitychange',onVisibility);
    button.setAttribute('aria-pressed','true');
    button.setAttribute('aria-label','暫停配牌過程');
    button.title='暫停配牌過程';
    function show(i){
      if(!button.isConnected||!button.getClientRects().length||document.hidden){stop();return}
      step=i;
      if(!remainder)choose(sequence[i]);
      root.dispatchEvent(new Event('study-hand',{bubbles:true}));
      if(i===sequence.length-1)stop();
      else {
        const duration=remainder||(i===0?1900:2550);
        remainder=0;
        deadline=performance.now()+duration;
        timer=setTimeout(()=>show(i+1),duration);
      }
    }
    show(remainder?step:0);
  }
  return {toggle,stop};
}
