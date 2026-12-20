import {pct} from './notation.js';
import {classes as ranks} from './hand-classes.js';
import {actionColors} from './action-colors.js';
import {openingSource,chipBook,depthLayout,parts,strategy,openingLabel,bookTitle,ladderPath} from './opening-strategy.js';
import {ladderInsight} from './comparison-insights.js';
import {openingHands} from './opening-codec.js';

const colors={open:actionColors.raise,jam:actionColors.jam,limp:actionColors.call,fold:actionColors.fold};
const names={open:'小開',jam:'全下',limp:'補盲',fold:'棄牌'};
const source=({nodes,openingID,book,depth,seat})=>nodes[openingID(book,depth,seat)];
const breakdown=n=>Object.fromEntries(n.actions.map(a=>[strategy(a),openingLabel(a)]));
const offered=(n,k)=>n.actions.some(a=>strategy(a)===k);

function depthOptions({book,depth,bookDepths}){
  return bookDepths(book).map(d=>
    `<option value="${d}" ${d===depth?'selected':''}>${bookTitle(book).split(' ')[0]} ${d}bb</option>`).join('');
}

function depthControl(s){
  return s.bookSwitch(s.book)+`<label>全桌碼量<select data-depth-select data-source="${s.book}">${depthOptions(s)}</select></label>`;
}

function mix(n,key,markup=false){
  const rates=parts(n,key);
  const labels=breakdown(n);
  const actions=Object.keys(names).filter(k=>rates[k]>0)
    .map(k=>(k==='jam'?'全下':labels[k])+' '+pct(rates[k]));
  if(!markup)return actions.join('、');
  return actions.map((detail,i)=>'<span class="rfi-action">'+detail+(i<actions.length-1?'、':'')+'</span>').join('');
}

export function openingState(lesson,data){
  if(!lesson.openingStudy&&lesson.topic!=='rfi')return;
  // The server already has full nodes. In the reader, build each grid only
  // when the table or depth ribbon first shows its seat.
  if(data.keys){
    const {keys}=data;
    const nodes={};
    for(const [id,sample] of Object.entries(data.nodes)){
      let hands;
      nodes[id]={...sample,get hands(){return hands??=openingHands(sample,keys)}};
    }
    data={...data,nodes};
  }
  const {nodes}=data;
  const lookup=openingSource(data);
  const {openingID,bookDepths}=lookup;
  if(lesson.openingStudy){
    const {book='multi',seat,hand,depth}=lesson.openingStudy;
    // Keep the published scenes in their original order, including responses
    // from other seats. Append the rest of this seat's two opening series.
    const extra=[book,book==='multi'?'single':'multi'].flatMap(b=>
      bookDepths(b).map(d=>openingID(b,d,seat)).filter(id=>!lesson.nodeIds.includes(id)));
    const menu=[...lesson.nodeIds,...extra];
    return {...lookup,nodes,book,seat,key:hand,depth,menu,active:menu[0],
      ids(){return [this.active,...lesson.nodeIds.filter(id=>id!==this.active)]}
    };
  }
  const first=nodes[lesson.nodeIds[0]];
  const seats=first.positions.slice(0,-1);
  return {...lookup,nodes,book:'multi',key:lesson.focus,depth:first.depth,seats,seat:seats[0],
    get control(){return depthControl(this)},
    node(i){return nodes[openingID(this.book,this.depth,seats[i])]},
    ids(){return [this.seat,...seats.filter(p=>p!==this.seat)].map(p=>openingID(this.book,this.depth,p))},
    takeaway(n){return n.actor+' 拿 '+this.key+'，'+mix(n,this.key,true)}
  };
}

function label(s){
  return bookTitle(s.book)+' · '+s.seat+' · '+s.depth+'bb · '+s.key+'　'+mix(source(s),s.key,true);
}

function detail(s){
  const {key}=s;
  const n=source(s);
  const suited=key.endsWith('s');
  const other=key.slice(0,2)+(suited?'o':'s');
  const hint=key.length===2?'口袋對由四張同點數的牌任選兩張，共六組。':
    (suited?'同花有四組。':'不同花有十二組。')+'換成 '+other+'，'+mix(n,other,true)+'。';
  return `<b class="opening-key">${label(s)}</b><span>${hint}</span>`;
}

function track(rates){
  return Object.keys(colors).filter(k=>rates[k]>0)
    .map(k=>`<i style="--tone:${colors[k]};flex:${rates[k]}"></i>`).join('');
}

function grid(s){
  const n=source(s);
  return ranks.map(name=>{
    const r=parts(n,name);
    const main=Object.keys(r).sort((a,b)=>r[b]-r[a])[0];
    const solid=r[main]===1;
    const kind=main==='open'?'raise':main;
    return `<button type="button" data-slot="${name}" tabindex="${name===s.key?0:-1}" aria-pressed="${name===s.key}"
      aria-label="${name}，${mix(n,name)}" data-mix="${solid?kind:'mixed'}" style="--main:${colors[main]}">${name}${solid?'':'<span aria-hidden="true">'+track(r)+'</span>'}</button>`;
  }).join('');
}

function legend(n){
  const shares=parts(n),labels=breakdown(n);
  return Object.keys(names).filter(k=>offered(n,k)).map(k=>
    `<span style="--chip:${colors[k]}">${k==='jam'?'全下':labels[k]} <b>${pct(shares[k])}</b></span>`).join('');
}

export function openingMap(s){
  return `<div class="opening-map">
    <div class="opening-tools">${s.control}<button type="button" data-example="UTG,30">回到 Multi · UTG 30bb · ${s.key}</button></div>
    <div class="open-positions" role="group" aria-label="開池位置">${s.seats.map(p=>`<button type="button" data-open="${p}" aria-pressed="${p===s.seat}">${p}</button>`).join('')}</div>
    <div class="open-legend" aria-label="整個範圍的行動分配">${legend(source(s))}</div>
    <div class="open-range" role="group" aria-label="選擇起手牌">${grid(s)}</div>
    <small>上方是整個範圍的比例。淺色格下方的色條顯示混合策略。選一格，再換位置或碼量。</small>
    <output aria-live="polite">${detail(s)}</output>
  </div>`;
}

function ribbonContent(s){
  const {book,seat,key,depth,nodes,openingPoints,openingID,bookDepths}=s;
  const points=openingPoints(book,seat,key);
  const hint=ladderInsight(points,depth,seat+' 拿 '+key);
  const path=ladderPath(book,seat,depth,key);
  const span=points.length>1?points[0].depth+'–'+points.at(-1).depth+'bb':depth+'bb';
  return `<figcaption>${bookTitle(book)} · ${seat} 的 ${key} · ${span}</figcaption>
    ${bookDepths('single').length?'<small>兩套解的下注尺寸設定不同。圖上只比較同一套解的碼量。</small>':''}
    <div class="ribbon-legend">${Object.keys(names).filter(k=>points.some(r=>r.rates[k]>0)).map(k=>
      `<span style="--chip:${colors[k]}">${names[k]}</span>`).join('')}</div>
    <div class="depth-ribbon" ${depthLayout(points.length)}>${points.map(({depth:d,rates})=>{
      const title=bookTitle(book)+' · '+d+'bb，'+mix(nodes[openingID(book,d,seat)],key);
      return `<button type="button" aria-pressed="${d===depth}" data-bb="${d}" title="${title}" aria-label="${title}">
        <span aria-hidden="true">${track(rates)}</span>${d}</button>`;
    }).join('')}</div>
    <output aria-live="polite"><b>${label(s)}</b><span>${hint}</span></output>
    <a href="/study/${path}">逐手查看這個位置的 EV →</a>`;
}

export function depthFigure(s){
  return `<figure class="chart opening-track">
    ${s.seats?`<div class="ribbon-presets"><span>Multi Size · ${s.key} 範例</span><button type="button" data-example="BTN,20">BTN 20bb</button><button type="button" data-example="UTG,9">UTG 9bb</button></div>`:''}
    ${s.bookSwitch(s.book)}
    <div class="ribbon-body">${ribbonContent(s)}</div>
  </figure>`;
}

export function exampleRows(rows,state){
  if(!state?.menu)return rows;
  return rows.concat(state.menu.slice(rows.length).map(id=>state.nodes[id]));
}

export function enableOpening(el,lesson,s,show,onChange){
  const root=el.querySelector('.opening-map');
  const ribbon=el.querySelector('.ribbon-body');
  if(!root&&!ribbon)return;
  const gridEl=root?.querySelector('.open-range');
  const switches=el.querySelectorAll('[data-book]');
  function draw(restore){
    switches.forEach(btn=>btn.setAttribute('aria-pressed',btn.dataset.book===s.book));
    if(root){
      el.querySelectorAll('[data-depth-select]').forEach(select=>{
        if(select.dataset.source!==s.book){
          select.dataset.source=s.book;
          select.innerHTML=depthOptions(s);
        }
        select.value=s.depth;
      });
      root.querySelectorAll('[data-open]').forEach(btn=>btn.setAttribute('aria-pressed',btn.dataset.open===s.seat));
      root.querySelector('.open-legend').innerHTML=legend(source(s));
      gridEl.innerHTML=grid(s);
      root.querySelector('output').innerHTML=detail(s);
    }
    onChange?.(s);
    if(ribbon)ribbon.innerHTML=ribbonContent(s);
    if(restore)el.querySelector(restore)?.focus({preventScroll:true});
  }
  function set(next,restore){
    if(next.book)s.switchBook(s,next.book);
    Object.assign(s,next);
    if(s.menu){
      s.active=s.openingID(s.book,s.depth,s.seat);
      show(s.menu.indexOf(s.active));
    }else show(s.seat,s.key);
    draw(restore);
  }
  switches.forEach(btn=>btn.onclick=()=>{
    if(btn.dataset.book!==s.book)set({book:btn.dataset.book});
  });
  el.querySelectorAll('[data-example]').forEach(btn=>btn.onclick=()=>{
    const [seat,depth]=btn.dataset.example.split(',');
    set({book:'multi',seat,depth:+depth,key:lesson.focus});
  });
  if(ribbon)ribbon.onclick=event=>{
    const btn=event.target.closest('[data-bb]');
    if(btn)set({depth:+btn.dataset.bb},'.depth-ribbon [aria-pressed=true]');
  };
  if(!root){
    const select=el.querySelector('.example-table .replay-head select');
    select.addEventListener('change',()=>{
      s.active=s.menu[+select.value];
      const node=s.nodes[s.active];
      if(node){
        s.switchBook(s,chipBook(node));
        s.depth=node.depth;
      }
      draw();
    });
    return;
  }
  s.onchange=seat=>{s.seat=seat;draw()};
  el.querySelectorAll('[data-depth-select]').forEach(select=>select.onchange=()=>set({depth:+select.value}));
  root.onclick=event=>{
    const btn=event.target.closest('button');
    if(btn?.dataset.open)set({seat:btn.dataset.open});
    if(btn?.dataset.slot)set({key:btn.dataset.slot},'.open-range [aria-pressed=true]');
  };
  gridEl.onkeydown=event=>{
    const delta={ArrowUp:-13,ArrowDown:13,ArrowLeft:-1,ArrowRight:1}[event.key];
    if(delta===undefined)return;
    event.preventDefault();
    const next=gridEl.children[ranks.indexOf(s.key)+delta];
    if(next)set({key:next.dataset.slot},'.open-range [aria-pressed=true]');
  };
}
