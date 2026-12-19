import catalogue from './solutions.json' with {type:'json'};
import tables from './icm.json' with {type:'json'};
import nodes from './data.js';
import {historyText} from './notation.js';
import {seats} from './pair-grid.js';
import {share} from './share.js';

const pageSize=8;
const modes={all:'全部',chipev:'ChipEV',icm:'ICM',pko:'PKO'};
const fields={all:'不限場次',1000:'1,000 人賽',200:'200 人賽',events:'特定賽事'};
const shapes={SYMMETRIC:'equal',ASYMMETRIC_NEAR:'near',ASYMMETRIC_FAR:'far',ASYMMETRIC_BIGSTACK:'big'};
const shapeLabels={all:'全部分布',equal:'對稱碼量',unequal:'全部非對稱',near:'碼量相近',far:'碼量分散',big:'大碼領先'};
const sizes={all:'全部解樹',single:'Single',multi:'全部 Multi',standard:'Multi · 一般樹','no-limp':'Multi · 限加注開池'};
const coverage={all:'全部配置',decisions:'有翻前決策',pressure:'有壓力表',missing:'僅列配置'};
const keys=['mode','field','remaining','shape','size','coverage'];
const blank=()=>({...Object.fromEntries(keys.map(k=>[k,'all'])),page:1});
const count=n=>n.toLocaleString('en-US');
const signature=(tree,stacks)=>tree+'|'+stacks.join(',');
const linkRoot='https://ai-poker-wizard.app/study/';
const docLink=(name,path)=>'['+name+']('+linkRoot+path+'.md)';

function inCourse(n){
  if(n.street!=='preflop'||n.board)return false;
  const moves=n.line[0]?n.line[0].split('-'):[];
  const first=moves.findIndex(code=>code!=='F');
  if(first>=0)return first>=6||moves[first]!=='C';
  return moves.length>=6||!n.actions.some(a=>a.code==='C');
}

let inventory;
function rows(){
  if(inventory)return inventory;
  const byTree=new Map();
  for(const [id,n] of Object.entries(nodes)){
    if(!inCourse(n))continue;
    const key=signature(n.gametype,n.stacks);
    if(!byTree.has(key))byTree.set(key,[]);
    byTree.get(key).push(id);
  }
  const byId=new Map(tables.map(t=>[t.id,t]));
  inventory=catalogue.flatMap(({solutions,...group})=>solutions.map(s=>{
    const {gametype,mode,field,remaining,size,event}=group;
    const pressure=byId.get('t'+s.id);
    // ICM tables have a provider id rather than a gametype. Never reuse an
    // ICM matrix for a PKO table with the same stack vector.
    const hasPressure=mode==='ICM'&&pressure?.field===field&&pressure.remaining===remaining
      &&pressure.stacks.join(',')===s.stacks.join(',')&&Number.isFinite(pressure.bf?.[47])
      &&Number.isFinite(pressure.rp?.[47]);
    const ids=byTree.get(signature(gametype,s.stacks))||[];
    return {...s,mode:mode.toLowerCase(),field:event?'events':String(field||''),event,
      remaining:String(remaining||''),stage:group.stage,shape:shapes[s.shape],size,ids,
      pressure:hasPressure?pressure.id:null};
  }));
  // Keep each mode's most useful rows visible before the catalogue-only pages.
  const rank=r=>r.ids.length?0:r.pressure?1:2;
  inventory.sort((a,b)=>b.ids.length-a.ids.length||a.id-b.id);
  const order=new Map();
  for(const r of inventory){
    const key=r.mode+rank(r);
    r.index=order.get(key)||0;
    order.set(key,r.index+1);
  }
  inventory.sort((a,b)=>rank(a)-rank(b)||a.index-b.index);
  return inventory;
}

const filters={
  field:(r,v)=>r.field===v,
  remaining:(r,v)=>v==='bubble'?r.stage?.startsWith('BUBBLE'):r.remaining===v,
  shape:(r,v)=>v==='unequal'?r.shape!=='equal':v.startsWith('equal-')?
    r.shape==='equal'&&String(r.stacks[0])===v.slice(6):r.shape===v,
  size:(r,v)=>v==='standard'?r.limps===true:v==='no-limp'?r.limps===false:r.size===v,
  coverage:(r,v)=>v==='pressure'?r.pressure:v==='decisions'?r.ids.length:!r.ids.length&&!r.pressure,
};
const fits=(r,key,value)=>value==='all'||(key==='mode'?r.mode===value:filters[key](r,value));
const stageName={8:'決賽桌 · 8 人',16:'最後兩桌 · 16 人',24:'最後三桌 · 24 人'};
function choices(key,list){
  if(key==='mode')return Object.entries(modes);
  if(key==='coverage')return Object.entries(coverage);
  if(key==='remaining'){
    const numbers=[...new Set(list.map(r=>r.remaining).filter(Boolean))].sort((a,b)=>b-a);
    const options=[['all','不限賽程']];
    if(list.some(r=>r.stage?.startsWith('BUBBLE')))options.push(['bubble','泡沫期']);
    return options.concat(numbers.map(n=>[n,stageName[n]||'剩 '+count(+n)+' 人']));
  }
  const labels=key==='field'?fields:key==='size'?sizes:shapeLabels;
  const options=Object.entries(labels).filter(([value])=>list.some(r=>fits(r,key,value)));
  if(key==='field')options.sort(([a],[b])=>Number(b==='all')-Number(a==='all'));
  if(key==='shape'){
    const depths=new Set(list.filter(r=>r.shape==='equal').map(r=>r.stacks[0]));
    for(const d of [...depths].sort((a,b)=>a-b))options.push(['equal-'+d,'等碼 '+d+'bb']);
  }
  return options;
}

function selection(state,reset=false){
  let list=rows();
  const options={},labels={},counts={};
  for(const key of keys){
    options[key]=choices(key,list);
    if(key==='coverage')for(const [v]of options[key])counts[v]=list.filter(r=>fits(r,key,v)).length;
    const available=v=>options[key].some(([value])=>value===v)&&(key!=='coverage'||counts[v]>0);
    if(!available(state[key])){
      if(!reset)return null;
      state[key]='all';
    }
    labels[key]=options[key].find(([v])=>v===state[key])[1];
    if(state[key]!=='all')list=list.filter(r=>fits(r,key,state[key]));
  }
  const pages=Math.ceil(list.length/pageSize);
  if(!Number.isSafeInteger(state.page)||state.page<1||state.page>pages)return null;
  const selected=list.find(r=>r.id===state.id);
  if(state.id!==undefined&&(!selected||state.node&&!selected.ids.includes(state.node)))return null;
  // A new import can change the position of an existing solution in the list.
  if(selected)state.page=1+Math.floor(list.indexOf(selected)/pageSize);
  const start=(state.page-1)*pageSize;
  return {state,options,labels,counts,pages,selected,list:list.slice(start,start+pageSize)};
}

function parse(parts){
  if(!Array.isArray(parts)||parts[0]!=='solutions')return null;
  if(parts.length===1)return selection(blank());
  if(parts.length<8||parts.length>10||!parts.every(p=>typeof p==='string'&&p))return null;
  if(!/^[1-9]\d*$/.test(parts[7])||parts[8]&&!/^[1-9]\d*$/.test(parts[8]))return null;
  const state=Object.fromEntries(keys.map((key,i)=>[key,parts[i+1]]));
  state.page=Number(parts[7]);
  if(parts[8])state.id=Number(parts[8]);
  if(parts[9])state.node=parts[9];
  return selection(state);
}
function path(state){
  const parts=['solutions',...keys.map(k=>state[k]),state.page];
  if(state.id)parts.push(state.id);
  if(state.node)parts.push(state.node);
  return parts.join('/');
}

const stageLabels={BUBBLEEARLY:'泡沫前段',BUBBLEMID:'泡沫中段',BUBBLELATE:'泡沫後段'};
function stage(r){
  if(r.event)return r.event.replaceAll('-',' ')+' · 決賽桌';
  if(!r.field)return '不分賽程';
  const phase=stageName[r.remaining]||(r.stage==='START'?'起始階段':
    '剩 '+r.remaining+' 人（'+ +(100*r.remaining/r.field).toFixed(1)+'%）');
  return [fields[r.field],phase,stageLabels[r.stage]].filter(Boolean).join(' · ');
}
const tree=r=>r.limps===false?sizes['no-limp']:r.limps===true?sizes.standard:sizes[r.size];
function distribution(r){
  if(r.shape==='equal')return '等碼 '+r.stacks[0]+'bb';
  const amount=value=>seats[r.stacks.indexOf(value)]+' '+value+'bb';
  return amount(Math.min(...r.stacks))+' 至 '+amount(Math.max(...r.stacks));
}
const subtitle=r=>[stage(r),r.shape==='equal'?'':shapeLabels[r.shape],tree(r)].filter(Boolean).join(' · ');
const stacks=r=>seats.map((seat,i)=>seat+' '+r.stacks[i]+'bb').join(' ／ ');
const pressureLink=r=>'pressure/'+r.pressure+'/5/7';
const scope='同一組配置要符合賽制、賽程、解樹和八家起始碼量。非盲位第一家進池只學加注開池，小盲仍可補盲。';
const treeHelp='Single 採單一尺寸，Multi 可有多種尺寸。兩種解樹提供的選項不同，即使碼量相同，策略也要分開看。';
const pressureHelp='泡沫因子（BF）是輸掉一筆籌碼的獎金損失，除以贏得同額籌碼的獎金增益。風險溢價（RP）表示考慮獎金後，打平所需的勝率增加幾個百分點。';
const status=r=>[r.ids.length?'翻前 '+r.ids.length+' 個決策':'',r.pressure?'BF／RP 壓力表':'']
  .filter(Boolean).join(' · ')||coverage.missing;
function decisionName(id){
  const n=nodes[id];
  return n.line[0].split('-').every(a=>!a||a==='F')?n.actor+' 第一家進池':historyText(n);
}
function detailNote(r){
  if(!r.ids.length)return r.pressure?'這組有獎金壓力表，翻前決策尚未收錄。':'僅列配置，這組還沒有可讀的翻前決策或壓力表。';
  if(r.limps&&r.ids.every(id=>['SB','BB'].includes(nodes[id].actor)))
    return '此樹只收錄盲位決策。非盲位的開池請選同碼量的「Multi · 限加注開池」。';
  return '這裡只列已收錄的行動線，未涵蓋整棵解樹。';
}

export function solutionsText(parts=['solutions']){
  const view=parse(parts);
  if(!view)return null;
  const {state,counts,labels,selected,pages,list}=view;
  const names=keys.filter(k=>state[k]!=='all').map(k=>labels[k]);
  const out=['# 八人桌解庫目錄',names.join(' · ')||'全部賽制',scope,treeHelp,
    '共 '+count(counts.all)+' 組配置，'+counts.decisions+' 組有翻前決策，'+counts.pressure+' 組有壓力表，'+count(counts.missing)+' 組僅列配置。兩種資料可以同時收錄。'];
  const base={...state,id:undefined,node:undefined};
  if(selected){
    const r=selected;
    out.push('## '+[modes[r.mode],distribution(r),subtitle(r)].join(' · '),
      stacks(r),status(r),detailNote(r));
    if(r.pressure)out.push(pressureHelp,docLink('BTN 對 BB 的壓力表',pressureLink(r)));
    if(state.node)out.push('目前選擇　'+docLink(decisionName(state.node),'spot/'+state.node));
    for(const seat of seats){
      const ids=r.ids.filter(id=>nodes[id].actor===seat&&id!==state.node);
      if(ids.length)out.push('### '+seat,ids.map(id=>'- '+docLink(decisionName(id),'spot/'+id)).join('\n'));
    }
    out.push(docLink('回到這一頁',path(base)));
  }else{
    out.push('## 第 '+state.page+' 頁，共 '+pages+' 頁');
    for(const r of list){
      const title=[modes[r.mode],distribution(r),subtitle(r)].join(' · ');
      out.push('### '+docLink(title,path({...state,id:r.id})),stacks(r)+'\n\n'+status(r));
    }
    if(state.page>1)out.push(docLink('上一頁',path({...base,page:state.page-1})));
    if(state.page<pages)out.push(docLink('下一頁',path({...base,page:state.page+1})));
  }
  out.push('[互動頁]('+linkRoot+path(state)+')');
  return out.join('\n\n');
}

const fieldNames={field:'賽事規模',remaining:'剩餘人數',shape:'籌碼分布',size:'解樹類型'};
// Let the active action wrap to as many lines as it needs, while retaining
// the platform picker, keyboard navigation and accessible option labels.
function picker(label,entries,value,attribute,disabled=false){
  const active=entries.find(([v])=>v===value)[1];
  return `<label>${label}<span class="sol-picker">
    <span aria-hidden="true">${active}</span>
    <select ${attribute} ${disabled?'disabled':''}>
      ${entries.map(([v,text])=>`<option value="${v}" ${v===value?'selected':''}>${text}</option>`).join('')}
    </select>
  </span></label>`;
}

function control(view,key){
  const {options,state}=view;
  const entries=options[key];
  return picker(fieldNames[key],entries,state[key],`data-solution-filter="${key}"`,entries.length===1);
}

function selectors(view){
  const {state,counts}=view;
  const modesHTML=Object.entries(modes).map(([v,label])=>
    `<button data-mode="${v}" aria-pressed="${state.mode===v}">${label}</button>`);
  const availability=Object.entries(coverage).map(([v,label])=>
    `<button data-coverage="${v}" aria-pressed="${state.coverage===v}" ${counts[v]?'':'disabled'}>
       <span>${label}</span><strong>${count(counts[v])}</strong></button>`);
  return `<header class="sol-heading">
    <div><h1>解庫目錄</h1><p>選一張接近你牌局的桌子，查看已收錄的翻前策略與獎金壓力。</p></div>
    <button data-reset>清除篩選</button></header>
    <div class="sol-options">
      <div class="sol-mode" role="group" aria-label="賽制">${modesHTML.join('')}</div>
      <div class="sol-selects">${Object.keys(fieldNames).map(k=>control(view,k)).join('')}</div>
    </div>
    <div class="sol-facets" role="group" aria-label="資料收錄情況">${availability.join('')}</div>
    <details class="sol-explain"><summary>配置和決策有什麼不同？</summary>
      <p>${scope}</p>
      <p>${treeHelp}</p>
      <p>「有翻前決策」代表至少收錄一個行動節點，未必涵蓋整棵樹。有些配置同時有翻前決策和壓力表。</p>
      <p>${pressureHelp} 壓力表只連到同場次、同階段、八家籌碼相符的一般賽解。</p>
    </details>`;
}

function preview(r,expanded){
  const max=Math.max(...r.stacks);
  const graph=r.stacks.map(x=>`<i style="height:${100*x/max}%"></i>`).join('');
  return `<button class="sol-summary" data-table-id="${r.id}" aria-expanded="${expanded}">
    <span class="sol-mode-tag sol-${r.mode}">${modes[r.mode]}</span>
    <span class="sol-title"><strong>${distribution(r)}</strong><small>${subtitle(r)}</small></span>
    <span class="sol-mini" aria-hidden="true">${graph}</span>
    <span class="sol-status">
      ${r.ids.length?'<span>翻前決策</span>':''}${r.pressure?'<span>壓力表</span>':''}
      ${!r.ids.length&&!r.pressure?'<small>僅列配置</small>':''}
    </span>
    <svg aria-hidden="true" width="20" height="20" viewBox="0 0 20 20"><path d="m5 8 5 5 5-5" stroke="currentColor" stroke-width="1.8" fill="none"/></svg>
  </button>`;
}

function seatPicker(r,actor){
  const top=Math.max(...r.stacks);
  const active=new Set(r.ids.map(id=>nodes[id].actor));
  const buttons=seats.map((seat,i)=>{
    const value=r.stacks[i];
    return `<button data-actor="${seat}" aria-pressed="${actor===seat}" ${active.has(seat)?'':'disabled'}
      aria-label="${seat} ${value}bb，${active.has(seat)?'看翻前決策':'尚無翻前決策'}">
      <b>${value}</b><span><i style="height:${value*100/top}%"></i></span><small>${seat}</small>
    </button>`;
  });
  return `<div class="sol-seats" role="group" aria-label="八家起始碼量，單位 bb">${buttons.join('')}</div>`;
}

function detail(r,node){
  const current=node||r.ids[0];
  const actor=nodes[current]?.actor;
  const ids=r.ids.filter(id=>nodes[id].actor===actor);
  const entry=r.ids.length?`<div class="sol-path">
    ${picker(actor+' 的行動線',ids.map(id=>[id,decisionName(id)]),current,'data-decision')}
    <a class="sol-jump" href="/study/spot/${current}">看這手的策略 →</a>
    </div>`:'';
  const rp=r.pressure?`<a class="sol-pressure" href="/study/${pressureLink(r)}">查看 BTN 對 BB 的 BF／RP 壓力表 →</a>`:'';
  return `<div class="sol-detail">
    <div class="sol-caption"><b>起始碼量 · bb</b><span>${r.ids.length?'選位置看策略，已收錄 '+r.ids.length+' 個決策':status(r)}</span></div>
    ${seatPicker(r,actor)}
    ${entry}
    ${rp}
    <p>${detailNote(r)}</p>
  </div>`;
}

function results(view){
  const {state,list,pages,selected}=view;
  const pager=pages<2?'':`<div class="sol-pager">
    <button data-page="-1" ${state.page===1?'disabled':''}>← 上一頁</button>
    <select data-page-select aria-label="跳至頁碼">${Array.from({length:pages},(_,i)=>
      `<option value="${i+1}" ${state.page===i+1?'selected':''}>${i+1} ／ ${pages}</option>`).join('')}</select>
    <button data-page="1" ${state.page===pages?'disabled':''}>下一頁 →</button>
  </div>`;
  return `<div class="sol-results" tabindex="-1">
    <div class="sol-line"><h2>${coverage[state.coverage]}</h2><span aria-live="polite">${count(view.counts[state.coverage])} 組 · 第 ${state.page} 頁</span></div>
    <ol>${list.map(r=>`<li class="sol-entry">${preview(r,r===selected)}${r===selected?detail(r,state.node):''}</li>`).join('')}</ol>
    ${pager}</div>`;
}

export function solutions(el,parts=[]){
  let view=parse(parts?.length?parts:['solutions']);
  if(!view){
    el.innerHTML='<p>找不到指定的解庫配置。<a href="/study/solutions">回到全部配置</a></p>';
    return;
  }
  function draw(focus){
    el.innerHTML=`<section class="sol-browser">${selectors(view)}${results(view)}${share(path(view.state))}</section>`;
    if(focus)el.querySelector(focus)?.focus({preventScroll:true});
  }
  function reveal(){
    el.querySelector('.sol-detail')?.parentElement.scrollIntoView({block:'nearest'});
  }
  function filter(key,value,focus){
    view=selection({...view.state,[key]:value,id:undefined,node:undefined,page:1},true);
    draw(focus);
  }
  function page(number){
    view=selection({...view.state,page:number,id:undefined,node:undefined});
    draw('.sol-results');
    el.querySelector('.sol-results').scrollIntoView({block:'start'});
  }
  el.onchange=event=>{
    const control=event.target;
    const key=control.dataset.solutionFilter;
    if(key)filter(key,control.value,'[data-solution-filter="'+key+'"]');
    else if(control.hasAttribute('data-page-select'))page(+control.value);
    else if(control.hasAttribute('data-decision')){
      view.state.node=control.value;
      draw('[data-decision]');
    }
  };
  el.onclick=event=>{
    const button=event.target.closest('button');
    if(!button||button.disabled)return;
    const {mode,coverage,tableId,actor,page:direction}=button.dataset;
    if(mode||coverage){
      const key=mode?'mode':'coverage';
      filter(key,mode||coverage,'[data-'+key+'="'+(mode||coverage)+'"]');
    }else if(button.hasAttribute('data-reset')){
      view=selection(blank());
      draw('[data-reset]');
    }else if(direction)page(view.state.page+Number(direction));
    else if(tableId){
      const id=+tableId===view.state.id?undefined:+tableId;
      view=selection({...view.state,id,node:undefined});
      draw('[data-table-id="'+tableId+'"]');
      if(id)reveal();
    }else if(actor){
      view.state.node=view.selected.ids.find(id=>nodes[id].actor===actor);
      draw('[data-actor="'+actor+'"]');
    }
  };
  draw();
  if(view.selected){
    // Browser history restores its scroll position after a module's first render.
    if(document.readyState==='complete')requestAnimationFrame(reveal);
    else window.addEventListener('pageshow',()=>requestAnimationFrame(reveal),{once:true});
  }
}
