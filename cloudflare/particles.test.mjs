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

function chartSurface(t){
  const {canvas,labels,rectangles}=surface(t,320);
  canvas.setAttribute=()=>{};
  const elements={canvas};
  const root={
    querySelectorAll:()=>[],
    querySelector(q){
      return elements[q]??=(q==='#demo'?{...this}:{style:{setProperty(){}}});
    },
  };
  return {elements,root,labels,rectangles};
}

test('the equity tool opens the complete chart and the shareable selection without a quiz',t=>{
  const {elements,root,labels}=chartSurface(t);
  spectrum(root,'c30-BTN-Ks7s2s','QQ','80','bins','1','QsQc');
  assert.ok(labels.some(t=>t.text==='30%'));
  assert.match(elements['.eq-share'].innerHTML,/\/equity\/c30-BTN-Ks7s2s\/QQ\/80\/bins\/1\/QsQc/);
  const text=selector=>elements[selector].innerHTML.replace(/<[^>]*>/g,'');
  const line=text('.eq-origin');
  assert.match(line,/BTN.*2\.1bb.*BB.*K♠️7♠️2♠️/);
  assert.doesNotMatch(line,/F-F-|R2\.1|Ks7s2s/);
  assert.match(text('.eq-insight'),/BB.*Q♠️Q☘️.*無法估算勝率/);
  spectrum(root,'c30-BTN-Ks7s2s','QQ','80','bins','0','QsQc');
  assert.match(elements['.eq-share'].innerHTML,/\/equity\/c30-BTN-Ks7s2s\/QQ\/80\/bins\/0\/QsQc/);
  assert.match(text('.eq-insight'),/BTN.*Q♠️Q☘️.*20%/);
  elements.input.oninput({target:{value:'75'}});
  assert.match(text('.eq-insight'),/Q♠️Q☘️.*14%/);
});

for(const [id,key,suit,count,tail,equity] of [
  ['c30-BB3-Ad6s2h9c-vs-R4p05','KQs','KsQs',148,'31.4%','31.902%'],
  ['c30-LJ-Jh8h8d-vs-R1p9','K4o','Kh4d',440,'21.1%','25.266%'],
]){
  test(id+' shows and links every positive BB holding rather than the one retained for EV',t=>{
    const {elements,root,rectangles}=chartSurface(t);
    const html=q=>elements[q].innerHTML;
    spectrum(root,id,key,'80','curve','1');
    const btn=id.includes('BB3')?245:307;
    assert.equal(rectangles.length-1,btn+count);
    assert.ok(html('.eq-hands').includes('data-combo="'+suit+'"'));
    assert.ok(html('.tail-panel').includes(tail));
    for(const mode of ['curve','bins']){
      // Reopen the deep link with a fresh DOM rail, as after a page reload.
      delete elements['.eq-history'];
      spectrum(root,id,key,'80',mode,'1',suit);
      assert.ok(html('.eq-hands').includes(equity));
      assert.ok(html('.eq-share').includes('/equity/'+id+'/'+key+'/80/'+mode+'/1/'+suit));
      assert.ok(html('.tail-panel').includes(tail));
    }
  });
}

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

test('hover, threshold and hand changes preserve the moving combinations and pointer hit targets',t=>{
  const {canvas,rectangles}=surface(t,360);
  // Give the plot a deterministic browser clock. A and B swap places.
  let next;
  const tip={},steps=[];
  canvas.isConnected=true;
  canvas.getBoundingClientRect=()=>({width:360,height:255,left:0,top:0});
  globalThis.requestAnimationFrame=fn=>{next=fn;return 1;};
  globalThis.cancelAnimationFrame=()=>{next=null;};
  t.after(()=>{delete globalThis.requestAnimationFrame;});
  const draw=plot(canvas,tip,p=>steps.push(p.combo));
  const player={pos:'BB',muted:'low',color:'high'};
  const first=[{...player,list:points([['AsKs',10,100],['AcKc',80,100]])}];
  const last=[{...player,list:points([['AcKc',30,100],['AsKs',90,100]])}];
  draw(first,'curve','AKs','',55);
  const left=rectangles.at(-2);
  globalThis.matchMedia=()=>({matches:false});
  draw(last,'curve','AKs','',55);
  const tick=next;
  canvas.onclick({clientX:left.x,clientY:left.y});
  assert.deepEqual(steps,['AsKs']);
  canvas.onpointermove({clientX:left.x,clientY:left.y});
  assert.match(tip.innerHTML,/A.*K.*90%/);
  canvas.onpointerleave();
  draw(last,'curve','AKs','AsKs',72);
  const visible=rectangles.at(-1);
  assert.equal(visible.x,left.x);
  assert.equal(visible.y,left.y);
  assert.equal(next,tick);
  const start=performance.now();
  tick(start+110);
  const mid=rectangles.at(-1);
  next(start+800);
  const end=rectangles.at(-1);
  assert.ok(left.x<mid.x&&mid.x<end.x);
  assert.ok(left.y>mid.y&&mid.y>end.y);
  assert.match(tip.innerHTML,/A.*K.*白圈/);
});

test('reused axes follow a changed threshold, chart type and scale',t=>{
  const {canvas}=surface(t,360);
  const backdrop=surface(t,360);
  const images=[],cuts=[];
  const ink=canvas.getContext();
  ink.drawImage=(image)=>images.push(image);
  canvas.ownerDocument={createElement:()=>backdrop.canvas};
  ink.moveTo=(x,y)=>cuts.push([x,y]);
  const draw=plot(canvas,{},()=>{});
  draw(players,'curve','QQ','',80);
  const firstLabels=backdrop.labels.length;
  const high=cuts.at(-1);
  draw(players,'curve','QQ','',20);
  assert.ok(high[1]<cuts.at(-1)[1]);
  assert.ok(firstLabels>3);
  assert.equal(backdrop.labels.length,firstLabels);
  draw(players,'bins','QQ','',20);
  assert.ok(backdrop.labels.length>firstLabels);
  assert.deepEqual(images,[backdrop.canvas,backdrop.canvas,backdrop.canvas]);
});

test('switching scales keeps the canvas bitmap allocated until its display size changes',t=>{
  const {canvas,labels}=surface(t,390);
  let resize;
  const widths=[];
  Object.defineProperty(canvas,'width',{get:()=>widths.at(-1),set:value=>widths.push(value)});
  globalThis.ResizeObserver=class{constructor(cb){resize=cb;}observe(){}};
  canvas.isConnected=true;
  canvas.clientWidth=390;
  canvas.clientHeight=255;
  canvas.getBoundingClientRect=()=>({width:canvas.clientWidth,height:canvas.clientHeight});
  const draw=plot(canvas,{},()=>{});
  draw(players,'curve','QQ','',80);
  draw(players,'bins','QQ','',80);
  assert.ok(labels.some(l=>l.text==='30%'));
  draw(players,'curve','QQ','',80);
  assert.deepEqual(widths,[390]);
  const previous=labels.length;
  canvas.clientWidth=320;
  resize();
  assert.deepEqual(widths,[390,320]);
  assert.ok(labels.length>previous);
});

test('a chart inside a closed article waits for a real box and repaints on reveal',t=>{
  const {canvas}=surface(t,0);
  const ink=canvas.getContext();
  let resize,painted=0;
  globalThis.ResizeObserver=class{constructor(cb){resize=cb;}observe(){}};
  canvas.isConnected=true;
  canvas.ownerDocument={createElement:()=>({getContext:()=>ink})};
  ink.drawImage=img=>{assert.ok(img.width>0&&img.height>0);painted++;};
  const draw=plot(canvas,{},()=>{});
  draw(players,'curve','QQ','',80);
  assert.equal(painted,0);
  canvas.getBoundingClientRect=()=>({width:300,height:260});
  canvas.clientWidth=300;
  canvas.clientHeight=260;
  resize();
  assert.ok(painted>0);
});

import {pairedView} from './study/deal-projection.js';
import {dealLayout} from './study/deal-grid.js';

function pairPlot(t,width=296){
  const {canvas,labels}=surface(t,width);
  const rings=[],tip={},presses=[];
  const ink=canvas.getContext();
  ink.save=ink.restore=()=>{};
  ink.arc=(x,y,r)=>{if(r>4)rings.push({x,y})};
  canvas.getBoundingClientRect=()=>({width,height:255,left:0,top:0});
  const draw=plot(canvas,tip,p=>presses.push(p.combo));
  const render=(mode,side=0)=>draw(pairedView('f80-lj-sb-Ad6s2h-9c-X',mode),mode,'AA','AsAc',80,false,side);
  return {labels,canvas,tip,rings,presses,render};
}

test('in every step of card removal a single ring follows the selected player, even if both ranges contain the same cards',t=>{
  const {rings,tip,render}=pairPlot(t);
  for(const side of [0,1])for(const mode of ['deal','solo','joint']){
    rings.length=0;
    render(mode,side);
    assert.equal(rings.length,1,mode);
    assert.match(tip.innerHTML,side===0?/LJ/:/SB/);
  }
});

test('pointing at an empty cell in either deal grid never moves the selected hand to a different class',t=>{
  const {canvas,presses,render,tip}=pairPlot(t);
  render('deal');
  const {step,top,start}=dealLayout(296,255);
  const at=(side,x,y)=>({clientX:start(side)+x*step,clientY:top+y*step});
  for(const side of [0,1]){
    const here=at(side,12.5,.5);
    canvas.onpointermove(here);
    assert.doesNotMatch(tip.innerHTML,/占比|和所選底牌重疊/);
    canvas.onclick(here);
  }
  assert.deepEqual(presses,[]);
  canvas.onclick(at(0,.5,.5));
  assert.equal(presses.length,1);
});

test('shared rank labels show both axes on a small screen without covering the physical hands',t=>{
  const {labels,render}=pairPlot(t);
  render('deal');
  const {top,span,start}=dealLayout(296,255);
  const vertical=labels.filter(v=>v.y>top&&v.y<top+span);
  assert.ok(vertical.length>=7);
  assert.equal(vertical[0].text,'A');
  assert.equal(vertical.at(-1).text,'2');
  for(const v of vertical)assert.ok(v.left>=start(0)+span&&v.right<=start(1));
});

test('curve and histogram share the same range grid and selectors while switching the share URL',t=>{
  const {elements,root}=chartSurface(t);
  elements['.eq-history']={querySelectorAll:()=>[],querySelector:()=>({})};
  elements['[data-deal-play]']={setAttribute(){}};
  const writes=[];
  for(const q of ['.eq-cells','.eq-controls','[data-eq=hand]']){
    elements[q]={set innerHTML(html){writes.push(q);}};
  }
  globalThis.document={removeEventListener(){}};
  t.after(()=>{delete globalThis.document;});
  spectrum(root,'c30-BTN-Ks7s2s','QQ','80','curve','0','QsQc');
  assert.equal(writes.length,3);
  writes.length=0;
  const button={dataset:{mode:'bins'},closest:q=>q==='.spectrum'};
  elements['#demo'].onclick({target:{closest:q=>q==='button'?button:null}});
  assert.match(elements['.eq-share'].innerHTML,/\/QQ\/80\/bins\/0\/QsQc/);
  assert.deepEqual(writes,[]);
});
