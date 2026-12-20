import {classes as cellNames,initialClass} from './hand-classes.js';
import {postGrid,tendency} from './post-grid.js';
import {pct,frequencyText,events,historyText,stageText,boardText,inlineCards,optionCards} from './notation.js';
import {share} from './share.js';
import {actionColors,actionColor} from './action-colors.js';
import {evidenceStyle} from './evidence-style.js';
import {boundary} from './insights.js';
import {decisionNote} from './equity-note.js';
import {residual} from './residual.js';
import nodes from "./data.js";
import {renderComposition} from './composition.js';
import {renderOpposition} from './opposition.js';
import {renderPostcombo} from './postcombo.js';
import {withDecisions} from './on-demand.js';

export function strategyRows(node, key) {
  const hand = node.hands[key];
  if (!hand) return null;
  const complete = node.actions.every((_, i) => Number.isFinite(hand.ev[i]));
  const best = complete ? Math.max(...hand.ev) : null;
  return node.actions.map((action, i) => ({
    action,
    range: action.freq,
    freq: hand.freq[i],
    ev: hand.ev[i],
    loss: complete ? best - hand.ev[i] : null
  }));
}

export {frequencyText,pct};

function value(n) {
  if (!Number.isFinite(n)) return "—";
  if (n===0) return "0";
  if (n && Math.abs(n) < .0005) return n > 0 ? "＜.001" : "＞−.001";
  return n.toFixed(3);
}

function cards(board) {
  return (board.match(/../g) || []).map(([rank,suit]) =>
    `<span class="ev-card ink-${suit}">${boardText(rank+suit)}</span>`).join("");
}

export function actionLabel({code,jam},n){
  if(code==='C'){
    if(jam)return '跟全下';
    return n?.actor==='SB'&&!n.board&&!n.line[0].includes('R')?'補盲':'跟注';
  }
  if(code==='F')return '棄牌';
  if(code==='X')return '過牌';
  if(code==='RAI')return !n?.board&&new Set(n?.stacks).size>1?'全下到 '+n.depth+'bb':'全下';
  const amount=code.slice(1)+'bb';
  if(jam)return '全下到 '+amount;
  const bet=n?.board&&!n.line[n.board.length/2-2].includes('R');
  return (bet?'下注 ':'加到 ')+amount;
}

export function bar(node, frequencies) {
  const parts=node.actions.map((a,i)=>frequencies[i]?
    `<i style="flex:${frequencies[i]};background:${actionColor(a,node)}"></i>`:'');
  return `<span aria-hidden="true" class="ev-bar">${parts.join('')}</span>`;
}

function actionMix(node, freq) {
  return node.actions.flatMap((a,i)=>freq[i]?[`${actionLabel(a,node)} ${pct(freq[i])}`]:[]).join(' · ');
}

export function caption(node) {
  return `${node.actor} ${node.depth}bb · ${historyText(node)}`;
}

function positions(node) {
  const initial=events(node).filter(s=>s.street===0);
  const seats=node.positions.map((pos,i)=>{
    const bounty=node.bounties?.[i];
    const first=initial.find(step=>step.seat===pos);
    return `<div class="${pos===node.actor?'ev-active':''}">${pos}
      <strong>${node.stacks[i]}</strong>${first?.verb||'—'}
      ${bounty!=null?`<div>◎ ${bounty}</div>`:''}</div>`;
  });
  return `<div class="ev-seats">${seats.join('')}</div>
    <small>起始籌碼（bb，扣除前注）及翻前第一個動作${node.bounties?.some(b=>b!=null)?' · ◎ 賞金（bb）':''}</small>`;
}

function heading(group,index){
  const node=group[index];
  const picker=group.length>1?`<select data-ev-node aria-label="切換情境">
    ${group.map((n,i)=>`<option value="${i}" ${index===i?'selected':''}>${index===i?
      `切換情境  ${i+1} / ${group.length}`:`${i+1} · ${optionCards(caption(n))} · ${stageText(n)}`}</option>`).join('')}</select>`:'';
  return `<div class="ev-context"><div class="ev-row">
      <strong>${node.actor} <span>${node.depth}bb</span></strong><span>${stageText(node)}</span><span>底池 ${node.pot}bb</span>${picker}
    </div>${node.board?`<div class="ev-board">${cards(node.board)}</div>`:''}
    <div class="ev-path">${inlineCards(historyText(node))}</div>
    <details><summary>座位、籌碼與翻前動作</summary>${positions(node)}</details></div>`;
}

function rangeSummary(node) {
  const players=Object.entries(node.equity);
  const eq=players.length?`<div class="ev-equity">範圍權益　${players.map(([seat,x])=>`${seat} <b>${pct(x)}</b>`).join('　')}</div>`:'';
  return `<div class="ev-head">${node.actor} 全範圍</div>
    ${bar(node,node.actions.map(a=>a.freq))}
    <div class="ev-legend">${node.actions.map(a => a.freq?
      `<span><i style="--ink:${actionColor(a,node)}"></i>${actionLabel(a,node)} <b>${pct(a.freq)}</b></span>`:'').join('')}</div>${eq}`;
}

const cellIndex = new Map(cellNames.map((name,i)=>[name,i]));

export function matrixCells(node) {
  return Array.from(node.grid,(index,i)=>({name:cellNames[i],action:node.actions[index],index}));
}

export function approximate(node,key){
  const i=cellIndex.get(key);
  if(i===undefined||!node.grid||!node.mixes)return null;
  if(node.mixes[key])return node.mixes[key].map(n=>n/20);
  const index=node.grid[i];
  return node.actions[index]?node.actions.map((_,j)=>+(j===+index)):null;
}

const lossBands=["＜0.005","0.005–0.025","0.025–0.1","0.1–0.5","0.5–1","≥1"];
const lossColors=[actionColors.call,'#278d9e','#8275b3','#cb8523','#ca5a3d',actionColors.raise];

export function costCell(node,choice,key){
  const i=cellIndex.get(key);
  if(i===undefined||!node.grid||i>=node.grid.length)return null;
  const band=Number(node.costs?.[choice]?.[i]);
  return Number.isFinite(band)?{band,description:actionLabel(node.actions[choice],node)+" 損失 "+lossBands[band]+" bb"}:null;
}

const shape=k=>k[2]||'p';

function matrix(node,key,choice,filter) {
  const costs=node.costs?.[choice];
  const controls=node.costs?`<div class="ev-tabs" role="group" aria-label="選擇矩陣指標">
    <button data-cost="-1" aria-pressed="${!costs}">最高頻行動</button>
    ${node.actions.map((a,i)=>`<button data-cost="${i}" aria-pressed="${choice===i}">都${actionLabel(a,node)}</button>`).join('')}</div>`:'';
  const buttons=matrixCells(node).map(({name,action},i)=>{
    const tint=costs?lossColors[costs[i]]:action&&actionColor(action,node);
    const text=costs?lossBands[costs[i]]&&'損失 '+lossBands[costs[i]]+' bb':action&&actionLabel(action,node);
    const label=name+' · '+(text||'無資料')+(node.hands[name]?' · 含 EV':'');
    return `<button data-hand="${name}" data-shape="${shape(name)}" data-full="${!!node.hands[name]}" tabindex="${name===key?0:-1}"
      ${tint?`style="--ink:${tint}"`:'class="ev-missing"'} aria-label="${label}" title="${label}" aria-pressed="${name===key}">${name}</button>`;
  });
  const legend=costs?lossBands.map((b,i)=>`<span><i style="--ink:${lossColors[i]}"></i>${b}</span>`):
    node.actions.map(a=>`<span><i style="--ink:${actionColor(a,node)}"></i>${actionLabel(a,node)}</span>`);
  const hint=costs?'固定選這個行動，比各手最高 EV 少幾個 bb？區間含下界、不含上界。未重算對手的反制。':
    '底色顯示這手牌最常用的行動。點選看混合頻率，有底線的牌另附 EV。';
  const types=[['p','口袋對'],['s','同花'],['o','不同花'],['all','全部']];
  return `<div class="ev-head">翻前手牌表</div>${controls}
    <small>${hint}${node.grid.includes('-')?'斜線格沒有資料。':''}</small>
    <div class="ev-legend">${legend.join('')}</div>
    <div class="ev-shapes" role="group" aria-label="篩選牌型">${types.map(([id,name])=>
      `<button data-shape-filter="${id}" aria-pressed="${filter===id}">${name}</button>`).join('')}</div>
    <div class="ev-hands ev-matrix" data-show="${filter}">${buttons.join('')}</div>`;
}

function handPicker(node,key,choice,filter,rank) {
  if(node.board&&Object.keys(node.hands).length>30)return postGrid(node,key,rank);
  if(node.grid)return matrix(node,key,choice,filter);
  return `<div class="ev-head">選擇手牌</div>
    <div class="ev-hands">${Object.entries(node.hands).map(([name,hand])=>{
      const label=name+' · '+actionMix(node,hand.freq);
      return `<button data-hand="${name}" aria-pressed="${key===name}" title="${label}" aria-label="${label}">
        ${name}${bar(node,hand.freq)}</button>`;
    }).join('')}</div>`;
}

function handSelect(node,key) {
  const names=node.grid?cellNames.slice(0,node.grid.length):Object.keys(node.hands);
  if(!names.includes(key))names.unshift(key);
  return `<select data-ev-hand aria-label="選擇手牌">${names.map(k=>
    `<option ${key===k?'selected':''}>${k}</option>`).join('')}</select>`;
}

function mainAction(node,key) {
  const freq=approximate(node,key);
  if(freq)return bar(node,freq)+actionMix(node,freq)+'<small>此牌未收錄 EV。頻率以 5 個百分點一格估算，極低頻行動可能顯示為零。</small>';
  const action=node.grid&&node.actions[node.grid[cellIndex.get(key)]];
  return action?'最高頻 '+actionLabel(action,node)+'（未收錄明細）':'這個情境沒有 '+key+' 的資料，請換一手牌。';
}

function detail(node,key,raw) {
  const rows=strategyRows(node,key);
  if(!rows)return `<div class="ev-note">${mainAction(node,key)}</div>`;
  const cells=rows.map(({action,freq,ev,loss})=>
    `<div class="ev-numbers" style="--ink:${actionColor(action,node)}">
      <span><i></i>${actionLabel(action,node)}</span>
      <span><span class="ev-scale" aria-hidden="true"><i style="width:${100*freq}%"></i></span><b>${pct(freq)}</b></span>
      <span class="${loss===0?'ev-best':''}">${value(raw?ev:loss)}</span>
    </div>`).join('');
  const note=residual(node,key);
  return `<div class="ev-numbers ev-titles">
      <span>行動</span><span>${key} 頻率</span><span>${raw?'EV':'EV 差距'}</span>
    </div>${cells}
    <div class="ev-row ev-detail-note"><small>等效 ${+node.hands[key].reach.toFixed(3)} 組 · EV 單位 ${node.unit}</small>
      <button data-ev-value>${raw?'看 EV 差距':'看 EV 原值'} ⇄</button></div>
    ${note?`<small class="ev-warning">${note}</small>`:''}`;
}

function contrast(node,key) {
  const pair = boundary(node,key);
  if (!pair) return "";
  const {keys:[a,b],action,freq,loss}=pair;
  const name=actionLabel(action,node);
  const question=!a[2]
    ?"口袋對提高一級後，對手原本的兩張高牌，有哪些只剩一張比你大？"
    : a[0]===b[0]
      ?"換了踢腳，哪些對局從落後變成平分，甚至反過來領先？"
      :"比較兩手牌各自擋掉哪些組合，再看它們對剩餘範圍的勝率差多少。";
  return `<summary>比較相鄰牌型　${a} 和 ${b}</summary>
    <p>${name} 的頻率從 ${pct(freq[0])} 變成 ${pct(freq[1])}。兩手都選${name}，會比各自的最佳行動少賺多少？</p>
    <div class="ev-tabs">${[a,b].map((k,i)=>`<button data-peer="${k}">${k}　${value(loss[i])} ${node.unit} ↗</button>`).join('')}</div>
    <p>${question}</p>
    <small>限同類相鄰牌型且有完整 EV，包含兩張牌一起平移。優先挑選含 ${key}、行動頻率差至少 20 個百分點的組合，再找 EV 損失差距最大的一組。</small>`;
}

function compare(group, current, key) {
  const buttons=group.map((node,i)=>{
    const freq=node.hands[key]?.freq;
    return `<button data-node="${i}" aria-pressed="${i===current}">
      <span><b>${i+1}　${inlineCards(caption(node))}</b><small>${stageText(node)}</small></span>
      <span>${freq?bar(node,freq)+actionMix(node,freq):mainAction(node,key)}</span></button>`;
  });
  return `<small>點選一列切換情境。位置、籌碼或行動線可能同時改變。</small>
    <div class="ev-compare">${buttons.join('')}</div>`;
}

function shell(){
  return `<style>${evidenceStyle}</style><section class="ev-lab" aria-label="解庫對照">
    <div class="ev-top"></div>
    <div class="ev-grid">
      <div class="ev-strategy">
        <div class="ev-hand"></div>
        <div aria-live="polite" class="ev-detail"></div>
        <div class="ev-summary"></div>
      </div>
      <div class="ev-picker"></div>
    </div>
    <details class="ev-edge"></details>
    <details class="ev-more"><summary></summary><div></div></details>
    <details><summary>哪些牌組成這個範圍？</summary><div class="ev-composition"></div></details>
    <details><summary>這手牌會擋到對手哪些組合？</summary><div class="ev-opposition"></div></details>
    <details><summary>比較花色、聽牌與阻擋效果</summary><div class="ev-post"></div></details>
    <details><summary>頻率和 EV 怎麼看？</summary>
      <p>EV 差距是這手牌最高的平均 EV 減去所選行動的 EV。零表示兩者相同或差距低於顯示精度，破折號表示缺少資料。只在同一個決策點比較。</p>
      <p>等效組數沿用解庫權重，偶爾會略高於實體組數。手牌以可用花色的到達權重加權，只計到達權重至少 0.5% 的組合。不能直接據此判斷特定花色的損失。全範圍的行動頻率取自原解，包含未列出的手牌。</p>
      </details>
    <div class="ev-links"></div>
    <div class="ev-share"></div>
  </section>`;
}

function bindPicker(root,setHand,chooseCost,chooseShape){
  root.onkeydown=event=>{
    const matrix=event.target.closest('.ev-matrix');
    if(!matrix)return;
    const width=getComputedStyle(matrix).gridTemplateColumns.split(' ').length;
    const step={ArrowLeft:-1,ArrowRight:1,ArrowUp:-width,ArrowDown:width}[event.key];
    if(!step)return;
    event.preventDefault();
    // A full range has vacant slots. A filtered phone grid packs visible hands together.
    const full=matrix.classList.contains('post-grid')&&getComputedStyle(root.querySelector('.rank-filter')).display==='none';
    const cells=full?matrix.children:[...matrix.querySelectorAll('button')].filter(b=>b.offsetWidth);
    const start=full?Number(event.target.dataset.cell):cells.indexOf(event.target);
    let slot=start;
    do{
      slot+=step;
      if(Math.abs(step)===1&&Math.floor(slot/width)!==Math.floor(start/width))return;
    }while(cells[slot]?.hasAttribute('data-absent'));
    const next=cells[slot];
    next?.focus();
    if(next)setHand(next.dataset.hand);
  };
  root.querySelector('.ev-picker').onclick=event=>{
    const b=event.target.closest('button');
    if(!b)return;
    if(b.dataset.cost!=null)chooseCost(+b.dataset.cost);
    if(b.dataset.shapeFilter)chooseShape(b.dataset.shapeFilter);
    if(b.dataset.hand)setHand(b.dataset.hand);
    if(b.hasAttribute('data-ev-show'))root.querySelector('.ev-detail').scrollIntoView({block:'center'});
  };
}

export function renderEvidence(el,nodeIds,initialHand,inTree=false,onHand) {
  const group=nodeIds.map(id=>nodes[id]);
  if(!group.length||group.some(n=>!n)){
    el.textContent='本篇節點資料不完整，暫時無法比較。';
    return;
  }
  withDecisions(el,[nodeIds[0]],()=>mountEvidence(el,nodeIds,group,initialHand,inTree,onHand));
}

function mountEvidence(el,nodeIds,group,initialHand,inTree,onHand){
  let index=0,choice=-1,raw=false;
  let suggest=typeof initialHand==='function'?initialHand:null;
  let key=suggest?null:initialHand||initialClass(group[0]),filter,rank=key?.[0];
  el.innerHTML=shell();
  const root=el.querySelector('.ev-lab'),get=s=>root.querySelector(s);
  // Captions use the public metadata. Only an expanded comparison needs
  // the hand at every decision, including duplicate entries in lesson order.
  const more=get('.ev-more'),comparison=more.querySelector('div');
  more.hidden=group.length===1;
  function compareAll(){
    if(!more.open)return;
    withDecisions(comparison,nodeIds,()=>{comparison.innerHTML=compare(group,index,key);});
  }
  more.ontoggle=compareAll;
  function show(i=0){
    index=i;
    if(suggest){key=suggest(group[index],index);rank=key[0];}
    choice=-1;
    if(filter!=='all')filter=shape(key);
    const node=group[index];
    get('.ev-top').innerHTML=heading(group,index);
    get('.ev-links').innerHTML=`${inTree?'':`<a href="#line/${nodeIds[index]}">沿著行動樹看 →</a>`}
      <a href="${node.url}" rel="noopener noreferrer" target="_blank">GTO Wizard ↗</a>`;
    const caution=decisionNote(nodeIds[index]);
    get('.ev-summary').innerHTML=(caution?`<p class="tree-caution">${caution}</p>`:'')+rangeSummary(node);
    get('.ev-hand').innerHTML=`<label>指定手牌 ${handSelect(node,key)}</label>`;
    picker();
    refresh();
  }
  function select(i,scroll=false){
    withDecisions(root,[nodeIds[i]],()=>{
      show(i);
      get('[data-ev-node]').focus({preventScroll:true});
      if(scroll)get('.ev-top').scrollIntoView({block:'start'});
    });
  }
  function picker(){
    get('.ev-picker').innerHTML=handPicker(group[index],key,choice,filter,rank)+'<div class="ev-peek"></div>';
  }
  function focusDetail(name){
    setHand(name);
    get('[data-ev-hand]').focus({preventScroll:true});
    get('.ev-detail').scrollIntoView({block:'center'});
  }
  function setHand(name){
    suggest=null;
    key=name;
    if(get('[data-post-rank]')){
      if(rank==='all')get('.post-tendency').innerHTML=tendency(group[index],name[0]);
      else if(!name.includes(rank))chooseRank(name[0]);
    }else if(filter!=='all'&&shape(name)!==filter)chooseShape(shape(name));
    get('[data-ev-hand]').value=key;
    for(const b of root.querySelectorAll('[data-hand]')){
      const selected=b.dataset.hand===key;
      b.setAttribute('aria-pressed',String(selected));
      if(b.dataset.shape||b.hasAttribute('data-cell'))b.tabIndex=selected?0:-1;
    }
    onHand?.(key);
    refresh();
    // Nested charts consume their own clicks. Keyboard movement has no click.
    root.dispatchEvent(new Event('study-hand',{bubbles:true}));
  }
  function refresh(){
    const node=group[index],present=node.grid||Object.hasOwn(node.hands,key);
    if(!inTree)get('.ev-share').innerHTML=present?share('spot/'+nodeIds[index]+'/'+key):'這個情境沒有這手牌的資料，請選其他手牌再分享。';
    const cell=choice<0?null:costCell(node,choice,key);
    get('.ev-detail').innerHTML=(cell?`<small class="ev-warning">${key} · ${cell.description}</small>`:'')+detail(node,key,raw);
    const mix=node.hands[key]?.freq||approximate(node,key);
    get('.ev-peek').innerHTML=`<strong>${key}</strong><span>${cell?cell.description:mix?actionMix(node,mix):'未收錄'}</span>
      <button data-ev-show>看明細 ↑</button>`;
    get('.ev-edge').innerHTML=contrast(node,key);
    get('.ev-edge').hidden=!get('.ev-edge').firstChild;
    more.querySelector('summary').textContent=key+' 在其他情境怎麼打？';
    compareAll();
    for(const [cls,render] of [['composition',renderComposition],['opposition',renderOpposition],['post',renderPostcombo]]){
      const view=get('.ev-'+cls);
      render(view,node,key,focusDetail);
      view.parentElement.hidden=!view.firstChild;
    }
  }
  function chooseRank(value){
    rank=value;
    const matrix=get('.post-grid');
    get('[data-post-rank]').value=value;
    matrix.dataset.rank=value;
    get('.post-tendency').innerHTML=tendency(group[index],value==='all'?key[0]:value);
    const cells=[...matrix.querySelectorAll('button')];
    const visible=cells.filter(b=>value==='all'||b.dataset.hand.includes(value));
    const active=visible.find(b=>b.dataset.hand===key)||visible[0];
    for(const b of cells){
      b.dataset.rankMatch=b.dataset.hand.includes(value);
      b.tabIndex=b===active?0:-1;
    }
  }
  function chooseShape(id){
    filter=id;
    const matrix=get('.ev-matrix');
    if(!matrix)return;
    matrix.dataset.show=filter;
    for(const b of root.querySelectorAll('[data-shape-filter]'))b.setAttribute('aria-pressed',String(b.dataset.shapeFilter===filter));
    const buttons=[...matrix.querySelectorAll('button')].filter(b=>b.offsetWidth);
    const active=buttons.find(b=>b.dataset.hand===key)||buttons[0];
    for(const b of buttons)b.tabIndex=b===active?0:-1;
  }
  bindPicker(root,setHand,i=>{
    choice=i;
    picker();
    get(`[data-cost="${choice}"]`).focus({preventScroll:true});
    refresh();
  },chooseShape);
  root.onchange=event=>{
    if(event.target.matches('[data-post-rank]'))chooseRank(event.target.value);
    if(event.target.matches('[data-ev-hand]'))setHand(event.target.value);
    if(event.target.matches('[data-ev-node]'))select(+event.target.value);
  };
  root.onclick=event=>{
    const button=event.target.closest('button');
    if(!button)return;
    if(button.dataset.peer)focusDetail(button.dataset.peer);
    if(button.dataset.node!=null)select(+button.dataset.node,true);
    if(button.hasAttribute('data-ev-value')){
      raw=!raw;
      refresh();
      get('[data-ev-value]').focus({preventScroll:true});
    }
  };
  show();
}
