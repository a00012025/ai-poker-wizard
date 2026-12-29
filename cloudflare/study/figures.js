import {displayUnit} from './lesson-chart.js';
import {enableFolds,foldWindow} from './fold-window.js';
import {enableSplits,splitWindow} from './split-window.js';
import {inlineCards} from './notation.js';
import {actionColors} from './action-colors.js';
import {chartColor} from './chart-color.js';
import {rowHTML} from './course/range-links.js';

const signed=n=>(n<0?'−':n>0?'+':'')+Math.abs(n);

function timeline(chart){
  const {rows,unit}=chart;
  const field=rows.every(([name])=>/ 人$/.test(name));
  const frequency=field&&unit==='%';
  const color=frequency&&chartColor(chart,0);
  const values=rows.map(([,v])=>v);
  const lo=Math.min(...values,0),peak=Math.max(...values);
  const hi=frequency?Math.max(25,25*Math.ceil(peak/25)):Math.max(peak,0);
  const span=hi-lo||1;
  const level=v=>9+82*(hi-v)/span;
  const x=i=>100*(i+.5)/rows.length;
  const start=values.indexOf(peak);
  const points=rows.map(([name,v],i)=>({
    point:x(i)+' '+level(v),x:x(i),y:level(v),
    tick:parseInt(name,10),label:(field?name:name+'bb')+'　'+(field?v:signed(v))+displayUnit(unit)
  }));
  const poly=points.map(p=>p.point).join(' ');
  const zero=level(0);
  return `<div class="trend"${color?' style="--curve:'+color+'"':''}>
    <div class="axis-name">${field?'剩餘人數':'起始碼量'}<output>${points[start].label}</output></div>
    <div class="plot${frequency?' frequency':''}">
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        <polygon points="${points[0].x} ${zero} ${poly} ${points.at(-1).x} ${zero}" fill="${color||'#91baff'}" fill-opacity="${color ? .14 : .1}"/>
        <line x1="0" y1="${zero}" x2="100" y2="${zero}" stroke="#90a3c2" stroke-dasharray="4 4" vector-effect="non-scaling-stroke"/>
        <polyline points="${poly}" fill="none" stroke="var(--curve,var(--mint))" stroke-width="2.5" vector-effect="non-scaling-stroke"/>
      </svg>
      ${frequency?`<span class="baseline" style="top:${level(hi)}%">${hi}%</span>`:''}
      <span class="baseline" style="top:${zero}%">0</span>
      ${points.map(({x,y,label,tick},i)=>`<button type="button" data-point="${label}" aria-label="${label}" aria-pressed="${i===start}" style="left:${x}%;width:${100/points.length}%;--y:${y}%"><span>${tick}</span></button>`).join('')}
    </div>
    <small>${field?'各點依比賽進程排列，橫軸間隔不代表淘汰人數。':'每一點代表一個有解的碼量。虛線上方比棄牌多賺。'}點選看數值。</small>
  </div>`;
}

export function enableTrends(el){
  enableFolds(el);
  enableSplits(el);
  el.querySelectorAll('.trend').forEach(trend=>{
    function show(button){
      if(!button)return;
      trend.querySelector('[aria-pressed=true]').setAttribute('aria-pressed','false');
      button.setAttribute('aria-pressed','true');
      trend.querySelector('output').textContent=button.dataset.point;
    }
    trend.querySelectorAll('[data-point]').forEach(button=>{
      button.onfocus=button.onclick=()=>show(button);
      button.onpointerenter=event=>{if(event.pointerType==='mouse')show(button)};
    });
  });
}

function grid(lesson,chart){
  const phases=(lesson.sourceId??lesson.id)==='bubble-defend';
  const rows=new Map();
  const {unit}=chart;
  const max=Math.max(...chart.rows.map(([,v])=>v));
  const cols=phases?[...new Set(chart.rows.map(([key])=>Number(key.split(' · ')[1])))]:[20,30,50];
  let empty=false;
  for(const [key,value] of chart.rows){
    const [name,col]=key.split(phases?' · ':' ');
    if(!rows.has(name))rows.set(name,new Map());
    rows.get(name).set(+col,value);
  }
  const ink=chartColor(chart,0)||'var(--mint)';
  const name=phases?'BB 對誰':'開池方';
  const cells=Array.from(rows,([group,values])=>{
    const title=phases?group.replace(' ','bb <span>對 ')+'</span>':group;
    return `<tr><th scope="row">${title}</th>${cols.map(col=>{
      const x=values.get(col);
      if(x==null){empty=true;return '<td data-empty>—</td>'}
      const fill=Math.round(100*x/max);
      return `<td data-value="${x}" style="--weight:${fill}%">${x}${displayUnit(unit)}</td>`;
    }).join('')}</tr>`;
  });
  return `<table class="heat" style="--shade:${ink}">
    <thead><tr><th>${name}</th>${cols.map(c=>`<th scope="col">${c}${phases?' 人':'bb'}</th>`).join('')}</tr></thead>
    <tbody>${cells.join('')}</tbody>
  </table><small>色條越長，頻率越高。滿格代表本圖最高值 ${max}${displayUnit(unit)}。${empty?'橫線表示沒有提供該尺寸。':''}</small>`;
}

function blinds({rows}){
  const max=Math.max(...rows.map(([,val])=>Math.abs(val)));
  const groups=new Map();
  for(const [label,x] of rows){
    const [depth,position]=label.split(' · ');
    if(!groups.has(depth))groups.set(depth,[]);
    groups.get(depth).push({x,position});
  }
  const side=({x,position})=>`<span style="--size:${Math.abs(x)/max*100}%;--move:${x<0?actionColors.call:actionColors.jam}" aria-label="${position} ${signed(x)}bb">${signed(x)}</span>`;
  return `<div class="mirror">
    <div><b>BB · 平跟好</b><b>碼量</b><b>SB · 全下好</b></div>
    ${Array.from(groups,([depth,pair])=>`<div class="opposing">${side(pair.find(p=>p.position==='BB'))}<b>${depth}</b>${side(pair.find(p=>p.position==='SB'))}</div>`).join('')}
    <small>以平跟的 EV 為零。左右兩側用同一個刻度，單位為 bb。</small>
  </div>`;
}

function ruler(end){
  return `<span class="bar-scale"><span>0%</span><span>${end/2}%</span><span>${end}%</span></span>`;
}

function bars(chart){
  const {unit,rows}=chart;
  const min=Math.min(0,...rows.map(r=>r[1]));
  const max=Math.max(0,...rows.map(r=>r[1]));
  // Equal frequencies must occupy the same fraction of the track across
  // figures. For overbets extend the scale in steps of half the pot.
  const end=unit==='%'&&min===0?Math.max(100,Math.ceil(max/50)*50):0;
  const zoom=end&&max>0?[1,5,10,25].find(limit=>max<=limit):null;
  const scale=100/((end||max)-min||1);
  const digits=unit==='%'?2:unit==='bb'?4:5;
  const format=x=>x&&+x.toFixed(digits)===0?(x<0?'−':'')+'<'+10**-digits: +x.toFixed(digits);
  const width=end?7:1+Math.max(...rows.map(([,x])=>String(format(x)).length))+displayUnit(unit).length;
  const ticks=end?ruler(end)+(zoom?ruler(zoom):''):'';
  const toggle=zoom?`<label class="bar-zoom"><input type="checkbox">放大到 0–${zoom}%</label>`:'';
  const factor=zoom?`;--zoom-factor:${100/zoom}`:'';
  return `<div${end?' class="percent-bars"':''} style="--w:${width}ch${factor}">${rows.map(([name,x],i)=>{
    const color=chartColor(chart,i)||(x<0?'var(--coral)':'var(--mint)');
    const span=zoom?`calc(${x}% * var(--magnify,1))`:`${Math.abs(x)*scale}%`;
    const mark=end&&x>0&&x<.5?' class="small-positive"':'';
    return `<div class="bar-row">
      <span>${rowHTML(inlineCards(name+(chart.rowUnit??'')),chart.links?.[i])}</span>
      <strong title="${x}${displayUnit(unit)}">${x>0&&min<0?'+':''}${format(x)}${displayUnit(unit)}</strong>
      <span class="track" aria-hidden="true"><i style="left:${-min*scale}%"></i>
      <b${mark} style="left:${(Math.min(x,0)-min)*scale}%;width:${span};background:${color}"></b>${i===rows.length-1?ticks:''}</span>
    </div>`;
  }).join('')}</div>${toggle}`;
}


export function figure(lesson,chart){
  const long=chart.rows.length>7;
  let visual;
  if(chart.splits)visual=splitWindow(chart.splits);
  else if(chart.folds)visual=foldWindow(chart.folds,chart.foldHand,chart.foldSeat,chart.foldOpener);
  else if(long&&(lesson.sourceId??lesson.id)==='sb-ace-five')visual=blinds(chart);
  else if(long&&['position-depth','bubble-defend'].includes((lesson.sourceId??lesson.id)))visual=grid(lesson,chart);
  else if(long&&chart.rows.every(([x])=>/^\d+( 人)?$/.test(x)))visual=timeline(chart);
  else visual=bars(chart);
  return `<figure class="chart"><figcaption>${inlineCards(chart.label)}</figcaption>${visual}<p class="chart-note">${inlineCards(chart.insight)}</p></figure>`;
}
