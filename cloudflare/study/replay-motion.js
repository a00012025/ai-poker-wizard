import {boardText,replay} from './notation.js';
import {actionColor} from './action-colors.js';

const amount=value=>+value.toFixed(5);

function post(name,stack){
  const paid=name==='SB'?.5:name==='BB'?1:0;
  return {name,stack,paid,behind:amount(stack-paid),out:false};
}

// Raises are totals for the current street. An all-in spends only the stack
// left after earlier streets, and a folded player's dead money stays in the pot.
function apply(state,action){
  if(action.deal){
    const seats=state.seats.map(s=>({...s,paid:0,action:undefined}));
    return {...state,seats,board:action.deal};
  }
  const {code,seat}=action;
  const seats=state.seats.slice();
  const i=seats.findIndex(s=>s.name===seat);
  const old=seats[i];
  const target=code==='C'?Math.max(...seats.map(s=>s.paid)):
    code==='RAI'?old.paid+old.behind:code.startsWith('R')?Number(code.slice(1)):old.paid;
  const chips=amount(Math.min(old.behind,target-old.paid));
  seats[i]={...old,action,out:code==='F',paid:amount(old.paid+chips),behind:amount(old.behind-chips)};
  return {...state,seats,pot:amount(state.pot+chips)};
}

function duration(action){
  if(action.deal)return action.street===1?1580:1160;
  if(action.code==='F')return 320;
  if(action.code==='X')return 720;
  return action.jam?1120:940;
}

// Step buttons still stop on the original grouped frames. Playback can also
// pause on any individual fold or partway through a deal.
export function planReplay(node){
  const {frames}=replay(node);
  const actor=frame=>frame?frame.seat||frame.folds?.[0].seat:node.actor;
  const seats=node.positions.map((name,i)=>post(name,node.stacks[i]));
  let state={seats,board:'',count:frames.length,step:0,actor:actor(frames[0]),pot:2.5};
  const steps=[state],beats=[],times=[0];
  let time=0;
  for(const [step,frame] of frames.entries()){
    const sequence=frame.folds||[frame];
    for(const [i,action] of sequence.entries()){
      const next=sequence[i+1];
      const to=apply(state,action);
      to.actor=next?.seat||actor(frames[step+1]);
      to.step=next?step:step+1;
      to.last=next?action:frame;
      const start=time;
      time+=duration(action);
      beats.push({from:state,to,action,start,end:time});
      state=to;
    }
    steps.push(state);
    times.push(time);
  }
  return {steps,beats,times,duration:time};
}

const part=(p,a,b)=>Math.max(0,Math.min(1,(p-a)/(b-a)));
const ease=t=>t*t*(3-2*t);
const lift=t=>Math.sin(Math.PI*t);
const move=(x,y)=>'translate3d('+x+'px,'+y+'px,0)';
const point=el=>[el.offsetLeft,el.offsetTop];

// Interpolate adjacent seat centres along the rail. A heads-up exchange takes
// the nearer arc instead of tracing a straight line across the board.
function rail(points,start,end,t){
  const n=points.length;
  const clockwise=(end-start+n)%n;
  const shift=clockwise<=n/2?clockwise:clockwise-n;
  const index=start+shift*t+n;
  const i=Math.floor(index),u=index-i;
  const [a,b,c,d]=[-1,0,1,2].map(j=>points[(i+j)%n]);
  return b.map((v,k)=>v+.5*u*(c[k]-a[k]+u*(2*a[k]-5*v+4*c[k]-d[k]+u*(3*(v-c[k])+d[k]-a[k]))));
}

export function tableMotion(root,places,backs,chips,cards){
  const glow=root.querySelector('.turn-light');
  const spark=root.querySelector('.turn-spark');
  const pot=root.querySelector('.pot-size');
  const community=root.querySelector('.community');
  const flying=[...root.querySelectorAll('.flying-chip')];
  let seats,bets,centre,active,phase;

  // The table can change size while a chip is frozen in flight. Repaint
  // that same instant in the new coordinates without restarting playback.
  const resize=new ResizeObserver(()=>{
    if(!root.isConnected){resize.disconnect();return}
    if(!active||!root.offsetWidth)return;
    measure();
    draw(active,phase);
  });

  function measure(){
    seats=places.map(point);
    bets=chips.map(point);
    centre=[root.offsetWidth/2,root.offsetHeight/2];
  }
  function clear(continuing=false){
    if(!active)return;
    if(!continuing){
      resize.disconnect();
      root.classList.remove('in-motion');
    }
    for(const el of [...flying,...backs,...cards,glow,spark,pot])el.removeAttribute('style');
    for(const el of chips){
      el.style.removeProperty('transform');
      el.style.removeProperty('opacity');
    }
    community?.style.removeProperty('transform');
    active=null;
    return true;
  }

  function focus({to,action},p,i){
    const j=to.seats.findIndex(s=>s.name===to.actor);
    const t=ease(part(p,action.code==='F'?.32:.55,1));
    const [x,y]=rail(seats,i,j<0?i:j,t);
    const passing=i===j||j<0?0:lift(t);
    const progress=ease(part(passing,.02,.7));
    const dx=(centre[0]-x)*.15*progress,dy=(centre[1]-y)*.3*progress;
    glow.style.transform=move(x+dx,y+dy)+' scale('+(1-.9*progress)+','+(1-.83*progress)+')';
    glow.style.opacity=j<0?1-t:1-progress;
    spark.style.transform=move(x+dx,y+dy);
    spark.style.opacity=progress;
  }

  function discard(i,p){
    const [x,y]=seats[i],t=part(p,.02,.95)**1.75;
    const el=backs[i];
    el.style.visibility='visible';
    el.style.transform=move((centre[0]-x)*t*.52,(centre[1]-y)*t*.62)
      +' rotate('+(28*t)+'deg) scale('+(1-.35*t)+')';
    el.style.opacity=1-part(t,.51,1);
  }

  function toss(i,p){
    const [x,y]=seats[i], [bx,by]=bets[i];
    const horizontal=Math.abs(bx-x)>Math.abs(by-y);
    flying.forEach((chip,j)=>{
      const t=1-(1-part(p-j*.065,.13,.54))**3;
      chip.style.visibility=t===0||t===1?'hidden':'visible';
      // Start just outside the acting seat, including a rotated chip at the bottom rail.
      const travel=.90+.10*t;
      const side=(x<centre[0]?1:-1)*(23+3*j)*(1-t);
      const dx=horizontal?0:side,dy=horizontal?side:0;
      chip.style.transform=move(x+(bx-x)*travel+dx,y+(by-y)*travel+dy-2*j*t)+' rotate('+(t*90)+'deg)';
    });
    chips[i].style.transform='scale('+(.92+.08*ease(part(p,.56,.74)))+')';
  }

  function deal({from,to,action},p){
    const turn=action.street===2;
    const pull=ease(part(p,0,turn?.43:.30));
    chips.forEach((chip,i)=>{
      if(!from.seats[i].paid)return;
      const [x,y]=bets[i];
      chip.style.transform=move((centre[0]-x)*pull,(centre[1]-y+18)*pull)+' scale('+(1-.55*pull)+')';
      chip.style.opacity=1-part(pull,.65,1);
    });
    const shift=ease(part(p,.16,.47));
    if(turn)community.style.transform='translateX(calc((var(--card-w) + var(--gap))*'+(1-shift)/2+'))';
    else pot.style.transform='translateY(calc(var(--drop)*'+shift+'))';
    const codes=to.board.match(/../g);
    for(let i=turn?3:0;i<codes.length;i++){
      const card=cards[i],code=codes[i];
      const t=ease(turn?part(p,.39,.9):part(p-i*.15,.24,.56));
      if(card.hidden)card.hidden=false;
      card.style.opacity=part(t,0,.16);
      card.style.transform=move(0,-16*(1-t))+' perspective(220px) rotateY('+(180*(1-t))+'deg)';
      const face=t>=.5;
      const style=face?'ink-'+code[1]:'card-back';
      if(card.className!==style){
        card.className=style;
        card.textContent=face?boardText(code):'';
      }
    }
    const target=to.seats.findIndex(s=>s.name===to.actor);
    glow.style.opacity=target<0?0:part(p,.76,1);
    if(target>=0)glow.style.transform=move(...seats[target]);
  }

  function begin(beat){
    if(active===beat)return false;
    // Scrubbing backwards out of a partial deal may land on the very same
    // static scene. Restore its hidden cards as well as their transforms.
    const restore=!!active?.action.deal;
    if(active)clear(true);
    else{
      measure();
      resize.observe(root);
      root.classList.add('in-motion');
    }
    active=beat;
    if(!beat.action.deal&&!['X','F'].includes(beat.action.code)){
      const color=actionColor(beat.action);
      for(const chip of flying)chip.style.setProperty('--move',color);
    }
    return restore;
  }
  function draw(beat,p){
    phase=p;
    if(beat.action.deal){deal(beat,p);return}
    const i=beat.from.seats.findIndex(s=>s.name===beat.action.seat);
    focus(beat,p,i);
    if(beat.action.code==='F')discard(i,p);
    else if(beat.action.code!=='X')toss(i,p);
  }
  return {begin,draw,clear};
}
