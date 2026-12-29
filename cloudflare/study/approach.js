import {approachPath,approachState,approachDecisions,moveApproach,inspectApproach,conditionalMix,
  kindRate,metricName,tracks,stepName,stageLabel} from './approach-model.js';
import {actionKind} from './strategy-profile.js';
import {priceNote,scaleNote,exposureNote,counts,evChoices,evRule,changeLine,overlapNote,switches,heroName,mixLine,formatRate,
  priceMenu,rpValue,riskRows,missingStages,caveat,sameCost} from './approach-text.js';
import {priceReading} from './approach-returns.js';
import {rangeMix,nextCell} from './hand-matrix.js';
import {actionColor,actionColors} from './action-colors.js';
import {actionLabel,bar} from './evidence.js';
import {openerComparison,shiftNames} from './approach-shift.js';
import {classes} from './hand-classes.js';
import {pct,historyText} from './notation.js';
import {share} from './share.js';
import {withDecisions} from './on-demand.js';
import {approachStyle} from './approach-style.js';

const option=(key,name,value,disabled=false)=>`<option value="${key}"${key===value?' selected':''}${disabled?' disabled':''}>${name}</option>`;
const group=(items,label,sel,value,absent=[])=>`<label>${label}<select data-switch="${sel}"${items.length?'':' disabled'}>
  ${items.map(([k,name])=>option(k,name,value,absent.includes(k))).join('')||option('only','尚無對照',value)}
</select></label>`;

function decisions(d){
  const groups=new Map();
  for(const {spot,title,defence,extra} of d.lines.values()){
    const [actor,other]=spot.split('-');
    const name=extra?extra.group:!other?'無人入池':defence?actor+' 面對 2bb 開池':
      ['BTN4','BB3','BB5'].includes(other)?'BTN 和 BB 再加注':'BB 面對開池或 limp';
    if(!groups.has(name))groups.set(name,[]);
    groups.get(name).push(option(spot,defence?actor+' 對 '+other+' 2bb':title,d.spot));
  }
  return `<label>決策位置<select data-switch="spot">
    ${[...groups].map(([name,rows])=>`<optgroup label="${name}">${rows.join('')}</optgroup>`).join('')}
  </select></label>`;
}
const abbrev=s=>s==='chip'?'Chip EV':'剩 '+stepName(s);
const typeColor=dir=>dir>=0?'var(--call-light)':'var(--coral)';
const diffText=delta=>delta==null?'無法對照':Math.abs(delta)<.0005?'變化不到 0.1%':
  (delta>0?'增加 ':'減少 ')+(100*Math.abs(delta)).toFixed(1)+'%';

function seatStrip({current:{node:n,hero,villain},exposure,extra}){
  const largest=Math.max(...n.stacks);
  return n.positions.map((seat,i)=>{
    const role=i===hero?'seat-now':i===villain?'seat-against':'';
    const status=!exposure?'':!role&&(i<hero||extra&&!extra.first)?' data-out':
      exposure.behind.includes(seat)?' data-covers':'';
    const length=100*n.stacks[i]/largest;
    return `<span class="${role}"${status} style="--length:${length}%">${seat}<b>${n.stacks[i]}</b></span>`;
  }).join('');
}

function config(d){
  const n=d.current.node;
  const missing=d.absent.length>2?'部分碼量只收錄開池和 BB 的回應。':
    d.absent.length?d.absent.map(k=>tracks[k]).join('、')+' 尚未收錄這個決策。':'';
  return `<div class="phase-config">
    ${group(Object.entries(tracks),'碼量（bb）','track',d.track,d.absent)}
    ${decisions(d)}
    ${group(d.actions.map(k=>[k,metricName(k,n,d.points)]),'追蹤頻率','metric',d.metric)}
    ${group(d.points.filter(p=>p.step!==d.step).map(p=>[p.step,abbrev(p.step)]),'比較基準','ref',d.ref)}
    </div>${missing?`<small>${missing}</small>`:''}
    <div class="phase-seats" aria-label="固定八家籌碼，單位 bb">
      ${seatStrip(d)}
    </div>`;
}

function timeline(d){
  const varied=d.opening&&d.points.some(p=>p.openSize!==d.current.openSize);
  const row=point=>`<button data-at="${point.step}" aria-pressed="${d.step===point.step}" title="${stageLabel(point.step)}">
    <span>${stepName(point.step)}${varied?`<small>${point.openSize}bb</small>`:''}</span>
    <span class="phase-tube">${point.total==null?'':`<i style="width:${100*point.total}%"></i>`}</span>
    <b>${point.total==null?'—':pct(point.total)}</b>
    <span class="phase-tube ink">${point.rate==null?'':`<i style="width:${100*point.rate}%"></i>`}</span>
    <b>${formatRate(point)}</b>
  </button>`;
  const metric=metricName(d.metric,d.current.node,d.points);
  const points=d.points.filter(p=>!d.primary.includes(p));
  return `<section class="phase-timeline" aria-label="各階段${metric}頻率">
    <h3>${heroName(d.current)} 的${metric}頻率</h3>
    <div class="phase-cols"><span>剩餘比例${varied?'<small>開池尺寸</small>':''}</span><span>全範圍</span><span>${d.hand}</span></div>
    ${d.primary.map(row).join('')}
    ${points.length?`<details data-extra ${points.includes(d.current)?'open':''}><summary>比較更早的階段與錢圈內</summary>${points.map(row).join('')}</details>`:''}
    ${weights(d)}
  </section>`;
}

function weights(d){
  if(!d.points.some(p=>p.ev))return '';
  const row=p=>`<section>
    <strong>${stageLabel(p.step)}</strong>
    ${p.ev?`<p>${p.count==null?'無此行動':counts(p)}。</p>
      <small>${historyText(p.node)} · EV（${p.node.unit}）</small>
      ${evChoices(p).map(([label,v])=>`<div><span>${label}</span><b>${v}</b></div>`).join('')}`:
      `<small>${p.mix?'這手沒有逐手明細':mixLine(p)}。</small>`}
  </section>`;
  return `<details data-weights>
    <summary>查看 ${d.hand} 的組數與各行動 EV</summary>
    <small>${evRule}</small>
    ${d.points.map(row).join('')}
  </details>`;
}

function moves(d){
  const groups=switches(d.overlap);
  if(!groups.length)return '';
  return `<section class="phase-shift"><h3>換掉了哪些牌？</h3>
    <small>${abbrev(d.ref)} → ${abbrev(d.step)} · ${metricName(d.metric,d.current.node,d.points)}</small>
    ${groups.map(({side,count,items},i)=>`<div>
      <strong style="color:${typeColor(i?1:-1)}">${side} ${count.toFixed(2)} 組</strong>
      ${items.map(r=>`<button data-pick="${r.hand}" aria-pressed="${d.hand===r.hand}">${r.hand} <small>${r.count.toFixed(2)}</small></button>`).join('')}
    </div>`).join('')}
    <small>${overlapNote(d)}</small>
  </section>`;
}

function legend(d){
  const node=d.current.node;
  if(d.changes)return `<span style="--tone:var(--call-light)">增加</span><span style="--tone:var(--coral)">減少</span>
    <span style="--tone:var(--muted)">接近不變</span>`;
  return node.actions.map(a=>`<span style="--tone:${actionColor(a,node)}">${actionLabel(a,node)}</span>`).join('');
}

function handGrid(d){
  const n=d.current.node,other=d.reference?.node;
  const colors=n.actions.map(a=>actionColor(a,n));
  const rows=classes.map(hand=>{
    const mix=conditionalMix(n,hand);
    if(!mix)return null;
    const {freq}=mix;
    const k=freq.indexOf(Math.max(...freq));
    const prior=d.changes?conditionalMix(other,hand):null;
    const delta=prior?
      kindRate(n,freq,d.metric)-kindRate(other,prior.freq,d.metric):null;
    const label=d.changes?diffText(delta):mixLine({node:n,mix});
    const tone=delta==null?'var(--muted)':`color-mix(in srgb,${typeColor(delta)} ${80*Math.sqrt(Math.min(1,Math.abs(delta)))}%,var(--muted))`;
    const fill=d.changes?tone:colors[k];
    const fold=!d.changes&&n.actions[k].code==='F'?' data-fold':'';
    const blank=d.changes&&delta==null?' class="ev-missing"':'';
    const strip=d.changes?'':rangeMix(freq,colors);
    return {hand,label,fill,fold,blank,strip};
  });
  const stop=rows.find(r=>r?.hand===d.hand)||rows.find(Boolean);
  return rows.map(r=>{
    if(!r)return '<i data-absent aria-hidden="true"></i>';
    const label=r.hand+' · '+r.label;
    return `<button type="button" data-hand="${r.hand}" title="${label}" aria-label="${label}" tabindex="${r===stop?0:-1}"
      aria-pressed="${r.hand===d.hand}"${r.fold}${r.blank} style="--ink:${r.fill}">${r.hand}${r.strip}</button>`;
  }).join('');
}

function chart(d){
  const c=d.current,r=d.reference;
  const metric=metricName(d.metric,c.node,d.points);
  const canCompare=c.total!=null&&r?.total!=null;
  const view=canCompare?d:{...d,changes:false};
  const switcher=[false,true].map(flag=>`<button data-mode="${+flag}" aria-pressed="${flag===view.changes}"${flag&&!canCompare?' disabled':''}>${flag?'頻率變化':'行動範圍'}</button>`).join('');
  const direction=r?abbrev(r.step)+' → '+abbrev(c.step):'';
  const multiple=c.node.actions.filter(a=>actionKind(a)==='raise').length>1;
  const math=view.changes?direction+'，顏色越明顯，'+metric+'的變化越大。':
    multiple?'底色看單一行動與尺寸的最高頻率，下緣列出各尺寸。「非全下加注」的數字則合計所有非全下尺寸。':
      '底色是最常用的行動，下緣色條是混合比例。';
  return `<section class="phase-cards">
    <div class="phase-tabs">${switcher}</div>
    <div class="phase-legend-key">${legend(view)}</div>
    <div class="hand-matrix range-actions" role="group" aria-label="${heroName(c)} ${view.changes?metric+'頻率變化':'手牌範圍'}">${handGrid(view)}</div>
    <small>${math}斜線格缺少可比資料。</small>
  </section>`;
}

function focus(d){
  const c=d.current,r=d.reference;
  const row=p=>`<div ${p===c?'data-focus-mix':'class="phase-base"'}><span>${stepName(p.step)}</span><b>${mixLine(p)}</b></div>`;
  const scaled=d.points.some(p=>p.mix?.scaled);
  return `<section class="phase-focus" aria-live="polite">
    <div class="phase-focus-head"><h3>${d.hand}</h3>
      ${c.mix?`<a href="/study/spot/${c.id}/${d.hand}">看行動與 EV →</a>`:''}</div>
    ${row(c)}${r?row(r):''}
    ${scaled?`<small>${scaleNote}</small>`:''}
  </section>`;
}

function commitmentPanel({size,rate,rates,node,subject,message}){
  return `<aside class="opener-commitment">
    <strong>${subject}，有 ${pct(rate)} 投入至少 ${size}bb</strong>
    <ul>${rates.map(r=>`<li style="--tone:${actionColor(r.action,node)}">${r.amount}bb<b>${pct(r.freq)}</b></li>`).join('')}</ul>
    <small>${message}</small>
  </aside>`;
}

function openerPanel(d){
  const comparison=openerComparison(d);
  if(!comparison)return '';
  const {rows,insight}=comparison;
  const tabs=['全範圍','只看 '+d.hand].map((label,i)=>
    `<button data-by-hand="${i}" aria-pressed="${d.byHand===!!i}">${label}</button>`).join('');
  const row=p=>{
    const label=p.opener+' '+p.stack+'bb 開到 2bb，'+p.node.actor+' '+(d.byHand?d.hand:'全範圍')+' · '+p.detail;
    const value=p.rates[d.metric];
    return `<button data-opener="${p.opener}" aria-pressed="${p.spot===d.spot}" title="${label}" aria-label="${label}">
      <span>${p.opener} <small>${p.stack}</small></span>
      ${p.freq?bar(p.node,p.freq):'<small>缺少逐手資料</small>'}
      <b>${value==null?'—':pct(value)}</b>
    </button>`;
  };
  return `<section class="phase-openers" aria-label="換開池位置">
    <div class="opener-heading"><h3>換開池位置</h3><div class="phase-tabs">${tabs}</div></div>
    <small>${abbrev(d.step)} · ${heroName(d.current)} 對 2bb · 點選開池方</small>
    <div class="phase-legend-key" role="group" aria-label="切換右欄的追蹤頻率">
      ${Object.entries(shiftNames).map(([k,title])=>`<button data-opener-metric="${k}" aria-pressed="${d.metric===k}"${d.actions.includes(k)?'':' disabled'}>
        <span style="--tone:${actionColors[k]}">${title}</span></button>`).join('')}
    </div>
    <div class="opener-cols"><span>位置／bb</span><span>${d.metric==='raise'?'非全下 3bet':shiftNames[d.metric]} %</span></div>
    ${rows.map(row).join('')}
    ${comparison.commitment?commitmentPanel(comparison.commitment):''}
    <p>${insight}</p>
  </section>`;
}

function openingPrice(d){
  const peer=sameCost(d);
  if(!peer)return '';
  const bar=v=>`<span class="phase-tube">${v==null?'':`<i style="width:${100*v}%"></i>`}</span>`;
  return `<section class="phase-matched">
    <h3>${peer.title}</h3>
    <small>${stageLabel(d.step)} · 點選開池方，切換上方的範圍圖</small>
    ${peer.rows.map(p=>`<button data-source="${p.spot}" aria-pressed="${p.spot===d.spot}">
      <strong>${p.label}</strong><small>跟注減棄牌　${p.ev} ${peer.unit}</small>
      <span>全範圍</span>${bar(p.total)}<b>${p.range}</b>
      <span>${d.hand}</span>${bar(p.rate)}<b>${p.hand}</b>
    </button>`).join('')}
    <p>${peer.note}</p></section>`;
}

function risk(d){
  const c=d.current,r=d.reference,both=d.defence||d.extra||d.opening;
  const directions=p=>`<table class="phase-directions" aria-label="${stageLabel(p.step)}兩家風險">
    <thead><tr><th scope="col">對抗</th><th scope="col">BF</th><th scope="col">RP</th></tr></thead>
    <tbody>${riskRows(p,true).map(([direction,bf,rp])=>`<tr><th scope="row">${direction}</th><td>${bf}</td><td>${rp}</td></tr>`).join('')}</tbody>
  </table>`;
  const table=p=>`<section><strong>${stageLabel(p.step)}</strong><p>${historyText(p.node)}。${priceMenu(p)}。</p>
    ${both?directions(p):
      `<span>BF　${p.bf?.toFixed(2)??'—'}　·　RP　${rpValue(p)}</span>`}</section>`;
  const cRisk=c.table?c:r;
  const links=cRisk?.table&&!cRisk.table.chipLines?`/study/pressure/${cRisk.table.id}/`:'';
  return `<section class="phase-risk"><h3>${both?'兩家打光的風險':c.node.actor+' 對 '+c.opponent+'，打光多冒多少風險？'}</h3>
    <div>${r?table(r):''}${table(c)}</div>${r?`<p>${priceNote(d)}</p>`:''}<small>${caveat}</small>
    ${links?`<a href="${links}${cRisk.hero}/${cRisk.villain}">${both?stepName(cRisk.step)+' · '+c.node.actor+' 的風險':'換個對手，比較兩個方向的風險'} →</a>`:''}
    ${links&&both?`<a href="${links}${cRisk.villain}/${cRisk.hero}">${stepName(cRisk.step)} · ${c.opponent} 的風險 →</a>`:''}
  </section>`;
}

function sideSwitch(d){
  if(!d.sides.length)return '';
  return `<div class="phase-pair" role="group" aria-label="同一手牌局的開池與大盲回應">
    ${d.sides.map(s=>`<button type="button" data-side="${s.spot}" aria-label="${s.title}"
      aria-pressed="${s.spot===d.spot}" title="${s.title}">${s.short}</button>`).join('')}
  </div>`;
}

function render(d,embedded){
  const title=embedded?'h3':'h1',path=approachPath(d);
  const size=d.opening&&d.current.node.actor!=='BB'&&d.current.openSize;
  const strip=d.primary.map(p=>`<button data-at="${p.step}" aria-pressed="${p.step===d.step}" title="${stageLabel(p.step)}">${stepName(p.step)}</button>`).join('');
  return `<style>${approachStyle}</style><div class="approach"><div class="phase-inner">
    <${title}>從 Chip EV 走到泡沫期</${title}>
    <p class="phase-lead"><strong>${d.reference?abbrev(d.ref)+' → ':''}${abbrev(d.step)}</strong>　${changeLine(d)}</p>
    ${config(d)}
    <div class="phase-message"><strong>${stageLabel(d.step)}</strong>${historyText(d.current.node)}${size?'，開池尺寸 '+size+'bb':''}
      ${d.price?`<small class="phase-exposure">${priceReading(d)}</small>`:''}
      ${d.exposure?`<small class="phase-exposure">${exposureNote(d)}</small>`:''}
    </div>
    <div class="phase-columns"><div class="phase-left">
      <nav class="phase-rail" aria-label="千人賽剩餘比例">${strip}</nav>
      ${d.missing.length?`<small>${missingStages(d)}</small>`:''}
        ${sideSwitch(d)}
      ${chart(d)}
    </div><div class="phase-right">${focus(d)}${openingPrice(d)}${openerPanel(d)}${timeline(d)}${moves(d)}</div></div>
    ${risk(d)}${share(path)}
    ${embedded?`<a href="/study/${path}">用完整畫面研究這一手 →</a>`:''}
  </div></div>`;
}

export function approach(el,parts,embedded=false){
  const first=approachState(parts);
  if(!first)return;
  let state=first;
  function open(next,selector){
    const showAll=el.querySelector('[data-extra]')?.open;
    const showWeights=el.querySelector('[data-weights]')?.open;
    withDecisions(el,approachDecisions(next),()=>{
      // The other player's legal actions may wrap onto another line. Read
      // the current position after any request, so a scroll in flight survives.
      const grid='.phase-cards .hand-matrix';
      const before=selector?.startsWith('[data-side=')?el.querySelector(grid)?.getBoundingClientRect().top:null;
      state=next;
      el.innerHTML=render(inspectApproach(state),embedded);
      const more=el.querySelector('[data-extra]');
      if(more&&showAll)more.open=true;
      const weights=el.querySelector('[data-weights]');
      if(weights&&showWeights)weights.open=true;
      if(selector)el.querySelector(selector)?.focus({preventScroll:true});
      if(before!=null){
        const shift=el.querySelector(grid).getBoundingClientRect().top-before;
        if(shift)window.scrollBy({top:shift,behavior:'instant'});
      }
      el.dispatchEvent(new Event('study-hand',{bubbles:true}));
    });
  }
  el.onchange=e=>{
    const k=e.target.dataset.switch;
    if(k){
      const value=e.target.value;
      // Do not attribute the previous hand grid to a pending or failed load.
      e.target.value=state[k];
      open(moveApproach(state,{[k]:value}),'[data-switch="'+k+'"]');
    }
  };
  el.onclick=e=>{
    const btn=e.target.closest('button');
    if(!btn)return;
    const {at,mode,hand,pick,byHand,opener,openerMetric,side}=btn.dataset;
    if(side)open(moveApproach(state,{spot:side}),'[data-side="'+side+'"]');
    if(btn.dataset.source)open(moveApproach(state,{spot:btn.dataset.source}),'[data-source="'+btn.dataset.source+'"]');
    if(openerMetric)open(moveApproach(state,{metric:openerMetric}),'[data-opener-metric="'+openerMetric+'"]');
    if(byHand)open(moveApproach(state,{byHand:byHand==='1'}),'[data-by-hand="'+byHand+'"]');
    if(opener)open(moveApproach(state,{spot:state.current.node.actor+'-'+opener}),'[data-opener="'+opener+'"]');
    if(at)open(moveApproach(state,{step:at}),(btn.closest('nav')?'.phase-rail ':'.phase-timeline ')+'[data-at="'+at+'"]');
    if(mode)open(moveApproach(state,{changes:mode==='1'}),'[data-mode="'+mode+'"]');
    if(pick||hand)open(moveApproach(state,{hand:pick||hand}),pick?'[data-pick="'+pick+'"]':'[data-hand="'+hand+'"]');
  };
  el.onkeydown=e=>nextCell(e)?.click();
  open(first);
}
