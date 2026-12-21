// Self-contained client, served only on the public homepage.
export function deal(){
  const scene=document.querySelector('.flight');
  const canvas=scene.querySelector('canvas');
  const ctx=canvas.getContext('2d');
  if(!ctx)return;
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const tau=2*Math.PI, {sin,cos}=Math;
  const clamp=x=>Math.max(0,Math.min(1,x));
  const smooth=x=>clamp(x)**2*(3-2*clamp(x));
  const paper='#fff3d9', scarlet='#f03719';
  const images=new Map();

  // Rasterize the artwork once. Each card can turn independently about its long axis.
  function texture(index){
    if(images.has(index))return images.get(index);
    const image=document.createElement('canvas');
    image.width=240;
    image.height=336;
    const g=image.getContext('2d');
    g.translate(120,168);
    g.textAlign='center';
    g.textBaseline='middle';
    function border(inset,width,color){
      g.beginPath();
      g.roundRect(inset-119,inset-167,238-inset*2,334-inset*2,14);
      g.strokeStyle=color;
      g.lineWidth=width;
      g.stroke();
    }
    border(0,2,paper);
    g.clip();
    g.fillStyle=paper;
    g.fillRect(-120,-168,240,336);
    if(index<0){
      border(10,8,scarlet);
      g.fillStyle='#af170d';
      g.fill();
      border(18,2,paper);
      g.clip();
      g.strokeStyle='#ff9170';
      g.lineWidth=1;
      for(let i=0;i<42;i++){
        g.rotate(tau/42);
        g.beginPath();
        g.ellipse(0,80,44,134,0,0,tau);
        g.stroke();
      }
      g.fillStyle=paper;
      g.font='90px serif';
      g.fillText('♠',0,0);
    }else{
      const rank='AKQJT98765432'[index%13],suit='♠♥♣♦'[Math.floor(index/13)];
      g.fillStyle='♥♦'.includes(suit)?'#da1906':'#121115';
      for(let i=0;i<2;i++){
        g.font='bold 42px Georgia,serif';
        g.fillText(rank==='T'?'10':rank,-91,-134,44);
        g.font='36px serif';
        g.fillText(suit,-91,-99);
        g.rotate(Math.PI);
      }
      const value=Number(rank==="T"?10:rank);
      if(value){
        g.font="49px serif";
        const rows=value>=9?4:value>=6?3:2;
        const columns=value<4?[0]:[-52,52];
        for(const x of columns){
          for(let row=0;row<rows;row++)g.fillText(suit,x,(2*row/(rows-1)-1)*108);
        }
        const extra=value-columns.length*rows;
        if(extra)g.fillText(suit,0,value===7?-54:extra===2?-64:0);
        if(extra===2)g.fillText(suit,0,64);
      }else{
        g.font="170px serif";
        g.fillText(suit,0,3);
      }
    }
    const light=g.createLinearGradient(-90,-168,80,168);
    light.addColorStop(0,'#fff3');
    light.addColorStop(.4,'#fff0');
    light.addColorStop(1,'#28080655');
    g.fillStyle=light;
    g.fillRect(-120,-168,240,336);
    images.set(index,image);
    return image;
  }

  let width,height,frame=0,px=0,py=0;
  function tunnel(progress,drift){
    const mobile=width<700;
    const rx=width*(mobile ? .55 : .435),ry=height*(mobile ? .44 : .50);
    const zoom=progress*4.32;
    ctx.translate(width/2,height*.49);
    // Distance down a helix controls projected size and parallax.
    for(let i=51;i>=0;i--){
      const depth=i*.084-zoom;
      const radius=1.5*Math.exp(-depth*.64);
      if(radius>2.15)continue;
      const a=i*.538-zoom*1.8+drift;
      const x=rx*radius*cos(a)+px*radius*32,y=ry*radius*sin(a)+py*radius*27;
      const w=radius*Math.min(width*.235,height*.21)*(1+.19*sin(i*9));
      const turn=cos(i*1.63+zoom*1.26+drift*2);
      const alpha=smooth((radius-.065)*1.7)*(1-smooth((radius-1.55)*2));
      if(alpha<.004)continue;
      ctx.save();
      ctx.translate(x,y);
      ctx.rotate(a+.46+sin(i*45)*.37+zoom*.4);
      ctx.transform(.14+.86*Math.abs(turn),.25*sin(a*2),.12*cos(i),1,0,0);
      ctx.globalAlpha=alpha;
      ctx.fillStyle='#060407';
      ctx.beginPath();
      ctx.roundRect(-w*.5+3,-w*.7+5,w,w*1.4,w*.06);
      ctx.fill();
      ctx.drawImage(texture(turn<0?-1:(i*17)%52),-w*.5,-w*.7,w,w*1.4);
      ctx.restore();
    }
  }

  function sparks(progress,drift){
    ctx.save();
    ctx.translate(width/2,height*.49);
    ctx.scale(width,height);
    ctx.lineWidth=1.6/width;
    for(let i=0;i<460;i++){
      const r=.08+((i*.618+progress*.62)% .7);
      const a=i*37+progress+drift;
      ctx.strokeStyle=i%4?'#ff7148':'#ffe4b2';
      ctx.globalAlpha=(.4+.35*sin(i))*smooth((r-.09)*5);
      ctx.beginPath();
      ctx.moveTo(r*cos(a),r*sin(a));
      const d=r*(1+.005+(i%6===0 ? .115 : 0)*progress);
      ctx.lineTo(d*cos(a+.001),d*sin(a+.001));
      ctx.stroke();
    }
    ctx.restore();
  }

  const start=performance.now();
  function draw(time){
    frame=0;
    const box=scene.getBoundingClientRect();
    if(!height)return;
    const travel=box.height-height;
    const p=reduce.matches||travel<=1 ? 0 : clamp(-box.top/travel);
    const intro=reduce.matches?1:smooth((time-start)/1700);
    scene.style.setProperty('--fade',smooth(p*2.6));
    scene.style.setProperty('--exit',smooth((p-.54)/.39));
    scene.classList.toggle('inside',p>.37);
    scene.parentNode.style.setProperty('--reveal',smooth((p-.73)/.27));
    if(box.bottom<0||p===1)return;
    ctx.clearRect(0,0,width,height);
    ctx.save();
    sparks(p,(intro-1)*.35);
    tunnel(p,(intro-1)*.38);
    ctx.restore();
    if(intro<1)schedule();
  }
  function schedule(){
    if(!frame)frame=requestAnimationFrame(draw);
  }
  function resize(){
    width=canvas.clientWidth;
    height=canvas.clientHeight;
    const ratio=Math.min(devicePixelRatio,2,2200/width);
    canvas.width=width*ratio;
    canvas.height=height*ratio;
    ctx.setTransform(ratio,0,0,ratio,0,0);
    px=py=0;
    schedule();
  }
  scene.classList.add('ready');
  new ResizeObserver(resize).observe(canvas);
  reduce.addEventListener('change',resize);
  scene.addEventListener('pointermove',event=>{
    if(reduce.matches||event.pointerType!=='mouse')return;
    px=event.clientX/width-.5;
    py=event.clientY/height-.5;
    schedule();
  });
  addEventListener('scroll',schedule,{passive:true});
  resize();
}
