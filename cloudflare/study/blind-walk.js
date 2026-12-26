import {blindBlockers,blockerInfo,blockerNote} from './blind-blockers.js';
import {classes} from './hand-classes.js';
import {rangeMix,nextCell} from './hand-matrix.js';
import {pct} from './notation.js';

const initial={depth:30,hero:'SB',hand:'66'};
const quantity=x=>x<.001&&x>0?'不到 0.001':+x.toFixed(3);
const delta=v=>(v<0?'−':v>0?'+':'')+Math.abs(v).toFixed(3)+'bb';
const about='先選你坐哪裡、拿什麼牌，再點有箭頭的行動看下一家。輪到你，看這手牌還剩幾組，EV 只比同一步的選擇。輪到對手，先看整段範圍的打法。展開下方的比較，就能看扣掉你兩張牌以後，哪些回應變得更常見。';

function walk({roots,decisions},{depth,hero,hand},choices=[]){
  const rows=[];
  let id=roots[depth];
  while(id){
    const {actor,actions,hands,pot}=decisions[id];
    const own=actor===hero,h=own?hands[hand]:null;
    const title=actor+' · '+(own?hand:'全範圍');
    if(own&&!h){
      rows.push({id,title,pot,own,missing:'這條線已經沒有 '+hand+' 的明細。回到上一步換個打法，看哪些牌還在。'});
      break;
    }
    const options=actions.map(({label,color,rate,next},i)=>({
      label,color,next,rate:h?h.freq[i]:rate,ev:h?delta(h.ev[i]):null
    }));
    // Default to the largest continuing branch in the current perspective.
    // At 30bb this takes 66 through a complete, an isolation raise and a jam.
    const available=options.filter(a=>a.next&&a.rate>0);
    const preferred=available.sort((a,b)=>b.rate-a.rate)[0];
    const pick=options[choices[rows.length]];
    const active=pick?.next&&pick.rate>0?pick:preferred;
    const reach=h?quantity(h.reach)+' 組':null;
    const path=h?'/study/tree/'+id+'/'+hand:'/study/spot/'+id;
    const blockers=own?undefined:blindBlockers(decisions[id],hand);
    rows.push({id,title,pot,own,blockers,reach,path,options,selected:options.indexOf(active)});
    id=active?.next;
  }
  return rows;
}

function lineText({label,rate,ev}){
  return label+' '+pct(rate)+(ev?'（'+ev+'）':'');
}

export function blindText(data,base){
  return ['## BvB 行動樹 · 30bb 小盲拿 66',about,blockerNote,
    ...walk(data,initial).map(({title,pot,reach,options,selected,path,blockers})=>
      '- ['+title+']('+base+path.slice('/study'.length)+'.md)　底池 '+pot+'bb'+(reach?'，'+reach:'')+'。'+
      options.map(lineText).join('、')+(selected<0?'':'。往下看'+options[selected].label+'。')+(blockers?blockers.summary+blockers.line:''))].join('\n');
}

function option(a,i,active){
  const content=`<span class="blind-label">${a.label}</span><b>${pct(a.rate)}</b>${a.ev?`<small>${a.ev}</small>`:''}`;
  const style=`class="blind-option" style="--choice:${a.color}"`;
  return a.next&&a.rate>0?`<button type="button" ${style} data-way="${i}" aria-pressed="${active}">${content}<span aria-hidden="true">↳</span></button>`:
    `<div ${style}>${content}</div>`;
}

function step({title,pot,own,blockers,options,selected,path,reach,missing},i){
  const head=`<header><b>${title}</b><span>底池 ${pot}bb</span></header>`;
  if(missing)return `<section class="blind-step">${head}<small>${missing}</small></section>`;
  const strip=options.filter(a=>a.rate>0).map(a=>
    `<span style="background:${a.color};flex:${a.rate}"></span>`).join('');
  return `<section class="blind-step" data-step="${i}">
    ${head}
    <div class="blind-strip" aria-hidden="true">${strip}</div>
    ${options.map((a,j)=>option(a,j,selected===j)).join('')}
    ${own?'':blockerInfo(blockers)}
    <footer>${reach?'<span>剩 '+reach+'</span>':''}<a href="${path}">完整範圍 ↗</a></footer>
  </section>`;
}

function field(key,title,list,suffix=''){
  return `<label>${title}<select data-blind-${key}>${list.map(x=>
    `<option value="${x}" ${String(initial[key])===x?'selected':''}>${x}${suffix}</option>`
  ).join('')}</select></label>`;
}

export function blindWalk(data){
  return `<section class="blind-walk">
    <h3>把兩條路各走一次</h3>
    <p>${about}</p>
    <div class="blind-controls">
      ${field('depth','對稱碼量',Object.keys(data.roots),'bb')}
      ${field('hero','位置',['SB','BB'])}
      ${field('hand','手牌',classes)}
    </div>
    <div class="blind-status" role="status"></div>
    <details data-blind-grid><summary>用 13×13 範圍圖選牌</summary><div></div></details>
    <div class="blind-steps" data-current-depth="${data.depth}" aria-live="polite">${walk(data,initial).map(step).join('')}</div>
  </section>`;
}

function range({actor,actions,hands,pot},hand){
  const colors=actions.map(a=>a.color);
  const legend=actions.map(a=>`<span style="--choice:${a.color}">${a.label}</span>`).join('');
  const cells=classes.map(name=>{
    const h=hands[name];
    if(!h)return '<span data-absent></span>';
    const {freq}=h,main=actions[freq.indexOf(Math.max(...freq))];
    const desc=freq.map((value,i)=>value>0?actions[i].label+' '+pct(value):'').filter(Boolean).join('、');
    return `<button type="button" data-slot="${name}" tabindex="${name===hand?0:-1}" aria-pressed="${name===hand}"
      aria-label="${name}，${desc}" ${main.fold?'data-fold':''} style="--ink:${main.color}">${name}${rangeMix(freq,colors)}</button>`;
  });
  return `<b>${actor} 第一次行動 · 底池 ${pot}bb</b>
    <div class="blind-legend">${legend}</div>
    <div class="hand-matrix range-actions" role="group" aria-label="${actor} 手牌">${cells.join('')}</div>
    <small>底色是最常用的行動，底下的色條顯示混合比例。空格沒有可用的逐手資料。</small>`;
}

function bindGrid(panel,select){
  panel.onclick=event=>{
    const cell=event.target.closest('[data-slot]');
    if(!cell)return;
    select.value=cell.dataset.slot;
    select.dispatchEvent(new Event('change'));
    panel.querySelector('[aria-pressed=true]')?.focus({preventScroll:true});
  };
  panel.onkeydown=event=>nextCell(event)?.click();
}

export function enableBlindWalk(el,{roots,decisions,depth}){
  const state={...initial},steps=el.querySelector('.blind-steps');
  const grid=el.querySelector('[data-blind-grid]'),panel=grid.querySelector('div');
  const control=el.querySelector('[data-blind-depth]'),status=el.querySelector('.blind-status');
  const loaded=new Map([[depth,decisions]]);
  let current=decisions,rows=walk({roots,decisions},state);
  function drawRange(){
    const first=rows.find(r=>r.own);
    panel.innerHTML=first?range(current[first.id],state.hand):'這條行動線還沒輪到你。';
  }
  function draw(choices){
    rows=walk({roots,decisions:current},state,choices);
    steps.dataset.currentDepth=state.depth;
    steps.innerHTML=rows.map(step).join('');
    if(grid.open)drawRange();
  }
  for(const key of ['hero','hand']){
    const select=el.querySelector('[data-blind-'+key+']');
    select.onchange=()=>{
      state[key]=select.value;
      draw(rows.map(r=>r.selected));
    };
  }
  grid.ontoggle=()=>{if(grid.open)drawRange()};
  bindGrid(panel,el.querySelector('[data-blind-hand]'));

  let run=0;
  async function selectDepth(d){
    const token=++run;
    control.value=d;
    if(!loaded.has(d)){
      status.textContent='正在載入 '+d+'bb，下面仍為 '+state.depth+'bb。';
      try{
        const response=await fetch('/study/blinds/'+d+'.json');
        if(!response.ok)throw Error('Missing depth');
        const tree=await response.json();
        if(!tree[roots[d]])throw Error('Missing root');
        loaded.set(d,tree);
      }catch{
        if(token!==run)return;
        control.value=state.depth;
        status.innerHTML='暫時讀不到 '+d+'bb。<button type="button" data-blind-retry>重新載入</button>';
        status.querySelector('button').onclick=()=>selectDepth(d);
        return;
      }
    }
    if(token!==run)return;
    status.textContent='';
    current=loaded.get(d);
    state.depth=d;
    draw([]);
  }
  control.onchange=()=>selectDepth(Number(control.value));
  steps.onclick=event=>{
    const button=event.target.closest('[data-way]');
    if(!button)return;
    const level=+button.closest('[data-step]').dataset.step;
    const chosen=rows.slice(0,level).map(r=>r.selected);
    draw([...chosen,+button.dataset.way]);
    steps.querySelector('[data-step="'+level+'"] [aria-pressed=true]')?.focus({preventScroll:true});
  };
}
