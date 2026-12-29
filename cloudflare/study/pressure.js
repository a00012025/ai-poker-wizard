import {share} from './share.js';
import tables from './icm.json' with {type:'json'};
import {seats,selectControl} from './pair-grid.js';
import {strategyPanel,strategyTables,finalCoverage,matchedDecision,finalSeats} from './strategy-panel.js';
import {pressureStyle} from './pressure-style.js';
import {pair,rivals,exposure} from './pressure-pair.js';
import {mountRotation} from './seat-rotation.js';

export {pair,rivals};

const shapeName={SYMMETRIC:'對稱碼量',ASYMMETRIC_NEAR:'相近',ASYMMETRIC_FAR:'分散',ASYMMETRIC_BIGSTACK:'大碼領先'};
const shapes=Object.fromEntries(Object.entries(shapeName).map(([k,v])=>[k,k==='SYMMETRIC'?v:'非對稱碼量 · '+v]));
const tracks={equal:'8 人桌對稱碼量',near:shapes.ASYMMETRIC_NEAR,far:shapes.ASYMMETRIC_FAR};
const hasLines=t=>!!Object.keys(t.lines||{}).length;
const comparisons=['open','replies','fields'];
const mean=t=>+(t.stacks.reduce((a,b)=>a+b,0)/8).toFixed(2);
const labels={rp:'風險溢價 RP',bf:'泡泡係數 BF'};
const unit=metric=>metric==='rp'?'%':'倍';
const fmt=(x,metric)=>!Number.isFinite(x)?'—':metric==='rp'?(x*100).toFixed(1):x.toFixed(2);
const unitLabel=metric=>labels[metric]+'（'+unit(metric)+'）';
const stage=t=>t.stage==='FT'?'決賽桌':t.remaining<32?'最後 '+t.remaining+' 人':'剩 '+t.remaining+' 人 · '+(100*t.remaining/t.field)+'%';

export function trajectory(rows,anchor){
  if(!anchor.track)return [];
  return rows.filter(t=>t.field===1000 && t.track===anchor.track &&
    t.stacks.every((d,i)=>d===anchor.stacks[i])).sort((a,b)=>b.remaining-a.remaining);
}

export function finalTables(rows,field,shape,coverage){
  return rows.filter(t=>t.stage==='FT'&&t.remaining===8&&t.field===field&&(shape==='all'||shape===t.shape)&&
    (!coverage||coverage==='all'||(comparisons.includes(coverage)?
      finalCoverage(t)[coverage]>0:hasLines(t)))).sort((a,b)=>mean(a)-mean(b));
}

function change(h,v,metric,list){
  const read=n=>list.find(x=>x.remaining===n);
  const sample=n=>read(n)&&pair(read(n),h,v)[metric];
  const from=sample(180),to=sample(152);
  if(!Number.isFinite(from)||!Number.isFinite(to))return '這組對位缺少泡沫期資料。';
  const a=fmt(from,metric),b=fmt(to,metric);
  const movement=a===b?'兩次都約為 '+a:'從 '+a+(to>from?' 升到 ':' 降到 ')+b;
  return `從剩 180 人到 152 人，${seats[h]} 對 ${seats[v]} 的 ${metric.toUpperCase()} ${movement} ${unit(metric)}。`;
}

// Use equal space for each sampled tournament stage. Only connect adjacent data.
export function timeline(t,h,v,metric){
  const list=trajectory(tables,t);
  const values=list.map(x=>pair(x,h,v)[metric]);
  const floor=metric==='bf'?1:0;
  const scale=Math.max(.001,...values.filter(Number.isFinite).map(n=>n-floor));
  const points=values.map((n,i)=>Number.isFinite(n)?[i*100+50,93-86*(n-floor)/scale]:null);
  const path=points.map((p,i)=>p?(points[i-1]?'L':'M')+p.join(','):'').join(' ');
  const steps=list.map((x,i)=>{
    const label=fmt(values[i],metric);
    const pos=points[i]?.[1];
    return `<button data-step="${x.id}" aria-pressed="${x.id===t.id}" class="${x.stage.startsWith('BUBBLE')?'bubble':''}"
      aria-label="${stage(x)}，${labels[metric]} ${label} ${unit(metric)}" style="--y:${pos??50}%">
      <span class="phase-point${pos==null?' missing':''}"><em>${label}</em></span>
      <span class="phase-label">${x.remaining}</span></button>`;
  });
  return `<section class="risk-trend">
    <h3>${seats[h]} 對 ${seats[v]} 的 ${metric.toUpperCase()} 怎麼變？</h3>
    <div class="phase-legend"><span>點選剩餘人數</span><span>接近泡沫</span></div>
    <div class="phase-river">
      <svg aria-hidden="true" viewBox="0 0 ${points.length*100} 100" preserveAspectRatio="none">
        <path d="${path}" fill="none" stroke="currentColor" stroke-width="2.5" vector-effect="non-scaling-stroke"/>
      </svg>${steps.join('')}
    </div>
    <p>${change(h,v,metric,list)}</p>
    <small>每個點代表一個賽程樣本。八家籌碼固定，其他桌的籌碼和剩餘獎金分布仍會變動。</small>
  </section>`;
}

function matrix(t,h,v,metric){
  const vals=t[metric]||[];
  const numbers=vals.filter(Number.isFinite);
  const hi=Math.max(...numbers),lo=Math.min(...numbers);
  const heading=p=>p==='UTG+1'?'UTG<sup>+1</sup>':p;
  const rows=seats.map((a,i)=>{
    const cells=seats.map((b,j)=>{
      const n=vals[i*8+j];
      if(i===j||!Number.isFinite(n))return '<td>—</td>';
      const r=(n-lo)/(hi-lo||1);
      const tone=Math.round(4*r);
      return `<td><button data-vs="${i}-${j}" data-tone="${tone}" aria-label="${a} 對 ${b}，${labels[metric]} ${fmt(n,metric)} ${unit(metric)}" aria-pressed="${i===h&&j===v}">${fmt(n,metric)}</button></td>`;
    });
    return `<tr><th scope="row">${heading(a)}</th>${cells.join('')}</tr>`;
  });
  return `<details class="risk-extra" data-panel="map"><summary>全桌對照 · ${numbers.length} 組對位</summary>
    <small>左邊找自己，上方找對手。藍色越亮，這一桌的 ${metric.toUpperCase()} 越高。點格子切換對位。</small>
    <table class="risk-map" aria-label="${unitLabel(metric)}"><thead><tr><th>${metric.toUpperCase()}</th>${seats.map(a=>`<th scope="col">${heading(a)}</th>`).join('')}</tr></thead>
    <tbody>${rows.join('')}</tbody></table></details>`;
}

function opponents(t,h,v,metric){
  const sorted=rivals(t,h,metric);
  if(!sorted.length)return '<p>沒有這個位置的對位數據。</p>';
  const value=i=>pair(t,h,i)[metric];
  const max=value(sorted[0]),min=value(sorted.at(-1));
  const same=fmt(max,metric)===fmt(min,metric);
  const highest=sorted.filter(i=>fmt(value(i),metric)===fmt(max,metric));
  const deepest=Math.max(...sorted.map(j=>t.stacks[j]));
  const counter=highest.every(i=>t.stacks[i]<deepest);
  const note=same?'換了對手，這項數值幾乎不變。接下來比較各位置的開池範圍和尺寸。':
    counter?'這桌讓你最有壓力的對手，籌碼比最大碼少。點選對手，比較各自打光後剩多少籌碼。':
    '點選另一家，看看輸了底池還剩多少籌碼。';
  return `<section class="risk-rivals"><h3>固定 ${seats[h]}，換一個對手</h3>
    <small>${unitLabel(metric)} · 由高到低</small>
    <div class="risk-ranking">${sorted.map(j=>`<button data-rival="${j}" aria-pressed="${j===v}">
      <b>${seats[j]}</b><span>${t.stacks[j]}bb</span>
      <i><i style="width:${100*value(j)/(max||1)}%"></i></i>
      <strong>${fmt(value(j),metric)}</strong></button>`).join('')}</div><small>${note}</small></section>`;
}

function duel(t,state){
  const {hero:h,villain:v,metric}=state;
  const a=t.stacks[h],b=t.stacks[v];
  const short=Math.min(...t.stacks.filter((_,i)=>i!==h&&i!==v));
  const seatOptions=Object.fromEntries(seats.map((p,i)=>[i,p+' '+t.stacks[i]+'bb']));
  const sides=[h,v].map((i,k)=>{
    const j=k?h:v;
    const p=pair(t,i,j)[metric];
    return `<div class="risk-side">${selectControl(state,k?'villain':'hero',k?'對手':'觀察位置',seatOptions)}
      <div class="risk-reading"><b>${seats[i]} 對 ${seats[j]}</b>
        <strong>${fmt(p,metric)}</strong><small>${unit(metric)}</small></div></div>`;
  });
  return `<section class="risk-card">
    <h3>${metric==='rp'?'打光時，比 Chip EV 多需要多少勝率？':'輸掉的獎金 EV 是贏到的幾倍？'}</h3>
    <div class="risk-both">${sides[0]}<button type="button" data-reverse aria-label="交換視角" title="交換視角">⇄</button>${sides[1]}</div>
    <p>${exposure(t,h,v)}其他六家裡，最短的有 ${short}bb。</p>
    <small>先忽略盲注和死錢。${short<Math.min(a,b)?'若這家短碼先出局，兩人都有機會多拿一階獎金。':''}</small>
    </section>`;
}

function selector(t,state,final){
  if(!final){
    const sameStage=tables.filter(x=>x.stage===t.stage&&x.field===t.field&&x.remaining===t.remaining);
    if(t.stage!=='FT'&&sameStage.some(x=>!x.track)){
      const choices=sameStage.sort((a,b)=>mean(a)-mean(b)||a.shape.localeCompare(b.shape))
        .map(x=>[x.id,`均 ${mean(x)}bb · ${shapeName[x.shape]} · ${x.stacks.slice(-3).join('/')}`]);
      return selectControl(t,'id','籌碼分布（BTN／SB／BB）',Object.fromEntries(choices));
    }
    return selectControl(t,'track','籌碼分布',tracks);
  }
  const rows=finalTables(tables,t.field,state.shape,state.coverage);
  const opts=Object.fromEntries(rows.map((x,i)=>{
    const {openings,replies,fields}=finalCoverage(x);
    const hint=state.coverage==='fields'?' · 跨場次 '+fields:replies?' · 同價 '+replies:
      openings?' · 開池 '+openings:hasLines(x)?' · 附策略':'';
    return [x.id,`${i+1} · 均 ${mean(x)}bb · ${Math.min(...x.stacks)}–${Math.max(...x.stacks)}bb${hint}`];
  }));
  const shapeOptions=Object.fromEntries(Object.entries(shapes).filter(([k])=>finalTables(tables,t.field,k,state.coverage).length));
  const coverage=Object.fromEntries(Object.entries({all:'全部配置',lines:'附翻前策略',open:'開池與 Chip EV',replies:'同價防守',fields:'200 人與千人'})
    .filter(([k])=>finalTables(tables,t.field,'all',k).length));
  return `${selectControl(t,'field','參賽人數',{1000:'1,000 人',200:'200 人'})}
    ${selectControl(state,'shape','籌碼分布',{all:'全部',...shapeOptions})}
    ${selectControl(state,'coverage','資料範圍',coverage)}
    ${selectControl(t,'id',`決賽桌配置（${rows.length} 組）`,opts)}`;
}

function shortcut(t){
  if(!hasLines(t))return '';
  const {openings,open,replies,fields}=finalCoverage(t);
  const entries=open===openings?open+' 席開池對照 Chip EV':openings+' 席開池'+(open?'，其中 '+open+' 席對照 Chip EV':'');
  const items=[openings&&entries,replies&&replies+' 組同價防守',fields&&'200 人與千人賽'].filter(Boolean);
  return `<button class="ft-shortcut" type="button" data-compare-final>
    ${items.length?items.join(' · '):'查看這桌的翻前策略'} ↓</button>`;
}

function lesson(final,t){
  const title=final?'決賽桌的全下壓力':t.track?'從泡沫期到決賽桌':'泡沫期的全下壓力';
  return `<div class="eyebrow">ICM　／　${final?'8 人桌':'千人賽'}</div><h1>${title}</h1>`;
}

function explanation(){
  return `<details class="risk-extra" data-panel="guide"><summary>怎麼讀風險溢價和泡泡係數？</summary>
    <p>ICM 用各家籌碼估算獎金 EV。泡泡係數（Bubble factor，BF）是打光輸掉的獎金 EV 除以贏到的獎金 EV。風險溢價（Risk premium，RP）是跟 Chip EV 相比，打平所需勝率的差額。</p>
    <p>假設等額對賭、沒有死錢，輸了損失 2，贏了只多 1，BF 就是 2。打平要贏 2 ÷ 3，約 66.7%，比 50% 多 16.7%。實際底池有盲注，也可能還有人沒表態，不能直接把 RP 加到每一次跟注的底池賠率上。</p>
    <a href="#icm-price">看三人算例 →</a></details>`;
}

export function pressurePath(t,h,v,metric,final){
  const suffix=metric==='bf'?'/bf':'';
  const timeline=t.stage==='FT'&&!final&&t.track?'/timeline':'';
  return ['pressure',t.id,h,v].join('/')+suffix+timeline;
}

// A standalone bubble table has no trajectory. A stale id must never
// silently select one of the standard 30bb arrangements at that stage.
export function pressureTable({id,track,remaining}){
  const rows=strategyTables();
  if(id!==undefined)return rows.find(t=>t.id===id);
  if(track)return rows.find(t=>t.field===1000&&t.track===track&&t.remaining===remaining);
}

export function pressurePreset(parts){
  if(!Array.isArray(parts)||!parts.every(p=>typeof p==='string'))return null;
  const [kind,id,h,v,metric]=parts;
  if(kind!=='pressure'||h===v||![h,v].every(x=>/^[0-7]$/.test(x)))return null;
  const t=pressureTable({id});
  if(!t)return null;
  const final=t.stage==='FT'&&parts.at(-1)!=='timeline';
  const pressureMetric=metric==='bf'?'bf':'rp';
  if(pressurePath(t,h,v,pressureMetric,final)!==parts.join('/'))return null;
  return {id,hero:+h,villain:+v,final,pressureMetric};
}

function board(t,final,state){
  const {hero:h,villain:v,metric}=state;
  const largest=Math.max(...t.stacks);
  const heights=t.stacks.map((s,i)=>`<button data-seat="${i}" aria-pressed="${h===i}" class="${v===i?'rival':''}"
      aria-label="觀察 ${seats[i]} ${s}bb"><span>${seats[i]}</span><b>${s}</b><i style="--stack:${s/largest*100}%"></i></button>`);
  const opponentView=opponents(t,h,v,metric);
  return `<style>${pressureStyle}</style><section class="pressure">
    ${lesson(final,t)}
    <div class="risk-controls ${final?'final':''}">${selector(t,state,final)}
      ${selectControl(state,'metric','比較指標',labels)}
    </div>
    <div class="risk-stage"><strong>${final?shapes[t.shape]:stage(t)}</strong><span>點籌碼換位置 · 單位 bb</span></div>
    <div class="chip-sky">${heights.join('')}</div>
    ${final?shortcut(t):''}
    <div class="risk-pair">${duel(t,state)}${final||!t.track?opponentView:timeline(t,h,v,metric)}</div>
    ${final||!t.track?'':`<details class="risk-extra" data-panel="rivals"><summary>比較 ${seats[h]} 面對七家的壓力</summary>${opponentView}</details>`}
    ${matrix(t,h,v,metric)}${explanation()}
    <div class="risk-links">${share(pressurePath(t,h,v,metric,final))}
    <a href="${final?'#icm':'#final'}">${final?'比較泡沫前後':'探索決賽桌配置'} →</a></div>
    </section><div class="risk-rotation"></div><div class="risk-strategy"></div>`;
}

export function explore(el,final,preset){
  let t=pressureTable(preset??(final?{track:'far',remaining:8}:{track:'near',remaining:152}));
  if(!t){el.textContent='尚未收錄這個階段的完整配置。';return;}
  const strategy={spot:preset?.spot,hand:preset?.hand,metric:preset?.metric};
  const rotation={};
  const state={hero:Number(preset?.hero??5),villain:Number(preset?.villain??7),metric:preset?.pressureMetric??'rp',coverage:'all',shape:'all'};
  function paint(){
    el.innerHTML=board(t,final,state);
    if(final)mountRotation(el.querySelector('.risk-rotation'),t,state.hero,state.villain,state.metric,rotation);
    strategyPanel(el.querySelector('.risk-strategy'),t,state.hero,state.villain,final,strategy,spot=>{
      if(!final)return;
      const next=finalSeats(t,spot,state.villain);
      if(!next||next[0]===state.hero&&next[1]===state.villain)return;
      [state.hero,state.villain]=next;
      refresh('.risk-strategy [data-filter=spot]');
      return el.querySelector('.risk-strategy');
    });
  }
  function setSeat(key,n){
    const other=key==='hero'?'villain':'hero';
    if(state[other]===n)state[other]=state[key];
    state[key]=n;
  }
  function refresh(src){
    const open=[...el.querySelectorAll('.pressure [data-panel][open]')].map(d=>d.dataset.panel);
    paint();
    for(const d of el.querySelectorAll('.pressure [data-panel]'))d.open=open.includes(d.dataset.panel);
    el.querySelector(src)?.focus({preventScroll:true});
  }
  el.onclick=e=>{
    const b=e.target.closest('.pressure button');
    if(!b)return;
    const d=b.dataset;
    if(b.hasAttribute('data-compare-final')){
      const title=el.querySelector('.risk-strategy h2');
      title?.focus({preventScroll:true});
      title?.scrollIntoView({block:'start'});
      return;
    }
    if(d.step)t=tables.find(x=>x.id===d.step);
    else if(d.seat)setSeat('hero',+d.seat);
    else if(d.rival)setSeat('villain',+d.rival);
    else if(d.vs)[state.hero,state.villain]=d.vs.split('-').map(Number);
    else if(b.hasAttribute('data-reverse'))[state.hero,state.villain]=[state.villain,state.hero];
    else return;
    if(!d.step)strategy.spot=undefined;
    const attr=Array.from(b.attributes).find(x=>x.name.startsWith('data-'));
    refresh(`[${attr.name}="${attr.value}"]`);
  };
  el.onchange=e=>{
    if(!e.target.closest('.pressure'))return;
    const k=e.target.dataset.filter,value=e.target.value;
    if(k==='hero'||k==='villain'){
      setSeat(k,+value);
      strategy.spot=undefined;
    }
    else if(k==='metric')state.metric=value;
    else if(k==='id'){
      t=tables.find(x=>x.id===value);
      if(!final)strategy.spot=undefined;
    }
    else if(k==='track')t=pressureTable({track:value,remaining:t.remaining});
    else{
      const field=k==='field'?+value:t.field;
      if(k==='shape')state.shape=value;
      if(k==='coverage'){
        state.coverage=value;
        strategy['opening-fields']=value==='fields';
      }
      if(!finalTables(tables,field,'all',state.coverage).length)state.coverage='all';
      if(!finalTables(tables,field,state.shape,state.coverage).length)state.shape='all';
      const rows=finalTables(tables,field,state.shape,state.coverage);
      t=rows.find(x=>x.stacks.join()===t.stacks.join())||rows.find(x=>x.track==='far')||rows[0];
    }
    if(final&&['field','id','shape','coverage'].includes(k)&&comparisons.includes(state.coverage)){
      const spot=matchedDecision(t,state.hero,state.villain,state.coverage,strategy.spot);
      const next=finalSeats(t,spot,state.villain);
      if(next){
        strategy.spot=spot;
        [state.hero,state.villain]=next;
      }
    }
    refresh(`[data-filter="${k}"]`);
  };
  paint();
}
