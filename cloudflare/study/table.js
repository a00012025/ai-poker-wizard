import {modeLabel,describe,historyText,replay,events,stageText,boardText,inlineCards,optionCards,suits,faceCards} from './notation.js';
import {bookTitle,chipBook} from './opening-strategy.js';
import {actionColor} from './action-colors.js';
import {icon} from './navigation.js';
import {potGuide,potNavigator} from './pot-history.js';
import {fallingChips,wager} from './chip-stack.js';
import {planReplay,tableMotion} from './replay-motion.js';

export function sceneAt(node,step){
  const {steps}=planReplay(node);
  return steps[Math.min(steps.length-1,Math.max(0,step??steps.length-1))];
}

const move=seat=>seat.action?actionColor(seat.action):'var(--dim)';
function label(seat){
  if(seat.out)return '棄牌';
  const action=seat.action;
  if(!action)return seat.behind+'bb';
  if(action.code==='C')return (action.verb==='limp'?'補到':'跟到')+seat.paid+'bb';
  if(action.jam)return (seat.behind>0?'推到':'全下')+seat.paid+'bb';
  return action.verb;
}
const note=(node,opening)=>opening?'點座位試試看':new Set(node.stacks).size===1?'起始每家 '+node.depth+'bb':'各家後手';
const lastAction=scene=>scene.last?describe(scene.last):'翻前開始';

function line(node,scene,opening){
  const {actor,seats,step,count}=scene;
  if(step===count)return historyText(node)+(opening?'，後面還有 '+(seats.filter(s=>!s.out).length-1)+' 家':'');
  return lastAction(scene)+(actor?'，輪到 '+actor:'');
}

function hand(key){
  return [key[0]+'s',key[1]+(key[2]==='s'?'s':'d')];
}

// Slots run clockwise from the upper left, with 5 at bottom centre. Keep
// the solver's seat order for the player, the chip layer and keyboard focus.
function seatSlots(seats,hero){
  const offset=5-seats.findIndex(s=>s.name===hero)+seats.length;
  return seats.map((_,i)=>(offset+i)%seats.length);
}

function tableScene(scene,opening,hero,holding){
  const {board,actor,seats}=scene;
  // The initial HTML depicts the final decision, before playback starts.
  const slots=seatSlots(seats,hero);
  const cards=handOrBoard(board,opening?.key);
  const seatHTML=seats.map((s,i)=>{
    const current=s.name===actor;
    const target=opening?.seats.includes(s.name);
    return `<li class="place p${slots[i]} ${current?'acting':s.out?'out':''}" style="--move:${move(s)}">
      ${target?`<button type="button" class="seat" data-seat="${s.name}" aria-pressed="${current}" aria-label="換到 ${s.name}"></button>`:''}
      <b>${s.name}</b><span>${label(s)}</span>
    </li>`;
  }).join('');
  return `<div class="table-scene" data-hero="${hero}">
    <div class="cloth"></div>
    ${holding?`<div class="hero-holding" aria-label="${hero} 底牌 ${boardText(holding)}">${faceCards(holding)}</div>`:''}
    <div class="pot-size${board||opening?' spread':''}">底池 ${scene.pot}bb</div>
    <div class="${opening?'pocket':'community'}"${opening?' aria-label="底牌範例 '+boardText(hand(opening.key).join(''))+'"':''}>${cards}</div>
    <div class="seat-hands" aria-hidden="true">${seats.map((s,i)=>`<i class="card-pair p${slots[i]}${s.out?' folded':''}"></i>`).join('')}</div>
    <div class="turn-light" aria-hidden="true"></div>
    <div class="turn-spark" aria-hidden="true"></div>
    <ol class="places">${seatHTML}</ol>
    <div class="chip-layer" aria-hidden="true">${seats.map((s,i)=>
      `<i class="wager w${slots[i]}${s.paid?' posted':''}" data-paid="${s.paid}" style="--move:${move(s)}">${wager(s.paid)}</i>`).join('')}
      ${fallingChips}
    </div>
  </div>`;
}

function handOrBoard(board,key){
  const codes=key?hand(key):Array.from({length:4},(_,i)=>board.slice(i*2,i*2+2));
  return codes.map(code=>`<b${code?' class="ink-'+code[1]+'"':' hidden'}>${boardText(code)}</b>`).join('');
}


// For an opener, first distinguish a short stack behind Hero from one
// that already folded. Otherwise use the biggest stack that moved.
function stackHint(node,peers){
  const {stacks,positions}=node;
  let rest=peers.filter(n=>n.stacks.some((v,i)=>v!==stacks[i]));
  if(!rest.length)return '';
  if(stacks.every(v=>v===stacks[0]))return '全桌對稱碼量';
  const low=Math.min(...stacks),short=stacks.indexOf(low);
  const actor=positions.indexOf(node.actor);
  if(short!==actor&&short===stacks.lastIndexOf(low)&&/^F(?:-F)*$/.test(node.line[0])&&
     rest.every(n=>n.stacks[short]!==low)&&rest.some(({stacks:s})=>{
       const i=s.indexOf(low);
       return Math.min(...s)===low&&i===s.lastIndexOf(low)&&i!==actor&&(i>actor)!==(short>actor);
     }))return positions[short]+' '+low+'bb';
  const highest=Math.max(...stacks);
  const blindChange=n=>n.stacks.at(-2)!==stacks.at(-2)||n.stacks.at(-1)!==stacks.at(-1);
  if(rest.every(n=>Math.max(...n.stacks)!==highest&&blindChange(n))){
    return '兩盲 '+stacks.slice(-2).join(' / ')+'bb';
  }
  const seats=stacks.map((_,i)=>i).sort((i,j)=>stacks[j]-stacks[i]);
  const hints=[];
  for(const i of seats){
    if(rest.every(n=>n.stacks[i]===stacks[i]))continue;
    hints.push(positions[i]+' '+stacks[i]+'bb');
    rest=rest.filter(n=>n.stacks[i]===stacks[i]);
    if(!rest.length)break;
  }
  return hints.join('、');
}

export function tableChoices(nodes){
  const compareBooks=new Set(nodes.map(chipBook).filter(Boolean)).size>1;
  const sameDepth=nodes.every(n=>n.stacks.every(v=>v===nodes[0].depth));
  const rows=nodes.map(n=>{
    const moves=events(n).filter(a=>a.code!=='F');
    const last=moves.pop();
    const prior=moves.at(-1);
    // When both hands check to the same player on the turn, name the
    // flop bet or raise that led here, not just the final call.
    const pressure=moves.findLast(a=>a.street===prior.street&&a.code.startsWith('R'))||prior;
    const book=compareBooks&&chipBook(n);
    const mode=book?'Chip EV '+bookTitle(book):modeLabel(n.mode);
    const phase=stageText(n).split(' · ').slice(1).join(' ');
    const actor=sameDepth?n.actor:n.actor+' '+n.depth+'bb';
    const board=boardText(n.board);
    const recent=last?describe(last):'';
    const clue=pressure?['','翻牌 ','轉牌 '][pressure.street]+describe(pressure):'';
    const opener=moves.length===1&&!prior.jam&&prior.code.startsWith('R')?prior:null;
    const history=moves.map(describe).join(' · ');
    return {n,actor,mode,phase,board,recent,clue,opener,history};
  });
  const mixed=rows.some(r=>r.mode!==rows[0].mode);
  return rows.map(r=>{
    if(r.n.hero)return r.n.hero+' 視角 · 翻牌 '+r.board;
    const sameSeat=rows.filter(o=>o.actor===r.actor&&o.mode===r.mode);
    const showPhase=rows.some(o=>o.mode===r.mode&&o.phase!==r.phase);
    const context=[showPhase&&r.phase,r.board].filter(Boolean).join(' ');
    const sameAction=sameSeat.filter(o=>o.recent===r.recent);
    const peers=sameAction.filter(o=>o.board===r.board&&o.phase===r.phase);
    const different=peers.filter(o=>o.history!==r.history);
    let prior='';
    if(different.length){
      if(different.some(o=>o.clue===r.clue))prior=r.history;
      else if(r.opener&&peers.every(o=>o.opener?.code===r.opener.code))prior=r.opener.seat+' 開池';
      else prior=r.clue;
    }
    const stacks=stackHint(r.n,peers.map(o=>o.n));
    // Native selects truncate long names. Lead with the board or stage
    // only if it separates two options with the same recent action.
    const lead=sameAction.length!==peers.length;
    const head=[r.actor,mixed&&r.mode,lead&&context].filter(Boolean).join(' ');
    return [head,stacks,prior,r.recent,!lead&&context].filter(Boolean).join(' · ');
  });
}

export function tableMarkup(nodes,opening){
  const n=nodes[0],scene=sceneAt(n);
  const options=opening?.seats||(nodes.length>1&&tableChoices(nodes));
  const select=options&&`<select aria-label="切換牌局情境">${options.map((name,i)=>`<option value="${i}">${opening?'':(i+1)+'. '}${optionCards(name)}</option>`).join('')}</select>`;
  const choice=opening?`<label>換座位${select}</label>`:options?
    `<label>切換情境<span class="scene-select"><span class="scene-choice" aria-hidden="true">${inlineCards('1. '+options[0])}</span>${icon('down',16)}${select}</span></label>`:
    '<b>牌局推演</b>';
  return `<div class="replay">
    <div class="replay-head${opening?' first-in-head':''}">${choice}
      ${opening?.control||''}<span class="table-note">${note(n,opening)}</span></div>
    <div class="snapshot">${tableScene(scene,opening,n.hero??n.actor,n.holding)}</div>
    <div class="playback" ${scene.count?'':'hidden'}>
      <button type="button" data-step="play">重播行動</button>
      <div class="scrub">
        <input type="range" aria-label="行動進度" min="0" max="${scene.count}" value="${scene.step}" step="any">
        <span aria-hidden="true"><i></i><i></i></span>
      </div>
      <button type="button" data-speed aria-label="播放速度 1 倍，切換倍速" title="切換播放速度">1×</button>
      <button type="button" data-step="-1" aria-label="上一步">${icon('next',16)}</button>
      <button type="button" data-step="1" aria-label="下一步">${icon('next',16)}</button>
    </div>
    <div class="pot-guide">${potGuide(planReplay(n))}</div>
    <div class="table-caption">
      <div aria-hidden="true"></div>
      <div class="table-line" aria-live="polite">${inlineCards(line(n,scene,opening))}</div>
    </div>
    ${opening?`<div class="preview-action">${opening.takeaway(n)}</div>`:''}
  </div>`;
}

function tableView(el,opening){
  const root=el.querySelector('.table-scene');
  const places=[...root.querySelectorAll('.place')];
  const backs=[...root.querySelectorAll('.card-pair')];
  const chips=[...root.querySelectorAll('.wager')];
  const cards=[...root.querySelectorAll('.community b,.pocket b')];
  const pot=root.querySelector('.pot-size');
  const preview=el.querySelector('.preview-action');
  const caption=el.querySelector('.table-line');
  const holding=root.querySelector('.hero-holding');
  const slider=el.querySelector('.scrub input');
  let prior;
  function orient(seats,hero){
    if(root.dataset.hero===hero)return;
    const from=seatSlots(seats,root.dataset.hero);
    const to=seatSlots(seats,hero);
    for(const [i,place] of places.entries()){
      place.classList.replace('p'+from[i],'p'+to[i]);
      backs[i].classList.replace('p'+from[i],'p'+to[i]);
      chips[i].classList.replace('w'+from[i],'w'+to[i]);
      place.querySelector('button')?.setAttribute('aria-pressed',seats[i].name===hero);
    }
    root.dataset.hero=hero;
  }
  function render(node,scene,force=false){
    if(prior===scene&&!force)return;
    const end=scene.step===scene.count;
    if(scene!==prior){
      orient(scene.seats,node.hero??node.actor);
      if(holding)holding.hidden=!node.holding;
      scene.seats.forEach((s,i)=>{
        const place=places[i],current=s.name===scene.actor;
        place.classList.toggle('acting',current);
        place.classList.toggle('out',s.out);
        if(prior?.seats[i]===s)return;
        backs[i].classList.toggle('folded',s.out);
        if(chips[i].dataset.paid!==String(s.paid)){
          chips[i].dataset.paid=s.paid;
          chips[i].innerHTML=wager(s.paid);
        }
        chips[i].classList.toggle('posted',s.paid>0);
        chips[i].style.setProperty('--move',move(s));
        place.style.setProperty('--move',move(s));
        place.querySelector('span').textContent=label(s);
      });
      if(scene.pot!==prior?.pot)pot.textContent='底池 '+scene.pot+'bb';
    }
    if(force||scene.board!==prior?.board||opening){
      const codes=opening?hand(opening.key):scene.board.match(/../g)||[];
      pot.classList.toggle('spread',!!scene.board||!!opening&&end);
      cards.forEach((card,i)=>{
        const code=codes[i];
        card.hidden=!code;
        card.className=code?'ink-'+code[1]:'';
        card.textContent=boardText(code);
      });
    }
    if(opening){
      const pocket=root.querySelector('.pocket');
      pocket.hidden=!end;
      if(end)pocket.setAttribute('aria-label','底牌範例 '+boardText(hand(opening.key).join('')));
      if(end)preview.innerHTML=opening.takeaway(node);
      preview.setAttribute('aria-hidden',!end);
    }
    caption.innerHTML=inlineCards(line(node,scene,opening));
    slider.setAttribute('aria-valuetext',lastAction(scene));
    if(end)caption.previousElementSibling.innerHTML=caption.innerHTML;
    prior=scene;
  }
  return {render,motion:tableMotion(root,places,backs,chips,cards)};
}

function playbackRate(speed){
  const rates=[1,1.5,2,.75];
  let rate=0;
  speed.onclick=()=>{
    rate=(rate+1)%rates.length;
    speed.textContent=rates[rate]+'×';
    speed.setAttribute('aria-label','播放速度 '+rates[rate]+' 倍，切換倍速');
  };
  return ()=>rates[rate];
}

function player(bar,{render:drawScene,motion}){
  const [play,speed,prev,next]=bar.querySelectorAll('button');
  const rate=playbackRate(speed);
  const slider=bar.querySelector('input');
  const [fill,cursor]=bar.querySelectorAll('.scrub i');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let node,plan,step,position,frame=null,elapsed,lastTime,manual,shown;
  const guide=potNavigator(bar.nextElementSibling,step=>{
    if(reduced.matches){seek(step);return}
    seek(Math.max(0,step-1));
    start();
  },step=>{
    if(reduced.matches){seek(step);return}
    seek(step-1);
    manual={to:step,dir:1,speed:rate()};
    start();
  });
  function render(node,scene,force){
    if(scene!==shown){
      shown=scene;
      guide.update(scene);
    }
    drawScene(node,scene,force);
  }

  function stop(){
    if(frame!==null)cancelAnimationFrame(frame);
    manual=null;
    frame=null;
    play.dataset.playing='false';
    play.textContent=elapsed===plan.duration?'重播行動':'繼續播放';
  }
  function controls(value){
    position=value;
    const last=plan.steps.length-1,ratio=last?value/last:0;
    fill.style.transform='scaleX('+ratio+')';
    cursor.style.transform='translateX('+(100*ratio)+'cqi)';
    if(prev.disabled!==(value===0))prev.disabled=value===0;
    if(next.disabled!==(value===last))next.disabled=value===last;
    // Native range values trigger layout. Sync on actual decisions and on
    // pause/seek, leaving the continuous marker on the compositor.
    if(frame===null||step!==Math.floor(value))slider.value=value;
    step=Math.floor(value);
  }
  function draw(){
    const beat=plan.beats.find(b=>b.end>elapsed);
    const i=beat.from.step;
    if(reduced.matches){
      controls(i);
      render(node,beat.from,motion.clear());
    }else{
      controls(i+(elapsed-plan.times[i])/(plan.times[i+1]-plan.times[i]));
      const p=(elapsed-beat.start)/(beat.end-beat.start);
      const before=beat.action.deal||p<(beat.action.code==='F'?.48:.58);
      render(node,before?beat.from:beat.to,motion.begin(beat));
      motion.draw(beat,p);
    }
  }
  function seek(to=plan.steps.length-1){
    const value=Math.max(0,Math.min(plan.steps.length-1,reduced.matches?Math.round(to):to));
    const i=Math.floor(value);
    const exact=value===i;
    elapsed=plan.times[i]+(exact?0:(value-i)*(plan.times[i+1]-plan.times[i]));
    stop();
    if(!exact){draw();return}
    motion.clear();
    render(node,plan.steps[i],true);
    controls(i);
  }
  slider.oninput=()=>seek(+slider.value);
  const backward=()=>seek(Math.ceil(position)-1);
  const forward=()=>seek(step+1);
  function move(dir){
    // A quick repeat skips straight to the next stop. The keyboard and
    // reduced-motion controls always move in whole decisions.
    if(manual?.dir===dir){seek(manual.to+dir);return}
    const to=dir>0?step+1:Math.ceil(position)-1;
    if(reduced.matches||to<0||to>=plan.times.length){seek(to);return}
    const distance=Math.abs(plan.times[to]-elapsed);
    if(distance<90){seek(to);return}
    stop();
    manual={to,dir,speed:dir*Math.max(1,distance/400)};
    start();
  }
  prev.onclick=()=>move(-1);
  next.onclick=()=>move(1);
  slider.onkeydown=event=>{
    const command={ArrowRight:forward,ArrowUp:forward,ArrowLeft:backward,ArrowDown:backward}[event.key];
    if(command){event.preventDefault();command()}
  };
  function advance(now){
    if(!bar.isConnected||bar.closest('details:not([open])')){seek(step);return}
    elapsed+=Math.max(0,Math.min(90,now-lastTime))*(manual?.speed??rate());
    lastTime=now;
    if(manual){
      if(reduced.matches||(elapsed-plan.times[manual.to])*manual.dir>=0){seek(manual.to);return}
      if(elapsed===plan.duration){frame=requestAnimationFrame(advance);return}
    }else if(elapsed>=plan.duration){seek();return}
    draw();
    frame=requestAnimationFrame(advance);
  }
  function start(){
    lastTime=performance.now();
    frame=requestAnimationFrame(advance);
    play.dataset.playing='true';
    play.textContent='暫停';
  }
  play.onclick=()=>{
    if(frame!==null){stop();slider.value=position;return}
    if(elapsed===plan.duration)seek(0);
    start();
  };
  return n=>{
    node=n;
    plan=planReplay(n);
    guide.load(plan);
    step=undefined;
    slider.max=plan.steps.length-1;
    bar.hidden=!plan.duration;
    seek();
  };
}

export function table(el,nodes,opening){
  if(!el.querySelector('.replay'))el.innerHTML=tableMarkup(nodes,opening);
  const select=el.querySelector('.replay-head select');
  const load=player(el.querySelector('.playback'),tableView(el,opening));
  function choose(index){
    if(select){
      select.value=index;
      const choice=el.querySelector('.scene-choice');
      if(choice)choice.innerHTML=inlineCards(select.selectedOptions[0].text.replaceAll('♠\uFE0E',suits.s));
    }
    const node=opening?opening.node(index):nodes[index];
    el.querySelector('.table-note').textContent=note(node,opening);
    load(node);
  }
  function change(i){
    choose(i);
    opening?.onchange?.(opening.seats[i]);
  }
  if(select)select.onchange=()=>change(+select.value);
  if(opening)el.querySelector('.places').onclick=event=>{
    const seat=event.target.dataset.seat;
    if(!seat)return;
    change(opening.seats.indexOf(seat));
    event.target.focus({preventScroll:true});
  };
  choose(0);
  if(!opening)return choose;
  return (seat,key)=>{
    opening.key=key;
    choose(opening.seats.indexOf(seat));
  };
}
