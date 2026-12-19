import {boardText,inlineCards} from './notation.js';

export function chartColors(canvas){
  const css=globalThis.getComputedStyle?.(canvas);
  const read=k=>css?.getPropertyValue('--'+k).trim();
  const bg=read('bg');
  const sides=['mint','coral'].map(k=>{
    const color=read(k);
    return {color,muted:`color-mix(in srgb,${color} 65%,${bg})`};
  });
  return {bg,ink:read('fg'),dim:read('dim'),grid:read('line'),sides};
}

export function plot(canvas,tip,pick,theme=chartColors(canvas)){
  const ctx=canvas.getContext('2d');
  let frame,current=[],target=[],w,h,left,span,hover,scene;
  function label(text,x,y,align='left'){
    ctx.fillStyle=theme.dim;
    ctx.textAlign=align;
    ctx.fillText(text,x,y);
  }
  function line(x0,y0,x1,y1,color){
    ctx.strokeStyle=color;
    ctx.beginPath();ctx.moveTo(x0,y0);ctx.lineTo(x1,y1);ctx.stroke();
  }
  const x=v=>left+v*span;
  const y=v=>h-34-v*(h-58);
  const barX=(bin,side)=>x((bin+(side ? .72 : .28))/10);
  const tick=(i,cap)=>+(i*25*cap).toFixed(1)+'%';
  function prepareCap(players,mode){return mode==="bins"?Math.max(.1,Math.ceil(Math.max(...players.flatMap(p=>p.bins))*10)/10):1;}
  function prepare(players,bars,cap){
    const next=[];
    for(const [side,player] of players.entries()){
      const offsets=Array(10).fill(0);
      for(const p of player.list){
        const bin=Math.min(9,Math.floor(p.eq/10));
        const point={...p,side,color:player.color,muted:player.muted,seat:player.pos,
          x:bars?barX(bin,side):x(p.x),y:y(bars?(offsets[bin]+p.p/2)/cap:p.eq/100)};
        offsets[bin]+=p.p;
        next.push(point);
      }
    }
    return next;
  }
  function axes(bars,cap,cut){
    ctx.clearRect(0,0,w,h);
    ctx.fillStyle=theme.bg;
    ctx.fillRect(0,0,w,h);
    for(let i=0;i<=4;i++){
      const v=i/4;
      line(x(0),y(v),x(1),y(v),theme.grid);
      label(tick(i,cap),left-8,y(v)+4,'right');
    }
    const stride=span/5<ctx.measureText('100%').width+12?5:2;
    for(let i=0;i<=10;i++){
      if(!bars&&i%stride!==0)continue;
      line(x(i/10),y(0),x(i/10),y(1),theme.grid);
      if(i%stride===0)label(i*10+'%',x(i/10),h-14,'center');
    }
    const mark=cut/100;
    ctx.setLineDash([4,4]);
    if(bars)line(x(mark),y(0),x(mark),y(1),theme.dim);
    else line(x(0),y(mark),x(1),y(mark),theme.dim);
    ctx.setLineDash([]);
    label(bars?'範圍占比 ↑   /   勝率 →':'勝率 ↑   /   範圍百分位 →',left,15);
  }
  // Paint settled columns as one surface so tiny holding weights do not become stripes.
  function histogram(cap,cut){
    const width=span*.039;
    for(const [side,player] of scene.players.entries()){
      const below=Array(10).fill(0);
      for(const p of player.list)if(p.eq<cut)below[Math.min(9,Math.floor(p.eq/10))]+=p.p;
      player.bins.forEach((mass,i)=>{
        const start=barX(i,side)-width/2;
        const top=y(mass/cap),split=y(Math.min(mass,below[i])/cap);
        ctx.fillStyle=player.muted;
        ctx.fillRect(start,top,width,y(0)-top);
        ctx.fillStyle=player.color;
        ctx.fillRect(start,top,width,split-top);
      });
    }
  }
  function paint(items,bars,cap,focus,combo,cut){
    axes(bars,cap,cut);
    const settled=bars&&items===target;
    if(settled)histogram(cap,cut);
    const active=[];
    for(const p of items){
      if(p.key===focus&&(!combo||combo===p.combo))active.push(p);
      if(settled)continue;
      const width=bars?span*.039:2.2;
      const height=bars?Math.max(.7,p.p*(h-58)/cap):2.6;
      ctx.fillStyle=p.eq>=cut?p.color:p.muted;
      ctx.fillRect(p.x-width/2,p.y-height/2,width,height+.35);
    }
    for(const p of active){
      ctx.beginPath();ctx.arc(p.x,p.y,4.7,0,Math.PI*2);
      ctx.fillStyle=p.color;ctx.fill();
      ctx.strokeStyle=theme.ink;ctx.stroke();
    }
    if(hover){
      line(hover.x,y(0),hover.x,hover.y,theme.dim);
      ctx.beginPath();ctx.arc(hover.x,hover.y,6,0,Math.PI*2);ctx.strokeStyle=theme.ink;ctx.stroke();
    }
  }
  function draw(players,mode,focus,combo,cut){
    const bars=mode==='bins';
    const animate=(scene?.players!==players||scene?.mode!==mode)&&!matchMedia('(prefers-reduced-motion:reduce)').matches;
    scene={players,mode,focus,combo,cut};
    cancelAnimationFrame(frame);
    hover=null;
    const found=players.some(p=>p.list.some(t=>t.key===focus));
    tip.innerHTML=inlineCards(boardText(combo)||focus)+(found?' · 白圈標出所選組合':' · 雙方皆無可用樣本');
    const box=canvas.getBoundingClientRect();
    w=box.width;h=box.height;
    const scale=Math.min(devicePixelRatio,2);
    canvas.width=w*scale;canvas.height=h*scale;
    ctx.setTransform(scale,0,0,scale,0,0);
    ctx.font='12px ui-monospace,monospace';
    const cap=prepareCap(players,mode);
    left=Math.ceil(Math.max(...[0,1,2,3,4].map(i=>ctx.measureText(tick(i,cap)).width)))+12;
    span=Math.max(0,w-left-Math.ceil(ctx.measureText('100%').width/2)-4);
    const next=prepare(players,bars,cap);
    target=next;
    const previous=new Map(current.map(p=>[p.side+p.combo,p]));
    const start=performance.now();
    function advance(t){
      const f=animate?1-Math.pow(1-Math.min((t-start)/660,1),3):1;
      current=f>=1?next:next.map(p=>{
        const o=previous.get(p.side+p.combo);
        return {...p,x:(o?.x??x(p.side))*(1-f)+p.x*f,y:(o?.y??y(0))*(1-f)+p.y*f};
      });
      paint(current,bars,cap,focus,combo,cut);
      if(f<1&&canvas.isConnected)frame=requestAnimationFrame(advance);
    }
    advance(start);
  }
  function nearest(e){
    const rect=canvas.getBoundingClientRect();
    const px=e.clientX-rect.left,py=e.clientY-rect.top;
    let best=Infinity,point;
    for(const p of target){
      const d=(p.x-px)**2+(p.y-py)**2;
      if(d<best){best=d;point=p;}
    }
    return point;
  }
  canvas.onpointermove=e=>{
    if(!scene)return;
    hover=nearest(e);
    const hand=inlineCards(boardText(hover.combo));
    const {players,mode,focus,combo,cut}=scene;
    const bin=Math.min(9,Math.floor(hover.eq/10));
    tip.innerHTML=`${hover.seat}　${hand} · ${hover.eq}%　`+(mode==='bins'?
      `${bin*10}–${bin*10+10}% 區間佔 ${(players[hover.side].bins[bin]*100).toFixed(1)}%`:`到達權重約 ${hover.w}%`);
    paint(current,mode==='bins',prepareCap(players,mode),focus,combo,cut);
  };
  canvas.onclick=e=>pick(nearest(e));
  canvas.onpointerleave=()=>{if(scene)draw(scene.players,scene.mode,scene.focus,scene.combo,scene.cut);};
  new ResizeObserver(()=>{
    if(scene&&canvas.isConnected&&(canvas.clientWidth!==Math.round(w)||canvas.clientHeight!==Math.round(h)))
      draw(scene.players,scene.mode,scene.focus,scene.combo,scene.cut);
  }).observe(canvas);
  return draw;
}
