import {share} from './share.js';
import tables from './icm.json' with {type:'json'};
import {seats,selectControl} from './pair-grid.js';
import {strategyPanel} from './strategy-panel.js';
import {pressureStyle} from './pressure-style.js';

const shapes={SYMMETRIC:'等碼',ASYMMETRIC_NEAR:'非等碼 · 相近',ASYMMETRIC_FAR:'非等碼 · 分散',ASYMMETRIC_BIGSTACK:'非等碼 · 大碼領先'};
const tracks={equal:'八人等碼',near:'非等碼 · 相近',far:'非等碼 · 分散'};
const hasLines=t=>!!Object.keys(t.lines||{}).length;
const mean=t=>+(t.stacks.reduce((a,b)=>a+b,0)/8).toFixed(2);
const labels={bf:'Bubble factor',rp:'Risk premium'};
const fmt=(x,metric)=>x==null?'—':metric==='rp'?(x*100).toFixed(1):x.toFixed(2);
const stage=t=>t.stage==='FT'?'決賽桌':t.remaining<32?'最後 '+t.remaining+' 人':(100*t.remaining/t.field)+'%';

export function pair(t,h,v){
  const k=h*8+v;
  return {bf:t.bf?.[k]??null,rp:t.rp?.[k]??null};
}

export function trajectory(rows,anchor){
  return rows.filter(t=>t.field===1000 && t.track===anchor.track &&
    t.stacks.every((d,i)=>d===anchor.stacks[i])).sort((a,b)=>b.remaining-a.remaining);
}

export function finalTables(rows,field,shape,examples){
  return rows.filter(t=>t.stage==='FT'&&t.field===field&&(shape==='all'||shape===t.shape)&&
    (!examples||hasLines(t))).sort((a,b)=>mean(a)-mean(b));
}

function timeline(t,h,v,metric){
  const list=trajectory(tables,t);
  const values=list.map(x=>pair(x,h,v)[metric]);
  const max=Math.max(.001,...values.filter(Number.isFinite));
  const bars=list.map((x,i)=>{
    const value=values[i];
    return `<button data-step="${x.id}" aria-pressed="${x.id===t.id}" class="${x.stage.startsWith('BUBBLE')?'bubble':''}">
      <strong>${stage(x)}</strong><span>${x.remaining} 人</span>
      <i><b style="--rise:${100*value/max}%"></b></i><em>${fmt(value,metric)}</em></button>`;
  });
  const a=list.find(x=>x.remaining===180),b=list.find(x=>x.remaining===152);
  const before=a&&pair(a,h,v).rp,after=b&&pair(b,h,v).rp;
  const note=Number.isFinite(before)&&Number.isFinite(after)?
    `剩 180 人到 152 人，${seats[h]} 對 ${seats[v]} 的 RP 從 ${fmt(before,'rp')} 變成 ${fmt(after,'rp')} 個百分點。再點剩 100 人，看進錢圈之後，這個變化還在嗎？`:'這組對位缺少泡沫期資料，先看有數字的階段。';
  return `<h3>${seats[h]} 對 ${seats[v]}　·　${labels[metric]}${metric==='rp'?'（百分點）':''}</h3>
    <div class="phase-river">${bars.join('')}</div>
    <small>按階段切換。色條從零起算，橘色是三個泡沫樣本。每格代表一個解，間距不代表淘汰人數。</small>
    <p>${note} 桌上八家籌碼固定，其他桌的籌碼和獎金結構仍可能不同。</p>`;
}

function matrix(t,h,v,metric){
  const vals=t[metric]||[];
  const numbers=vals.filter(Number.isFinite);
  const hi=Math.max(...numbers),lo=Math.min(...numbers);
  const rows=seats.map((a,i)=>{
    const cells=seats.map((b,j)=>{
      if(i===j)return '<td>·</td>';
      const n=vals[i*8+j];
      const r=(n-lo)/(hi-lo||1);
      const tint=n==null?'transparent':`hsl(${201-r*188} 45% ${18+19*r}%)`;
      return `<td><button data-vs="${i}-${j}" aria-label="${a} 對 ${b} ${labels[metric]} ${fmt(n,metric)}" style="background:${tint}" aria-pressed="${i===h&&j===v}">${fmt(n,metric)}</button></td>`;
    });
    return `<tr><th scope="row">${a}</th>${cells.join('')}</tr>`;
  });
  return `<div><h3>列看自己，欄看對手</h3>
    <table class="risk-map"><thead><tr><th>${metric.toUpperCase()}</th>${seats.map(a=>`<th scope="col">${a}</th>`).join('')}</tr></thead>
    <tbody>${rows.join('')}</tbody></table>
    <small>點任一格換對位。${metric==='rp'?'RP 單位是百分點。':'BF 顯示倍數。'}暖色表示在這一桌相對較高。— 代表缺資料。${numbers.length} / 56 組有值。</small>${spotlight(t,h)}</div>`;
}

export function rivals(t,h){
  return seats.map((_,j)=>j).filter(j=>j!==h&&Number.isFinite(pair(t,h,j).rp))
    .sort((a,b)=>pair(t,h,b).rp-pair(t,h,a).rp);
}

function spotlight(t,h){
  const sorted=rivals(t,h);
  if(sorted.length<2)return '';
  const strongest=sorted[0],weakest=sorted.at(-1);
  const gap=pair(t,h,strongest).rp-pair(t,h,weakest).rp;
  if(gap<.001)return '<p>不同對手帶來的 RP 差距不到 0.1 個百分點。若防守策略差很多，先比較各位置的開池範圍和尺寸。</p>';
  const jump=j=>`<button class="secondary" data-vs="${h}-${j}">${seats[j]} · ${t.stacks[j]}bb</button>`;
  const deepest=Math.max(...sorted.map(j=>t.stacks[j]));
  const counter=sorted.filter(j=>t.stacks[j]===deepest).every(j=>pair(t,h,strongest).rp-pair(t,h,j).rp>=.001);
  return `<p>固定 ${seats[h]} 的位置，逐一比較其餘 ${sorted.length} 家，最高和最低的 RP 相差 ${fmt(gap,'rp')} 個百分點。${counter?'這桌造成最高風險溢價的對手，籌碼比最大碼少。比較兩組對位，看看輸掉底池各剩多少籌碼，贏下底池又能增加多少獎金期望。':''}</p>
    最高 ${jump(strongest)}　最低 ${jump(weakest)}`;
}

function duel(t,h,v){
  const forward=pair(t,h,v),back=pair(t,v,h);
  const a=t.stacks[h],b=t.stacks[v];
  const short=Math.min(...t.stacks.filter((_,i)=>i!==h&&i!==v));
  const risk=a===b?'兩家等碼，輸的人出局。':a>b?
    `${seats[h]} 可以淘汰 ${seats[v]}，輸了仍剩約 ${+(a-b).toFixed(2)}bb。`:
    `${seats[h]} 輸了就出局，${seats[v]} 輸了仍剩約 ${+(b-a).toFixed(2)}bb。`;
  const sides=[forward,back].map((p,i)=>`<div><b>${seats[i?v:h]} → ${seats[i?h:v]}</b>
    <strong>${fmt(p.rp,'rp')}</strong><small>RP 百分點</small><span>BF ${fmt(p.bf,'bf')}</span></div>`);
  return `<aside class="risk-card"><div class="eyebrow">${seats[h]} ${a}bb　×　${seats[v]} ${b}bb</div>
    <div class="risk-both">${sides.join('')}</div>
    <p>先不計盲注和死錢。${risk}另外六家最短還有 ${short}bb。${short<Math.min(a,b)?'若短碼先出局，其他人即使沒有參與這手牌，也可能因此多拿一階獎金。':'再把最短碼移到別的位置，誰的出局風險改變了？'}</p>
    <button class="secondary" data-reverse>交換視角 ⇄</button> <a href="#icm-price">看三人算例 →</a></aside>`;
}

function selector(t,state,final){
  if(!final)return selectControl({track:t.track},'track','固定籌碼分布',tracks);
  const rows=finalTables(tables,t.field,state.shape,state.examples);
  const opts=Object.fromEntries(rows.map(x=>[x.id,`${hasLines(x)?'◆ ':''}均 ${mean(x)}bb　${x.stacks.join(' / ')}`]));
  const shapeOptions=Object.fromEntries(Object.entries(shapes).filter(([k])=>finalTables(tables,t.field,k,state.examples).length));
  return `${selectControl(t,'field','參賽人數',{1000:'1,000 人',200:'200 人'})}
    ${selectControl(state,'shape','分布',{all:'全部',...shapeOptions})}
    ${selectControl(t,'id',`${rows.length} 組 · ◆ 附翻前節點`,opts)}
    ${finalTables(tables,t.field,'all',true).length?`<label class="risk-check"><input type="checkbox" data-examples ${state.examples?'checked':''}> 只看附策略</label>`:''}`;
}

function lesson(final){
  return `<div class="eyebrow">${final?'FINAL TABLE':'ROAD TO THE BUBBLE'}　/　8 MAX　·　ICM</div>
    <h1>${final?'同樣剩 20bb，面對誰的全下需要更高勝率？':'越接近泡沫，哪些位置需要收緊跟注範圍？'}</h1>
    <p>${final?'桌上還有人只剩 10bb。拿 20bb 跟大碼打光，輸了就比短碼更早出局。改成跟這家 10bb 打光，輸了還有一半籌碼。點選兩個位置，對照雙方各自承擔的風險。':'固定八個位置的籌碼，從千人賽剩 750 人一路比較到決賽桌。先選 180、160、152 人這三個階段，觀察誰的風險溢價變化最大，再對照下方的開池和防守範圍。'}</p>
    <details open><summary>先看懂這兩個數字</summary>
      <p>ICM 用各家籌碼估算獎金期望。Bubble factor（BF）衡量兩家打光時，輸掉的獎金期望相對贏到的有幾倍。Risk premium（RP）表示與 ChipEV 相比，打光所需勝率多了幾個百分點。</p>
      <p>假設等額對賭、沒有死錢，輸了損失 2，贏了只多 1，BF 就是 2。打平要贏 2 ÷ 3，約 66.7%，比 50% 多 16.7 個百分點。實際底池有盲注，還可能有人沒說話。下圖是 Wizard 對整桌配置給的參考值，不能直接加在每個跟注的底池賠率上。</p>
    </details>`;
}

function pressurePath(t,h,v,metric,final){
  const suffix=metric==='bf'?'/bf':'';
  const timeline=t.stage==='FT'&&!final&&t.track?'/timeline':'';
  return ['pressure',t.id,h,v].join('/')+suffix+timeline;
}

export function pressurePreset(parts){
  if(!Array.isArray(parts)||!parts.every(p=>typeof p==='string'))return null;
  const [kind,id,h,v,metric]=parts;
  if(kind!=='pressure'||h===v||![h,v].every(x=>/^[0-7]$/.test(x)))return null;
  const t=tables.find(t=>t.id===id);
  if(!t)return null;
  const final=t.stage==='FT'&&parts.at(-1)!=='timeline';
  const pressureMetric=metric==='bf'?'bf':'rp';
  if(pressurePath(t,h,v,pressureMetric,final)!==parts.join('/'))return null;
  return {id,hero:+h,villain:+v,final,pressureMetric};
}

export function explore(el,final,preset){
  const pool=tables.filter(t=>t.field===1000&&t.track);
  let t=preset?.id?tables.find(x=>x.id===preset.id):preset?pool.find(x=>x.track===preset.track&&x.remaining===preset.remaining):pool.find(x=>final?x.stage==='FT'&&x.track==='far':x.remaining===152&&x.track==='near');
  if(!t){el.textContent='尚未收錄這個階段的完整配置。';return;}
  const strategy={spot:preset?.spot,hand:preset?.hand,metric:preset?.metric};
  const state={hero:Number(preset?.hero??5),villain:Number(preset?.villain??7),metric:preset?.pressureMetric??'rp',examples:false,shape:'all'};
  function paint(){
    const {hero:h,villain:v,metric}=state;
    const heights=t.stacks.map((s,i)=>`<button data-seat="${i}" aria-pressed="${h===i}" class="${v===i?'rival':''}">
      <b>${s}</b><i style="height:${s/Math.max(...t.stacks)*75}px"></i>${seats[i]}</button>`);
    const seatOptions=Object.fromEntries(seats.map((p,i)=>[i,p]));
    el.innerHTML=`<style>${pressureStyle}</style><section class="atlas pressure">
      ${lesson(final)}
      <div class="filters controls">
        ${selector(t,state,final)}
        ${selectControl(state,'hero','觀察位置',seatOptions)}
        ${selectControl(state,'villain','對手',seatOptions)}
        ${selectControl(state,'metric','顯示',labels)}
      </div>
      <div class="eyebrow">${shapes[t.shape]}　/　均 ${mean(t)}bb　/　${stage(t)}　·　剩 ${t.remaining} 人</div>
      ${share(pressurePath(t,h,v,metric,final))}
      <div class="chip-sky">${heights.join('')}</div>
      <small>點籌碼切換觀察位置。薄荷色代表選定的位置，橘色代表對手。單位為 bb，已扣 ante。</small>
      ${final?'':timeline(t,h,v,metric)}
      <div class="risk-pair">${matrix(t,h,v,metric)}${duel(t,h,v)}</div>
      <a class="secondary" href="${final?'#icm':'#final'}">${final?'固定碼量，看進錢圈前後':'換決賽桌的籌碼分布'} →</a></section>
      <div class="risk-strategy"></div>`;
    strategyPanel(el.querySelector('.risk-strategy'),t,h,v,final,strategy);
  }
  function setSeat(key,n){
    const other=key==='hero'?'villain':'hero';
    if(state[other]===n)state[other]=state[key];
    state[key]=n;
  }
  function refresh(src){
    const open=el.querySelector('details').open;
    paint();
    el.querySelector('details').open=open;
    el.querySelector(src)?.focus({preventScroll:true});
  }
  el.onclick=e=>{
    const b=e.target.closest('.pressure button');
    if(!b)return;
    const d=b.dataset;
    if(d.step)t=tables.find(x=>x.id===d.step);
    else if(d.seat) setSeat('hero',+d.seat);
    else if(d.vs)[state.hero,state.villain]=d.vs.split('-').map(Number);
    else if(b.hasAttribute('data-reverse'))[state.hero,state.villain]=[state.villain,state.hero];
    else return;
    const attr=Array.from(b.attributes).find(x=>x.name.startsWith('data-'));
    refresh(`[${attr.name}="${attr.value}"]`);
  };
  el.onchange=e=>{
    if(!e.target.closest('.pressure'))return;
    const k=e.target.dataset.filter,value=e.target.value;
    if(k==='hero'||k==='villain') setSeat(k,+value);
    else if(k==='metric')state.metric=value;
    else if(k==='id')t=tables.find(x=>x.id===value);
    else if(k==='track')t=pool.find(x=>x.track===value&&x.remaining===t.remaining);
    else{
      const field=k==='field'?+value:t.field;
      if(k==='shape')state.shape=value;
      if(e.target.hasAttribute('data-examples'))state.examples=e.target.checked;
      if(!finalTables(tables,field,'all',true).length)state.examples=false;
      if(!finalTables(tables,field,state.shape,state.examples).length)state.shape='all';
      const rows=finalTables(tables,field,state.shape,state.examples);
      t=rows.find(x=>x.stacks.join()===t.stacks.join())||rows.find(x=>x.track==='far')||rows[0];
    }
    refresh(k?`[data-filter="${k}"]`:'[data-examples]');
  };
  paint();
}

export function pressure(el,final){
  el.innerHTML=`<section class="atlas narrow">${lesson(final)}
    <div class="challenge"><h2>你有 20bb，左邊玩家有 10bb，右邊玩家有 40bb。分別和他們單挑全下，誰能淘汰你？</h2>
    <div class="choices"><button>10bb</button><button>40bb</button></div></div></section>`;
  el.querySelectorAll('.choices button').forEach((b,i)=>b.onclick=()=>{
    explore(el,final);
    el.querySelector('.pressure')?.insertAdjacentHTML('afterbegin',`<p>${i?'沒錯。':'再算一次。'}輸給 40bb 的對手就會出局，輸給 10bb 的對手還剩 10bb。要決定能不能接推，接著要比較獎金風險、底池賠率和對手的推牌範圍。</p>`);
  });
}
