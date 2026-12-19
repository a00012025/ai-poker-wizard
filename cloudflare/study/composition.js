import {actionName,approximate,matrixCells} from './evidence.js';

const ranks='AKQJT98765432';
const guides={
  top:['QQ+','如果直接推，哪些原本願意跟小加注或再加注詐唬的牌會蓋掉？拿 QQ 打蓋 A 小踢腳，能省掉翻出 A 被反超的風險。換成 AA，通常更希望這些牌進來付錢。'],
  middle:['77–JJ','先數對手願意繼續的兩高張。例如 KT 對 77 有兩張高牌，對 JJ 卻只剩 K 比口袋對大。從 77 換成 JJ，讓 KT 跟進來的價值也會改變。'],
  small:['22–66','小對子對上兩高張，翻前常常還領先，到了高張面卻容易被打蓋。先看加注能逼走哪些兩高張，再看對手願意跟注的牌裡，大口袋對占多少。撞上大對子時，只剩兩張同點數的牌能直接補成 set。'],
  aceHigh:['ATs+','手上有 A，對手的 AA 從六組減到三組，AK 的組合也變少。加注前先問，還有哪些踢腳比較小的同花 A 願意跟？兩家一起中 A，這些牌才有機會多付一兩條街。'],
  aceMid:['A6s–A9s','同樣拿一張 A，A9s 和 A6s 一起中頂對，踢腳就決定了誰能收價值。比較兩手牌時，先把對手願意繼續的 Ax 按踢腳排好，看看有哪些原本領先的牌，換了踢腳就變成落後。'],
  wheel:['A2s–A5s','A 能減少 AA、AK 的組合，低張還能搭 A 湊成 A2345。但這張 A 同時也擋到對手原本會蓋掉的弱 A。把會繼續跟會蓋的 Ax 分開數，再比較小加注或跟注能保留多少成花、成順的機會。'],
  aceStrongOff:['ATo+','對手拿踢腳更差的 A 跟進來，兩家一起中 A 就有機會收價值。換成更強的 Ax，反而容易多付錢。比較 ATo 和 AQo 時，先看對方繼續的範圍裡有多少 AJ。'],
  aceOff:['A2o–A9o','一張 A 能擋掉一半的 AA，也會擋到對手本來打算蓋的 Ax。這類牌少了同花潛力，被強 A 接到又常被壓制。拿來詐唬前，先找出有哪些更好的 A 會被打蓋。'],
  broadSuited:['KQ、KJ、KT、QJ、QT、JT 同花','同花兩高張即使沒中對，也可能靠順子或同花聽牌繼續。若對手願意拿踢腳更差的牌看翻牌，平跟本身就有價值。拿 KQs 加注前，先問 KJ、KT 分別會跟還是蓋。'],
  broadOff:['KQ、KJ、KT、QJ、QT、JT 不同花','KJo 同時擋到 KK、JJ，也擋到一些更差的 Kx 和 Jx。少了同花，沒中對時的選擇比較少。加注後如果只剩更好的 K 和 J 願意跟，中頂對還想打多大的底池？'],
  connect:['T9s–32s','同花連張能在相連的翻牌做出強聽牌，但也有機會撞到更大的花。加注後如果剩下的籌碼很少，翻後就少了連打幾街逼對方蓋牌的空間。這時更要看翻前能打蓋多少兩高張。'],
  gap:['J9s–42s 隔一張','隔一張的同花牌，能同時用到兩張底牌成順的牌面通常比連張少。把 J9s 和 T9s 放在一起比，換來一張更大的 J，中頂對時多壓住了哪些牌？'],
  highSuited:['其餘 K、Q、J 高同花','同花增加了翻後的機會，小踢腳卻容易在中頂對時被壓制。把對手有相同高張的牌分成兩邊。加注能打蓋哪些更好的踢腳，又會趕走哪些願意付錢的弱牌？'],
  highOff:['K、Q、J 配 9 以下不同花','K8o 擋到 KK、AK，也擋到對方準備蓋掉的 Kx。例如對上 K7，拿 K5o 會希望對方蓋，換成 K8o 卻可能希望對方留下來。先看跟注原本能賺多少，再決定值不值得拿去詐唬。'],
  lowSuited:['其餘 T 高以下同花','兩張小牌即使做成同花，也可能撞上更大的花。它們又很少擋到對手會拿來打光的高張。考慮進池前，先看還要補多少，以及中大牌後對方還有多少籌碼能付。'],
  lowOff:['T 高以下不同花','對上兩高張，兩張低牌可能都還有機會中對反超，但中一對通常也很難跟好幾街。先看跟注成本，再確認身後還有沒有人能加注。BB 最後一家能跟的價格，移到其他位置不見得拿得到。']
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
    const mass=n.mass[i]/100;
    if(!(mass>0))return;
    const freq=n.hands[name]?.freq||approximate(n,name);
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
const bar=(x,color)=>x==null?'—':`<span style="--width:${pct(x)};--tint:${color}">${pct(x)}</span>`;
const cached=new WeakMap();

function examples(n,g,i){
  const sorted=[...g.hands].sort((a,b)=>b.freq[i]-a.freq[i]);
  const first=sorted[0],last=sorted.at(-1);
  const range=first.freq[i]-last.freq[i];
  const text=range>.0005?
    `組內最高的 ${first.name} 走這條線約 ${pct(first.freq[i])}，最低的 ${last.name} 是 ${pct(last.freq[i])}。兩手差了 ${(range*100).toFixed(1)} 個百分點。`:
    sorted.length===1?'這組目前只剩一個牌型有樣本。':'在這個顯示精度下，這組各手的比例接近。';
  return `<div class="combo-insight"><b>${guides[g.id][0]}　／　${actionName(n.actions[i])}</b>
    <p>${text}點選牌型比較各行動的頻率和 EV（若有收錄）。</p>
    <div class="combo-picks">${sorted.map(h=>`<button data-pick="${h.name}">${h.name} · ${pct(h.freq[i])}</button>`).join('')}</div>
    <p><b>實戰怎麼判斷</b>　${guides[g.id][1]}</p></div>`;
}

export function renderComposition(el,node,key,onPick){
  const stats=compose(node);
  if(!stats){el.replaceChildren();return;}
  const previous=cached.get(el);
  const current=stats.groups.find(g=>g.hands.some(h=>h.name===key));
  let family=current||stats.groups[0];
  const hand=current?.hands.find(h=>h.name===key);
  const active=node.actions.map((a,i)=>a.code==='F'?-1:hand?.freq[i]||0);
  let index=previous?.node===node?previous.index:active.indexOf(Math.max(...active));
  function draw(){
    cached.set(el,{node,index});
    const action=actionName(node.actions[index]);
    const size=stats.actionMass[index];
    const rows=[...stats.groups].sort((a,b)=>b.actionMass[index]-a.actionMass[index]);
    const amount=family.actionMass[index];
    const oldScroll=el.querySelector(".combo-chart")?.scrollTop||0;
    el.innerHTML=`<style>${style}</style><section class="combo-lens">
      <div class="eyebrow">RANGE COMPOSITION　/　${node.actor} · ${node.depth}bb</div>
      <h3>這類牌常選這個動作，在整個行動範圍裡又占多少？</h3>
      <div class="combo-picks">${node.actions.map((a,i)=>`<button data-act="${i}" aria-pressed="${index===i}">${actionName(a)} · 約 ${count(stats.actionMass[i])} 組</button>`).join('')}</div>
      <p>${guides[family.id][0]} 走到這裡約 ${count(family.mass)} 組，拿 ${count(amount)} 組去 ${action}，組內佔 ${pct(amount/family.mass)}。${size?`反過來看，${node.actor} 所有 ${action} 裡，這一組佔 ${pct(amount/size)}。`:'這條線沒有足夠樣本，無法反推組成。'}</p>
      <div class="combo-layout">
        <div class="combo-chart">
          <div class="combo-row"><b>牌型</b><b>組內頻率</b><b>行動中佔比</b></div>
          ${rows.map(g=>`<button class="combo-row" data-group="${g.id}" aria-pressed="${g===family}">
            <strong>${guides[g.id][0]}</strong>${bar(g.actionMass[index]/g.mass,'#65e6bc')}${bar(size?g.actionMass[index]/size:null,'#ffb577')}
          </button>`).join('')}
        </div>
        ${examples(node,family,index)}
      </div>
      <small>點列切換牌型。以 ${count(stats.total)} 個等效組合估算。每手先乘上到達權重，未列精細 EV 的牌按 5 個百分點一格近似，和原解有捨入差異。0% 不一定代表完全不打。組內差異只描述結果，還要對照對手回應和各行動 EV 才能檢驗成因。</small>
    </section>`;
    const chart=el.querySelector(".combo-chart");
    const target=chart.querySelector("[aria-pressed=true]");
    chart.scrollTop=oldScroll;
    const y=target.getBoundingClientRect().top-chart.getBoundingClientRect().top;
    if(y<32||y+target.offsetHeight>chart.clientHeight)chart.scrollTop+=y-chart.clientHeight/2;
  }
  el.onclick=e=>{
    const b=e.target.closest('button');
    if(!b)return;
    e.stopPropagation();
    if(b.dataset.pick){onPick(b.dataset.pick);return;}
    if(b.dataset.group)family=stats.groups.find(g=>g.id===b.dataset.group);
    if(b.dataset.act!==undefined)index=+b.dataset.act;
    draw();
    el.querySelector(b.dataset.group?'[data-group][aria-pressed=true]':'[data-act][aria-pressed=true]').focus({preventScroll:true});
  };
  draw();
}

const style=`
.combo-lens{container-type:inline-size;margin:24px 0;padding-top:20px;border-top:1px solid var(--line);font-size:14px}
.combo-lens h3,.combo-lens p,.combo-lens small{display:block;margin:12px 0;line-height:1.8}
.combo-lens small{color:var(--dim)}
.combo-picks{display:flex;gap:6px;flex-wrap:wrap}
.combo-lens button{border:1px solid var(--line);padding:6px 8px;font-size:13px;border-radius:6px}
.combo-lens button:hover,.combo-lens button[aria-pressed=true]{border-color:var(--mint);color:var(--mint);background:#163436}
.combo-layout{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:18px;margin:12px 0;align-items:start}
.combo-chart{max-height:380px;overflow:auto;scrollbar-width:thin;padding:2px}
.combo-lens .combo-row{display:grid;grid-template-columns:1.45fr 1fr 1fr;gap:6px;align-items:center;text-align:left;width:100%;padding:7px 5px;margin-bottom:3px;font:12px/1.5 system-ui}
.combo-row span{border-bottom:3px solid transparent;border-image:linear-gradient(to right,var(--tint) var(--width),#37465a var(--width)) 1;text-align:right;font-variant-numeric:tabular-nums}
.combo-row b{position:sticky;top:0}.combo-chart>div{position:sticky;top:0;background:#0e1c2c;z-index:1}
.combo-insight{padding:14px;border-radius:12px;background:#12283a}.combo-insight>b{color:var(--coral)}
@container(max-width:720px){.combo-layout{grid-template-columns:1fr}.combo-chart{max-height:248px}.combo-lens .combo-row{font-size:11px}}
`;
