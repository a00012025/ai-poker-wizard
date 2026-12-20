import {ranks} from './hand-classes.js';

export function dealLayout(w,h){
  const span=Math.max(2,Math.min(h-57,(w-22)/2));
  const gap=(w-2*span-16)/2;
  const top=24+(h-span-43)/2;
  return {span,step:span/13,top,start:side=>gap+(16+span)*side};
}

export function drawRanges(ctx,layout,players,theme){
  const {step,span,top,start}=layout;
  ctx.save();
  ctx.textAlign='center';
  for(const [i,seat] of players.entries()){
    const left=start(i);
    ctx.fillStyle=seat.color;
    ctx.font='bold 14px ui-monospace,monospace';
    ctx.fillText(seat.pos,left+span/2,top-12);
    ctx.font=(step>=12?12:10)+'px ui-monospace,monospace';
    for(let column=0;column<13;column++){
      const x=left+column*step;
      for(let row=0;row<13;row++){
        ctx.fillStyle=row===column?seat.color:theme.grid;
        ctx.globalAlpha=row===column?.14:.35;
        ctx.fillRect(x,top+row*step,step-1,step-1);
      }
      ctx.globalAlpha=1;
      ctx.fillStyle=theme.dim;
      if(step>=10||column%2===0)ctx.fillText(ranks[column],x+step/2,top+span+15);
    }
  }
  ctx.font=(step>=12?12:10)+'px ui-monospace,monospace';
  for(let row=0;row<13;row++){
    if(step>=10||row%2===0)ctx.fillText(ranks[row],start(0)+span+8,top+(row+.5)*step+3);
  }
  ctx.restore();
}

export function blockedBy(point,owner,combo){
  return combo&&point.side!==owner&&(point.combo.includes(combo.slice(0,2))||point.combo.includes(combo.slice(2)));
}

export function drawGridPoint(ctx,layout,p,owner,combo){
  const {step}=layout;
  const radius=Math.max(1.1,step/(p.key.endsWith('o')?10:7));
  if(blockedBy(p,owner,combo)){
    const len=radius+.65;
    ctx.strokeStyle=p.color;
    ctx.beginPath();
    ctx.moveTo(p.x-len,p.y-len);ctx.lineTo(p.x+len,p.y+len);
    ctx.moveTo(p.x+len,p.y-len);ctx.lineTo(p.x-len,p.y+len);
    ctx.stroke();
  }else{
    ctx.globalAlpha=.31+.69*Math.sqrt(p.strength);
    ctx.fillStyle=p.color;
    ctx.beginPath();ctx.arc(p.x,p.y,radius,0,Math.PI*2);ctx.fill();
    ctx.globalAlpha=1;
  }
}
