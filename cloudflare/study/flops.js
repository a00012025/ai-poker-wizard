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
    <small>固定牌面類型，比較各碼量的下注率</small>
    ${bars.join("")}
    <small><em>■ 小注 ${pct(g.small)}</em>　<span>■ 其餘下注 ${pct(g.bet-g.small)}</span>　■ 過牌 ${pct(100-g.bet)}</small>
    <p>小注、其餘下注和過牌都以整個範圍為分母。${depth}bb 時，${g.bet===0?"下注頻率太低，無法估算各尺寸佔比。":"只看有下注的牌，約 "+Math.round(100*g.small/g.bet)+"% 用四成池以內的小注。"}</p>
    <div class="fr-cards">${cards(g.board)}</div>
    <p>這張翻牌上，${actor} 的頻率是 ${pct(g.exampleBet)}，最接近這 ${g.n} 類的平均。再比較下方最低和最高的兩個面，哪些牌只在其中一面能中強牌或拿到強聽牌？</p>
    <a href="${link(g.board)}" target="_blank" rel="noopener noreferrer">在 GTO Wizard 查看這個翻牌面 ↗</a>
    <div class="fr-limits">${["min","max"].map(side=>`<a href="${link(g[side].board)}" target="_blank" rel="noopener noreferrer">
      <small>${side==="min"?"最低":"最高"} · ${pct(g[side].bet)} ↗</small>${cards(g[side].board)}</a>`).join("")}</div>
    ${families[texture]?`<a href="#family-${texture}">讀這組牌面的推導 →</a>
      <p><a href="#matchups/${depth}/SRP/${pos}/BB/${role==='bb'?'oop':'ip'}/${texture}">保留這組牌面，換位置或底池 →</a></p>`:""}<small>${entry.tree} · Multi</small>
  </aside>`;
}

function reveal(state) {
  const {mono,rainbow} = get(30,"BTN","ip").groups;
  const correct = mono.bet > rainbow.bet ? "mono" : "rainbow";
  return `<p><strong>${correct===state.answer?"答對了":"先比較兩組的 equity"}。</strong>
    30bb 時，BTN 的平均 equity 從彩虹面的 ${pct(rainbow.eq)} 降到三同花的 ${pct(mono.eq)}，c-bet 頻率卻從 ${pct(rainbow.bet)} 升到 ${pct(mono.bet)}。</p>
    <p>多出來的下注用在哪個尺寸？四成池以內的小注，從彩虹面的 ${pct(rainbow.small)} 增加到三同花的 ${pct(mono.small)}。超過四成池的下注卻從 ${pct(rainbow.bet-rainbow.small)} 降到 ${pct(mono.bet-mono.small)}。所以三同花雖然打得更頻繁，大注反而用得更少。</p>
    `;
}

function lesson() {
  const {low,A} = get(30,"BTN","ip").groups;
  const bb = get(30,"BTN","bb").groups;
  return `<h3>K♥7♥3♥ 上拿 AQ，帶不帶紅心差多少？</h3><p>A♥Q♣ 跟 A♠Q♣ 現在都是 A 高。A♥Q♣ 再來一張紅心就能做出最大的同花，還擋住 BB 所有帶 A♥ 的成花。A♠Q♣ 被過牌加注，既沒擋住這批強牌，又不能靠轉牌一張紅心反超。要比較兩手牌的下注頻率，可以打開這一面的原解，分別看帶 A♥ 和不帶 A♥ 的 AQ。</p>
    <p>彩虹面可能有疊對，三同花不可能有。想單獨比較花色的影響，可以把 K♥7♥3♥ 換成 K♥7♦3♣，讓三張牌的點數維持不變。</p>
    <h3>換到大盲，什麼時候該先向高張收錢？</h3>
    <p>同樣是 30bb，BB 過牌後，BTN 在 A 高面平均下注 ${pct(A.bet)}，9 高以下只打 ${pct(low.bet)}。如果 BB 拿一對，想靠過牌加注打掉兩張高牌，碰到後一組就更常遇到 BTN 跟著過牌，免費看轉牌。</p>
    <p>回頭看 BB 的第一個行動，A 高面領打 ${pct(bb.A.bet)}，9 高以下則是 ${pct(bb.low.bet)}。在低張面先打小注，有機會讓兩張高牌付錢或放棄追牌。實戰拿到底對，還得看對手會拿哪些高張過牌、哪些面對小注願意蓋，才能判斷搶先下注有沒有好處。</p>`;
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
    `GTO Wizard MTT ChipEV 八人等碼，BB ante 1bb，${entry.tree}。${pos} 開到 ${entry.size}bb，BB 跟注，單加注底池，翻後單挑。這組牌面有 ${g.n.toLocaleString('en-US')} 類、${g.count.toLocaleString('en-US')} 種實體翻牌。`,
    `## ${depth}bb 各開池位置 · ${metricNames[metric]}`,
    (role==='bb'?'每欄都看 BB 面對該位置開池時，翻牌第一個行動的策略。':'每欄是開池者看到 BB 過牌後的決策。')+
      (mode==='families'?'13 組互斥，依序優先歸入三條、疊對、三同花、可成順、高張及其餘類別。':'交叉切面按花色、最高牌和點數結構分別統計。同一面會出現在不同分類下，不能跨分類相加。'),
    markdown(['牌面','類數','實體數',...positions],matrixRows),
    `## 固定 ${pos} 對 BB，對照不同碼量的${labels[texture]}策略`,
    markdown(['等碼','解庫','開池','下注','小注','其餘下注','過牌','Equity','EV bb'],lines),
    '小注指底池 40% 以內的下注，已經計入總下注。各行動比例都以走到這一步的完整範圍為分母。換碼量時，開池尺寸和翻前範圍也會變。EV 是行動者整個範圍的期望值。要算單手牌選錯行動的損失，得比較該手牌各行動的 EV。',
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
  <small>點數字切換牌面和位置。單位為 %，底色越暗，數值越低。每欄是開池位置，選「BB 領打」時，讀的是 BB 面對該位置開池的數據。</small>
  ${share(flopPath(state))}
  <div class="fr-grid">${matrix(state)}${detail(state)}</div>
  <details><summary>統計怎麼算？</summary>
    <p>GTO Wizard MTT ChipEV 8 人等碼，BB ante 1bb。20 / 30 / 50bb 的 open 分別是 2 / 2.1 / 2.3bb。20bb 用 MTTMRonlyGeneral，另兩組用 MTTGeneral。換碼量時，開池尺寸、後手與底池的比值（SPR）和翻前範圍都會變，不能把差異全歸因於後手。</p>
    <p>每份報表涵蓋完整的 1,755 類翻牌，依花色組合數還原成 22,100 種等權翻牌。沒有另外按翻前手牌擋住哪些公牌，或 BB 在各面過牌的機率調整權重。BB 領打和 IP 面對過牌下注是兩個決策，頻率不能直接相加。EV 指行動者當下整個範圍的期望值。要看選錯動作損失多少 bb，得比較同一手牌各行動的 EV。</p>
    <p>13 組互斥分類依序比對，第一個符合就停止。先取三條、TT 以上疊對、99 以下疊對，再取三同花。其餘點數若落在連續 3、4、5 格內，分別叫三連、單缺口、雙缺口，A 能當 1 或 14。接著取至少兩張 T 以上的牌面。剩下按最高牌分組，單 A 再按花色拆分</p>
    <p>交叉切面則是花色、最高牌、點數結構各自分組。可成順表示不重複的三個點數能用兩張底牌補成順，含 A2345。分組之間有交集，單一維度內才可加總樣本。小於 0.005% 可能顯示為 0.00%</p>
  </details>`;
}

export function renderFlops(el, familyKey, parts) {
  const preset=flopPreset(parts);
  const embedded = !!preset || Object.hasOwn(families,familyKey);
  const state = preset || {depth:30,pos:"BTN",mode:embedded?"families":"cuts",texture:embedded?familyKey:"mono",role:"ip",metric:"bet"};
  const title = `<small>FLOP REPORT　／　SRP · 8-MAX · CHIP EV</small>
    <h2>三同花跟彩虹面，BTN 在哪一組更常 c-bet？</h2>`;
  const sheet = () => `<style>${css}</style><section class="fr-lab">${explore(state)}</section>`;
  el.innerHTML = embedded ? sheet() : `<style>${css}</style><section class="fr-lab">${title}
    <p>有效碼量 30bb，BTN 開到 2.1bb，只有 BB 跟注。翻牌 BB 過牌。先不指定底牌，把所有翻牌按花色分組，哪一組的 BTN 整體下注率較高？</p>
    <div class="fr-tools">${control("answer","rainbow","彩虹面　Q♠ J♦ 2♣",false)}
      ${control("answer","mono","三同花　K♥ 7♥ 3♥",false)}</div>
    <small>按鈕上的牌面是例子，請比較兩組的平均下注率。</small></section>`;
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
