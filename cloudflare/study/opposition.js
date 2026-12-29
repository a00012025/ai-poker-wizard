import {available,handFrequency,classSize,weightNote,excessWeight,rangeEstimateNote} from './hand-classes.js';
import nodes from './data.js';
import eq from './showdown.json' with {type:'json'};
import {historyText,frequencyText as pct} from './notation.js';
import {actionColor} from './action-colors.js';
import {actionLabel,matrixCells,approximate} from './evidence.js';
import {withDecisions} from './on-demand.js';

// An equity-only visit can evaluate this module before any preflop menu.
let children;
function childIds(){
  const map=new Map();
  for(const id of Object.keys(nodes)){
    const n=nodes[id];
    if(!n.parent||n.board)continue;
    const parent=nodes[n.parent];
    if(!map.has(parent))map.set(parent,{ids:[]});
    map.get(parent).ids.push(id);
  }
  return map;
}

// A hand panel needs the action after just this parent's history. Siblings
// share that offset, including when an earlier player acts a second time.
export function paths(parent){
  const group=(children??=childIds()).get(parent);
  if(!group)return [];
  if(group.paths)return group.paths;
  const offset=parent.line[0].split('-').filter(Boolean).length;
  const list=[];
  for(const id of group.ids){
    const n=nodes[id],code=n.line[0].split('-')[offset];
    if(code!=='F')list.push({id,n,code});
  }
  group.paths=list;
  return list;
}

const cache=new WeakMap();
function holdingRows(n){
  // Nodes live for the whole isolate. Their decoded hands only live for this
  // request, so holding the node as a key would pin every reconstructed range.
  const hands=n.hands;
  if(!cache.has(hands)){
    const mass=n.mass;
    const rows=matrixCells(n).map(({name},i)=>{
      const hand=hands[name],exact=handFrequency(name,hand);
      return {name,i,mass:hand?.reach??mass[i]/100,freq:exact||approximate(n,name),approx:!exact};
    });
    cache.set(hands,rows);
  }
  return cache.get(hands);
}

export function opposition(n,hero){
  if(!n.mass||excessWeight(n))return [];
  const rows=holdingRows(n);
  const equity=eq.matrix[rows.findIndex(r=>r.name===hero)];
  if(!equity)return [];
  const groups=n.actions.map(a=>({...a,raw:0,weight:0,won:0,blocked:[],kept:[]}));
  let before=0,after=0;
  for(const {name,i,mass,freq,approx} of rows){
    if(!mass||!freq)continue;
    const w=mass*available(hero,name)/classSize(name);
    before+=mass;after+=w;
    freq.forEach((p,j)=>{
      if(!p)return;
      const g=groups[j];
      if(approx)g.approx=true;
      g.raw+=mass*p;
      g.weight+=w*p;
      g.won+=w*p*equity[i]/10000;
      if(mass>w)g.blocked.push({name,w:(mass-w)*p});
      if(w)g.kept.push({name,w:w*p,eq:equity[i]/10000});
    });
  }
  const largest=(a,b)=>b.w-a.w;
  return groups.filter(g=>g.raw>0).map(g=>({...g,share:g.weight/after,baseShare:g.raw/before,
    blocked:g.blocked.sort(largest),kept:g.kept.sort(largest),eq:g.weight?g.won/g.weight:null}));
}

export function reconstructionWarning(n,groups){
  const note=weightNote(n);
  if(!groups.length)return note;
  const baseline=new Map(groups.map(g=>[g.code,g.baseShare]));
  const gap=Math.max(...n.actions.map(a=>Math.abs(a.freq-(baseline.get(a.code)??0))));
  if(gap<=.05+Number.EPSILON)return note;
  const mass=groups.reduce((sum,g)=>sum+g.raw,0);
  return note+`只用約 ${mass.toFixed(2)} 組重建範圍。移除底牌前，行動頻率和原解最多已差 ${(gap*100).toFixed(2)}%。這是重建誤差，請勿把它算進阻擋效應。`;
}

// A previous raise can show only one action. Its precision depends on the
// contributing hands, while the reconstruction check needs every action.
export function opponentNote(node,groups,shown=groups){
  return reconstructionWarning(node,groups)+(shown.some(g=>g.approx)?rangeEstimateNote:'');
}

const example=arr=>arr.slice(0,4).map(x=>x.name+' × '+x.w.toFixed(1)).join('、')||'無';
function evidence(g,hero,node){
  const change=(g.share-g.baseShare)*100;
  return `<div class="op-result" style="--ink:${actionColor(g,node)}">
    <div class="ev-row"><strong><i></i>${actionLabel(g,node)}</strong><b>${pct(g.share)}</b></div>
    <div class="op-rail" aria-hidden="true"><i style="width:${100*g.share}%"></i></div>
    <small>原本 ${pct(g.baseShare)}，相差 ${change>0?'+':''}${change.toFixed(2)}%</small>
    <p>${hero} 對這段範圍的勝率　<b>${g.eq==null?'—':pct(g.eq)}</b></p>
    <details><summary>保留與被擋住的組合</summary>
      <p>約有 ${g.weight.toFixed(1)} 組可用，較常見的有 ${example(g.kept)}。</p>
      <p>${hero} 擋掉約 ${(g.raw-g.weight).toFixed(1)} 組，較多的是 ${example(g.blocked)}。</p>
      ${g.eq!=null&&g.code==='F'?`<p>這批棄牌如果能一路看到攤牌，對 ${hero} 仍有 ${pct(1-g.eq)} 的 equity。</p>`:''}
    </details>
  </div>`;
}
function ancestry(n){
  let current=n;
  while(current.parent){
    const p=nodes[current.parent];
    const code=current.line[0].split('-')[p.line[0].split('-').filter(Boolean).length];
    if(p.actor!==n.actor&&code!=='F')return {n:p,code,id:current.parent};
    current=p;
  }
}

const selected=new WeakMap();
const hasRange=n=>n.hasMass??n.mass?.some(v=>v>0);

function picker(list,index){
  if(list.length>4)return `<label>選擇對手和行動
    <select data-opponent>${list.map((x,j)=>`<option value="${j}" ${j===index?'selected':''}>${x.label}</option>`).join('')}</select></label>`;
  return `<div class="ev-tabs">${list.map((x,j)=>`<button data-target="${j}" aria-pressed="${j===index}">${x.label}</button>`).join('')}</div>`;
}

export function renderOpposition(el,node,hero){
  const panel=el.parentElement;
  if(panel)panel.ontoggle=null;
  el.replaceChildren();
  if(node.board||!node.grid||!node.mass||!node.mass[holdingRows(node).findIndex(x=>x.name===hero)])return;
  const prior=ancestry(node);
  const list=paths(node).filter(v=>v.n.actor!==node.actor&&hasRange(v.n)).map(v=>({...v}));
  if(prior&&hasRange(prior.n))list.push({...prior,earlier:true});
  if(!list.length)return;
  for(const target of list){
    const actor=target.earlier?target.n:node;
    const action=actor.actions.find(a=>a.code===target.code);
    const label=actionLabel(action,actor);
    target.label=target.earlier?`回看 ${actor.actor} ${label}`:`${label} → ${target.n.actor}`;
  }
  function details(target){
    const {n}=target;
    const all=opposition(n,hero);
    const groups=all.filter(g=>!target.earlier||g.code===target.code);
    const warning=opponentNote(n,all,groups);
    const context=`<small>${historyText(n)}　<a href="#line/${target.id}">回到這一手 ↗</a></small>`;
    if(!all.length&&warning)return context+`<p class="ev-warning">${warning}</p>`;
    const lead=target.earlier?`只看 ${n.actor} 當時選擇這個行動的牌。占比的分母是 ${n.actor} 當時的整個範圍。`:
      `下圖比較 ${n.actor} 在扣除 ${node.actor} 的 ${hero} 前後，各個行動的頻率。`;
    return `
      ${context}
      <p>${lead}</p>
      ${warning?`<p class="ev-warning">${warning}</p>`:''}
      <div class="op-groups">${groups.map(g=>evidence(g,hero,n)).join('')}</div>
      <details><summary>勝率與組合數的計算方式</summary>
      <p>先按對手每手牌的到達權重與行動頻率計算組合數，再扣掉與 ${hero} 衝突的組合，重算各行動的占比。每個行動列出權重最高的四種牌。試算只考慮這位對手，沒有還原其他人棄掉的牌，無法由此推算所有人都棄牌的機率。</p>
      <p>權益另用 eval7 模擬，每對不同手牌抽 ${eq.trials.toLocaleString()} 次合法花色與五張公共牌，平手分半，單一對局最大標準誤約 0.1%。只估兩家一路攤牌，沒有計入第三家或翻後下注。這是獨立估計，不能代替上方解庫的 EV。對手仍在對抗整個範圍，並未針對這一手牌重新求解。</p></details>
    `;
  }
  // Keep the chooser active while a reply is in flight. Only the selected
  // opponent needs hand weights, and only when the reader opens this panel.
  function show(i){
    selected.set(el,{node,i});
    el.innerHTML=`<section class="op-lab">${picker(list,i)}<div class="op-body"></div></section>`;
    if(!panel)return;
    const target=list[i];
    const load=()=>{
      if(!panel.open)return;
      panel.ontoggle=null;
      const body=el.querySelector('.op-body');
      withDecisions(body,[target.id],()=>{body.innerHTML=details(target);},['showdown']);
    };
    panel.ontoggle=load;
    load();
  }
  el.onchange=e=>{
    if(!e.target.matches('[data-opponent]'))return;
    show(+e.target.value);
    el.querySelector('[data-opponent]').focus({preventScroll:true});
  };
  el.onclick=e=>{
    const b=e.target.closest('[data-target]');
    if(!b)return;
    e.stopPropagation();
    show(+b.dataset.target);
    el.querySelector('[data-target][aria-pressed=true]').focus({preventScroll:true});
  };
  const prev=selected.get(el);
  show(prev?.node===node?prev.i:0);
}
