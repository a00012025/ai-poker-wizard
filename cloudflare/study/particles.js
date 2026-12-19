// Keep the physical holding fixed across deals, not its percentile rank.
export function plot(canvas,tip,pick){
  const ctx=canvas.getContext('2d');
  let frame, current=[], target=[], w,h,hover,scene;
  function label(text,x,y,align='left',color='#93a9c1'){
    ctx.fillStyle=color;
    ctx.font='12px ui-monospace,monospace';
    ctx.textAlign=align;
    ctx.fillText(text,x,y);
  }
  function line(x0,y0,x1,y1,color){
    ctx.strokeStyle=color;
    ctx.beginPath();ctx.moveTo(x0,y0);ctx.lineTo(x1,y1);ctx.stroke();
  }
  const x=v=>40+v*(w-55);
  const y=v=>h-34-v*(h-58);
  function prepareCap(players,mode){return mode==="bins"?Math.max(.1,Math.ceil(Math.max(...players.flatMap(p=>p.bins))*10)/10):1;}
  function prepare(players,bars){
    const cap=prepareCap(players,bars?"bins":"curve");
    const next=[];
    for(const [side,player] of players.entries()){
      const offsets=Array(10).fill(0);
      for(const p of player.list){
        const bin=Math.min(9,Math.floor(p.eq/10));
        const bx=(bin+(side?.72:.28))/10;
        const point={...p,side,color:player.color,seat:player.pos,
          x:x(bars?bx:p.x),y:y(bars?(offsets[bin]+p.p/2)/cap:p.eq/100)};
        offsets[bin]+=p.p;
        next.push(point);
      }
    }
    return {next,cap};
  }
  function axes(bars,cap,cut){
    ctx.clearRect(0,0,w,h);
    ctx.fillStyle='#0c1521';
    ctx.fillRect(0,0,w,h);
    for(let i=0;i<=4;i++){
      const v=i/4;
      line(x(0),y(v),x(1),y(v),'#263544');
      label(+(v*100*cap).toFixed(1)+'%',34,y(v)+4,'right');
    }
    for(let i=0;i<=10;i++){
      line(x(i/10),y(0),x(i/10),y(1),'#1a2937');
      if(i%2===0)label(i*10+'%',x(i/10),h-14,i===10?'right':'center');
    }
    const mark=cut/100;
    ctx.setLineDash([4,4]);
    if(bars)line(x(mark),y(0),x(mark),y(1),'#c0ac78');
    else line(x(0),y(mark),x(1),y(mark),'#c0ac78');
    ctx.setLineDash([]);
    label(bars?'範圍佔比 ↑   /   Equity →':'Equity ↑   /   範圍百分位 →',40,15);
  }
  function paint(items,bars,cap,focus,combo,cut){
    axes(bars,cap,cut);
    const active=[];
    for(const p of items){
      const width=bars?(w-55)*.039:2.2;
      const height=bars?Math.max(.7,p.p*(h-58)/cap):2.6;
      ctx.fillStyle=p.color;
      ctx.globalAlpha=p.eq>=cut?.9:.56;
      ctx.fillRect(p.x-width/2,p.y-height/2,width,height+.35);
      if(p.key===focus&&(!combo||combo===p.combo))active.push(p);
    }
    ctx.globalAlpha=1;
    for(const p of active){
      ctx.beginPath();ctx.arc(p.x,p.y,4.7,0,Math.PI*2);
      ctx.fillStyle=p.color;ctx.fill();
      ctx.strokeStyle='white';ctx.stroke();
    }
    if(hover){
      line(hover.x,y(0),hover.x,hover.y,'#c5d8ed');
      ctx.beginPath();ctx.arc(hover.x,hover.y,6,0,Math.PI*2);ctx.strokeStyle='white';ctx.stroke();
    }
  }
  function draw(players,mode,focus,combo,cut){
    const bars=mode==='bins';
    const animate=(scene?.players!==players||scene?.mode!==mode)&&!matchMedia('(prefers-reduced-motion:reduce)').matches;
    scene={players,mode,focus,combo,cut};
    cancelAnimationFrame(frame);
    hover=null;
    tip.textContent=focus+' · '+(combo||'白圈標出可用組合')+'　｜　點圖上的組合查看花色';
    const box=canvas.getBoundingClientRect();
    w=box.width;h=box.height;
    const scale=Math.min(devicePixelRatio,2);
    canvas.width=w*scale;canvas.height=h*scale;
    ctx.setTransform(scale,0,0,scale,0,0);
    const {next,cap}=prepare(players,bars);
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
    const hand=hover.combo.replace(/[cdhs]/g,s=>({c:'♣',d:'♦',h:'♥',s:'♠'})[s]);
    const {players,mode,focus,combo,cut}=scene;
    const bin=Math.min(9,Math.floor(hover.eq/10));
    tip.textContent=`${hover.seat}　${hand} · ${hover.eq}%　`+(mode==='bins'?
      `${bin*10}–${bin*10+10}% 區間佔 ${(players[hover.side].bins[bin]*100).toFixed(1)}%`:`到達權重約 ${hover.w}%`);
    paint(current,mode==='bins',prepareCap(players,mode),focus,combo,cut);
  };
  canvas.onclick=e=>pick(nearest(e));
  canvas.onpointerleave=()=>{if(scene)draw(scene.players,scene.mode,scene.focus,scene.combo,scene.cut);};
  new ResizeObserver(()=>{
    if(scene&&canvas.isConnected&&canvas.clientWidth!==Math.round(w))
      draw(scene.players,scene.mode,scene.focus,scene.combo,scene.cut);
  }).observe(canvas);
  return draw;
}
