import tables from './icm.json' with {type:'json'};
import {seats} from './pair-grid.js';
import {pair,rivals} from './pressure-pair.js';
import {rotationStyle} from './seat-rotation-style.js';

const regular=t=>t?.stage==='FT'&&t.remaining===seats.length&&
  (!t.mode||t.mode==='ICM')&&(!t.gametype||t.gametype==='MTTGeneral_ICM8m'+t.field+'PTFT')&&
  t.stacks?.length===seats.length&&t.stacks.every(n=>Number.isFinite(n)&&n>0);
const distribution=t=>[...t.stacks].sort((a,b)=>a-b).join('/');
const matching=(t,n)=>t.stacks.flatMap((s,i)=>s===n?[i]:[]);

function view(t,h,v,metric){
  const later=rivals(t,h,metric).filter(i=>i>h);
  // A missing entry could be the largest. Never rank an incomplete group.
  const leaders=later.length===seats.length-1-h?
    later.filter(i=>pair(t,h,i)[metric]===pair(t,h,later[0])[metric]):null;
  return {t,h,v,live:v>h,leaders,...pair(t,h,v)};
}

export function arrangedTables(rows,t,h){
  if(!regular(t))return [];
  const key=distribution(t);
  // Prefer a comparison that lets the reader keep the same stack in the same seat.
  const score=u=>(u.stacks[h]===t.stacks[h]?seats.length:0)+
    u.stacks.filter((s,i)=>s===t.stacks[i]).length;
  return rows.filter(u=>regular(u)&&u.field===t.field&&u.shape===t.shape&&u.id!==t.id&&
    key===distribution(u)&&u.stacks.some((s,i)=>s!==t.stacks[i]))
    .sort((a,b)=>score(b)-score(a));
}

export function seatRotations(rows,t,h,v,metric='rp'){
  if(!regular(t)||h===v||![h,v].every(i=>Number.isInteger(i)&&seats[i])||
    !['rp','bf'].includes(metric))return [];
  const current=view(t,h,v,metric);
  return arrangedTables(rows,t,h).map(u=>({
      current,position:view(u,h,v,metric),
      tracked:matching(u,t.stacks[h]).flatMap(i=>matching(u,t.stacks[v])
        .filter(j=>i!==j).map(j=>view(u,i,j,metric)))
    }));
}

const situation='假設翻前輪到你時，前面的人都已經棄牌。先找身後還能反擊的人，再看兩人打光的代價。';
const ambiguity='有多家籌碼相同，無法辨認原來的玩家。以下按座位分開比較。';
const name=(o,i)=>seats[i]+' '+o.t.stacks[i]+'bb';
const duel=o=>name(o,o.h)+' → '+name(o,o.v);
const link=(o,metric)=>'/study/pressure/'+[o.t.id,o.h,o.v].join('/')+(metric==='bf'?'/bf':'');
const number=(n,metric,precision)=>Number.isFinite(n)?
  (n*(metric==='rp'?100:1)).toFixed(precision):'—';

function coverage({t,h,v,live}){
  if(t.stacks[h]===t.stacks[v])return '兩人的碼量相同';
  if(!live)return t.stacks[h]>t.stacks[v]?'你的籌碼較多':'他的籌碼較多';
  return t.stacks[h]>t.stacks[v]?'你能淘汰他':'他能淘汰你';
}

function status(o){
  return seats[o.v]+(o.live?' 還能反擊':' 已蓋牌');
}

function threat(o){
  if(!o.leaders)return '後手資料不足，無法比較壓力';
  if(!o.leaders.length)return '棄牌到 BB，直接收盲';
  return '身後壓力最大的是 '+o.leaders.map(i=>name(o,i)).join('、');
}

function lesson(a,b,tracking,metric){
  if(!a.leaders?.length||!b.leaders?.length){
    if(!a.leaders||!b.leaders)return '有對位缺少數據，先比較誰在身後、誰能淘汰你。';
    return '棄牌到 BB，這手已經結束。要練習大盲防守，得先指定誰開池、開多少。';
  }
  const same=tracking&&a[metric]!=null&&a[metric]===b[metric];
  const lead=same?'兩人打光的 '+metric.toUpperCase()+' 不變。':'';
  if(a.live!==b.live){
    if(b.live)return lead+'原桌的 '+name(a,a.v)+' 已經蓋牌。換座後，'+name(b,b.v)+' 還在等你行動。估算開池能直接拿下底池的機會時，要多考慮這一家。';
    return lead+'換座後，'+name(b,b.v)+' 已蓋牌。考慮開池時，先看 '+name(b,b.leaders[0])+' 會多常蓋牌，再想好遇到回擊時哪些牌能繼續。';
  }
  if(!b.live)return lead+'兩桌的對手都在你之前蓋牌。他的籌碼仍會影響名次的價值，但你開池後，他已經不能再加注。';
  const [i]=b.leaders;
  const from=matching(a.t,b.t.stacks[i]);
  if(from.length===1&&from[0]<a.h){
    const pressure=b.t.stacks[i]>=b.t.stacks[b.h]?'你若跟他打光，輸了就出局。':'即使輸給他，你還有籌碼能留在場上。';
    return lead+name(a,from[0])+' 在原桌已蓋牌，'+(from[0]===i?'現在排在你身後，':'換到 '+seats[i]+' 後')+'還能反擊。'+pressure;
  }
  const count=o=>o.t.stacks.filter((s,i)=>i>o.h&&s>=o.t.stacks[o.h]).length;
  if(count(a)!==count(b))return lead+'身後能淘汰你的對手從 '+count(a)+' 家變成 '+count(b)+' 家。準備開池前，先想好後面有人全下時，哪些牌能跟注。';
  if(!b.leaders.includes(b.v))return lead+'換座後 '+seats[b.v]+' 還能反擊，打光代價最高的卻是對上 '+seats[i]+'。選擇開池手牌時，兩家都要考慮。';
  return lead+'換座後，'+seats[b.v]+' 就是身後打光代價最高的對手。拿到邊緣牌時，還要看他會用哪些牌繼續，才能判斷開池能不能獲利。';
}

function row(o,metric,label){
  return `| [${label}](https://ai-poker-wizard.app${link(o,metric)}) | ${duel(o)} | ${status(o)} | ${coverage(o)} | ${threat(o)} | ${number(o.bf,'bf',5)} | ${number(o.rp,'rp',4)} |`;
}

export function rotationText(t,h,v,metric='rp'){
  const choices=seatRotations(tables,t,h,v,metric);
  if(!choices.length)return '';
  const a=choices[0].current;
  const result=['## 換個座位，誰還能反擊？',situation+
    '只比較參賽人數與籌碼分布相同的一般賽決賽桌。已蓋牌者的 BF、RP 僅供假設打光時參考。'];
  choices.forEach(({position:b,tracked},idx)=>{
    result.push('### 對照桌 '+(idx+1)+' · '+seats[0]+' 到 BB 的籌碼（bb）依序為 '+b.t.stacks.join(' / '));
    if(tracked.length>1)result.push(ambiguity);
    result.push(['| 觀察方式 | 自己 → 對手 | 翻前順序 | 打光時 | 後面對手 | BF（倍） | RP（%） |',
      '| --- | --- | --- | --- | --- | --- | --- |',
      row(a,metric,'原桌'),row(b,metric,'固定位置'),...tracked.map(o=>row(o,metric,'跟著籌碼'))
    ].join('\n'));
    result.push('固定位置時，'+lesson(a,b,false,metric));
    if(tracked.length===1)result.push('跟著籌碼時，'+lesson(a,tracked[0],true,metric));
  });
  return result.join('\n\n');
}

function skyline(o){
  const high=Math.max(...o.t.stacks);
  const columns=seats.map((seat,i)=>{
    const role=i===o.h?'self':i===o.v?'opponent':'';
    const label=i===o.h?'輪到你':i<o.h?'已蓋牌':'尚未行動';
    return `<span class="${role}${i<o.h?' folded':''}" title="${name(o,i)} · ${label}">
      <i style="--height:${100*o.t.stacks[i]/high}%"></i>${i===1?'+1':seat}</span>`;
  });
  const description=seats.map((_,i)=>name(o,i)).join('、');
  return `<div class="rot-stacks" role="img" aria-label="翻前順序與籌碼依序為 ${description}。輪到 ${seats[o.h]}，前面各家都已蓋牌。">${columns.join('')}</div>`;
}

function panel(o,metric,first){
  const value=number(o[metric],metric,metric==='rp'?2:3);
  const unit=metric==='rp'?'%':'倍';
  return `<div class="rot-card">
    <div class="rot-top"><strong>${first?'原桌':'換座後'}</strong>
      <span>${o.live?'':'假設打光 '}${metric.toUpperCase()} <b>${value}</b> ${unit}</span>
    </div>
    <div class="rot-duel"><b>${name(o,o.h)}</b> → <b>${name(o,o.v)}</b></div>
    ${skyline(o)}
    <p>${status(o)} · ${coverage(o)}</p>
    <strong>${threat(o)}</strong>
  </div>`;
}

function selector(choices){
  if(choices.length===1)return '';
  const options=choices.map((_,i)=>`<option value="${i}"></option>`);
  return `<label class="rot-choose">對照桌<select data-table>${options.join('')}</select></label>`;
}

export function mountRotation(el,t,h,v,metric='rp',state={}){
  const key=[t.id,h,v].join('/');
  if(state.key!==key)Object.assign(state,{key,index:0,tracking:false,pair:null});
  const choices=seatRotations(tables,t,h,v,metric);
  if(!choices.length){el.innerHTML='';return;}
  const a=choices[0].current;
  el.innerHTML=`<style>${rotationStyle}</style>
    <section class="seat-rotation" aria-label="決賽桌換座比較">
      <h3>換個座位，誰還能反擊？</h3>
      <p>假設翻前輪到你時，前面的人都已經棄牌。劃斜線的位置已經蓋牌，先找出身後還能反擊的人。</p>
      <div class="rot-tools">
        <div role="group" aria-label="換座比較方式">
          <button type="button" data-mode="position">固定位置</button>
          <button type="button" data-mode="chips">跟著籌碼</button>
        </div>
        ${selector(choices)}
      </div>
      <div class="rot-options"></div>
      <div class="rot-result" aria-live="polite"></div>
    </section>`;
  const result=el.querySelector('.rot-result'),picker=el.querySelector('.rot-options');
  const modes=el.querySelectorAll('[data-mode]'),list=el.querySelector('[data-table]');
  if(list)list.value=String(state.index);
  function show(b){
    result.innerHTML=`<div class="rot-pair">${panel(a,metric,true)}${panel(b,metric,false)}</div>
      <p>${lesson(a,b,state.tracking,metric)}</p>
      <a href="${link(b,metric)}">看換座後的全桌壓力圖 →</a>`;
  }
  function draw(){
    const {tracking,index}=state;
    const {position,tracked}=choices[index];
    for(const button of modes)button.setAttribute('aria-pressed',String((button.dataset.mode==='chips')===tracking));
    if(list)choices.forEach((c,i)=>{
      const o=tracking?c.tracked[0]:c.position;
      const label=tracking&&c.tracked.length>1?'同碼，請指定位置':duel(o);
      list.options[i].textContent=(i+1)+' · '+label;
    });
    picker.innerHTML='';
    if(!tracking||tracked.length===1)return show(tracking?tracked[0]:position);
    result.innerHTML='';
    const options=tracked.map((o,i)=>`<option value="${i}">${duel(o)}</option>`);
    picker.innerHTML=`<p>${ambiguity}</p><label class="rot-choose">換座後
      <select><option value="" disabled selected>選擇兩家位置</option>${options.join('')}</select></label>`;
    const select=picker.querySelector('select');
    if(state.pair!==null){
      select.value=String(state.pair);
      show(tracked[state.pair]);
    }
    select.onchange=()=>{
      state.pair=Number(select.value);
      show(tracked[state.pair]);
    };
  }
  if(list)list.onchange=()=>{
    state.index=Number(list.value);
    state.pair=null;
    draw();
  };
  for(const button of modes)button.onclick=()=>{state.tracking=button.dataset.mode==='chips';draw();};
  draw();
}
