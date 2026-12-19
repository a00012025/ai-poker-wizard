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
  const direct=kind.next.length?'下一張來 '+kind.next.join(' 或 ')+' 可以湊到順子。還要看對方會不會有更大的順或花。':'';
  const title='只看點數，'+key+' 有'+kind.made+'。'+direct;
  const exact=combos.some(c=>c.equity!=null);
  const desc=c=>c.sf?'同花順':c.flush?'同花':c.draw?'聽花':c.back?'後門花':'';
  const variants=combos.map(c=>`<span>${display(c.combo)} ${desc(c)} ${exact?c.equity+'%':''}</span>`).join('');
  return `<p>${title}</p><div class="variants">${variants}</div><small>${exact?
    '列出到達權重至少 0.5% 的花色。數字是對當下對手範圍的 equity，取整至 1%，不能當作被跟後的勝率。':
    '只排除公牌衝突，列出物理上可能的花色。前一街可能已經篩掉一部分。'}行動 EV 依實際到達權重合併花色。</small>`;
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
    '一張黑桃能少掉一些對手成花。換成兩張黑桃，我自己也成花了，這時要找的是有幾手小花或一張大黑桃願意付錢。':
    board==='Ks7d2h'?
      'AK 是頂對頂踢腳。擋住 AK 可能少碰到強跟注，但如果對方翻前已經把 AK 全拿去加注，這個理由就不能用。':
    board==='Ad6s2h6c'?
      '6 配對後，A6 已經是葫蘆，原先的 A2 兩對在這裡只打 A 跟 6，原本被它壓制的 AK 現在反而靠踢腳領先。':
    board.startsWith('Ad6s2h')?
      'A6 有兩對。拿走一張 A 也會減少更差 Ax，所以少碰到兩對和少被頂對付錢得分開算。':
    board==='7d6c5c9c'?
      '一張 8 就有順，T8 卻能湊到 T 高順。公牌已有三張梅花，單擋住 T8 無法排除對方拿兩張梅花成花。':
    board==='7d6c5cKd'?
      'K 讓 KQ 從兩張高牌變頂對，原來的 98 還是順子。若要打第二槍，我會把新中頂對和原先的順子分開數。':
    '98 已經有 9 高順，拿 8 還會擋住一部分 8x 順聽牌。我拿超對想收聽牌的錢時，這兩個效果方向可能相反。';
  return `<p>再看 ${first.target}。扣公牌有 ${first.initial} 組，我拿 ${display(first.combo)} 還剩 ${first.remaining} 組${last?'，換成 '+display(last.combo)+' 剩 '+last.remaining+' 組':''}。這是物理組合數，還沒乘上到達權重。${text}</p>`;
}

function blocker(node,d){
  const reason=d.combos.every(c=>c.flush)?"我已經成花，該問自己拿走了哪些對手原本可以跟的單張大花。對手會用更小的花跟到多大？":d.kind.straight?'我已經有順，還要找哪些較差的牌願意付錢。若我擋了這些牌，下注能拿的價值就會變少。':
    ['兩對','三條','暗三條','葫蘆','四條','超對','頂對'].includes(d.kind.made)?
      '我要找更差又願意跟的牌。如果我正好擋住一批跟注，慢打留下詐唬的價值就值得比較。':
    d.kind.next.length?'我想把一部分現在贏我的牌打蓋，被跟還有機會改善。可是被加注後若得放棄，過牌後仍有機會看到下一張的價值也要算進成本。':
      '如果少掉的是對手本來要蓋的牌，詐唬反而吃虧。少掉原本會繼續的牌，其他條件不變時才更容易直接收池。';
  const facing=node.actions.some(a=>a.code==='F');
  const check=facing?'面對下注，我會先算跟注能留下對方哪些詐唬，再問加注能讓哪些更好的牌放棄。':reason;
  return boardEffect(node,d)+`<p>${check}</p>`;
}

function reaction(node,key){
  const rows=branches(node).map(({id,code,node:child})=>{
    const action=node.actions.find(a=>a.code===code);
    const name=actionName(action);
    const response=child.actions.map(a=>actionName(a)+' '+pct(a.freq)).join('、');
    const freq=node.hands[key].freq[node.actions.indexOf(action)];
    return `<p>${key} 走 ${name} 佔 ${pct(freq)}。<a href="#line/${id}">換到 ${child.actor} 看 →</a><br>${response}</p>`;
  });
  if(!rows.length)return '';
  return `<details><summary>同一街還看得到哪些回應？</summary>${rows.join('')}<small>對手面對的是我整條線的範圍。這些比例沒有另外條件化到我拿 ${key}，也沒有代入我這手牌造成的移除效應。</small></details>`;
}

function contrast(node,key,d){
  const h=node.hands[key],p=node.hands[d.peer];
  const action=actionName(d.choice),alternative=actionName(node.actions[d.other]);
  const value=x=>Math.abs(x)<.000005?'幾乎相同':(x>0?'多 ':'少 ')+Math.abs(x).toFixed(5)+' '+node.unit;
  return `<p>${key} 最常選 ${action}（${pct(h.freq[d.i])}），平均 EV 和 ${alternative} 比，${value(d.gap)}。${d.gap<0?'最常用的打法，合併花色後未必有最高的平均 EV。':''}</p>
    ${p?`<button type="button" data-compare="${d.peer}">換成 ${d.peer} · ${action} ${pct(p.freq[d.i])} →</button>
    <p>${d.peer} 約 ${+p.reach.toFixed(2)} 組，${action} 比 ${alternative} ${value(p.ev[d.i]-p.ev[d.other])}。我會先比較能打掉誰、還能被誰跟，再決定要不要把這兩手歸在一起記。</p>`:''}`;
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
