import {boundary} from './insights.js';
import {residual} from './residual.js';
import nodes from "./data.js";
import {renderComposition} from './composition.js';
import {renderOpposition} from './opposition.js';
import {renderPostcombo} from './postcombo.js';

export function strategyRows(node, key) {
  const hand = node.hands[key];
  if (!hand) return null;
  const complete = node.actions.every((_, i) => Number.isFinite(hand.ev[i]));
  const best = complete ? Math.max(...hand.ev) : null;
  return node.actions.map((action, i) => ({
    action,
    range: action.freq,
    freq: hand.freq[i],
    ev: hand.ev[i],
    loss: complete ? best - hand.ev[i] : null
  }));
}

function pct(x) {
  if (x > 0 && x < .0005) return "＜0.1%";
  if (x < 1 && x > .9995) return "＞99.9%";
  return +(x * 100).toFixed(1) + "%";
}

function value(n) {
  if (!Number.isFinite(n)) return "—";
  if (n && Math.abs(n) < .0005) return n > 0 ? "＜.001" : "＞−.001";
  return n.toFixed(3);
}

const streets = ["翻前", "Flop", "Turn"];
const suits = {c:"♣", d:"♦", h:"♥", s:"♠"};

function cards(board) {
  return (board.match(/../g) || []).map(([rank,suit]) =>
    `<span class="ev-card ev-${suit}">${rank}${suits[suit]}</span>`).join("");
}

export function actionName({code, jam}) {
  if (code === "C" && jam) return "Call (all in)";
  if (jam || code === "RAI") return /^R\d/.test(code) ? "推至 "+code.slice(1) : "All in";
  return {C:"Call",X:"Check",F:"Fold"}[code] || code;
}

function color({code,jam}, i) {
  if (code === "C") return "#65e6bc";
  if (jam || code === "RAI") return "#ee84bc";
  const fixed = {C:"#65e6bc",X:"#81caed",F:"#8696b2"};
  return fixed[code] || ["#ffd886","#ffba68","#ff995d","#fa825b","#ff6172","#f4679c","#ca8af9","#bc9ede"][i];
}

function bar(node, frequencies) {
  const parts = node.actions.map((a,i) =>
    `<i style="flex:${frequencies[i]};background:${color(a,i)}"></i>`).join("");
  return `<span aria-hidden="true" class="ev-bar">${parts}</span>`;
}

function actionMix(node, freq) {
  return node.actions.map((a,i) => `${actionName(a)} ${pct(freq[i])}`).join(" · ");
}

function caption(node) {
  const stack = node.stacks[node.positions.indexOf(node.actor)];
  const street = node.board || "翻前";
  const first = node.line[0].split("-").findIndex(code=>code && code!=="F");
  const opener = first<0 || node.positions[first]===node.actor ? "" : " vs "+node.positions[first];
  return `${node.actor} ${stack}bb${opener} · ${street}`;
}

function stage(node) {
  const label = {PCT75:"剩 75%",PCT50:"剩 50%",PCT25:"剩 25%",PCT10:"剩 10%",PCT5:"剩 5%",T2:"剩兩桌",T3:"剩三桌",FT:"決賽桌",BUBBLE180PT:"泡沫期 18%",BUBBLE160PT:"泡沫期 16%",BUBBLE152PT:"泡沫期 15.2%"};
  return [node.mode,label[node.stage] || node.stage].filter(Boolean).join(" · ");
}

function positions(node) {
  const initial = node.line[0].split("-");
  const seats = node.positions.map((pos,i) => {
    const bounty = node.bounties?.[i];
    return `<div class="${pos === node.actor ? "ev-active" : ""}">${pos}
      <strong>${node.stacks[i]}</strong>${initial[i] || "·"}
      ${bounty != null ? `<div>◎ ${bounty}</div>` : ""}</div>`;
  });
  const lines = node.line.map((line,i) => line ? `<span>${streets[i]} <b>${line}</b></span>` : "");
  return `<div class="ev-seats">${seats.join("")}</div>
    <small>起始籌碼（bb，扣除 ante）及翻前第一個動作${node.bounties?.some(b => b != null) ? " · ◎ 賞金（bb）" : ""}</small>
    <div class="ev-line">${lines.join("")}<span>→ <b>${node.actor}</b> 決策</span></div>`;
}

function equity(node) {
  const players = Object.entries(node.equity);
  if (!players.length) return "";
  return `<div class="ev-equity"><small>範圍 equity</small>
    ${players.map(([seat,x]) => `<div style="flex:${x};--tint:${seat===node.actor?"#65e6bc":"#ffb577"}">
        ${seat} <b>${pct(x)}</b></div>`).join("")}</div>`;
}

function overview(node) {
  return `<div class="ev-row"><strong>${stage(node)}　${node.actor}</strong>
      <span>底池 ${node.pot}bb</span></div>
    ${node.board ? `<div class="ev-board">${cards(node.board)}</div>` : ""}
    ${positions(node)}${equity(node)}
    <div class="ev-head">${node.actor} 全範圍</div>
    ${bar(node,node.actions.map(a=>a.freq))}
    <div class="ev-legend">${node.actions.map((a,i) =>
      `<span style="color:${color(a,i)}">${actionName(a)} <b>${pct(a.freq)}</b></span>`).join("")}</div>`;
}

export function matrixCells(node) {
  const ranks = "AKQJT98765432";
  return Array.from(node.grid,(index,i) => {
    const row = Math.floor(i/13);
    const col = i%13;
    const name = ranks[Math.min(row,col)] + ranks[Math.max(row,col)]
      + (col>row ? "s" : col<row ? "o" : "");
    return {name,action:node.actions[index],index};
  });
}

const lossBands=["＜0.005","0.005–0.025","0.025–0.1","0.1–0.5","0.5–1","≥1"];
const lossColors=["#41e6ba","#64bfee","#937ae5","#fec454","#ff7632","#f92761"];

export function costCell(node,choice,key){
  const i=matrixCells(node).findIndex(c=>c.name===key);
  const band=Number(node.costs?.[choice]?.[i]);
  return Number.isFinite(band)?{band,description:actionName(node.actions[choice])+" 損失 "+lossBands[band]+" bb"}:null;
}

function matrix(node,key,choice) {
  const costs=node.costs?.[choice];
  const controls=node.costs?`<div class="ev-tabs"><button data-cost="-1" aria-pressed="${!costs}">最高頻行動</button>
    ${node.actions.map((a,i)=>`<button data-cost="${i}" aria-pressed="${choice===i}">都選 ${actionName(a)}</button>`).join("")}</div>`:"";
  const buttons = matrixCells(node).map(({name,action,index},i)=>{
    const ink = costs ? lossColors[costs[i]]||"#49576b" : action ? color(action,+index) : "#49576b";
    const label = name + " · " + (costs ? lossBands[costs[i]]?lossBands[costs[i]]+" bb":"無資料" : action ? actionName(action) : "無資料")
      + (node.hands[name] ? " · 含 EV" : "");
    return `<button data-hand="${name}" data-full="${!!node.hands[name]}" tabindex="${name===key?0:-1}" style="--ink:${ink}"
      aria-label="${label}" title="${label}" aria-pressed="${name===key}">${name}</button>`;
  });
  const hint=costs?`<div class="ev-legend">${lossBands.map((b,i)=>`<span style="color:${lossColors[i]}">■ ${b}</span>`).join("")}</div>
    每手牌都選 ${actionName(node.actions[choice])}，比該手最高 EV 少幾個 bb？區間含下界、不含上界。假設其他策略固定，沒有重算對手的反制。`:"底色只標最高頻行動，仍可能混合其他打法。";
  return `<div class="ev-head">翻前 169 種起手牌 · 點選查看</div>${controls}
    <small>${hint}暗灰格無資料。下緣有白線的牌可看頻率和 EV。支援方向鍵選牌。</small>
    <div class="ev-hands ev-matrix">${buttons.join("")}</div>`;
}

export function approximate(node,key){
  if(!node.grid||!node.mixes)return null;
  if(node.mixes[key])return node.mixes[key].map(n=>n/20);
  const cell=matrixCells(node).find(c=>c.name===key);
  return cell?.action?node.actions.map((_,i)=>+(i===+cell.index)):null;
}

function mainAction(node,key) {
  if (!node.grid) return "未收錄";
  const freq=approximate(node,key);
  if(freq)return bar(node,freq)+actionMix(node,freq)+"<small>每 5 個百分點一格，極低頻行動可能顯示為零。白線標出另有精確 EV 的牌。</small>";
  const action = matrixCells(node).find(cell=>cell.name===key)?.action;
  return action ? "最高頻 " + actionName(action) + "（未收錄明細）" : "無資料";
}

function handPicker(node,key,choice) {
  if (node.grid) return matrix(node,key,choice);
  return `<div class="ev-head">點選手牌 · 代表牌型 ${Object.keys(node.hands).length} 種</div>
    <div class="ev-hands">${Object.entries(node.hands).map(([name,hand]) => {
      const label = name+" · "+actionMix(node,hand.freq);
      return `<button data-hand="${name}" aria-pressed="${key===name}" title="${label}" aria-label="${label}">
        ${name}${bar(node,hand.freq)}</button>`;
    }).join("")}</div>`;
}

function detail(node,key) {
  const rows = strategyRows(node,key);
  const note=residual(node,key);
  if (!rows) return `<div class="ev-head">${key} · ${mainAction(node,key)}</div>`;
  const cells = rows.map(({action,range,freq,ev,loss},i) =>
    `<div class="ev-numbers"><b style="color:${color(action,i)}">${actionName(action)}</b>
      <span>${pct(range)}</span><b>${pct(freq)}</b><span>${value(ev)}</span>
      <span class="${loss===0?"ev-best":""}">${value(loss)}</span></div>`);
  return `<div class="ev-head">${key} · 等效 ${+node.hands[key].reach.toFixed(3)} 組</div>
    <div class="ev-numbers"><span>行動</span><span>範圍</span><b>${key}</b><span>EV</span><span>差距</span></div>
    ${cells.join("")}
    ${note?`<small>${note}</small>`:''}
    <small>EV 單位為 ${node.unit}。差距取這手牌最高的平均 EV 減該行 EV，無法推算特定花色的損失。— 表示缺資料。</small>`;
}


function contrast(node,key) {
  const pair = boundary(node,key);
  if (!pair) return "";
  const {keys:[a,b],action,freq,loss} = pair;
  const name = actionName(action);
  const question = !a[2]
    ? "我會先看對手繼續的範圍裡，有幾手原本是兩張高牌，換一個口袋對後只剩一張高牌？"
    : a[0]===b[0]
      ? "我會先把對手同一張高牌的組合挑出來。換了 kicker，有哪些原本被壓制的牌變成平分，或反過來壓制對方？"
      : "我會先比兩手牌各擋掉對方哪些組合，再看對上剩下的範圍，兩手牌的勝率差多少。";
  return `<div class="ev-edge">
    <strong>${pair.local?"跟旁邊比":"同一個決策的另一道邊界"}　${a} → ${b}</strong>
    <p>${name} 從 ${pct(freq[0])} 變成 ${pct(freq[1])}。如果兩手都選 ${name}，各自跟最佳行動差多少？</p>
    <div class="ev-row">${[a,b].map((k,i)=>`<button data-peer="${k}">${k} · ${value(loss[i])} ${node.unit} ↗</button>`).join("")}</div>
    <p>${question} 這是可以回頭驗證的猜想，光看頻率還推不出原因。</p>
    <small>只比較有完整 EV、同類且點數相鄰的牌，含兩張一起平移。行動頻率差至少 20 個百分點，優先看所選手牌，再取 EV 損失差最大的一組。</small>
  </div>`;
}

function compare(group, current, key) {
  const buttons = group.map((node,i) => {
    const freq = node.hands[key]?.freq;
    return `<button data-node="${i}" aria-pressed="${i === current}">
      <span><b>${i+1}　${caption(node)}</b><small>${stage(node)} · ${node.line.filter(Boolean).join(" / ")}</small></span>
      <span>${freq ? bar(node,freq)+actionMix(node,freq) : mainAction(node,key)}</span></button>`;
  });
  return `<div class="ev-head">如果換一個條件，${key} 還這樣打嗎？</div>
    <small>選一列查看當下行動者的解。位置、籌碼或行動線可能同時改變。</small>
    <div class="ev-compare">${buttons.join("")}</div>`;
}

import {share} from './share.js';
export function renderEvidence(el,nodeIds,initialHand,inTree=false,onHand) {
  const group = nodeIds.map(id=>nodes[id]);
  if (!group.length || group.some(node=>!node)) {
    el.textContent = "本篇節點資料不完整，暫時無法比較。";
    return;
  }
  let index = 0, choice = -1;
  let key = initialHand || Object.keys(group[0].hands)[0];
  el.innerHTML = `<style>${styles}</style><div class="ev-lab">
    <div class="ev-top"></div>
    <div class="ev-share"></div>
    <div class="ev-grid">
      <div class="ev-summary"></div><div class="ev-picker"></div>
      <div aria-live="polite" class="ev-detail"></div>
    </div>
    <div class="ev-more"></div>
    <div class="ev-composition"></div>
    <div class="ev-opposition"></div>
    <div class="ev-post"></div>
    <small>等效組數沿用解庫權重，偶爾會略高於實體組數。手牌以可用花色的到達權重加權，只計到達權重至少 0.5% 的組合。某個花色的策略可能差很多。上方全範圍取自原解，含未列的手牌。R 為下注或加注至該 bb 數，X 過牌、C 跟注、F 棄牌、RAI 全下。</small>
  </div>`;
  const root = el.querySelector(".ev-lab");
  const get = selector => root.querySelector(selector);
  function show() {
    const node = group[index];
    get(".ev-top").innerHTML = `<div class="ev-row">
      <span>解庫對照　${index+1} / ${group.length}</span>
      ${inTree?"":`<a href="#line/${nodeIds[index]}">沿著這條線往下看 →</a>`}<a href="${node.url}" rel="noopener noreferrer" target="_blank">GTO Wizard ↗</a></div>
      ${group.length>1?`<div class="ev-tabs">${group.map((n,i)=>
        `<button data-node="${i}" aria-pressed="${index===i}">${i+1} · ${caption(n)}</button>`).join("")}</div>`:""}`;
    get(".ev-summary").innerHTML = overview(node);
    get(".ev-grid").classList.toggle("ev-pre",!!node.grid);
    get(".ev-picker").innerHTML = handPicker(node,key,choice);
    refresh();
  }
  function refresh() {
    const present=group[index].grid||Object.hasOwn(group[index].hands,key);
    get('.ev-share').innerHTML=present?share('spot/'+nodeIds[index]+'/'+key):'這個節點沒有這手牌的資料，請選其他手牌再分享。';
    const cell=choice<0?null:costCell(group[index],choice,key);
    get(".ev-detail").innerHTML = (cell?`<b style="color:${lossColors[cell.band]}">${key} · ${cell.description}</b>`:"")+detail(group[index],key) + contrast(group[index],key);
    const pick=name=>get(`[data-hand="${name}"]`)?.click();
    renderComposition(get(".ev-composition"),group[index],key,pick);
    renderOpposition(get(".ev-opposition"),group[index],key);
    renderPostcombo(get(".ev-post"),group[index],key,pick);
    get(".ev-more").innerHTML = group.length>1 ? compare(group,index,key) : "";
  }
  root.onkeydown = event => {
    if (!event.target.closest(".ev-matrix")) return;
    const step = {ArrowLeft:-1,ArrowRight:1,ArrowUp:-13,ArrowDown:13}[event.key];
    if (!step) return;
    event.preventDefault();
    const cells = Array.from(root.querySelectorAll(".ev-matrix button"));
    const next = cells[cells.indexOf(event.target)+step];
    next?.focus();
    next?.click();
  };
  root.onclick = event => {
    const button = event.target.closest("button");
    if (!button) return;
    if (button.dataset.cost) {
      choice=+button.dataset.cost;
      get(".ev-picker").innerHTML=handPicker(group[index],key,choice);
      get('.ev-picker [aria-pressed=true]').focus({preventScroll:true});
      refresh();
      return;
    }
    if (button.dataset.peer) {
      const cell = get(`.ev-matrix [data-hand="${button.dataset.peer}"]`);
      cell.focus({preventScroll:true});
      cell.click();
      return;
    }
    if (button.dataset.hand) {
      key = button.dataset.hand;
      onHand?.(key);
      const previous = get(".ev-hands [aria-pressed=true]");
      previous?.setAttribute("aria-pressed","false");
      if (button.closest(".ev-matrix")) {
        if (previous) previous.tabIndex = -1;
        button.tabIndex = 0;
      }
      button.setAttribute("aria-pressed","true");
      refresh();
    } else if(button.dataset.node!==undefined) {
      const jump = button.closest(".ev-more");
      choice=-1;
      index = +button.dataset.node;
      show();
      const tab = get(".ev-tabs [aria-pressed=true]");
      tab.focus({preventScroll:true});
      tab.scrollIntoView({block:jump?"start":"nearest",inline:"nearest"});
    }
  };
  show();
}

const styles = `
.ev-lab{
  container-type:inline-size;
  background:linear-gradient(146deg,#122331,#0e1624 46%);
  border:1px solid #324356;border-radius:18px;
  color:#e6edf9;padding:clamp(12px,2.4vw,24px);margin:24px 0;
  font:14px/1.6 system-ui,sans-serif;font-variant-numeric:tabular-nums;
  --muted:#afc0d2;--mint:#65e6bc;--stroke:#2c3b4f;
}
.ev-lab *{box-sizing:border-box;min-width:0}
.op-lab{padding:14px 0 22px;border-top:1px solid var(--stroke)}
.op-lab p,.op-lab h3{margin:14px 0;line-height:1.75}
.op-lab summary{color:var(--mint);cursor:pointer;margin-top:16px}
.op-groups{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(230px,100%),1fr));gap:10px}
.op-result{padding:14px 16px;background:#152637;border-radius:12px}
.op-result strong,.op-result b{display:block;color:var(--mint)}
.op-result b{color:#ffbd79}
.ev-lab button{
  border:1px solid var(--stroke);border-radius:7px;background:#0c1420;padding:6px;
  font:600 13px/1.45 ui-monospace,monospace;letter-spacing:0;cursor:pointer;
  color:#e3ecfa;text-align:center;display:block;box-shadow:none;min-height:0;margin:0;
}
.ev-lab button:hover,.ev-lab button[aria-pressed=true]{border-color:var(--mint);background:#163436;color:#bffbea}
.ev-lab button:focus-visible,.ev-lab a:focus-visible{outline:2px solid #ffb577;outline-offset:1px}
.ev-lab a,.ev-lab .ev-best,.ev-lab .ev-top .ev-row{color:var(--mint)}
.ev-lab small,.ev-lab .ev-line{display:block;font-size:12px;color:var(--muted);line-height:1.65}
.ev-lab .ev-row{display:flex;align-items:center;justify-content:space-between;gap:6px;flex-wrap:wrap}
.ev-lab .ev-tabs{display:flex;gap:6px;overflow:auto;padding:3px;margin:10px -3px 0;scrollbar-width:thin}
.ev-lab .ev-tabs button{scroll-margin-top:90px;white-space:nowrap;flex:none;padding:9px}
.ev-lab .ev-grid{display:grid;grid-template-columns:1fr 1fr;gap:16px 24px;padding:20px 0 16px}
@container(min-width:701px){
  .ev-lab .ev-pre .ev-picker{grid-area:1 / 2 / 3}
  .ev-lab .ev-grid:not(.ev-pre) .ev-summary{grid-area:1 / 1 / 3}
}
.ev-lab .ev-head{font-size:14px;font-weight:700;color:#d0deec;margin:18px 0 7px}
.ev-lab .ev-head:first-child{margin-top:0}
.ev-lab .ev-board{display:flex;gap:4px;margin-top:16px}
.ev-lab .ev-card{
  background:#eff5fa;color:#182437;font:700 20px/1 ui-monospace,monospace;
  box-shadow:0 3px #a3b7c9;border-radius:5px;padding:11px 5px 20px;
}
.ev-lab .ev-card:nth-child(4){margin-left:9px}
.ev-lab .ev-d{color:#1459bf}
.ev-lab .ev-c{color:#046849}
.ev-lab .ev-h{color:#cc293d}
.ev-lab .ev-seats{display:grid;grid-template-columns:repeat(4,1fr);gap:4px;margin:16px 0 6px}
.ev-lab .ev-seats > div{
  border-radius:5px;text-align:center;padding:6px 0;
  background:#1c2b3c;color:#b0c3d7;font:12px/1.5 ui-monospace,monospace;
}
.ev-lab .ev-seats strong{display:block;font-size:15px;color:#fff}
.ev-lab .ev-seats .ev-active{background:#17403c;outline:1px solid var(--mint);color:var(--mint)}
.ev-lab .ev-line{margin:10px 0;overflow-wrap:anywhere}
.ev-lab .ev-line span{display:inline-block;max-width:100%;margin-right:8px}
.ev-lab .ev-line b{font-family:ui-monospace,monospace;color:#e3edf9}
.ev-lab .ev-equity{display:flex;align-items:center;gap:4px;margin-top:14px}
.ev-lab .ev-equity div{color:var(--tint);border-bottom:6px solid var(--tint);padding:2px 0;font-size:12px;text-align:center}
.ev-lab .ev-bar{width:100%;display:flex;overflow:hidden;border-radius:4px;height:12px;gap:0}
.ev-lab .ev-legend{display:flex;gap:4px 14px;flex-wrap:wrap;margin-top:8px;font-size:13px}
.ev-lab .ev-hands{display:grid;grid-template-columns:repeat(auto-fit,minmax(46px,1fr));gap:4px}
.ev-lab .ev-hands .ev-bar,.ev-lab .ev-compare .ev-bar{height:5px;margin:4px 0}
.ev-lab .ev-numbers{
  display:grid;grid-template-columns:1.1fr repeat(4,1fr);gap:2px;text-align:right;
  padding:5px 0;font:13px/1.6 ui-monospace,monospace;color:#c4d3e1;
  border-bottom:1px solid var(--stroke);overflow-wrap:anywhere;
}
.ev-lab .ev-numbers b{color:#fff}
.ev-lab .ev-numbers :first-child{text-align:left}
.ev-lab .ev-edge{margin-top:18px;border-left:3px solid var(--mint);background:#152b35;border-radius:6px;padding:14px}
.ev-lab .ev-edge p{font:14px/1.7 system-ui,sans-serif;margin:10px 0;color:#e6edf9}
.ev-lab .ev-edge button{flex:1;color:var(--mint);overflow-wrap:anywhere}
.ev-lab .ev-detail small{margin-top:9px}
.ev-lab .ev-more:not(:empty){margin-bottom:16px;border-top:1px solid var(--stroke);padding-top:16px}
.ev-lab .ev-compare{display:grid;gap:4px;margin-top:10px;max-height:390px;overflow:auto}
.ev-lab .ev-compare button{
  display:grid;grid-template-columns:1fr 1.3fr;align-items:center;gap:4px 14px;
  text-align:left;padding:10px;font:12px/1.5 system-ui,sans-serif;overflow-wrap:anywhere;
}
.ev-lab .ev-compare b{font-size:14px}
@container(max-width:700px){
  .ev-lab .ev-grid{grid-template-columns:1fr;gap:18px}
  .ev-lab .ev-compare button{grid-template-columns:1fr}
}
@container(max-width:340px){
  .ev-lab .ev-numbers{font-size:11px}
  .ev-lab .ev-hands{grid-template-columns:repeat(5,1fr)}
}
.ev-lab .ev-matrix{
  grid-template-columns:repeat(13,1fr);gap:2px;margin:8px 0 0;container-type:inline-size;
}
.ev-lab .ev-matrix button{
  padding:0;aspect-ratio:1/1.02;border:0;border-radius:3px;
  color:white;background:color-mix(in srgb,var(--ink) 50%,#0d1422);
  font:600 clamp(8px,2.8cqi,14px)/1 ui-monospace,monospace;
}
.ev-lab .ev-matrix button[data-full=true]{box-shadow:inset 0 -3px #ffffffbc}
.ev-lab .ev-matrix button:is(:hover,[aria-pressed=true]){
  color:#071022;background:var(--ink);outline:2px solid white;z-index:1;
}
`;
