import {coverage} from './coverage.js';
import {reportPreset} from './links.js';
import {pressure,pressurePreset,explore} from './pressure.js';
import {strategyPreset} from './strategy-panel.js';
import {spectrum,renderSpectrum} from './spectrum.js';
import {renderEvidence} from './evidence.js';
import {enableCopy} from './share.js';
import {ladder} from './ladder.js';
import {payoutLab} from './payout-lab.js';
import {journey} from "./journey.js";
import {matchups} from "./matchups.js";
import {ranges} from "./ranges.js";
import nodes from './data.js';
import {renderFlops} from './flops.js';
import {cover} from './cover.js';
import {readLesson} from './reader.js';
import {matching} from './learning.js';
import {css} from './style.js';
import {familyIndex, familyLessons} from './families.js';
import {tracks,lessons,library} from './catalog.js';
const root = document.getElementById('app');
const style = document.createElement('style');
enableCopy();
style.textContent=css+`
.ai-share{display:flex;gap:14px;align-items:center;flex-wrap:wrap;margin:16px 0;font-size:13px}
.ai-share a{color:#8edccf}
.ai-share button{background:#143531;color:#adf4dd;border:1px solid #397467;border-radius:9px;padding:8px 14px;font:inherit}
.ai-share textarea{width:100%;min-height:8rem}`;
document.head.append(style);
const pad=n=>String(n).padStart(2,'0');
const nav = [['map','課程地圖'],['depth','碼量'],['ranges','翻前攻防'],['line','行動樹'],['icm','ICM 泡沫'],['final','決賽桌'],['families','翻牌家族'],['matchups','位置對抗'],['flops','翻牌報表'],['equity','權益光譜']];
let filters={};
function frame(active) {
  root.innerHTML=`<header class="top"><div class="wrap">
    <a class="identity" href="#map"><span class="mark">♠</span><b>MTT 學堂</b></a>
    <nav>${nav.map(([id,name])=>`<a href="#${id}" ${active===id?'aria-current="page"':''}>${name}</a>`).join('')}</nav>
    <a class="brand" href="/">AI Poker Wizard ↗</a>
  </div></header>
  <main id="view" class="wrap" tabindex="-1"></main>
  <footer class="wrap"><span>AI Poker Wizard　·　限賽後研究</span><a href="/privacy">隱私權政策 ↗</a></footer>`;
  return document.getElementById('view');
}
function row(l){
  return `<a class="lesson" href="#${l.id}"><span class="index">${pad(lessons.indexOf(l)+1)}</span>
    <span><b>${l.title}</b><span class="labels">${l.tags.map(t=>`<span>${t}</span>`).join('')}</span></span>
    <span class="open">↗</span></a>`;
}
function select(key,title,values){
  return `<select aria-label="${title}" data-key="${key}"><option value="">${title}</option>
    ${values.map(v=>`<option value="${v}" ${String(v)===filters[key]?'selected':''}>${v}${key==='depth'?'bb':''}</option>`).join('')}</select>`;
}
function map(el){
  const all = Object.values(nodes);
  const depths = Array.from(new Set(all.map(n=>n.depth))).sort((a,b)=>a-b);
  const seats = Array.from(new Set(all.flatMap(n=>n.positions)));
  el.innerHTML=`<div id="cover"></div>
    <section id="path"><div class="line"><h2>課程地圖</h2>
    <span class="progress">${lessons.length} 篇教學　/　${familyLessons.length} 組翻牌</span></div>
    <details class="policy"><summary>課程設定　·　非盲位 No Limp　／　翻後限 ChipEV 單挑</summary><p>為了讓實戰少記一套難平衡的 open limp 範圍，前面都蓋到 UTG 至 BTN 時，只學棄牌或加注（含全下）。ChipEV 等碼 8–25bb 採 MTTMRonlyGeneral，非等碼 ChipEV 配對採 MTTGeneral_8m，其餘深度與獎金賽也確認未開池時沒有 limp。前面有人開池，仍可 flat、3bet 或 squeeze。SB 對 BB 另用允許補盲的解，極短碼若解庫沒提供 limp 會另標。</p><p>ICM 和 PKO 只看翻前。所有解都在固定尺寸與賽制下比較。EV 是期望值，ChipEV 以籌碼衡量。ICM 依籌碼分布估算獎金價值，PKO 還考慮淘汰賞金。只在同一節點比較 EV，實戰紀錄另附原始出處。</p></details>
    ${coverage(all)}
    <details class="policy"><summary>帶著圖表問 AI　·　分享方式</summary>
    <p>複製文章網址，或在圖表旁按「複製連結」保留當前設定。AI 無法開啟網站時，按「複製給 AI」再貼進對話，就能帶上圖表數字、來源與限制。本站不會自行傳送內容。</p>
    <p><a href="/llms.txt">開啟文章與資料索引 ↗</a>　<a href="/study.md">Markdown 版本 ↗</a></p></details>
    <div class="shelves"><aside class="tracks"></aside>
    <div class="library"><div class="filters"><input type="search" aria-label="搜尋課程" placeholder="搜尋牌面、行動或主題">
    ${select('position','位置',seats)}${select('depth','碼量',depths)}${select('mode','計分方式',['ChipEV','ICM','PKO'])}</div>
    <div id="results" aria-live="polite"></div></div></div></section>`;
  cover(el.querySelector('#cover'));
  const input=el.querySelector('input');
  input.value=filters.query||'';
  input.oninput=()=>{filters.query=input.value; refresh();};
  el.querySelectorAll('select').forEach(s=>s.onchange=()=>{filters[s.dataset.key]=s.value; refresh();});
  function refresh(){
    const selected=tracks[filters.track];
    const matches=l=>matching(l,nodes,filters);
    el.querySelector('.tracks').innerHTML=[{name:'所有章節',list:lessons},...tracks].map((t,i)=>
      `<button aria-pressed="${i===0?!selected:selected===t}"><span>${t.name}</span><small>${pad(t.list.filter(matches).length)}</small></button>`).join('')
      +`<a class="report" href="#families"><span>♥　翻牌家族 ↗</span><small>從 13 種結構逐組學</small></a><a class="report" href="#flops"><span>▥　Flop report ↗</span><small>按位置、碼量與牌面比較</small></a>`;
    el.querySelectorAll('.tracks button').forEach((b,i)=>b.onclick=()=>{filters.track=i-1;refresh();});
    const out=el.querySelector('#results');
    out.innerHTML=tracks.map((t,i)=>{
      const rows=t.list.filter(matches);
      if((selected && selected!==t)||!rows.length) return '';
      return `<section class="chapter"><div class="eyebrow">CH. ${pad(i+1)}　/　${t.name}</div>
        <p>${t.summary}</p>${rows.map(row).join('')}</section>`;
    }).join('')||'<p class="quiet">沒有符合的課程。位置與深度篩選只涵蓋有對應 solver 節點的文章。</p><button class="secondary">清除條件</button>';
    const clear=out.querySelector('button');
    if(clear)clear.onclick=()=>{filters={};map(el);};
  }
  refresh();
}
const pages={pair:'ranges',extra:'ranges',tree:'line',board:'families',spot:'line',flop:'flops',ladder:'depth',equity:'equity',payout:'payout'};
function route(){
  const parts=location.hash?[]:location.pathname.replace(/\/$/,'').split('/').slice(2);
  const [kind,key,hand,cut]=parts;
  const pressureView=kind==='strategy'?strategyPreset(parts):kind==='pressure'?pressurePreset(parts):null;
  let hash=location.hash.slice(1)||pages[kind]||'';
  if(kind==='lesson')hash=key;
  if(kind==='report')hash=['matchups',...parts.slice(1)].join('/');
  if(pressureView)hash=pressureView.final?'final':'icm';
  const preset=reportPreset(hash);
  const id=preset?'matchups':hash;
  const start=id.startsWith('line/')?id.slice(5):'';
  const isLine=id==='line'||Object.hasOwn(nodes,start);
  const lesson=library.find(l=>l.id===id);
  if(lesson) history.replaceState(null,'','/study/lesson/'+lesson.id);
  else if(location.hash&&location.pathname!=='/study')history.replaceState(null,'','/study'+location.hash);
  const el=frame(isLine?'line':id==='payout'?'depth':lesson?.family?'families':nav.some(n=>n[0]===id)?id:'map');
  document.title=isLine?'行動樹 · MTT 學堂':(lesson?.title||nav.find(n=>n[0]===id)?.[1]||'課程地圖')+' · MTT 學堂';
  if(kind==='flop') renderFlops(el,null,parts);
  else if(pressureView) explore(el,pressureView.final,pressureView);
  else if(kind==='tree') journey(el,key,parts);
  else if(kind==='spot') renderEvidence(el,[key],hand);
  else if(kind==='equity') renderSpectrum(el,key,hand,cut,...parts.slice(4));
  else if(kind==='board') familyIndex(el,key);
  else if (lesson) {
    const list=lesson.family?familyLessons:lessons;
    const i=list.indexOf(lesson);
    readLesson(el,lesson,{number:pad(i+1),next:list[i+1],direct:kind==='lesson'});
  } else if (id==='flops') renderFlops(el);
  else if (id==='families') familyIndex(el);
  else if (id==='ranges') ranges(el,kind?parts:undefined);
  else if (id==='icm'||id==='final') pressure(el,id==='final');
  else if (id==='depth'||id==='payout') {
    el.innerHTML=`<div class="choose">
      <a class="secondary" aria-pressed="${id==='depth'}" href="#depth">碼量變化</a>
      <a class="secondary" aria-pressed="${id==='payout'}" href="#payout">ChipEV ／ ICM ／ PKO</a>
    </div><div id="depth-lab"></div>`;
    if(id==='payout')document.title='獎金與賞金 · MTT 學堂';
    (id==='depth'?ladder:payoutLab)(el.querySelector('#depth-lab'),kind?parts:undefined);
  }
  else if (id==='equity') spectrum(el);
  else if (id==='matchups') matchups(el,preset);
  else if (isLine) journey(el,start);
  else map(el);
  el.focus({preventScroll:true});
  window.scrollTo(0,id==='path'?document.querySelector('#path').offsetTop:0);
}
// History traversal across article paths need not emit hashchange.
let rendered;
function navigate(){
  if(rendered===location.href)return;
  route();
  rendered=location.href;
}
window.addEventListener('hashchange',navigate);
window.addEventListener('popstate',navigate);
// Keep article URLs stable while interacting with their embedded tools.
function syncAddress(event){
  if(root.querySelector('.reader')||event.target.closest('a,.ai-share'))return;
  const fromStrategy=event.composedPath().some(el=>el.classList?.contains('risk-strategy'));
  const link=root.querySelector(fromStrategy?'[data-link^="/study/strategy/"]':'[data-link]');
  if(!link||link.dataset.link===location.pathname)return;
  history.replaceState(null,'',link.dataset.link);
  rendered=location.href;
}
for(const type of ['change','input','click'])root.addEventListener(type,syncAddress);
navigate();
