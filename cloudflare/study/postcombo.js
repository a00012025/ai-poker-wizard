import {blockerTarget} from './board-blockers.js';
import {actorChart} from './equity-lines.js';
import {comboMass,fractionalRange} from './equity-note.js';
import nodes from './data.js';
import samples from './equity.json' with {type:'json'};
import {actionLabel,bar,pct,frequencyText} from './evidence.js';
import {suitDecision,suitDecisions,suitFrequency} from './suit-decisions.js';
import {boardText,inlineCards} from './notation.js';

const display=cards=>inlineCards(boardText(cards));
const ranks='23456789TJQKA';
const suits=['s','h','d','c'];
// Preflop pages use the strategy display, not postflop hand histories.
// Materialise the node lookup only when a board hand or its replies are shown.
let index;
function postflop(){
  if(index)return index;
  const ids=new Map(),lines=new Map();
  for(const id of Object.keys(nodes)){
    const n=nodes[id];
    if(!n.board)continue;
    ids.set(n,id);
    if(nodes[n.parent]?.board!==n.board)continue;
    const line=n.line[n.board.length===6?1:2];
    const code=line.slice(line.lastIndexOf('-')+1);
    if(!lines.has(n.parent))lines.set(n.parent,[]);
    lines.get(n.parent).push({id,node:n,code});
  }
  return index={ids,lines};
}

const idOf=node=>postflop().ids.get(node);

export function postflopFrequency(node,hand){
  return suitFrequency(idOf(node),hand)??node.hands[hand].freq;
}

export function branches(node){
  if(!node?.board)return [];
  const {ids,lines}=postflop();
  return lines.get(ids.get(node))||[];
}

const boardRanks=b=>b.match(/../g).map(c=>c[0]);
const runs=Array.from({length:10},(_,i)=>('A'+ranks).slice(i,i+5));
const count=(a,r)=>a.filter(x=>x===r).length;
const faces=r=>[...new Set(r)].sort((a,b)=>ranks.indexOf(b)-ranks.indexOf(a));

export function rankDraws(board,key){
  const publicRanks=boardRanks(board),all=publicRanks.concat(key[0],key[1]);
  const missing=runs.map(s=>[...s].filter(r=>!all.includes(r)));
  const straightAt=missing.findLastIndex(a=>!a.length);
  const straight=straightAt!==-1;
  const completes=straight?[]:[...new Set(missing.filter(a=>a.length===1).flat())];
  // If several straights complete on the same river, compare the highest
  // one. On 7659 an eight plays the board for KK but gives TT a higher run.
  const shared=board.length===8?completes.filter(r=>{
    const best=missing.findLastIndex(a=>a.length===1&&a[0]===r);
    return [...runs[best]].every(x=>x===r||publicRanks.includes(x));
  }):[];
  const next=completes.filter(r=>!shared.includes(r));
  const ordered=faces(all).sort((a,b)=>count(all,b)-count(all,a));
  const groups=ordered.map(r=>count(all,r));
  const pocket=key[0]===key[1];
  const high=faces(publicRanks)[0];
  const made=groups[0]===4?'四條':groups[0]===3&&groups[1]>=2?'葫蘆':
    straight?'順子':groups[0]===3?pocket?'暗三條':'三條':
    groups[1]===2?'兩對':groups[0]===1?'高牌':
    pocket?ranks.indexOf(key[0])>ranks.indexOf(high)?'超對':'口袋對':
    key.slice(0,2).includes(high)?'頂對':publicRanks.some(r=>count(publicRanks,r)===2)?'公共牌一對':'一對';
  return {straight,next,shared,made,ordered,top:straight?runs[straightAt].at(-1):null};
}

export function sharedStraight({shared}){
  return shared.length?'河牌出 '+shared.join(' 或 ')+'，五張公共牌就能排成順子。如果最後只能用公共牌的順子，最好的結果也只有平分底池。':'';
}

export function rankStory(board,key,kind=rankDraws(board,key)){
  const {made,next,ordered:[first,second,third],top}=kind;
  const publicRanks=boardRanks(board);
  const high=faces(publicRanks)[0];
  const same=count(publicRanks,first);
  const draw=sharedStraight(kind)+(next.length?'下一張出 '+next.join(' 或 ')+' 能用底牌成順。算勝張前，要再扣掉可能讓對手做出更大順子或同花的牌。':'');
  const hand='只看點數，'+key+' ';
  if(made==='順子')return hand+'已經有 '+top+' 高順。'+(board.length===8&&key.slice(0,2).split('').some(r=>runs.some(run=>[...run].every(x=>publicRanks.includes(x)||x===r)))?
    '一張底牌就能湊成順子，還得比較雙方順子最大的那張牌。':'');
  if(made==='葫蘆')return hand+'做成葫蘆。三張 '+first+' 配一對 '+second+'，比大小時先比三條。';
  if(made==='四條')return hand+'做成四條 '+first+'，踢腳是 '+second+'。';
  if(same===3)return '公共牌已經有三條 '+first+'，兩家都能用。'+key+' 拿 '+second+' 和 '+third+
    ' 當踢腳。對手只要有口袋對，就已經是葫蘆。';
  if(made==='兩對')return hand+'用 '+first+' 和 '+second+' 組成兩對，踢腳是 '+third+'。'+
    (publicRanks.includes(third)?'這張踢腳在桌上，對手有相同兩對時，先看他能不能換上更大的踢腳。':'')+draw;
  if(same===2&&made==='公共牌一對')return '公共牌上這對 '+first+' 兩家都有。'+key+' 的三張踢腳是 '+
    kind.ordered.slice(1,4).join('、')+'。'+draw;
  if(made==='頂對')return hand+'中了頂對 '+first+'，最大的踢腳是 '+second+'。'+draw;
  if(made==='一對')return hand+'配成一對 '+first+'，還輸給手裡有 '+high+' 的頂對。'+draw;
  if(made==='口袋對')return hand+'還是口袋對。公共牌的 '+high+' 高於手上的 '+first+'，先看對手有多少 '+high+'x 會走到這一步。'+draw;
  if(made==='超對')return hand+'是超對，公共牌最大的一張 '+high+' 也比手上的 '+first+' 小。'+draw;
  if(made==='三條')return hand+'靠手上的一張 '+first+' 湊成三條。對手也有 '+first+' 時，接著比 '+second+' 和 '+third+' 兩張踢腳。'+draw;
  if(made==='暗三條')return hand+'兩張底牌都用上了，配成三條 '+first+'。'+draw;
  return hand+'還沒成對，目前是 '+first+' 高牌。'+draw;
}

// Filter suit-level samples by full board, history, position, and solution.
export function shapes(node,key){
  const deal=samples[idOf(node)];
  const exact=deal?.board===node.board&&deal.mode===node.mode&&deal.depth===node.depth&&
    deal.line.every((s,i)=>s===node.line[i])?deal.players[node.actor]?.rows:null;
  const board=node.board.match(/../g);
  const combos=[];
  for(const s of suits)for(const t of suits){
    if(key[2]==='s'?s!==t:key[2]==='o'?s===t:s>=t)continue;
    const a=key[0]+s,b=key[1]+t;
    if(board.includes(a)||board.includes(b))continue;
    const sample=exact?.find(([c])=>c===a+b||c===b+a);
    if(exact&&!sample)continue;
    const cards=[...board,a,b];
    const suited=suits.map(u=>cards.filter(c=>c[1]===u)).sort((a,b)=>b.length-a.length)[0];
    const flush=suited.length>=5;
    const sf=flush&&runs.some(run=>[...run].every(r=>suited.some(c=>c[0]===r)));
    const usesHole=suited.includes(a)||suited.includes(b);
    combos.push({combo:a+b,sourceCombo:sample?.[0],flush,sf,draw:usesHole&&suited.length===4,back:usesHole&&board.length===3&&suited.length===3,
      equity:sample?.[1],weight:sample?.[2]});
  }
  return combos;
}

function most(arr){return arr.indexOf(Math.max(...arr));}

// Comparing every hand repeatedly should only classify the other hands once.
// A new materialized range (including one in a later request) has its own key.
const profiles=new WeakMap();
function rangeProfiles(node){
  const hands=node.hands;
  if(!profiles.has(hands)){
    profiles.set(hands,Object.entries(hands).map(([name,h])=>({name,h,made:rankDraws(node.board,name).made})));
  }
  return profiles.get(hands);
}

export function breakdown(node,key){
  const hand=node.hands[key],i=most(hand.freq);
  const passive=node.actions.findIndex(a=>a.code==='C'||a.code==='X');
  const other=i!==passive&&passive>=0?passive:most(hand.ev.map((v,j)=>j===i?-Infinity:v));
  const combos=shapes(node,key);
  const kind=rankDraws(node.board,key);
  let peer=null,score=-Infinity;
  for(const {name,h,made} of rangeProfiles(node)){
    if(name===key)continue;
    const comparable=made===kind.made;
    const shared=[...name.slice(0,2)].some(r=>key.slice(0,2).includes(r));
    const change=Math.abs(h.freq[i]-hand.freq[i]);
    const strength=(h.reach<.1?-3:0)+(comparable?1:0)+(shared?.25:0)+change+Math.min(h.reach,1)*.05;
    if(strength>score){score=strength;peer=name;}
  }
  return {i,other,peer,choice:node.actions[i],gap:hand.ev[i]-hand.ev[other],combos,comboCount:combos.length,kind};
}

// Preserve the suit order used in the cards and links. Pocket pairs may be
// listed in the opposite order in the solver snapshot.
export function suitRows(node,key,combos){
  const byCards=new Map(suitDecisions(idOf(node),key).map(row=>[row.combo,row]));
  return combos.flatMap(c=>{
    const row=byCards.get(c.sourceCombo);
    return row?[{...row,cards:c.combo}]:[];
  });
}

function variantCard(node,link,name,row){
  const best=Math.max(...row.freq);
  const labels=node.actions.map(a=>actionLabel(a,node));
  const tied=labels.filter((_,i)=>row.freq[i]===best);
  const moves=labels.flatMap((text,i)=>row.freq[i]?[text+' '+pct(row.freq[i])]:[]).join('、');
  return `<a href="/study/${link}" title="${moves}">
    <span class="variant-hand"><b>${name}</b><span>勝率 ${frequencyText(row.equity)}</span></span>
    <span class="variant-action"><b>${tied.join('<br>')}</b><strong>${tied.length>1?'各 ':''}${pct(best)}</strong></span>
    ${bar(node,row.freq)}
  </a>`;
}

function texture(node,key,d,rows){
  const {kind,combos}=d;
  const title=rankStory(node.board,key,kind);
  const exact=combos.some(c=>c.equity!=null);
  const desc=c=>c.sf?'同花順':c.flush?'同花':c.draw?'聽花':c.back?'後門花':'';
  const detailed=rows.length>0;
  const variants=combos.map((c,i)=>{
    const name=display(c.combo)+' '+desc(c);
    const link=suitChart(node,key,c);
    if(link&&detailed)return variantCard(node,link,name,rows[i]);
    return link?`<a href="/study/${link}">${name} ${c.equity}%</a>`:'<span>'+name+'</span>';
  }).join('');
  const thin=node.hands[key].reach<.1?`<p class="ev-warning">前面的行動過濾後，${key} 加權只剩約 ${+node.hands[key].reach.toFixed(5)} 組。這些花色的打法對整體影響很小。</p>`:'';
  const guide=detailed?`卡片標出 ${node.actor} 最常採取的行動，色條顯示各行動比例。只列到達權重至少 0.5% 的花色。勝率以對手當前範圍計算，點選底牌可看雙方的權益曲線。`:exact?
    '點一組底牌，看它在雙方權益曲線上的位置。只列出到達權重至少 0.5% 的組合。勝率是對上對手目前的範圍計算，四捨五入到 1%。若下注被跟，還得改用跟注範圍重算。':
    '這裡只排除與公共牌衝突的組合。列出的花色，有些可能在先前的行動中就已經被篩掉。';
  const mix=detailed?` data-suit-mix="${combos.some(desc)?'tagged':'plain'}"`:'';
  return `<p>${title}</p>${thin}<div class="variants"${mix}>${variants}</div>
    <small>${guide}${detailed?'':'各動作的 EV 按每種花色實際走到這一步的權重平均。'}</small>`;
}

export function interaction(board,combo){
  const hole=[combo.slice(0,2),combo.slice(2)];
  if(board==='Ks7s2s'){
    const spades=10-hole.filter(c=>c[1]==='s').length;
    return {target:'兩張黑桃',initial:45,remaining:spades*(spades-1)/2};
  }
  const {target}=blockerTarget(board);
  const counts=[...target].map(r=>4-count(boardRanks(board),r));
  const left=counts.map((n,i)=>n-count(hole.map(c=>c[0]),target[i]));
  return {target,initial:counts[0]*counts[1],remaining:left[0]*left[1]};
}

export function suitChart(node,key,c){
  return c.sourceCombo?actorChart(idOf(node),key,c.sourceCombo):null;
}

const opponents=new WeakMap();

export function removal(node,combo){
  const d=interaction(node.board,combo);
  const scene=samples[idOf(node)];
  const opponent=Object.keys(scene?.players||{}).find(p=>p!==node.actor);
  const source=scene?.players[opponent]?.rows;
  if(!source)return {...d,combo,weight:null,after:null};
  if(!opponents.has(source)){
    const rows=source.filter(([cards])=>
      d.target==='兩張黑桃'?cards[1]==='s'&&cards[3]==='s':
        cards[0]+cards[2]===d.target||cards[2]+cards[0]===d.target);
    opponents.set(source,{rows,thin:fractionalRange(source)});
  }
  const {rows,thin}=opponents.get(source);
  const hole=[combo.slice(0,2),combo.slice(2)];
  let weight=0,after=0;
  for(const [cards,,w] of rows){
    weight+=w;
    if(!hole.includes(cards.slice(0,2))&&!hole.includes(cards.slice(2)))after+=w;
  }
  return {...d,combo,opponent,thin,weight:weight/100,after:after/100};
}

export function removalText(node,combos){
  if(!combos.length)return '';
  const rows=combos.map(c=>removal(node,c.combo));
  const first=rows[0],last=rows.find(g=>g.remaining!==first.remaining||g.after!==first.after);
  const parts=[`扣掉公共牌，對手的 ${first.target} 最多有 ${first.initial} 組。拿 ${boardText(first.combo)} 時剩 ${first.remaining} 組${last?'，換成 '+boardText(last.combo)+' 剩 '+last.remaining+' 組':''}。`];
  if(first.weight==null)parts.push('這裡只排除已知的牌，尚未計算各組走到這一步的頻率。');
  else if(first.thin){
    const range=first.opponent+' 的範圍包含到達權重低於 0.5% 的所有正權重組合。';
    parts.push(range+(!first.weight?'沒有任何一組 '+first.target+' 走到這裡。':
      `${first.target} 加權後共 ${comboMass(first.weight)} 組。扣掉 ${boardText(first.combo)} 後剩 ${comboMass(first.after)} 組${last?'，換成 '+boardText(last.combo)+' 剩 '+comboMass(last.after)+' 組':''}。`));
  }
  else if(!first.weight)parts.push(`但在 ${first.opponent} 走到這一步的範圍裡，沒有任何一組 ${first.target} 達到 0.5% 的取樣門檻。這裡即使擋住它，影響也很小。`);
  else parts.push(`按 ${first.opponent} 先前的行動加權，${first.target} 約有 ${first.weight} 組。再扣掉手上的 ${boardText(first.combo)}，實際留下約 ${first.after} 組${last?'，換 '+boardText(last.combo)+' 約 '+last.after+' 組':''}。這裡只計到達權重至少 0.5% 的花色，權重取整至 1%。`);
  parts.push(blockerTarget(node.board).text);
  return parts.join('\n\n');
}

function blocker(node,d){
  const reason=d.combos.every(c=>c.flush)?"這些組合都已經是同花。比較下注尺寸時，先看對手會用哪些較小的同花跟注，再扣掉自己擋住的組合。":d.kind.straight?'拿順子下注時，如果底牌擋住較弱的跟注組合，能拿到的價值就會變少。':
    ['兩對','三條','暗三條','葫蘆','四條','超對','頂對'].includes(d.kind.made)?
      '先找出哪些更差的牌願意跟注。若手上兩張牌剛好擋住一批跟注，就要比較慢打能不能留下更多詐唬。':
    d.kind.next.length?'拿聽牌下注，有機會逼走目前領先的牌，被跟還能靠下一張反超。但若被加注就得棄牌，原本過牌可能看到下一張的機會也要算進成本。':
      '如果擋到對手原本會棄牌的組合，詐唬反而更難成功。其他條件相同時，擋到對手願意跟注或加注的牌，才更容易讓他棄牌。';
  const facing=node.actions.some(a=>a.code==='F');
  const canRaise=node.actions.some(a=>a.code.startsWith('R'));
  const check=!facing?reason:canRaise?
    '拿強牌時，跟注能留下對手的詐唬。想加注拿價值，就要看扣掉自己的底牌後，還有多少較弱的牌願意跟注。':
    '現在只能跟到全下或棄牌。把對手拿來全下的價值牌和詐唬分開，再看手上的牌各自擋住了多少。';
  return removalText(node,d.combos).split('\n\n').map(p=>'<p>'+inlineCards(p)+'</p>').join('')+`<p>${check}</p>`;
}

function reaction(node,key){
  const rows=branches(node).map(({id,code,node:child})=>{
    const action=node.actions.find(a=>a.code===code);
    const name=actionLabel(action,node);
    const response=child.actions.map(a=>actionLabel(a,child)+' '+pct(a.freq)).join('、');
    const freq=node.hands[key].freq[node.actions.indexOf(action)];
    return `<p>${key} 選擇「${name}」的頻率是 ${pct(freq)}。<a href="#line/${id}">換到 ${child.actor} 看 →</a><br>${response}</p>`;
  });
  if(!rows.length)return '';
  return `<details><summary>對手在同一街的回應</summary>${rows.join('')}<small>這些比例反映對手面對整個範圍的回應，尚未依照手上的 ${key} 扣掉對手不可能持有的組合。</small></details>`;
}

function splitChoice(node,hand,rows){
  const best=most(hand.ev);
  if(hand.ev.some((ev,i)=>i!==best&&ev===hand.ev[best])||
     rows.some(r=>r.freq[best]===Math.max(...r.freq)))return '';
  // Only illustrate a reversal with two clear majorities that both beat
  // the class-average winner on their own physical combinations.
  const picks=new Map();
  for(const r of rows){
    const i=most(r.freq);
    if(r.freq[i]>.5&&r.ev[i]>r.ev[best]&&!picks.has(i))picks.set(i,boardText(r.cards||r.combo));
    if(picks.size===2)break;
  }
  if(picks.size<2)return '';
  const [[a,x],[b,y]]=picks;
  const label=i=>actionLabel(node.actions[i],node);
  return `${label(best)} 的平均 EV 最高，卻沒有一種花色最常選它。這個平均值假設所有花色都採取同一個行動。拿 ${x} 時，${label(a)} 的 EV 更高。換成 ${y}，則是${label(b)}更好。`;
}

export function suitGap(node,key,rows){
  const hand=node.hands[key],top=Math.max(...hand.freq),best=Math.max(...hand.ev);
  if(!hand.freq.some((f,i)=>f===top&&hand.ev[i]<best))return '';
  if(!rows.length)return '最常用的打法和最高平均 EV 不完全一致。不同花色各有偏好，合併後的數字也可能受解算收斂誤差影響。';
  const split=splitChoice(node,hand,rows);
  return (split||'最常用的打法和最高平均 EV 不完全一致。比較前，先確認不同花色各自適合什麼行動。')+
    '若同一種花色的 EV 很接近，也要考慮解算收斂與取整誤差。';
}

function contrast(node,key,d,rows){
  const h=node.hands[key],p=node.hands[d.peer];
  const action=actionLabel(d.choice,node),alternative=actionLabel(node.actions[d.other],node);
  const value=x=>Math.abs(x)<.0005?'幾乎相同':(x>0?'多 ':'少 ')+Math.abs(x).toFixed(3)+' '+node.unit;
  const tied=node.actions.filter((_,i)=>h.freq[i]===h.freq[d.i]);
  const decision=tied.length>1?tied.map(a=>actionLabel(a,node)).join('、')+' 各占 '+pct(h.freq[d.i])+'。'+action:
    '最常選 '+action+'（'+pct(h.freq[d.i])+'），';
  return `<p>${key} ${decision}平均 EV 和 ${alternative} 比，${value(d.gap)}。${inlineCards(suitGap(node,key,rows))}</p>
    ${p?`<button type="button" data-compare="${d.peer}">換成 ${d.peer} · ${action} ${pct(p.freq[d.i])} →</button>
    <p>${d.peer} 約 ${+p.reach.toFixed(2)} 組，${action} 比 ${alternative} ${value(p.ev[d.i]-p.ev[d.other])}。比較兩手牌各自能贏哪些牌、擋住哪些對手組合，再判斷能不能用同一個打法。</p>`:''}`;
}

export function renderPostcombo(el,node,key,onPick){
  if(!node.board||!node.hands[key]){el.innerHTML='';return;}
  const d=breakdown(node,key);
  const id=idOf(node),chart=actorChart(id,key);
  const records=d.combos.map(c=>c.sourceCombo&&suitDecision(id,c.sourceCombo));
  const rows=records.every(Boolean)?records:[];
  el.innerHTML=`<section class="post-combo">
      <h3>拆開 ${key} 看　${display(node.board)}</h3>
      ${texture(node,key,d,rows)}${contrast(node,key,d,rows)}
      <details><summary>阻擋效應與剩餘組合數</summary>${blocker(node,d)}</details>
      ${chart?`<a href="/study/${chart}">在勝率圖上追蹤 ${node.actor} 的 ${key} →</a>`:''}
      ${reaction(node,key)}
    </section>`;
  for(const b of el.querySelectorAll('[data-compare]'))b.onclick=e=>{e.stopPropagation();onPick(b.dataset.compare);};
}
