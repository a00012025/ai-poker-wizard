import {dealLayout,drawRanges,blockedBy,drawGridPoint} from './deal-grid.js';
import {fraction} from './deal-story.js';
import {weightPercent} from './equity-note.js';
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
  let frame,current=[],target=[],w,h,left,span,hover,scene,layout;
  const backdrop=canvas.ownerDocument?.createElement('canvas');
  const base=backdrop?.getContext('2d')||ctx;
  let gridMode;
  function label(text,x,y,align='left'){
    base.fillStyle=theme.dim;
    base.textAlign=align;
    base.fillText(text,x,y);
  }
  function line(x0,y0,x1,y1,color,ink=ctx){
    ink.strokeStyle=color;
    ink.beginPath();ink.moveTo(x0,y0);ink.lineTo(x1,y1);ink.stroke();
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
      const maxReach=scene.mode==='deal'?Math.max(...player.list.map(p=>p.w)):0;
      for(const p of player.list){
        const bin=Math.min(9,Math.floor(p.eq/10));
        const point={side,color:player.color,muted:player.muted,seat:player.pos,
          combo:p.combo,key:p.key,eq:p.eq,w:p.w,p:p.p,
          x:bars?barX(bin,side):x(p.x),y:y(bars?(offsets[bin]+p.p/2)/cap:p.eq/100)};
        if(maxReach){
          point.x=layout.start(side)+p.slot.x*layout.step;
          point.y=layout.top+p.slot.y*layout.step;
          point.strength=p.w/maxReach;
        }
        offsets[bin]+=p.p;
        next.push(point);
      }
    }
    return next;
  }
  function grid(bars,cap){
    base.clearRect(0,0,w,h);
    base.fillStyle=theme.bg;
    base.fillRect(0,0,w,h);
    if(scene.mode==='deal'){
      drawRanges(base,layout,scene.players,theme);
      gridMode='deal';
      return;
    }
    for(let i=0;i<=4;i++){
      const v=i/4;
      line(x(0),y(v),x(1),y(v),theme.grid,base);
      label(tick(i,cap),left-8,y(v)+4,'right');
    }
    const stride=span/5<base.measureText('100%').width+12?5:2;
    for(let i=0;i<=10;i++){
      if(!bars&&i%stride!==0)continue;
      line(x(i/10),y(0),x(i/10),y(1),theme.grid,base);
      if(i%stride===0)label(i*10+'%',x(i/10),h-14,'center');
    }
    label(bars?'範圍占比 ↑   /   勝率 →':'勝率 ↑   /   範圍百分位 →',left,15);
    gridMode=bars;
  }
  function axes(bars,cap,cut){
    if(!backdrop||gridMode!==(scene.mode==='deal'?'deal':bars))grid(bars,cap);
    if(backdrop)ctx.drawImage(backdrop,0,0,w,h);
    if(scene.mode==='deal')return;
    const mark=cut/100;
    ctx.setLineDash([4,4]);
    if(bars)line(x(mark),y(0),x(mark),y(1),theme.dim);
    else line(x(0),y(mark),x(1),y(mark),theme.dim);
    ctx.setLineDash([]);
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
  function selected(p){
    return p.key===scene.focus&&(!scene.combo||p.combo===scene.combo)&&(!scene.exact||p.side===scene.owner);
  }
  function paint(items,bars,cap,combo,cut){
    // A closed panel or a route transition can collapse the observed box
    // to zero. ResizeObserver will paint the latest chart once it reappears.
    if(!canvas.width||!canvas.height)return;
    axes(bars,cap,cut);
    const settled=bars&&items===target;
    if(settled)histogram(cap,cut);
    const active=[];
    for(const p of items){
      if(selected(p))active.push(p);
      if(scene.mode==='deal'){
        drawGridPoint(ctx,layout,p,scene.owner,combo);
        continue;
      }
      if(settled)continue;
      const width=bars?span*.039:Math.max(.9,span*p.p+.3);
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
      if(scene.mode!=='deal')line(hover.x,y(0),hover.x,hover.y,theme.dim);
      ctx.beginPath();ctx.arc(hover.x,hover.y,6,0,Math.PI*2);ctx.strokeStyle=theme.ink;ctx.stroke();
    }
  }
  const repaint=()=>paint(current,scene.mode==='bins',scene.cap,scene.combo,scene.cut);

  function resetTip(){
    hover=null;
    const {focus,combo}=scene;
    const owner=scene.exact?scene.players[scene.owner].pos+'　':'';
    tip.innerHTML=owner+inlineCards(boardText(combo)||focus)+(target.some(selected)?' · 白圈標出所選組合':scene.exact?' · 這個位置沒有這手牌':' · 雙方皆無可用樣本');
  }
  function size(){
    const box=canvas.getBoundingClientRect();
    w=box.width;h=box.height;
    layout=dealLayout(w,h);
    const scale=Math.min(devicePixelRatio,2);
    for(const surface of backdrop?[canvas,backdrop]:[canvas]){
      surface.width=w*scale;surface.height=h*scale;
      const ink=surface.getContext('2d');
      ink.setTransform(scale,0,0,scale,0,0);
      ink.font='12px ui-monospace,monospace';
    }
  }
  function margins(cap){
    left=Math.ceil(Math.max(...[0,1,2,3,4].map(i=>base.measureText(tick(i,cap)).width)))+12;
    span=Math.max(0,w-left-Math.ceil(base.measureText('100%').width/2)-4);
  }

  // Resolve the same physical cards once per change. Reuse their moving
  // coordinates for painting, picking and the start of any interrupted tween.
  function move(){
    const previous=new Map(current.map(p=>[p.side+p.combo,p]));
    current=target.map(p=>{
      const o=previous.get(p.side+p.combo);
      return {...p,x0:o?.x??x(p.side),y0:o?.y??y(0)};
    });
    const start=performance.now();
    function advance(t){
      const f=1-(1-Math.min(1,Math.max(0,t-start)/660))**3;
      if(f>=1){
        if(hover)hover=target[current.indexOf(hover)];
        current=target;
      }else{
        for(let i=0;i<current.length;i++){
          const p=current[i],end=target[i];
          p.x=p.x0+(end.x-p.x0)*f;
          p.y=p.y0+(end.y-p.y0)*f;
        }
      }
      repaint();
      if(f<1&&canvas.isConnected)frame=requestAnimationFrame(advance);
    }
    advance(start);
  }

  function draw(players,mode,focus,combo,cut,resized=false,owner=0){
    if(scene?.players===players&&scene.mode===mode&&!resized){
      Object.assign(scene,{focus,combo,cut,owner});
      resetTip();
      repaint();
      return;
    }
    cancelAnimationFrame(frame);
    const cap=prepareCap(players,mode);
    if(resized)size();
    if(!scene||resized||cap!==scene.cap)margins(cap);
    scene={players,mode,focus,combo,cut,cap,owner,exact:!!players[0].list[0]?.slot};
    gridMode=undefined;
    target=prepare(players,mode==='bins',cap);
    resetTip();
    if(!resized&&!matchMedia('(prefers-reduced-motion:reduce)').matches)move();
    else{
      current=target;
      repaint();
    }
  }
  function nearest(e){
    const rect=canvas.getBoundingClientRect();
    const px=e.clientX-rect.left,py=e.clientY-rect.top;
    let best=Infinity,point;
    for(const p of current){
      const d=(p.x-px)**2+(p.y-py)**2;
      if(d<best){best=d;point=p;}
    }
    if(scene.mode==='deal'&&point){
      if(current!==target)return best<=(layout.step*.65)**2?point:undefined;
      const col=x=>Math.floor((x-layout.start(point.side))/layout.step);
      const row=y=>Math.floor((y-layout.top)/layout.step);
      if(col(px)!==col(point.x)||row(py)!==row(point.y))return;
    }
    return point;
  }
  canvas.onpointermove=e=>{
    if(!scene)return;
    hover=nearest(e);
    if(!hover){resetTip();repaint();return}
    const hand=inlineCards(boardText(hover.combo));
    const {players,mode}=scene;
    if(scene.exact){
      const hit=scene.mode==='deal'&&blockedBy(hover,scene.owner,scene.combo);
      tip.innerHTML=hover.seat+'　'+hand+' · '+fraction(hover.eq/100)+(hit?' · 和所選底牌重疊':' · 占比 '+fraction(hover.p,3));
      repaint();return;
    }
    const bin=Math.min(9,Math.floor(hover.eq/10));
    tip.innerHTML=`${hover.seat}　${hand} · ${fraction(hover.eq/100,3).replace(/\.?0+%$/,'%')}　`+(mode==='bins'?
      `${bin*10}–${bin*10+10}% 區間佔 ${fraction(players[hover.side].bins[bin],1)}`:`到達權重 ${weightPercent(hover.w)}`);
    repaint();
  };
  canvas.onclick=e=>{const point=nearest(e);if(point)pick(point)};
  canvas.onpointerleave=()=>{
    if(!scene)return;
    resetTip();
    repaint();
  };
  // The CSS grid already fixes the chart dimensions. Measure before mounting
  // the 169 hand buttons. A change of axis scale never resets the bitmaps.
  size();
  new ResizeObserver(()=>{
    if(scene&&canvas.isConnected&&(canvas.clientWidth!==Math.round(w)||canvas.clientHeight!==Math.round(h)))
      draw(scene.players,scene.mode,scene.focus,scene.combo,scene.cut,true,scene.owner);
  }).observe(canvas);
  return draw;
}
