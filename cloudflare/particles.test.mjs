import assert from 'node:assert/strict';
import test from 'node:test';
import {plot} from './study/particles.js';
import {distribution,points,spectrum} from './study/spectrum.js';
import data from './study/equity.json' with {type:'json'};

const players=Object.entries(data['c30-BTN-Ks7s2s'].players).map(([pos,p])=>{
  const list=points(p.rows);
  return {list,pos,bins:distribution(list),color:pos,muted:pos+'-base'};
});

// The browser uses 12px monospace text with a measured advance of 7.2 CSS pixels.
function surface(t,width){
  const labels=[],rectangles=[];
  const context={
    setTransform(){},clearRect(){},beginPath(){},moveTo(){},lineTo(){},
    fillRect(x,y,w,h){rectangles.push({color:this.fillStyle,x,y,w,h});},
    stroke(){},arc(){},fill(){},setLineDash(){},
    measureText(text){return {width:7.2*text.length};},
    fillText(text,x,y){
      const w=this.measureText(text).width;
      const left=x-w*({left:0,center:.5,right:1}[this.textAlign]||0);
      labels.push({text,left,right:left+w,y});
    },
  };
  const canvas={getContext:()=>context,getBoundingClientRect:()=>({width,height:255})};
  const env={
    devicePixelRatio:1,matchMedia:()=>({matches:true}),
    cancelAnimationFrame(){},ResizeObserver:class{observe(){}},
  };
  t.after(()=>{for(const key in env)delete globalThis[key];});
  Object.assign(globalThis,env);
  return {labels,rectangles,canvas};
}
function paint(t,width,mode,cut=80){
  const {labels,rectangles,canvas}=surface(t,width);
  plot(canvas,{},()=>{})(players,mode,'QQ','QsQc',cut);
  return {labels,rectangles};
}

test('the equity tool opens the complete chart and the shareable selection without a quiz',t=>{
  const {canvas,labels}=surface(t,320);
  canvas.setAttribute=()=>{};
  const elements={canvas};
  const root={
    querySelectorAll:()=>[],
    querySelector(q){
      return elements[q]??=(q==='#demo'?{...this}:{style:{setProperty(){}}});
    },
  };
  spectrum(root,'c30-BTN-Ks7s2s','QQ','80','bins','1','QsQc');
  assert.ok(labels.some(t=>t.text==='30%'));
  assert.match(elements['.eq-share'].innerHTML,/\/equity\/c30-BTN-Ks7s2s\/QQ\/80\/bins\/1\/QsQc/);
  const text=selector=>elements[selector].innerHTML.replace(/<[^>]*>/g,'');
  const line=text('.eq-origin');
  assert.match(line,/BTN.*2\.1bb.*BB.*K♠️7♠️2♠️/);
  assert.doesNotMatch(line,/F-F-|R2\.1|Ks7s2s/);
  assert.match(text('.eq-insight'),/Q♠️Q☘️.*20%/);
  elements.input.oninput({target:{value:'75'}});
  assert.match(text('.eq-insight'),/Q♠️Q☘️.*14%/);
});

test('the fractional y-axis tick on the monotone flop fits to the left of the histogram',t=>{
  const ticks=paint(t,271,'bins').labels;
  assert.ok(ticks.some(t=>t.text==='30%'));
  for(const tick of ticks)assert.ok(tick.left>=0&&tick.right<=271,JSON.stringify(tick));
});

for(const mode of ['curve','bins']){
  test('small screens can compare both ends of the '+mode+' scale without touching labels',t=>{
    const ticks=paint(t,250,mode).labels;
    const x=ticks.filter(a=>a.y===Math.max(...ticks.map(b=>b.y))).sort((a,b)=>a.left-b.left);
    assert.ok(x.length>=3);
    assert.equal(x.at(0).text,'0%');
    assert.equal(x.at(-1).text,'100%');
    for(let i=1;i<x.length;i++)assert.ok(x[i].left-x[i-1].right>=4,x[i-1].text+' → '+x[i].text);
  });
}

test('a threshold inside a bin highlights each player’s reached mass at or above the cutoff',t=>{
  const {rectangles}=paint(t,300,'bins',84);
  const area=color=>rectangles.filter(r=>r.color===color).reduce((s,r)=>s+r.w*r.h,0);
  for(const [pos,{rows}] of Object.entries(data['c30-BTN-Ks7s2s'].players)){
    const total=rows.reduce((s,[,,w])=>s+w,0);
    const high=rows.reduce((s,[,eq,w])=>s+(eq>=84?w:0),0);
    assert.ok(Math.abs(area(pos)/area(pos+'-base')-high/total)<1e-6,pos);
  }
});
