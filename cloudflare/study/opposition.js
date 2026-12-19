import nodes from './data.js';
import eq from './showdown.json' with {type:'json'};
import {actionName,matrixCells,approximate} from './evidence.js';

const children=new Map();
for(const [id,n] of Object.entries(nodes)){
  if(!n.parent||n.board)continue;
  const parent=nodes[n.parent];
  const code=n.line[0].split('-')[parent.line[0].split('-').filter(Boolean).length];
  if(code==='F')continue;
  const list=children.get(parent)||[];
  list.push({id,n,code});
  children.set(parent,list);
}
export const paths=n=>children.get(n)||[];
const combos=k=>k.length===2?6:k[2]==='s'?4:12;
export function available(hero,k){
  const [a,b]=k;
  const remaining=r=>4-Number(hero[0]===r)-Number(hero[1]===r);
  if(a===b)return remaining(a)*(remaining(a)-1)/2;
  const matching=Number(a===hero[0]||b===hero[0])+Number(a===hero[1]||b===hero[1]);
  const suited=4-(hero[2]==='s'?Math.min(1,matching):matching);
  return k[2]==='s'?suited:remaining(a)*remaining(b)-suited;
}

const cache=new WeakMap();
function holdingRows(n){
  if(!cache.has(n)){
    const rows=matrixCells(n).map(({name},i)=>({name,i,mass:n.mass[i]/100,
      freq:n.hands[name]?.freq||approximate(n,name)}));
    cache.set(n,rows);
  }
  return cache.get(n);
}

export function opposition(n,hero){
  if(!n.mass)return [];
  const rows=holdingRows(n);
  const equity=eq.matrix[rows.findIndex(r=>r.name===hero)];
  if(!equity)return [];
  const groups=n.actions.map(a=>({...a,raw:0,weight:0,won:0,blocked:[],kept:[]}));
  let before=0,after=0;
  for(const {name,i,mass,freq} of rows){
    if(!mass||!freq)continue;
    const w=mass*available(hero,name)/combos(name);
    before+=mass;after+=w;
    freq.forEach((p,j)=>{
      if(!p)return;
      const g=groups[j];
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
  if(!groups.length)return '';
  const baseline=new Map(groups.map(g=>[g.code,g.baseShare]));
  const gap=Math.max(...n.actions.map(a=>Math.abs(a.freq-(baseline.get(a.code)??0))));
  if(gap<=.05+Number.EPSILON)return '';
  const mass=groups.reduce((sum,g)=>sum+g.raw,0);
  return `只用約 ${mass.toFixed(2)} 組重建範圍。移除底牌前，行動頻率和原解最多已差 ${(gap*100).toFixed(2)} 個百分點。這是重建誤差，請勿把它算進阻擋效果。`;
}

const pct=x=>(x*100).toFixed(1)+'%';
const example=arr=>arr.slice(0,4).map(x=>x.name+' × '+x.w.toFixed(1)).join('、')||'無';
function evidence(g,hero){
  const change=(g.share-g.baseShare)*100;
  const label=g.code==='F'?'如果這批牌沒蓋，對 '+hero+' 仍有 '+pct(1-g.eq)+' 攤牌勝率。這部分能解釋為什麼想讓對手放棄 equity，但他原本未必能把這些勝率都實現。':
    g.code==='C'?'把這些願意跟的牌和蓋牌那段分開。被跟時的勝率還沒有扣掉投入的成本。不是全下時，還要看後面有沒有人加注、翻後誰先行。':
    '對手再加注後，這手牌還能跟或推嗎？如果對方用來再加注的牌大多能壓制這手牌，別忘了比較一開始平跟能保留多少 EV。';
  return `<div class="op-result">
    <strong>${actionName(g)}　${g.weight.toFixed(1)} 組 · ${pct(g.share)}</strong>
    <b>${hero} 對這段　${g.eq==null?'—':pct(g.eq)}</b>
    <small>移除底牌前 ${pct(g.baseShare)} → ${change>0?'+':''}${change.toFixed(2)} 個百分點</small>
    <p>剩下較多的牌有 ${example(g.kept)}。手上的 ${hero} 擋掉約 ${(g.raw-g.weight).toFixed(1)} 組，較多的是 ${example(g.blocked)}。</p>
    ${g.eq==null?'':`<p>${label}</p>`}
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

export function renderOpposition(el,node,hero){
  el.replaceChildren();
  if(node.board||!node.grid||!node.mass||!node.mass[holdingRows(node).findIndex(x=>x.name===hero)])return;
  const prior=ancestry(node);
  const list=paths(node).filter(v=>v.n.actor!==node.actor&&v.n.mass);
  if(prior?.n.mass)list.push({...prior,earlier:true});
  if(!list.length)return;
  const title=v=>v.earlier?'回頭看 '+v.n.actor+' '+v.code:v.code+' → '+v.n.actor;
  function paint(i){
    const target=list[i];
    const {n}=target;
    const all=opposition(n,hero);
    const groups=all.filter(g=>!target.earlier||g.code===target.code);
    const warning=reconstructionWarning(n,all);
    const lead=target.earlier?`回到 ${n.actor} 當時的決策，只挑出走 ${target.code} 的牌。這裡的比例以他當時整個範圍為分母。`:
      `${node.actor} 選擇 ${target.code}，輪到 ${n.actor}。已知 ${node.actor} 拿 ${hero}，對手能拿到的組合就少了一部分。比較移除這兩張底牌前後，各行動的占比怎麼變。`;
    el.innerHTML=`<section class="op-lab"><h3>${hero} 會把對手的哪些牌擋掉？</h3>
      <div class="ev-tabs">${list.map((x,j)=>`<button data-target="${j}" aria-pressed="${i===j}">${title(x)}</button>`).join('')}</div>
      <small>${n.line[0]||'第一家'} → ${n.actor}　·　<a href="#line/${target.id}">回到這個節點 ↗</a></small>
      <p>${lead}</p>
      ${warning?`<p style="color:var(--coral)">${warning}</p>`:''}
      <div class="op-groups">${groups.map(g=>evidence(g,hero)).join('')}</div>
      <details><summary>勝率、組合數怎麼算？</summary>
      <p>保留對手在這一步的到達權重與各牌打法，移除跟 ${hero} 衝突的組合，再按餘下組合數重算。例子取各段權重最大的四類。代表牌以外按 5 個百分點一格估算，組數先取整到 0.01，沒有重建其他玩家蓋掉的暗牌分布。比例是這位玩家單獨的條件估計，不能當全桌蓋牌率。</p>
      <p>權益另用 eval7 模擬，每對不同起手牌抽 ${eq.trials.toLocaleString()} 次合法花色與五張公牌，平手分半，單一對局最大標準誤約 0.1 個百分點。只估兩家一路攤牌，沒有計入第三家或翻後下注。這是獨立估計，不能代替上方解庫的 EV。對手仍在對抗整個範圍，並未針對這一手牌重新求解。</p></details>
      </section>`;
    el.querySelectorAll('[data-target]').forEach(b=>b.onclick=e=>{e.stopPropagation();paint(+b.dataset.target);});
  }
  paint(0);
}
