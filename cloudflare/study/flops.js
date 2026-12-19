import {share} from './share.js';
import reports from "./flops-data.json" with {type:"json"};

const positions = ["UTG","UTG+1","LJ","HJ","CO","BTN"];
const depths = [20,30,50];
export const families = {
  trips:"三條", pairHigh:"高疊對", pairLow:"低疊對", mono:"三同花",
  run:"三連", gap1:"單缺口", gap2:"雙缺口", broad:"多高張",
  aceDry:"單 A 彩虹", aceWet:"單 A 兩同花", king:"單 K / Q", jack:"單 J / T", small:"低張散面",
};
const textures = {
  all:"全牌面", rainbow:"彩虹", two:"兩同花", mono:"三同花",
  A:"A 高", KQ:"K / Q 高", JT:"J / T 高", low:"9 高以下",
  paired:"一對", trips:"三條", straight:"可成順", other:"無對無順",
};
const metricNames = {bet:"總下注",small:"小注 ≤40% pot",eq:"Equity"};
const get = (depth, pos, role) => reports[depth+"-"+pos+"-"+role];
const pct = n => n.toFixed(2)+"%";
const suit = {s:"♠",c:"♣",h:"♥",d:"♦"};
function cards(board) {
  return board.match(/../g).map(([r,s]) =>
    `<i class="fr-${s}">${r}${suit[s]}</i>`).join("");
}

function control(key, value, text, selected) {
  return `<button type="button" data-${key}="${value}" aria-pressed="${selected}">${text}</button>`;
}

function matrix({depth,pos,role,texture,metric,mode}) {
  const columns = positions.map(p => get(depth,p,role).groups);
  const labels = mode==="families" ? families : textures;
  const peak = Math.max(...columns.flatMap(groups=>Object.keys(labels).map(key=>groups[key][metric])));
  const rows = Object.entries(labels).map(([key,name])=>{
    const cells = positions.map((p,i)=>{
      const v = columns[i][key][metric];
      const color = role==="ip" ? "101,230,188" : "255,181,119";
      return `<td><button type="button" data-cell="${p}:${key}" aria-pressed="${pos===p && texture===key}"
        aria-label="${p} ${name} ${metricNames[metric]} ${pct(v)}"
        style="background:rgba(${color},${.03+.38*v/peak})">${v.toFixed(2)}</button></td>`;
    });
    return `<tr class="${["rainbow","A","paired","run","broad"].includes(key)?"fr-gap":""}"><th scope="row">${name}</th>${cells.join("")}</tr>`;
  });
  return `<table><thead><tr><th>開池位</th>${positions.map(p=>`<th scope="col">${p}</th>`).join("")}</tr></thead>
    <tbody>${rows.join("")}</tbody></table>`;
}

function detail({depth,pos,role,texture}) {
  const entry = get(depth,pos,role);
  const g = entry.groups[texture];
  const actor = role==="bb" ? "BB 領打" : pos+" c-bet";
  const bars = depths.map(d=>{
    const r = get(d,pos,role).groups[texture];
    return `<div class="fr-bar"><span>${d}bb</span><div aria-hidden="true"><b style="width:${r.small}%"></b>
      <b style="width:${r.bet-r.small}%"></b></div><strong>${pct(r.bet)}</strong></div>`;
  });
  const link = board=>entry.url.replace("BOARD",board).replaceAll("&","&amp;");
  return `<aside aria-live="polite">
    <small>${depth}bb · ${pos} open ${entry.size}bb · BB call</small>
    <h3>${families[texture] || textures[texture]} ／ ${actor}</h3>
    <small>n = ${g.n} 類 · 還原 ${g.count.toLocaleString("en-US")} 種翻牌</small>
    <div class="fr-stats"><div>下注<strong>${pct(g.bet)}</strong></div><div>Equity<strong>${pct(g.eq)}</strong></div>
      <div>EV (bb)<strong>${g.ev.toFixed(3)}</strong></div></div>
    <small>同一類牌面，換個深度看總下注</small>
    ${bars.join("")}
    <small><em>■ 小注 ${pct(g.small)}</em>　<span>■ 其餘下注 ${pct(g.bet-g.small)}</span>　■ 過牌 ${pct(100-g.bet)}</small>
    <p>上面的數字都是全範圍佔比。比方說只看 ${depth}bb 下注的那些牌，裡面${g.bet===0?"頻率太低，先不拆尺寸":"約 "+Math.round(100*g.small/g.bet)+"% 用四成池以內的尺寸"}</p>
    <div class="fr-cards">${cards(g.board)}</div>
    <p>在這 ${g.n} 類裡，這張面的下注頻率最接近平均，${actor} ${pct(g.exampleBet)}。只看平均會漏掉什麼？</p>
    <a href="${link(g.board)}" target="_blank" rel="noopener noreferrer">在 GTO Wizard 看這張面 ↗</a>
    <div class="fr-limits">${["min","max"].map(side=>`<a href="${link(g[side].board)}" target="_blank" rel="noopener noreferrer">
      <small>${side==="min"?"最低":"最高"} · ${pct(g[side].bet)} ↗</small>${cards(g[side].board)}</a>`).join("")}</div>
    ${families[texture]?`<a href="#family-${texture}">讀這組牌面的推導 →</a>
      <p><a href="#matchups/${depth}/SRP/${pos}/BB/${role==='bb'?'oop':'ip'}/${texture}">保留這組牌面，換位置或底池 →</a></p>`:""}<small>${entry.tree} · Multi</small>
  </aside>`;
}

function reveal(state) {
  const {mono,rainbow} = get(30,"BTN","ip").groups;
  const correct = mono.bet > rainbow.bet ? "mono" : "rainbow";
  return `<p><strong>${correct===state.answer?"猜對了":"我也會想先看一下 equity"}。</strong>
    30bb BTN 在彩虹面有 ${pct(rainbow.eq)} equity，三同花降到 ${pct(mono.eq)}。結果 c-bet 反而從 ${pct(rainbow.bet)} 升到 ${pct(mono.bet)}</p>
    <p>我把小注單獨抓出來看，彩虹面是 ${pct(rainbow.small)}，三同花變 ${pct(mono.small)}。那回頭算超過四成池的下注呢？從 ${pct(rainbow.bet-rainbow.small)} 到 ${pct(mono.bet-mono.small)}。原來如果只看下注頻率，很容易把尺寸的變化看反</p>
    `;
}

function lesson() {
  const {low,A} = get(30,"BTN","ip").groups;
  const bb = get(30,"BTN","bb").groups;
  return `<h3>假設我拿 A high，帶不帶紅心差多少？</h3><p>我會先想 K♥7♥3♥ 這張面。拿 A♥Q♣ 跟 A♠Q♣ 現在都是 A high，但前者再掉一張紅心就有 nut flush，還擋到 BB 所有帶 A♥ 的成花。兩手牌被 check raise 的考量差很多。下一步我會點進去看 solver 怎麼分配這些牌，光是整體 equity 沒辦法解釋它們要打多少</p>
    <p>還有一點，彩虹面裡有疊牌，三同花不可能有。如果想把差異歸因給花色，得再固定三張牌的點數去比較</p>
    <h3>換成我在大盲，哪些牌面不想讓他免費看 Turn？</h3>
    <p>同樣對 BTN，A 高跟 9 高以下，假設我先 check，對方會分別下注 ${pct(A.bet)} 跟 ${pct(low.bet)}。那我如果想讓兩高張蓋掉，碰到後者，靠 check raise 有多少機會做得到？</p>
    <p>回去看 BB 第一個行動，A 高只領打 ${pct(bb.A.bet)}，9 高以下則是 ${pct(bb.low.bet)}。我的猜想是低牌面打小注有機會直接收掉一些還有兩張活牌的高張。但能不能這樣做還要看對方願意蓋哪些牌，不能看到 9 高就把自己所有底對拿去 donk</p>`;
}

export function flopPreset(parts){
  if(!Array.isArray(parts)||parts.length!==7||!parts.every(p=>typeof p==='string'))return null;
  const [kind,d,pos,role,mode,texture,metric]=parts;
  if(kind!=='flop'||!depths.some(n=>String(n)===d)||!positions.includes(pos))return null;
  if(!['ip','bb'].includes(role)||!['families','cuts'].includes(mode))return null;
  if(!Object.hasOwn(mode==='families'?families:textures,texture)||!Object.hasOwn(metricNames,metric))return null;
  return {depth:+d,pos,role,mode,texture,metric};
}

function flopPath({depth,pos,role,mode,texture,metric}){
  return ['flop',depth,pos,role,mode,texture,metric].join('/');
}

function markdown(head,rows){
  return [head,head.map(()=>'---'),...rows].map(row=>'| '+row.join(' | ')+' |').join('\n');
}

export function flopText(parts){
  const s=flopPreset(parts);
  if(!s)return null;
  const {depth,pos,role,mode,texture,metric}=s;
  const entry=get(depth,pos,role);
  const g=entry.groups[texture];
  const labels=mode==='families'?families:textures;
  const actor=role==='bb'?'BB 領打':'BB check → '+pos+' c-bet';
  const matrixRows=Object.entries(labels).map(([k,label])=>{
    const {n,count}=entry.groups[k];
    return [label,n,count,...positions.map(p=>pct(get(depth,p,role).groups[k][metric]))];
  });
  const lines=depths.map(d=>{
    const report=get(d,pos,role),group=report.groups[texture];
    return [d+'bb',report.tree,report.size+'bb',pct(group.bet),pct(group.small),
      pct(group.bet-group.small),pct(100-group.bet),pct(group.eq),group.ev.toFixed(3)];
  });
  const examples=[['最低',g.min],['最接近平均',{board:g.board,bet:g.exampleBet}],['最高',g.max]];
  return [
    `# 翻牌報表 · ${labels[texture]} · ${depth}bb ${pos} 對 BB · ${actor}`,
    `GTO Wizard MTT ChipEV 八人等碼，BB ante 1bb，${entry.tree}。${pos} 開到 ${entry.size}bb，BB 跟注，單加注池翻後單挑。選取的牌面有 ${g.n.toLocaleString('en-US')} 類、${g.count.toLocaleString('en-US')} 種實體翻牌。`,
    `## ${depth}bb 各開池位置 · ${metricNames[metric]}`,
    (role==='bb'?'每欄是 BB 面對該開池者先行。':'每欄是開池者看到 BB 過牌後的決策。')+
      (mode==='families'?'13 組互斥，依序優先歸入三條、疊對、三同花、可成順、高張及其餘類別。':'交叉切面以花色、最高牌和點數結構分別統計，跨維度有重疊，不可直接相加。'),
    markdown(['牌面','類數','實體數',...positions],matrixRows),
    `## 固定 ${pos} 與 ${labels[texture]} 換碼量`,
    markdown(['等碼','解庫','開池','下注','小注','其餘下注','過牌','Equity','EV bb'],lines),
    '小注為不超過底池 40% 的下注，屬於總下注的一部分。各行動比例以整個到達範圍為分母。深度、開池尺寸與翻前範圍同時變動。EV 是當前行動者的範圍期望值，無法代表單手牌的行動損失。',
    `## ${depth}bb 的組內下注率例子`,
    markdown(['相對位置','牌面','總下注','來源'],examples.map(([name,x])=>[
      name,x.board,pct(x.bet),'[GTO Wizard 原解]('+entry.url.replace('BOARD',x.board)+')'
    ])),
    '每份完整報表用 1,755 類翻牌按花色組合數還原 22,100 種等權翻牌，未額外按翻前手牌移除或 BB 過牌率加權。BB 領打和 IP 下注位於不同決策點，不能直接相加。小於 0.005% 的頻率可能顯示為 0.00%。',
    '[互動翻牌報表](https://ai-poker-wizard.app/study/'+flopPath(s)+')'
  ].join('\n\n');
}

function explore(state) {
  return `<div class="fr-tools">
    <div>${control("mode","families","13 組牌面",state.mode==="families")}${control("mode","cuts","交叉切面",state.mode==="cuts")}</div>
    <div>${depths.map(d=>control("depth",d,d+"bb",state.depth===d)).join("")}</div>
    <div>${control("role","ip","BB check → IP c-bet",state.role==="ip")}${control("role","bb","BB 領打",state.role==="bb")}</div>
    <div>${Object.entries(metricNames).map(([k,t])=>control("metric",k,t,state.metric===k)).join("")}</div>
  </div>
  <small>點數字換牌面與位置。單位 %，顏色越深代表本表數值越低。欄位一直是開池者，領打時看 BB 的數據</small>
  ${share(flopPath(state))}
  <div class="fr-grid">${matrix(state)}${detail(state)}</div>
  <details><summary>統計怎麼算？</summary>
    <p>GTO Wizard MTT ChipEV 8 人等碼，BB ante 1bb。20 / 30 / 50bb 的 open 分別是 2 / 2.1 / 2.3bb。20bb 用 MTTMRonlyGeneral，另兩組用 MTTGeneral。深度一起改變開池尺寸、SPR 和翻前範圍，無法當成只改後手的實驗</p>
    <p>各節點取完整 1,755 類 flop report，按花色排列還原成 22,100 種等權翻牌。沒有額外依翻前卡牌移除或 BB 過牌機率重加權。BB 領打和 IP 下注處於不同決策點，不能直接相加。EV 是行動者當下整體範圍的期望值，不能當作選錯動作損失的 bb</p>
    <p>13 組互斥分類依序比對，第一個符合就停止。先取三條、TT 以上疊對、99 以下疊對，再取三同花。其餘點數若落在連續 3、4、5 格內，分別叫三連、單缺口、雙缺口，A 能當 1 或 14。接著取至少兩張 T 以上的牌面。剩下按最高牌分組，單 A 再按花色拆分</p>
    <p>交叉切面則是花色、最高牌、點數結構各自分組。可成順表示不重複的三個點數能用兩張底牌補成順，含 A2345。分組之間有交集，單一維度內才可加總樣本。小於 0.005% 可能顯示為 0.00%</p>
  </details>`;
}

export function renderFlops(el, familyKey, parts) {
  const preset=flopPreset(parts);
  const embedded = !!preset || Object.hasOwn(families,familyKey);
  const state = preset || {depth:30,pos:"BTN",mode:embedded?"families":"cuts",texture:embedded?familyKey:"mono",role:"ip",metric:"bet"};
  const title = `<small>FLOP REPORT　／　SRP · 8-MAX · CHIP EV</small>
    <h2>三同花跟彩虹面，我會在哪邊更常 c-bet？</h2>`;
  const sheet = () => `<style>${css}</style><section class="fr-lab">${explore(state)}</section>`;
  el.innerHTML = embedded ? sheet() : `<style>${css}</style><section class="fr-lab">${title}
    <p>有效 30bb，我在 BTN open 2.1bb，BB call。Flop 大盲 check 回來。先不管我手上拿什麼牌，把所有翻牌依照花色分組，你猜我的整個範圍在哪一組會更常下注？</p>
    <div class="fr-tools">${control("answer","rainbow","彩虹面　Q♠ J♦ 2♣",false)}
      ${control("answer","mono","三同花　K♥ 7♥ 3♥",false)}</div>
    <small>兩張面各舉一例，猜的是整組平均</small></section>`;
  el.onclick = event => {
    const button = event.target.closest("button");
    if (!button || button.dataset.copy) return;
    const {mode,answer,cell,depth,role,metric} = button.dataset;
    if (answer) state.answer = answer;
    if (!embedded && !state.answer) return;
    if (mode) {
      state.mode = mode;
      if (!(state.texture in (mode==="families" ? families : textures))) state.texture="mono";
    }
    if (cell) [state.pos,state.texture] = cell.split(":");
    if (depth) state.depth = +depth;
    if (role) state.role = role;
    if (metric) state.metric = metric;
    el.innerHTML = embedded ? sheet() : `<style>${css}</style><section class="fr-lab">${title}${reveal(state)}${explore(state)}${lesson()}</section>`;
    if (button.attributes) {
      const attr = Array.from(button.attributes).find(a=>a.name.startsWith("data-"));
      if (attr) el.querySelector(`[${attr.name}="${attr.value}"]`)?.focus({preventScroll:true});
    }
  };
}

const css = `
.fr-lab {color:#eaf2f7;line-height:1.75;--mint:#65e6bc;--peach:#ffb577;font-variant-numeric:tabular-nums}
.fr-lab p {max-width:45em;line-height:1.95;color:#d0dbe5;margin:1em 0}
.fr-lab h2,.fr-lab h3 {line-height:1.45;margin:.6em 0}
.fr-lab a,.fr-lab em,.fr-lab strong {color:var(--mint);font-style:normal}
.fr-lab small {display:block;color:#aabacd;font-size:13px;letter-spacing:.02em}
.fr-lab small span {color:var(--peach)}
.fr-lab details {margin:1.25em 0;color:#abbacf;cursor:pointer}
.fr-lab button {font:inherit;cursor:pointer;color:inherit;border:1px solid #334458;background:#101a28;padding:7px 10px;border-radius:7px}
.fr-lab button:hover,.fr-lab button:focus-visible {outline:1px solid white;outline-offset:0}
.fr-tools,.fr-tools>div {display:flex;flex-wrap:wrap;gap:5px}
.fr-tools {gap:14px;font-size:14px;margin:20px 0 10px}
.fr-tools button[aria-pressed=true] {background:var(--mint);color:#0b111b}
.fr-grid {display:grid;grid-template-columns:minmax(0,1.5fr) minmax(310px,1fr);gap:20px;margin:1em 0}
.fr-lab table {table-layout:fixed;border-collapse:separate;border-spacing:3px;width:100%;font-size:clamp(12px,1.1vw,16px)}
.fr-lab th,.fr-lab td {border:none;text-align:center;padding:0;height:36px}
.fr-lab th {color:#b1c0d1;font-weight:500}
.fr-lab tr.fr-gap>* {padding-top:9px}
.fr-lab td button {width:100%;height:100%;font-weight:500;min-width:0;border:0;border-radius:4px;padding:4px 0;letter-spacing:0}
.fr-lab td button[aria-pressed=true] {box-shadow:inset 0 0 0 2px white}
.fr-grid aside {border:1px solid #2b3c50;background:#101a28;border-radius:14px;padding:18px;min-width:0}
.fr-grid aside p {font-size:14px;margin:10px 0}
.fr-stats {display:flex;justify-content:space-between;font-size:13px;color:#aabacd;margin:1em 0}
.fr-stats strong {display:block;font-size:19px;font-weight:500}
.fr-bar {display:grid;grid-template-columns:42px auto 58px;align-items:center;gap:6px;font-size:14px;margin:5px 0}
.fr-bar div {display:flex;height:10px;border-radius:4px;background:#354352;overflow:hidden}
.fr-bar b {background:var(--mint)}
.fr-bar b+b {background:var(--peach)}
.fr-limits {display:flex;justify-content:space-between;gap:4px;margin:12px 0}
.fr-limits a {text-decoration:none}
.fr-limits i,.fr-cards i {display:inline-block;color:#0b111b;background:#f0f4f6;border-radius:5px;font-size:21px;font-weight:700;font-style:normal;padding:5px 8px;margin-right:4px}
.fr-lab .fr-h {color:#c51e39}
.fr-lab .fr-d {color:#1659bd}
.fr-lab .fr-c {color:#0d7352}
.fr-limits i {font-size:15px;padding:3px 5px;margin-right:2px}
@media(max-width:950px) {.fr-grid{grid-template-columns:minmax(0,1fr)}}
@media(max-width:600px) {.fr-lab table{font-size:clamp(10px,2.7vw,13px);border-spacing:2px}.fr-lab th:first-child{width:17%}.fr-tools{gap:7px;font-size:13px}}
`;
