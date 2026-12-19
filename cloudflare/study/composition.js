import {actionName,approximate,matrixCells} from './evidence.js';

const ranks='AKQJT98765432';
const guides={
  top:['QQ+','如果拿這手直接推，多少原本願意小加注或拿來 bluff 的牌會消失？小尺寸讓對方還有再推的空間。把 QQ 跟 AA 分開想，QQ 蓋掉一手有 A 的牌，通常比 AA 更需要這份保護。'],
  middle:['77–JJ','我會先數對手願意繼續的兩高張。對上兩張活牌，讓他蓋掉能省下被反超的機會。但當我從 77 換成 JJ，有些兩高張已經只剩一張比我大，讓他付錢進來就更有吸引力。'],
  small:['22–66','小對子碰到兩高張，現在常常還領先，卻很難在一堆高牌的翻牌面把勝率拿完。我會先看能不能把兩張活牌打蓋，再看對方接下來的牌裡，大口袋對占多少。被更大對子接到時，自己只剩兩張同點數能直接補 set。'],
  aceHigh:['ATs+','我有 A，對方的 AA 從六組減到三組，AK 的組合也減少。不過若對手連更弱的同花 A 都願意跟，我還會想把這些被我壓著的牌留下。把踢腳換小一級，還有多少差的 Ax 願意付錢？'],
  aceMid:['A6s–A9s','這些牌有 A 的阻擋效果，踢腳也能壓住一部分弱 A。不過遇到更好的 Ax，一起中 A 反而容易多付錢。我會先找繼續範圍裡比我差的 Ax，別直接把所有同花 A 當同一種 bluff。'],
  wheel:['A2s–A5s','A 能減少 AA、AK 的組合，低張還能搭 A 湊成 A2345。問題是我也會擋到本來想打蓋的弱 A。先分開數他會繼續的 Ax 跟會蓋的 Ax，再想同花和順子的後續價值留在哪條線。'],
  aceStrongOff:['ATo+','如果讓較差的 A 跟我一起看牌，兩家都中 A 時我可能拿到價值。但對上更好的 Ax 就換我被壓制，還少了同花牌的退路。把對方繼續的 Ax 依踢腳排好，找出哪一格開始由領先變落後。'],
  aceOff:['A2o–A9o','有一張 A 就擋掉一半的 AA，但我也可能擋掉對手原本打算蓋的 Ax。這些牌少了同花潛力，被強 A 接到又常被壓制。先看看能否打掉比自己好的 A，再看拿 A 當阻擋牌到底換到什麼。'],
  broadSuited:['KQ、KJ、KT、QJ、QT、JT 同花','兩高張加上同花，讓我在沒中對時還可能有順子或同花可以繼續。若對手願意拿更差的同高張進來，平跟原本就有價值。要拿去加注，我會先算打蓋的那些牌有多少原本被我壓著。'],
  broadOff:['KQ、KJ、KT、QJ、QT、JT 不同花','例如 KJo 同時會擋到 KK、JJ，也會擋掉一些更差的 Kx 和 Jx。少了同花，沒中對時的後續選擇比較少。我會先問對方願意繼續的是哪些更強的高張，再看這手牌有沒有必要把底池做大。'],
  connect:['T9s–32s','同花連張有機會在低張面做出強聽牌，也可能被更大的花壓住。加注後如果只剩很少後手，靠翻後幾條街把對方打蓋的空間會縮小。再問自己現在能不能把兩張都比我高的牌打蓋。'],
  gap:['J9s–42s 隔一張','兩張牌中間缺一格，能一起用來成順的牌面通常比連張少。我會比較多一點高牌價值，能不能補回較少的強聽牌，尤其被接到時有多少頂對會被更好踢腳壓住。'],
  highSuited:['其餘 K、Q、J 高同花','我想把同花帶進翻牌，也怕中頂對時被更好的踢腳壓制。先把對方同高張、不同踢腳的牌分成願意跟和會蓋兩邊，才能判斷加注究竟是在保護自己，還是把想留的牌趕走。'],
  highOff:['K、Q、J 配 9 以下不同花','例如 K8o 擋到 KK、AK，卻也會擋到對方準備蓋掉的 Kx。小踢腳換大一點，原本想打蓋的差 K 可能變成我想留的牌。先看原本跟進去能賺多少，再談拿它當 bluff。'],
  lowSuited:['其餘 T 高以下同花','同花讓我有機會追到大牌，但低花做成時也會撞到更大的花。這些牌很少擋到對手會打光的高張，我會先檢查進池價格和後手，不能只憑同花就推論適合加注。'],
  lowOff:['T 高以下不同花','對上高張可能兩張都還活著，卻也很難靠一對付好幾街。先看我還要補多少、後面能不能再加注。大盲最後一個說話時付得起的價格，移到其他位置不見得拿得到。']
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
    <p>${text}點牌型看行動代價。</p>
    <div class="combo-picks">${sorted.map(h=>`<button data-pick="${h.name}">${h.name} · ${pct(h.freq[i])}</button>`).join('')}</div>
    <p><b>我的推測</b>　${guides[g.id][1]}</p></div>`;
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
      <h3>這一類牌常這樣打，整條線就都是它嗎？</h3>
      <div class="combo-picks">${node.actions.map((a,i)=>`<button data-act="${i}" aria-pressed="${index===i}">${actionName(a)} · 約 ${count(stats.actionMass[i])} 組</button>`).join('')}</div>
      <p>${guides[family.id][0]} 走到這裡約 ${count(family.mass)} 組，拿 ${count(amount)} 組去 ${action}，組內佔 ${pct(amount/family.mass)}。${size?`反過來看，${node.actor} 所有 ${action} 裡，這一組佔 ${pct(amount/size)}。`:'這條線沒有足夠樣本，無法反推組成。'}</p>
      <div class="combo-layout">
        <div class="combo-chart">
          <div class="combo-row"><b>牌型</b><b>組內選它</b><b>行動中佔比</b></div>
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
