import {share} from './share.js';
import data from './equity.json' with {type:'json'};
import {preview} from './families.js';
import {prompt} from './pair-grid.js';
import {families} from './flops.js';
import {plot} from './particles.js';

const ranks='AKQJT98765432';
export function handClass([a,s,b,t]){
  return a===b?a+b:((ranks.indexOf(a)<ranks.indexOf(b)?a+b:b+a)+(s===t?'s':'o'));
}
const face=s=>s.replace(/[cdhs]/g,c=>({c:'♣',d:'♦',h:'♥',s:'♠'})[c]);
export function points(rows){
  const mass=rows.reduce((t,row)=>t+row[2],0);
  let sum=0;
  return rows.map(([combo,eq,w])=>{
    const x=(sum+w/2)/mass;
    sum+=w;
    return {x,eq,w,combo,key:handClass(combo),p:w/mass};
  });
}
export function distribution(list){
  const bins=Array(10).fill(0);
  for(const pt of list)bins[Math.min(9,Math.floor(pt.eq/10))]+=pt.p;
  return bins.map(n=>+n.toFixed(8));
}

const scenes=Object.entries(data);
const initial='c30-BTN-Ks7s2s';
const colors=['#65e6bc','#ffb577'];
const type=n=>['','','SRP','3bet','4bet'][1+n.line[0].split('-').filter(a=>a.startsWith('R')).length];
const label=n=>[n.depth+'bb',n.mode,Object.keys(n.players).join(' × '),type(n),face(n.board)].join(' · ');
const pct=n=>(n*100).toFixed(1)+'%';
function deal(series){
  return Object.entries(series.players).map(([pos,player],i)=>{
    const list=points(player.rows);
    const byClass={};for(const p of list)(byClass[p.key]??=[]).push(p);
    return {list,byClass,pos,equity:player.equity,color:colors[i],bins:distribution(list)};
  });
}
const classes=[...ranks].flatMap((a,i)=>[...ranks].map((b,j)=>i===j?a+b:i<j?a+b+'s':b+a+'o'));
function range(player,focus){
  const cells=[];
  for(const key of classes){
    const list=player.byClass[key]||[];
    const w=list.reduce((v,p)=>v+p.w,0);
    const eq=w?list.reduce((v,p)=>v+p.w*p.eq,0)/w:0;
    const opacity=w/(key.length===2?600:key.endsWith('s')?400:1200);
    const ink=w?`hsl(${215-eq*.54} 60% ${18+eq*.22}% / ${.3+opacity*.7})`:'#101b2a';
    const desc=w?eq.toFixed(1)+'% · '+(w/100).toFixed(2)+' 組':'未到達或無樣本';
    cells.push(`<button style="background:${ink}" data-rank="${key}" aria-pressed="${focus===key}" title="${key} · ${desc}" aria-label="${key} · ${desc}" ${w?'':'disabled'}>${key}</button>`);
  }
  return cells.join('');
}
function readout(players,focus,combo){
  return players.map(({pos,byClass,color})=>{
    const list=byClass[focus]||[];
    const mass=list.reduce((s,p)=>s+p.w,0);
    const mean=mass?list.reduce((s,p)=>s+p.w*p.eq,0)/mass:null;
    return `<div style="--side:${color}"><h3>${pos} · ${focus}　${mean==null?'—':mean.toFixed(1)+'%'}</h3>
      <small>${mass?'約 '+(mass/100).toFixed(2)+' 組 · 點花色定位':'這條線沒有足夠到達權重的樣本'}</small>
      <div class="combos">${list.map(p=>`<button data-combo="${p.combo}" aria-pressed="${p.combo===combo}" title="到達權重約 ${p.w}%">${face(p.combo)} <b>${p.eq}%</b></button>`).join('')}</div></div>`;
  }).join('');
}
function comparison(players,cut){
  return players.map(({list,pos,color,equity})=>{
    const tail=list.filter(p=>p.eq>=cut).reduce((s,p)=>s+p.p,0);
    return `<div style="--side:${color}"><span>${pos}　整體 <b>${equity}%</b></span>
      <div class="tail"><i style="width:${tail*100}%"></i></div>
      <span>≥ ${cut}% 的範圍　<b>${pct(tail)}</b></span></div>`;
  }).join('');
}
function controls(scene,id){
  const similar=scenes.filter(([,n])=>n.mode===scene.mode && n.depth===scene.depth &&
    n.line[0]===scene.line[0] && (n.board.length===6 || n.board.startsWith(scene.board.slice(0,6))));
  return `<select aria-label="對抗與牌面">${scenes.map(([k,n])=>`<option value="${k}" ${id===k?'selected':''}>${label(n)}</option>`).join('')}</select>
    <div class="board-tabs">${similar.map(([k,n])=>`<button data-scene="${k}" aria-pressed="${id===k}">${face(n.board)}</button>`).join('')}</div>`;
}

export function equityPath(id,key,cut,mode='curve',side='0',combo=''){
  if(!Object.hasOwn(data,id)||!classes.includes(key)||!/^(0|[1-9][0-9]?|100)$/.test(cut)||
    !['curve','bins'].includes(mode)||!['0','1',0,1].includes(side))return null;
  const path=['equity',id,key,cut];
  if(mode!=='curve'||+side||combo)path.push(mode,side);
  if(combo){
    if(!Object.values(data[id].players).some(p=>p.rows.some(([s])=>s===combo&&handClass(s)===key)))return null;
    path.push(combo);
  }
  return path.join('/');
}

export function renderSpectrum(el,start=initial,focus='QQ',initialCut=80,mode='curve',initialSide='0',combo=''){
  if(!equityPath(start,focus,initialCut,mode,initialSide,combo)){
    el.textContent='這個牌面或手牌組合沒有可用資料。';
    return;
  }
  let id=start,side=+initialSide,cut=Number(initialCut),players;
  el.innerHTML=`<section class="spectrum">
    <div class="eq-controls"></div>
    <div class="eq-line"></div>
    <div class="spectrum-layout">
      <div><div class="eq-sides"></div><div class="eq-cells"></div>
        <small>格子顏色由藍到綠表示 equity 由低到高。亮度表示這類牌還剩幾成組合，灰字是沒有可用樣本。右上同花，左下不同花。</small>
      </div>
      <div class="eq-graph">
        <div class="toggle"><button data-mode="curve" aria-pressed="${mode==='curve'}">權益曲線</button><button data-mode="bins" aria-pressed="${mode==='bins'}">分布直方圖</button></div>
        <canvas role="img" aria-label="兩家按到達權重排序的手牌勝率"></canvas>
        <div class="cursor-tip" aria-live="polite"></div>
        <label>勝率門檻 <input type="range" min="0" max="100" step="1" value="${cut}"></label>
        <div class="tail-panel"></div>
      </div>
    </div>
    <div class="eq-hands"></div>
    <div class="eq-share"></div>
    <details><summary>怎麼讀這張圖？</summary>
      <p>每一個點是一組實際花色。橫軸把各家從最低到最高 equity 排列，每組佔的寬度按到達這個決策的權重計算。縱軸是它對另一家當前範圍的 equity，含平分底池。兩條曲線在同一個百分位上的組合不一定會互相對打。</p>
      <p>直方圖把 equity 每 10 個百分點分一組，比較兩邊有多少範圍落在裡面。最後一組含 100%。調整門檻只改變你觀察的區段，不會改變對手範圍或重新求解。80% 是方便比較的門檻，不能直接當作 nuts。</p>
      <p>整體數字取 GTOW 原始 total equity。個別花色的 equity 與到達權重取整至 1%，排除權重低於 0.5% 的組合及與公牌衝突的牌。圖形與尾端占比使用這批近似點，和整體 equity 的加權方式可能略有差異。換 Turn 還會帶入前一街的行動篩選。</p>
    </details></section>`;
  const $=q=>el.querySelector(q);
  const graph=plot($('canvas'),$('.cursor-tip'),pick);
  function pick(point){
    focus=point.key;combo=point.combo;
    redraw();
  }
  function threshold(){
    $('.tail-panel').innerHTML=comparison(players,cut);
    const path=equityPath(id,focus,cut,mode,side,combo);
    $('.eq-share').innerHTML=path?share(path):'';
    graph(players,mode,focus,combo,cut);
  }
  function redraw(){
    $('.eq-sides').innerHTML=players.map((p,i)=>`<button data-side="${i}" aria-pressed="${side===i}" style="--side:${p.color}">${p.pos} · ${p.equity}%</button>`).join('');
    $('.eq-cells').innerHTML=range(players[side],focus);
    $('.eq-hands').innerHTML=readout(players,focus,combo);
    threshold();
  }
  function update(){
    const scene=data[id];
    players=deal(scene);
    if(combo&&!players.some(p=>p.byClass[focus]?.some(c=>c.combo===combo)))combo='';
    $('.eq-controls').innerHTML=controls(scene,id);
    $('.eq-line').innerHTML=`<div class="mini">${preview(scene.board)}</div><div><b>${label(scene)}</b>
      <div class="line-code">${scene.line.filter(Boolean).join('　/　')}</div>
      <a href="#family-${scene.family}">${families[scene.family]}教學 →</a>　<a href="${scene.url}" target="_blank" rel="noreferrer">原解 ↗</a></div>`;
    $('.eq-controls select').onchange=e=>{id=e.target.value;update();};
    redraw();
  }
  $('input').oninput=e=>{cut=+e.target.value;threshold();};
  el.onclick=e=>{
    const b=e.target.closest('button');
    if(!b||b.closest('.eq-share'))return;
    const d=b.dataset;
    if(d.scene){id=d.scene;update();return;}
    if(d.rank){focus=d.rank;combo='';}
    if(d.combo)combo=combo===d.combo?'':d.combo;
    if(d.side)side=+d.side;
    if(d.mode){
      mode=d.mode;
      el.querySelectorAll('[data-mode]').forEach(t=>t.setAttribute('aria-pressed',String(t===b)));
    }
    redraw();
    if(d.rank)el.querySelector('[data-rank="'+focus+'"]').focus({preventScroll:true});
  };
  update();
}

export function spectrum(el){
  prompt(el,'同一手 QQ，六個組合會站在哪裡？','30bb BTN 開池，BB 跟注。Flop K♠7♠2♠，輪到大盲。你猜 BTN 拿 Q♠Q♥ 跟 Q♥Q♦ 對大盲整體範圍的勝率差多少？',['不到 5 個百分點','約 10 個百分點','約 20 個百分點'],choice=>{
    el.innerHTML=`<section class="atlas"><div class="eyebrow">EQUITY　/　RANGE VS RANGE</div>
      <h1>把兩家的範圍，攤在同一張圖上</h1>
      <p>${choice===2?'猜對了。':'先把 QQ 的花色拆開來看。'}帶 Q♠ 約 84%，沒有 Q♠ 約 64%。先鎖住 QQ，再點 K♠7♦2♥，原本分開的幾個點會跑去哪裡？</p>
      <div id="demo"></div></section>`;
    renderSpectrum(el.querySelector('#demo'));
  });
}
