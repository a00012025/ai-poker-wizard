import nodes from './data.js';
import samples from './equity.json' with {type:'json'};
import {actionName} from './evidence.js';

const ranks='23456789TJQKA';
const suits={s:'♠',h:'♥',d:'♦',c:'♣'};
const display=c=>c.replace(/[shdc]/g,s=>suits[s]);
const streets=n=>n.line.filter(Boolean).flatMap(s=>s.split('-'));
const pct=x=>+(100*x).toFixed(1)+'%';
const post=Object.entries(nodes).filter(([,n])=>n.board);
const idOf=new Map(post.map(([id,n])=>[n,id]));
const lines=new Map();
for(const [id,n] of post){
  if(nodes[n.parent]?.board!==n.board)continue;
  const code=streets(n).at(-1);
  if(!lines.has(n.parent))lines.set(n.parent,[]);
  lines.get(n.parent).push({id,node:n,code});
}

export const branches=node=>lines.get(idOf.get(node))||[];
const boardRanks=b=>b.match(/../g).map(c=>c[0]);
const runs=Array.from({length:10},(_,i)=>('A'+ranks).slice(i,i+5));
const count=(a,r)=>a.filter(x=>x===r).length;
const faces=r=>[...new Set(r)].sort((a,b)=>ranks.indexOf(b)-ranks.indexOf(a));

export function rankDraws(board,key){
  const publicRanks=boardRanks(board),all=publicRanks.concat(key[0],key[1]);
  const missing=runs.map(s=>[...s].filter(r=>!all.includes(r)));
  const straight=missing.some(a=>!a.length);
  const next=straight?[]:[...new Set(missing.filter(a=>a.length===1).flat())];
  const groups=faces(all).map(r=>count(all,r)).sort((a,b)=>b-a);
  const pocket=key[0]===key[1];
  const high=faces(publicRanks)[0];
  const made=groups[0]===4?'四條':groups[0]===3&&groups[1]>=2?'葫蘆':
    straight?'順子':groups[0]===3?pocket?'暗三條':'三條':
    groups[1]===2?'兩對':groups[0]===1?'高牌':
    pocket?ranks.indexOf(key[0])>ranks.indexOf(high)?'超對':'口袋對':
    key.slice(0,2).includes(high)?'頂對':publicRanks.some(r=>count(publicRanks,r)===2)?'公牌一對':'一對';
  return {straight,next,made};
}

// Filter suit-level samples by full board, history, position, and solution.
export function shapes(node,key){
  const deal=samples[idOf.get(node)];
  const exact=deal?.board===node.board&&deal.mode===node.mode&&deal.depth===node.depth&&
    deal.line.every((s,i)=>s===node.line[i])?deal.players[node.actor]?.rows:null;
  const board=node.board.match(/../g);
  const combos=[];
  for(const s of Object.keys(suits))for(const t of Object.keys(suits)){
    if(key[2]==='s'?s!==t:key[2]==='o'?s===t:s>=t)continue;
    const a=key[0]+s,b=key[1]+t;
    if(board.includes(a)||board.includes(b))continue;
    const sample=exact?.find(([c])=>c===a+b||c===b+a);
    if(exact&&!sample)continue;
    const cards=[...board,a,b];
    const suited=Object.keys(suits).map(u=>cards.filter(c=>c[1]===u)).sort((a,b)=>b.length-a.length)[0];
    const flush=suited.length>=5;
    const sf=flush&&runs.some(run=>[...run].every(r=>suited.some(c=>c[0]===r)));
    combos.push({combo:a+b,flush,sf,draw:suited.length===4,back:board.length===3&&suited.length===3,
      equity:sample?.[1],weight:sample?.[2]});
  }
  return combos;
}

function most(arr){return arr.indexOf(Math.max(...arr));}

export function breakdown(node,key){
  const hand=node.hands[key],i=most(hand.freq);
  const passive=node.actions.findIndex(a=>a.code==='C'||a.code==='X');
  const other=i!==passive&&passive>=0?passive:most(hand.ev.map((v,j)=>j===i?-Infinity:v));
  const combos=shapes(node,key);
  const kind=rankDraws(node.board,key);
  let peer=null,score=-Infinity;
  for(const [name,h] of Object.entries(node.hands)){
    if(name===key)continue;
    const comparable=rankDraws(node.board,name).made===kind.made;
    const shared=[...name.slice(0,2)].some(r=>key.slice(0,2).includes(r));
    const change=Math.abs(h.freq[i]-hand.freq[i]);
    const strength=(comparable?1:0)+(shared?.25:0)+change+Math.min(h.reach,1)*.05;
    if(strength>score){score=strength;peer=name;}
  }
  return {i,other,peer,choice:node.actions[i],gap:hand.ev[i]-hand.ev[other],combos,comboCount:combos.length,kind};
}

function texture(node,key,d){
  const {kind,combos}=d;
  const direct=kind.next.length?'下一張發出 '+kind.next.join(' 或 ')+' 就能成順。算勝張時，別漏掉對手能做出更大順子或同花的情況。':'';
  const title='只看點數，'+key+' 是'+kind.made+'。'+direct;
  const exact=combos.some(c=>c.equity!=null);
  const desc=c=>c.sf?'同花順':c.flush?'同花':c.draw?'聽花':c.back?'後門花':'';
  const variants=combos.map(c=>`<span>${display(c.combo)} ${desc(c)} ${exact?c.equity+'%':''}</span>`).join('');
  return `<p>${title}</p><div class="variants">${variants}</div><small>${exact?
    '只列出到達權重至少 0.5% 的花色組合。勝率是對上對手目前的範圍計算，四捨五入到 1%。若下注被跟，還得改用跟注範圍重算。':
    '這裡只排除與公牌衝突的組合。列出的花色，有些可能在先前的行動中就已經被篩掉。'}各動作的 EV 按每種花色實際走到這一步的權重平均。</small>`;
}

export function interaction(board,combo){
  const hole=[combo.slice(0,2),combo.slice(2)];
  if(board==='Ks7s2s'){
    const spades=10-hole.filter(c=>c[1]==='s').length;
    return {target:'兩張黑桃',initial:45,remaining:spades*(spades-1)/2};
  }
  const target=board.startsWith('7d6c5c')?board.endsWith('9c')?'T8':'98':
    board.startsWith('Ad6s2h')?'A6':'AK';
  const counts=[...target].map(r=>4-count(boardRanks(board),r));
  const left=counts.map((n,i)=>n-count(hole.map(c=>c[0]),target[i]));
  return {target,initial:counts[0]*counts[1],remaining:left[0]*left[1]};
}

function boardEffect(node,d){
  const board=node.board;
  const groups=d.combos.map(c=>({...interaction(board,c.combo),combo:c.combo}));
  const first=groups[0];
  const last=groups.find(g=>g.remaining!==first.remaining);
  const text=board==='Ks7s2s'?
    '手裡一張黑桃，對手能做成同花的組合就會減少。若手裡兩張都是黑桃，自己也已經成花。這時要找的是哪些小花或帶一張大黑桃的牌願意付錢。':
    board==='Ks7d2h'?
      'AK 是頂對頂踢腳。擋住 AK，可能少遇到一些強牌跟注。先確認對手翻前有沒有把 AK 全拿去加注。若這條線根本沒有 AK，就不會有這個效果。':
    board==='Ad6s2h6c'?
      '轉牌再出一張 6，A6 成了葫蘆。A2 原本的兩對則被公牌取代，現在和 AK 同樣拿 A 和 6 兩對，踢腳輸給 K。':
    board.startsWith('Ad6s2h')?
      'A6 有兩對。手上有 A 會同時擋住 A6 和其他 Ax。少撞上兩對是好事，但若想向較弱的頂對收錢，願意付錢的組合也變少了。':
    board==='7d6c5c9c'?
      '一張 8 就有順，T8 卻能湊到 T 高順。公牌已有三張梅花，單擋住 T8 無法排除對方拿兩張梅花成花。':
    board==='7d6c5cKd'?
      'K 讓 KQ 從兩張高牌變成頂對，98 仍是順子。準備打第二槍時，把新中頂對的組合和翻牌已經成順的組合分開數。':
    '98 已經做成 9 高順。拿著 8，除了減少對手的 98，也會擋掉部分帶 8 的順子聽牌。對超對來說，少碰到順子有利，少一些願意付錢的聽牌卻可能降低下注收益。';
  return `<p>對手的 ${first.target} 扣掉公牌後最多有 ${first.initial} 組。手上拿 ${display(first.combo)}，就剩 ${first.remaining} 組${last?'，換成 '+display(last.combo)+' 剩 '+last.remaining+' 組':''}。這裡只扣掉已知的牌，還沒乘上各組走到這一步的頻率。${text}</p>`;
}

function blocker(node,d){
  const reason=d.combos.every(c=>c.flush)?"這些組合都已成花。對手若拿較小的花，願意跟到多大？手上的兩張牌又擋掉哪些原本會跟的同花聽牌？":d.kind.straight?'順子要向哪些更差的牌收錢？如果手上的牌正好擋住對方的跟注組合，下注能拿到的價值就會變少。':
    ['兩對','三條','暗三條','葫蘆','四條','超對','頂對'].includes(d.kind.made)?
      '先找出哪些更差的牌願意跟注。若手上兩張牌剛好擋住一批跟注，就要比較慢打能不能留下更多詐唬。':
    d.kind.next.length?'拿聽牌下注，有機會逼走目前領先的牌，被跟還能靠下一張反超。但若被加注就得棄牌，原本過牌可能看到下一張的機會也要算進成本。':
      '如果少掉的是對手本來要蓋的牌，詐唬反而吃虧。少掉原本會繼續的牌，其他條件不變時才更容易直接收池。';
  const facing=node.actions.some(a=>a.code==='F');
  const check=facing?'面對下注，跟注能留下哪些詐唬？改成加注，哪些更差的牌會跟，又有哪些更好的牌會蓋？':reason;
  return boardEffect(node,d)+`<p>${check}</p>`;
}

function reaction(node,key){
  const rows=branches(node).map(({id,code,node:child})=>{
    const action=node.actions.find(a=>a.code===code);
    const name=actionName(action);
    const response=child.actions.map(a=>actionName(a)+' '+pct(a.freq)).join('、');
    const freq=node.hands[key].freq[node.actions.indexOf(action)];
    return `<p>${key} 選擇「${name}」的頻率是 ${pct(freq)}。<a href="#line/${id}">換到 ${child.actor} 看 →</a><br>${response}</p>`;
  });
  if(!rows.length)return '';
  return `<details><summary>同一街對手怎麼回應？</summary>${rows.join('')}<small>這些比例反映對手面對整個範圍的回應，尚未依照手上的 ${key} 扣掉對手不可能持有的組合。</small></details>`;
}

function contrast(node,key,d){
  const h=node.hands[key],p=node.hands[d.peer];
  const action=actionName(d.choice),alternative=actionName(node.actions[d.other]);
  const value=x=>Math.abs(x)<.000005?'幾乎相同':(x>0?'多 ':'少 ')+Math.abs(x).toFixed(5)+' '+node.unit;
  return `<p>${key} 最常選 ${action}（${pct(h.freq[d.i])}），平均 EV 和 ${alternative} 比，${value(d.gap)}。${d.gap<0?'最常用的打法，合併花色後未必有最高的平均 EV。':''}</p>
    ${p?`<button type="button" data-compare="${d.peer}">換成 ${d.peer} · ${action} ${pct(p.freq[d.i])} →</button>
    <p>${d.peer} 約 ${+p.reach.toFixed(2)} 組，${action} 比 ${alternative} ${value(p.ev[d.i]-p.ev[d.other])}。比較兩手牌各自能贏哪些牌、擋住哪些對手組合，再判斷能不能用同一個打法。</p>`:''}`;
}

export function renderPostcombo(el,node,key,onPick){
  if(!node.board||!node.hands[key]){el.innerHTML='';return;}
  const d=breakdown(node,key);
  el.innerHTML=`<style>.post-combo{border-top:1px solid #354a60;margin:14px 0;padding-top:16px;font-size:14px;line-height:1.7}.post-combo p{margin:10px 0}.post-combo .variants{display:flex;flex-wrap:wrap;gap:5px}.post-combo .variants span{font:13px/1.6 monospace;border-radius:5px;color:#ffe5bf;background:#263446;padding:4px 7px}.post-combo summary,.post-combo strong{color:#65e6bc;cursor:pointer}</style>
    <section class="post-combo">
      <strong>${display(node.board)}　／　拆開 ${key} 看</strong>
      ${texture(node,key,d)}${contrast(node,key,d)}${blocker(node,d)}${reaction(node,key)}
    </section>`;
  for(const b of el.querySelectorAll('[data-compare]'))b.onclick=e=>{e.stopPropagation();onPick(b.dataset.compare);};
}
