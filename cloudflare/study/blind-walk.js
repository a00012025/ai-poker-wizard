import {pct} from './notation.js';

const initial={depth:30,hero:'SB',hand:'66'};
const quantity=x=>x<.001&&x>0?'不到 0.001':+x.toFixed(3);
const delta=v=>(v<0?'−':v>0?'+':'')+Math.abs(v).toFixed(3)+'bb';
const about='先選你坐哪裡、拿什麼牌，再點有箭頭的行動看下一家。輪到你，看這手牌還剩幾組，EV 只比同一步的選擇。輪到對手，看他整段範圍的打法，尚未按你的兩張牌扣掉阻擋。';

function walk({roots,decisions},{depth,hero,hand},choices=[]){
  const rows=[];
  let id=roots[depth];
  while(id){
    const {actor,actions,hands,pot}=decisions[id];
    const own=actor===hero,h=own?hands[hand]:null;
    const title=actor+' · '+(own?hand:'全範圍');
    if(own&&!h){
      rows.push({title,pot,missing:'這條線已經沒有 '+hand+' 的明細。回到上一步換個打法，看哪些牌還在。'});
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
    rows.push({title,pot,reach,path,options,selected:options.indexOf(active)});
    id=active?.next;
  }
  return rows;
}

function lineText({label,rate,ev}){
  return label+' '+pct(rate)+(ev?'（'+ev+'）':'');
}

export function blindText(data,base){
  return ['## 盲戰行動樹 · 30bb 小盲拿 66',about,
    ...walk(data,initial).map(({title,pot,reach,options,selected,path})=>
      '- ['+title+']('+base+path.slice('/study'.length)+'.md)　底池 '+pot+'bb'+(reach?'，'+reach:'')+'。'+
      options.map(lineText).join('、')+(selected<0?'':'。往下看'+options[selected].label+'。'))].join('\n');
}

function option(a,i,active){
  const content=`<span class="blind-label">${a.label}</span><b>${pct(a.rate)}</b>${a.ev?`<small>${a.ev}</small>`:''}`;
  const style=`class="blind-option" style="--choice:${a.color}"`;
  return a.next&&a.rate>0?`<button type="button" ${style} data-way="${i}" aria-pressed="${active}">${content}<span aria-hidden="true">↳</span></button>`:
    `<div ${style}>${content}</div>`;
}

function step({title,pot,options,selected,path,reach,missing},i){
  const head=`<header><b>${title}</b><span>底池 ${pot}bb</span></header>`;
  if(missing)return `<section class="blind-step">${head}<small>${missing}</small></section>`;
  const strip=options.filter(a=>a.rate>0).map(a=>
    `<span style="background:${a.color};flex:${a.rate}"></span>`).join('');
  return `<section class="blind-step" data-step="${i}">
    ${head}
    <div class="blind-strip" aria-hidden="true">${strip}</div>
    ${options.map((a,j)=>option(a,j,selected===j)).join('')}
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
      ${field('depth','等碼',Object.keys(data.roots),'bb')}
      ${field('hero','位置',['SB','BB'])}
      ${field('hand','起手牌',data.samples)}
    </div>
    <div class="blind-steps" aria-live="polite">${walk(data,initial).map(step).join('')}</div>
  </section>`;
}

export function enableBlindWalk(el,data){
  const state={...initial},steps=el.querySelector('.blind-steps');
  let rows=walk(data,state);
  function draw(choices){
    rows=walk(data,state,choices);
    steps.innerHTML=rows.map(step).join('');
  }
  for(const key of Object.keys(state)){
    const control=el.querySelector('[data-blind-'+key+']');
    control.onchange=()=>{
      state[key]=control.value;
      draw(key==='depth'?[]:rows.map(r=>r.selected));
    };
  }
  steps.onclick=event=>{
    const button=event.target.closest('[data-way]');
    if(!button)return;
    const level=+button.closest('[data-step]').dataset.step;
    const chosen=rows.slice(0,level).map(r=>r.selected);
    draw([...chosen,+button.dataset.way]);
    steps.querySelector('[data-step="'+level+'"] [aria-pressed=true]')?.focus({preventScroll:true});
  };
}
