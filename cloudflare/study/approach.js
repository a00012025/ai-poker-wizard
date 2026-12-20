import {approachPath,approachState,moveApproach,inspectApproach,conditionalMix,
  kindRate,metricName,tracks,stepName,stageLabel} from './approach-model.js';
import {priceNote,counts,evChoices,evRule,changeLine,overlapNote,switches,heroName,mixLine,formatRate,
  priceMenu,rpValue,caveat} from './approach-text.js';
import {rangeMix,nextCell} from './hand-matrix.js';
import {actionColor} from './action-colors.js';
import {actionLabel} from './evidence.js';
import {classes} from './hand-classes.js';
import {pct,historyText} from './notation.js';
import {share} from './share.js';
import {withDecisions} from './on-demand.js';
import {approachStyle} from './approach-style.js';

const group=(items,label,sel,value)=>`<label>${label}<select data-switch="${sel}">
  ${items.map(([k,name])=>`<option value="${k}" ${k===value?'selected':''}>${name}</option>`).join('')}
</select></label>`;
const abbrev=s=>s==='chip'?'ChipEV':'剩 '+stepName(s);
const typeColor=dir=>dir>=0?'var(--call-light)':'var(--coral)';
const diffText=delta=>delta==null?'無法對照':Math.abs(delta)<.0005?'變化不到 0.1 個百分點':
  (delta>0?'增加 ':'減少 ')+(100*Math.abs(delta)).toFixed(1)+' 個百分點';

function config(d){
  const n=d.current.node;
  return `<div class="phase-config">
    ${group(Object.entries(tracks),'碼量（bb）','track',d.track)}
    ${group(Array.from(d.lines.values(),x=>[x.spot,x.title]),'決策位置','spot',d.spot)}
    ${group(d.actions.map(k=>[k,metricName(k,n)]),'追蹤頻率','metric',d.metric)}
    ${group(d.points.filter(p=>p.step!==d.step).map(p=>[p.step,abbrev(p.step)]),'比較基準','ref',d.ref)}
    </div><div class="phase-seats" aria-label="固定八家籌碼，單位 bb">
      ${n.positions.map((s,i)=>`<span class="${i===d.current.hero?'seat-now':i===d.current.villain?'seat-against':''}">${s}<b>${n.stacks[i]}</b></span>`).join('')}
    </div>`;
}

function timeline(d){
  const row=point=>`<button data-at="${point.step}" aria-pressed="${d.step===point.step}" title="${stageLabel(point.step)}">
    <span>${stepName(point.step)}</span>
    <span class="phase-tube">${point.total==null?'':`<i style="width:${100*point.total}%"></i>`}</span>
    <b>${point.total==null?'—':pct(point.total)}</b>
    <span class="phase-tube ink">${point.rate==null?'':`<i style="width:${100*point.rate}%"></i>`}</span>
    <b>${formatRate(point)}</b>
  </button>`;
  const metric=metricName(d.metric,d.current.node);
  const points=d.points.filter(p=>!d.primary.includes(p));
  return `<section class="phase-timeline" aria-label="各階段${metric}頻率">
    <h3>${heroName(d.current)} 的${metric}頻率</h3>
    <div class="phase-cols"><span>剩餘比例</span><span>全範圍</span><span>${d.hand}</span></div>
    ${d.primary.map(row).join('')}
    ${points.length?`<details data-extra ${points.includes(d.current)?'open':''}><summary>比較更早的階段與錢圈內</summary>${points.map(row).join('')}</details>`:''}
    ${weights(d)}
  </section>`;
}

function weights(d){
  if(!d.points.some(p=>p.ev))return '';
  const row=p=>`<section>
    <strong>${stageLabel(p.step)}</strong>
    ${p.ev?`<p>${p.count==null?'無此選項':counts(p)}。</p>
      <small>${historyText(p.node)} · EV（${p.node.unit}）</small>
      ${evChoices(p).map(([label,v])=>`<div><span>${label}</span><b>${v}</b></div>`).join('')}`:
      '<small>這手沒有逐手明細。</small>'}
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
    <small>${abbrev(d.ref)} → ${abbrev(d.step)} · ${metricName(d.metric,d.current.node)}</small>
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
  const n=d.current.node,other=d.reference.node;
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
  const metric=metricName(d.metric,c.node);
  const canCompare=c.total!=null&&r.total!=null;
  const view=canCompare?d:{...d,changes:false};
  const switcher=[false,true].map(flag=>`<button data-mode="${+flag}" aria-pressed="${flag===view.changes}"${flag&&!canCompare?' disabled':''}>${flag?'頻率變化':'行動範圍'}</button>`).join('');
  const direction=abbrev(r.step)+' → '+abbrev(c.step);
  const math=view.changes?direction+'，顏色越明顯，'+metric+'的變化越大。':'底色是最常用的行動，下緣色條是混合比例。';
  return `<section class="phase-cards">
    <div class="phase-tabs">${switcher}</div>
    <div class="phase-legend-key">${legend(view)}</div>
    <div class="hand-matrix range-actions" role="group" aria-label="${heroName(c)} ${view.changes?metric+'頻率變化':'起手牌範圍'}">${handGrid(view)}</div>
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
    ${row(c)}${row(r)}
    ${scaled?'<small>行動權重含到達率，這裡除以合計權重後比較。</small>':''}
  </section>`;
}

function risk(d){
  const c=d.current,r=d.reference;
  const table=p=>`<section><strong>${stageLabel(p.step)}</strong><p>${historyText(p.node)}。${priceMenu(p)}。</p>
    <span>BF　${p.bf?.toFixed(2)??'—'}　·　RP　${rpValue(p)}</span></section>`;
  const cRisk=c.table?c:r;
  return `<section class="phase-risk"><h3>${c.node.actor} 對 ${c.opponent}，打光多冒多少風險？</h3>
    <div>${table(r)}${table(c)}</div><p>${priceNote(d)}</p><small>${caveat}</small>
    ${cRisk.table?`<a href="/study/pressure/${cRisk.table.id}/${cRisk.hero}/${cRisk.villain}">換個對手，比較兩個方向的風險 →</a>`:''}
  </section>`;
}

function render(d,embedded){
  const title=embedded?'h3':'h1',path=approachPath(d);
  const strip=d.primary.map(p=>`<button data-at="${p.step}" aria-pressed="${p.step===d.step}" title="${stageLabel(p.step)}">${stepName(p.step)}</button>`).join('');
  return `<style>${approachStyle}</style><div class="approach"><div class="phase-inner">
    <${title}>從 ChipEV 走到泡沫期</${title}>
    <p class="phase-lead"><strong>${abbrev(d.ref)} → ${abbrev(d.step)}</strong>　${changeLine(d)}</p>
    ${config(d)}
    <div class="phase-message"><strong>${stageLabel(d.step)}</strong>${historyText(d.current.node)}</div>
    <div class="phase-columns"><div class="phase-left">
      <nav class="phase-rail" aria-label="千人賽剩餘比例">${strip}</nav>
      ${chart(d)}
    </div><div class="phase-right">${focus(d)}${timeline(d)}${moves(d)}</div></div>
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
    withDecisions(el,next.points.map(p=>p.id),()=>{
      state=next;
      el.innerHTML=render(inspectApproach(state),embedded);
      const more=el.querySelector('[data-extra]');
      if(more&&showAll)more.open=true;
      const weights=el.querySelector('[data-weights]');
      if(weights&&showWeights)weights.open=true;
      if(selector)el.querySelector(selector)?.focus({preventScroll:true});
      el.dispatchEvent(new Event('study-hand',{bubbles:true}));
    });
  }
  el.onchange=e=>{
    const k=e.target.dataset.switch;
    if(k)open(moveApproach(state,{[k]:e.target.value}),'[data-switch="'+k+'"]');
  };
  el.onclick=e=>{
    const btn=e.target.closest('button');
    if(!btn)return;
    const {at,mode,hand,pick}=btn.dataset;
    if(at)open(moveApproach(state,{step:at}),(btn.closest('nav')?'.phase-rail ':'.phase-timeline ')+'[data-at="'+at+'"]');
    if(mode)open(moveApproach(state,{changes:mode==='1'}),'[data-mode="'+mode+'"]');
    if(pick||hand)open(moveApproach(state,{hand:pick||hand}),pick?'[data-pick="'+pick+'"]':'[data-hand="'+hand+'"]');
  };
  el.onkeydown=e=>nextCell(e)?.click();
  open(first);
}
