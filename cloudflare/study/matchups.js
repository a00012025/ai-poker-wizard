import {checkedPanel,checkedReport,sampleNote} from './checked-report.js';
import {checkedLinks,depthPanel,nearby} from './report-depth.js';
import {ratePair} from './comparison-insights.js';
import {historyText} from './notation.js';
import {actionColors,raiseShade} from './action-colors.js';
import {share} from './share.js';
import matches from './matchups.json' with {type:'json'};
import {pathFor,rareRaise,reportHash,reportMetrics as metrics,hasSpread} from './links.js';
import {spreadPanel,mountSpread} from './report-outliers.js';
import {sampleCounts} from './report-routes.js';
import samples from './flops-data.json' with {type:'json'};
import {families} from './flops.js';
import {preview} from './families.js';
import {seats,matrix,selectControl,facts,note,sweep,positionControls,updateFilter} from './pair-grid.js';

export const lookup=(rows,depth,pot,opener,defender)=>rows.find(m=>
  m.depth===depth&&m.pot===pot&&m.opener===opener&&m.defender===defender);
export const initiative=m=>m.pot==='3bet'?m.defender:m.opener;
export const spr=m=>(m.depth-Number(m.line.split('-').filter(c=>c.startsWith('R')).at(-1).slice(1)))/m.potBb;
const display={all:'全部翻牌',...families};
const reasons={no_solution:'未取得完整解',incomplete:'部分牌面缺解',mismatch:'位置或底池不符'};
const types=['SRP','3bet','4bet'];
const potNames={SRP:'單加注底池', '3bet':'3bet pot','4bet':'4bet pot'};
const pct=x=>x.toFixed(1)+'%';
const get=(s,a=s.opener,b=s.defender)=>lookup(matches,s.depth,s.pot,a,b);
const empty='尚未收錄這條單挑翻後行動線';
let counts;
export function reportSample(family){
  counts??=matches.$counts??sampleCounts(samples);
  return counts[family];
}

const palette=metric=>metric==='eq'?'eq':'raise';
const shift=x=>Math.abs(x)<.05?'幾乎不變':(x>0?'上升':'下降')+' '+Math.abs(x).toFixed(1)+' 個百分點';

const fineRate=n=>+(100*n).toFixed(4)+'%';
export function raiseNote(m){
  const r=rareRaise(m);
  if(!r)return '';
  const jam=r.jam>0?`，直接全下則有 ${+(100*r.jam).toFixed(2)}%`:'';
  const mix=r.combos?`${r.hand?'逐手表裡只有 '+r.hand+' 走這條線，':'把每手牌的加注組數加起來，'}加權約 ${+r.combos.toFixed(3)} 組。`:'';
  return `輪到 ${r.seat} 時，加到 ${r.price}bb 只占 ${fineRate(r.rate)}${jam}。${mix}這份翻牌策略只適用於這個加注尺寸。`;
}

export function reportTrend(m,role,family,metric){
  const line=x=>x.line.split('-').filter(code=>code.startsWith('R')).join('/');
  const comparable=matches.filter(x=>x.depth===m.depth&&x.pot===m.pot&&x[role].groups?.[family]
    &&line(x)===line(m)&&(initiative(x)===x[role].actor)===(initiative(m)===m[role].actor));
  const vary=(key,fixed)=>comparable.filter(x=>x[fixed]===m[fixed]).map(x=>({
    key:x[key],label:x[key],rare:rareRaise(x),g:x[role].groups[family],value:x[role].groups[family][metric]
  })).sort((a,b)=>seats.indexOf(a.key)-seats.indexOf(b.key));
  const openers=vary('opener','defender'),defenders=vary('defender','opener');
  const axis=openers.length>1?'opener':'defender';
  const rows=axis==='opener'?openers:defenders;
  const label=axis==='opener'?'固定 '+m.defender+'，換開池位置':'固定 '+m.opener+'，換回應位置';
  const title=label+' · '+role.toUpperCase()+' '+metrics[metric];
  if(rows.length<2)return {rows:[]};
  const first=rows[0],last=rows.at(-1);
  const d=last.value-first.value;
  const reversal=rows.find((r,i)=>i>0&&Math.abs(r.value-rows[i-1].value)>=.25&&(r.value-rows[i-1].value)*d<0);
  const a=reversal?rows[rows.indexOf(reversal)-1]:first,b=reversal||last;
  const headline=a.key+' → '+b.key+'，'+metrics[metric]+(reversal?'反而':'')+shift(b.value-a.value);
  const large=x=>x.g.bet-x.g.small;
  let detail=metric==='eq'?`對照下注率，從 ${pct(a.g.bet)} 變成 ${pct(b.g.bet)}。${(a.g.bet-b.g.bet)*(a.value-b.value)<0?'整體勝率和下注頻率往相反方向移動。':''}`:
    `小注${shift(b.g.small-a.g.small)}，超過四成池的下注${shift(large(b)-large(a))}。`;
  if(metric==='small')detail=`總下注率 ${ratePair(a.g.bet,b.g.bet)}。超過四成池的下注${shift(large(b)-large(a))}。`;
  const thin=rows.filter(r=>r.rare).sort((x,y)=>x.rare.rate-y.rare.rate)[0];
  const context=thin?`先看翻前。${thin.key} 這一組，${thin.rare.seat} 加到 ${thin.rare.price}bb 的頻率只有 ${fineRate(thin.rare.rate)}。同樣的尺寸，可能只剩極少數組合。`:
    reversal?`從 ${first.key} 到 ${last.key}，整體是 ${ratePair(first.value,last.value)}。中間這兩個位置卻往另一邊走。`:
    metric==='eq'?'要判斷下注的誘因，還得看強牌集中在哪一方，哪些未成牌有機會逼出棄牌。':
    `同一組牌面上，${role.toUpperCase()} 的 Equity 為 ${ratePair(a.g.eq,b.g.eq)}。翻前尺寸相同，兩邊進到翻牌的範圍仍可能不同。`;
  return {rows,axis,title,headline,detail,context};
}

function positionPanel(s,m){
  const t=reportTrend(m,s.role,s.family,s.metric);
  if(!t.rows.length)return '';
  return `${sweep(t.rows,s[t.axis],null,t.title,palette(s.metric))}
    <div class="spot-trend"><h3>${t.headline}</h3><p>${t.detail}</p><small>${t.context}</small></div>`;
}

function explain(s,m,subset){
  const {role,family,metric}=s;
  const {actor,groups,url}=subset??m[role];
  const g=groups[family];
  const sample=sampleNote(subset?g:reportSample(family));
  const warning=raiseNote(m);
  const play=initiative(m)===actor?'c-bet':role==='oop'?'donk bet':'面對過牌下注';
  const diff=g[metric]-groups.all[metric];
  const delta=Math.abs(diff)<.05?'相近':(diff>=0?'高':'低')+' '+Math.abs(diff).toFixed(1)+' 個百分點';
  const more=family!=='all'?`<a href="#family-${family}">回到${display[family]}的基礎課 →</a>`:'';
  const title=role==='ip'?m.oop.actor+' 過牌後，輪到 '+actor:actor+' 先行';
  return `<div class="eyebrow">${title} · ${play}</div>
    ${subset?'<small>以下只計入有過牌的牌面</small>':''}
    ${warning?`<p class="report-caution"><b>翻前很少走到這一步</b>${warning}</p>`:''}
    <h3>${display[family]} · ${actor} 的${metrics[metric]}</h3>
    <strong class="report-figure">${pct(g[metric])}</strong>
    ${family==='all'?'':`<small>${delta==='相近'?'與':'比'}同一位置在所有牌面的平均值${delta}。</small>`}
    ${facts([['過牌',1-g.bet/100,actionColors.call],['小注',g.small/100,raiseShade(0,2)],['大於四成池',(g.bet-g.small)/100,actionColors.raise]])}
    <small>小注指下注不超過四成底池。三項比例都以當下的完整範圍計算。</small>
    ${note('翻前怎麼走到這裡？',`${historyText(m)}。翻牌底池 ${m.potBb}bb，SPR ${spr(m).toFixed(2)}。這組涵蓋 ${sample}。`)}
    <div class="mini">${preview(g.board)}</div>
    <a target="_blank" rel="noreferrer" href="${url.replace('BOARD',g.board)}">這張牌面的下注率為 ${pct(g.exampleBet)} ↗</a>${more}`;
}

function contrast(s,m){
  const rows=types.map(p=>lookup(matches,s.depth,p,s.opener,s.defender)).filter(x=>x?.[s.role].groups);
  const actor=m[s.role].actor;
  return `<section class="compare-pots"><h3>${rows.length>1?'位置不變，換個底池':'從有效後手看下注尺寸'}</h3>
    <p>固定 ${s.depth}bb ${m.opener} 對 ${m.defender}，比較 ${actor} 在「${display[s.family]}」的${metrics[s.metric]}。注意翻前最後加注的人有沒有換。</p>
    <div class="pot-list">${rows.map(x=>{
      const g=x[s.role].groups[s.family];
      return `<button data-pot="${x.pot}" aria-pressed="${x===m}"><b>${x.pot} · ${initiative(x)} 主動</b>
        <span>${pct(g[s.metric])}</span>
        <small>SPR ${spr(x).toFixed(2)} · 兩街各打 ${pct(50*(Math.sqrt(1+2*spr(x))-1))}</small></button>`;
    }).join('')}</div>
    ${note('「兩街各打」怎麼算？','SPR 是有效後手除以底池。假設每街都下注相同的底池比例 p，對手每次都跟。每打完一街，底池變成原來的 1 + 2p 倍。想在兩街內打光，就要滿足 (1 + 2p)² = 1 + 2 × SPR。這個尺寸只用來衡量籌碼有多深，實際下注還要看範圍和牌面。')}
    <a href="#line/${pathFor(m)}">回到翻前最後一次跟注，查看哪些牌會跟 →</a>
    </section>`;
}

export function matchups(el,preset){
  const s={depth:30,pot:'SRP',role:'ip',family:'all',metric:'bet',opener:'HJ',defender:'BTN',...preset};
  function paint(){
    const showGrid=el.querySelector?.('.spot-grids')?.open;
    const m=get(s);
    const subset=checkedReport(m,s.role);
    const error=!m?empty:subset?'':reasons[m[s.role].status];
    const coverage=matches.filter(x=>x.depth===s.depth&&x.pot===s.pot&&x[s.role].groups).length;
    const value=(a,b)=>get(s,a,b)?.[s.role].groups?.[s.family]?.[s.metric];
    const chart=error?'':subset?checkedPanel(subset,s.family):positionPanel(s,m);
    const depths=error||subset?'':depthPanel(s);
    const available=!error&&!subset&&hasSpread(m,s.role);
    if(!available)s.spread=undefined;
    const link=()=>share(reportHash(m,s.role,s.family,s.metric,s.spread).replace('#matchups/','report/'));
    const grid=matrix(s,value,s.role.toUpperCase()+' 的'+metrics[s.metric],palette(s.metric));
    el.innerHTML=`<section class="atlas"><div class="eyebrow">單挑翻牌　/　ChipEV</div>
      <h1>單挑翻牌的位置比較</h1>
      <div class="filters controls">${selectControl(s,'pot','底池',potNames)}
      ${selectControl(s,'depth','碼量',Object.fromEntries([...new Set([s.depth,...matches.map(x=>x.depth)])].map(d=>[d,d+'bb'])))}
      ${positionControls(s)}
      ${selectControl(s,'role','行動者',{oop:'OOP 先行',ip:'OOP 過牌後 IP'})}
      ${selectControl(s,'family','翻牌',display)}${selectControl(s,'metric','比較項目',metrics)}</div>
      <div class="duo"><div>${chart||depths||grid}
      ${chart&&depths?depths:''}
      ${chart||depths?`<details class="spot-grids compare-note" ${showGrid?'open':''}><summary>展開完整位置矩陣 · ${metrics[s.metric]}</summary>${grid}</details>`:''}
      ${checkedLinks(s)}
      ${note('報表怎麼算？',`完整矩陣已收錄 ${coverage} / ${seats.length*(seats.length-1)/2} 組。每格從 1,755 類翻牌中挑出符合的牌面，按花色組合數加權，未再依手牌移除或過牌率調整。換位置或碼量時，加注尺寸和兩家的範圍都可能改變。OOP 先行與 IP 面對過牌是兩個決策，頻率不能直接相加。`)}</div>
      <aside>${error?nearby(s,error):explain(s,m,subset)}</aside></div>
      ${error?'':link()+(subset?`<a class="back" href="#line/${pathFor(m)}">回到翻前，查看最後跟注的範圍 →</a>`:contrast(s,m))}
      ${available?spreadPanel(s.spread):''}</section>`;
    const panel=el.querySelector?.('[data-spread-panel]');
    if(!panel)return;
    mountSpread(panel,m,s,family=>{
      s.family=family;
      paint();
      el.querySelector('[data-spread-family]').focus({preventScroll:true});
      el.querySelector('[data-spread-panel]').scrollIntoView({block:'start'});
    },mark=>{
      if(!el.contains(panel)||s.spread===mark)return;
      s.spread=mark;
      el.querySelector('[data-link]').outerHTML=link();
      panel.dispatchEvent(new Event('study-hand',{bubbles:true}));
    });
  }
  el.onchange=e=>{
    if(e.target.matches("[data-labels]"))s.labels=e.target.checked;
    const key=e.target.dataset.filter;
    if(key){updateFilter(s,key,e.target.value);paint();el.querySelector('[data-filter="'+key+'"]').focus({preventScroll:true});}
  };
  el.onclick=e=>{
    const mark=e.target.closest('[data-depth-mark]');
    const button=mark?el.querySelector('[data-sweep="'+mark.dataset.depthMark+'"]'):e.target.closest('button');
    if(!button||!button.matches("[data-pot],[data-pair],[data-sweep]"))return;
    const {pair,pot,depth}=button.dataset;
    if(button.dataset.sweep){
      if(button.closest('.match-depth'))s.depth=Number(button.dataset.sweep);
      else s[reportTrend(get(s),s.role,s.family,s.metric).axis]=button.dataset.sweep;
    }
    if(pair) [s.opener,s.defender]=pair.split(':');
    if(pot)s.pot=pot;
    if(depth)s.depth=+depth;
    paint();
    const focus=button.closest('.match-depth')?'.match-depth [aria-pressed=true]':'[data-sweep][aria-pressed=true],.pair-grid [aria-pressed=true]';
    el.querySelector(focus)?.focus({preventScroll:true});
    if(pot||pair)el.querySelector('.duo').scrollIntoView({block:'start'});
  };
  paint();
}
