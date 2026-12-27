import {actionColor} from './action-colors.js';
import {actionLabel,approximate,matrixCells} from './evidence.js';

import {ranks,handFrequency,weightNote} from './hand-classes.js';
const guides={
  top:['QQ+','拿 QQ 全下，讓 A5o 棄牌有什麼好處？翻牌就算來 A，也不用怕被 A5o 反超。換成 AA，反而希望 A5o 留下來。決定加注尺寸前，先看對手有哪些牌願意跟小尺寸，甚至再加注詐唬，面對全下卻會棄牌。'],
  middle:['77–JJ','同樣是 KT 跟注，拿 77 和 JJ 有什麼差別？對上 77，K 和 T 都是高牌。對上 JJ，只剩 K。讓 KT 棄牌能保護多少權益，取決於你拿的是哪一對。'],
  small:['22–66','拿 55 對上 KQ，翻前通常略占優勢。翻牌一來兩三張高牌，55 面對下注就很難繼續。加注能打掉哪些有兩張高牌的組合？如果對手跟注，範圍裡又有多少比 55 大的口袋對？'],
  aceHigh:['ATs+','手上有一張 A，對手的 AA 就從六組減到三組，AK 的組合也變少。接著看有哪些踢腳較小的同花 A 願意跟注。雙方都中 A 時，對手拿這些牌還可能多跟注你一兩次。'],
  aceMid:['A6s–A9s','假設對手用 A8s 跟注，翻牌是 A72 彩虹面。拿 A9s，你可以向 A8s 拿價值。換成 A6s，現在是你被壓制。比較兩手牌時，先找出對手跟注範圍裡踢腳介於 6 和 9 之間的 Ax。'],
  wheel:['A2s–A5s','A5s 能做成 A2345，也擋掉部分 AA 和 AK。不過，這張 A 還會擋到對手原本會棄牌的 Ax。想用 A5s 加注詐唬，得先分開數對手少了幾組會繼續的牌，又少了幾組會棄牌的牌。'],
  aceStrongOff:['ATo+','比較 ATo 和 AQo，先看對手會拿多少 AJ 跟注。翻牌來一張 A，另外兩張都是小牌時，AQo 可以向 AJ 拿價值。換成 ATo，願意跟注的 AJ 反而會讓你多輸籌碼。'],
  aceOff:['A2o–A9o','小踢腳的 Axo 擋掉一半的 AA，也擋到對手原本會棄牌的 Ax。被更強的 Ax 跟注時，踢腳已經落後。跟 Axs 相比，又少了用兩張底牌做成同花的機會。想加注詐唬，先看能打掉哪些比自己強的 Ax。'],
  broadSuited:['KQ、KJ、KT、QJ、QT、JT 同花','KQs 沒中對，還有機會靠順子聽牌或同花聽牌繼續。假如平跟可以讓 KJ、KT 留在底池，翻牌中 K 就有機會向它們拿價值。改成加注，這兩手還會跟注嗎？'],
  broadOff:['KQ、KJ、KT、QJ、QT、JT 不同花','KJo 擋到 KK 和 JJ，也擋到一些較弱的 Kx 和 Jx。如果加注只留下踢腳更大的 Kx、Jx，翻牌中頂對時，還有哪些比你差的牌願意跟注？'],
  connect:['T9s–32s','同花連張在點數相連的翻牌容易拿到強聽牌。翻前加注後，如果剩下的籌碼只夠再下一注，就很難靠連續下注讓對手棄牌。這時先看翻前能打掉哪些有兩張高牌的組合。'],
  gap:['J9s–42s 隔一張','比較 T9s 和 J9s。把 T 換成 J，能用兩張底牌成順的牌面變少了。那 J9s 的優勢在哪裡？先看翻牌中 J 時，有哪些踢腳比 9 小的 Jx 願意跟注。'],
  highSuited:['其餘 K、Q、J high 同花','拿 K5s 中頂對，最怕遇到踢腳更大的 Kx。考慮翻前加注時，把對手的 Kx 分兩邊看。哪些比 K5s 強的牌會棄牌？哪些比 K5s 弱的牌還願意跟注？'],
  highOff:['K、Q、J 配 9 以下不同花','K8o 擋到 KK、AK，也擋到對方準備棄牌的 Kx。假設對手拿 K7，自己拿 K5o 時會希望他棄牌，換成 K8o 卻可能希望他跟注。先看平跟的 EV，再決定要不要加注詐唬。'],
  lowSuited:['其餘 T high 以下同花','兩張小牌即使做成同花，也可能輸給更大的同花。翻前又很少擋到對手願意全下的高牌。考慮跟注時，先看還要補多少，再看翻後真的中大牌時，對手還有多少籌碼可以跟注。'],
  lowOff:['T high 以下不同花','兩張小牌對上兩張高牌，中一對就有機會反超，卻很難只靠這一對跟注好幾街。BB 已經投入 1bb，最後一個行動時還能確定跟注就能看翻牌。換到其他位置，先看跟注成本和後面還有誰能加注。']
};

export function familyOf([a,b,s]){
  const i=ranks.indexOf(a),j=ranks.indexOf(b);
  if(i===j)return i<=2?'top':i<=7?'middle':'small';
  if(i===0){
    if(s==='o')return j<=4?'aceStrongOff':'aceOff';
    return j<=4?'aceHigh':j<=8?'aceMid':'wheel';
  }
  if(j<=4)return s==='s'?'broadSuited':'broadOff';
  if(s==='o')return i<=3?'highOff':'lowOff';
  if(j===i+1)return 'connect';
  if(j===i+2)return 'gap';
  return i<=3?'highSuited':'lowSuited';
}

export function compose(n){
  if(n.board||!n.grid||n.mass?.length!==169)return null;
  const groups=new Map();
  const actionMass=n.actions.map(()=>0);
  let total=0;
  matrixCells(n).forEach(({name},i)=>{
    const mass=n.hands[name]?.reach??n.mass[i]/100;
    if(!(mass>0))return;
    const freq=handFrequency(name,n.hands[name])||approximate(n,name);
    if(!freq)return;
    const id=familyOf(name);
    if(!groups.has(id))groups.set(id,{id,mass:0,hands:[],actionMass:n.actions.map(()=>0)});
    const group=groups.get(id);
    group.hands.push({name,mass,freq});
    total+=mass;
    group.mass+=mass;
    freq.forEach((v,index)=>{
      const amount=v*mass;
      actionMass[index]+=amount;
      group.actionMass[index]+=amount;
    });
  });
  return total?{total,actionMass,groups:[...groups.values()]}:null;
}

const pct=n=>(100*n).toFixed(1)+'%';
const count=n=>n>0&&n<.005?'＜0.005':+n.toFixed(2);
const cached=new WeakMap();
const bar=x=>`<span style="--width:${x==null?'0%':pct(x)}">${x==null?'—':pct(x)}</span>`;

function examples(g,i,key){
  const sorted=[...g.hands].sort((a,b)=>b.freq[i]-a.freq[i]);
  const first=sorted[0],last=sorted.at(-1);
  const range=first.freq[i]-last.freq[i];
  const text=range>.0005?
    `從 ${first.name} 換成 ${last.name}，頻率相差 ${(range*100).toFixed(1)}%。`:
    sorted.length===1?'在這個範圍裡，這類牌只有這一手。':'這組各手牌的頻率相近。';
  return `<div class="combo-picks">${sorted.map(h=>
    `<button data-pick="${h.name}" aria-pressed="${h.name===key}">${h.name}　${pct(h.freq[i])}</button>`).join('')}</div>
    <p>${text}點選手牌，就能在上方比較各行動的頻率。</p>
    <div class="combo-insight">${guides[g.id][1]}</div>`;
}

function summary(family,stats,index,action){
  const size=stats.actionMass[index],amount=family.actionMass[index],group=guides[family.id][0];
  return `<h3>${group} 有多少會${action}？</h3>
    <p>這類牌走到這裡約有 ${count(family.mass)} 組，其中 ${count(amount)} 組會${action}。${size?
      `算占比時，分母可以用同類手牌，也可以用所有選擇${action}的 ${count(size)} 組。`:
      '目前的範圍裡沒有牌選這個行動。'}</p>
    <div class="combo-counts">
      <div>同類手牌中有多少會${action}<strong>${pct(amount/family.mass)}</strong></div>
      <div>所有${action}裡有多少是這類牌<strong>${size?pct(amount/size):'—'}</strong></div>
    </div>`;
}

function table(stats,family,index){
  const size=stats.actionMass[index];
  const sorted=[...stats.groups].sort((a,b)=>b.actionMass[index]-a.actionMass[index]);
  return `<details class="combo-chart"><summary>比較其他牌型</summary>
    <div class="combo-row"><b>牌型</b><b>組內頻率</b><b>行動占比</b></div>
    ${sorted.map(g=>`<button class="combo-row" data-group="${g.id}" aria-pressed="${g===family}">
      <strong>${guides[g.id][0]}</strong>${bar(g.actionMass[index]/g.mass)}${bar(size?g.actionMass[index]/size:null)}
    </button>`).join('')}</details>`;
}

export function renderComposition(el,node,key,onPick){
  const stats=compose(node);
  const current=stats?.groups.find(g=>g.hands.some(h=>h.name===key));
  if(!current){el.replaceChildren();return;}
  const previous=cached.get(el);
  let family=current;
  const {freq}=current.hands.find(h=>h.name===key);
  let index=previous?.node===node?previous.index:freq.indexOf(Math.max(...freq));
  function draw(){
    const action=actionLabel(node.actions[index],node);
    el.innerHTML=`<section class="combo-lens">
      <div class="combo-picks">${node.actions.map((a,i)=>`<button data-act="${i}" aria-pressed="${index===i}">
        <i style="--ink:${actionColor(a,node)}"></i>${actionLabel(a,node)}</button>`).join('')}</div>
      ${summary(family,stats,index,action)}
      ${examples(family,index,key)}
      ${table(stats,family,index)}
      <small>${weightNote(node,key)}按到達權重換算，共約 ${count(stats.total)} 組。未列精細 EV 的牌按 5% 一格估算。顯示 0% 仍可能有極少數組合選擇這個行動。</small>
    </section>`;
  }
  el.onclick=e=>{
    const b=e.target.closest('button');
    if(!b)return;
    e.stopPropagation();
    if(b.dataset.pick){onPick(b.dataset.pick);return;}
    if(b.dataset.group)family=stats.groups.find(g=>g.id===b.dataset.group);
    if(b.dataset.act!==undefined){
      index=+b.dataset.act;
      cached.set(el,{node,index});
    }
    draw();
    const active=el.querySelector('[data-act][aria-pressed=true]');
    active.focus({preventScroll:true});
    if(b.dataset.group)el.scrollIntoView({block:'start'});
  };
  draw();
}
