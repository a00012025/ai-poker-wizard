import nodes from './data.js';
import {inlineCards,boardText,faceCards,optionCards,pct} from './notation.js';
import {classes} from './hand-classes.js';
import {actionColor,actionColors} from './action-colors.js';
import {share} from './share.js';
import {table} from './table.js';
import {withDecisions} from './on-demand.js';
import {turnIds,turnPath,turnView} from './turn-study.js';
import {turnCompare} from './turn-compare.js';
import {
  handName,massText,measureTurns,method,missingTurn,money,multiple,precision,rate,
  rowLabel,spectrumLink,turnInsight,
} from './turn-reading.js';
import {turnStyle} from './turn-style.js';
import {flowStyle} from './turn-flow-style.js';
import {enableTurnFlow} from './turn-flow-view.js';
import {turnShapeHTML} from './turn-shape-reading.js';
import {turnShapeStyle} from './turn-shape-style.js';

const options=(list,key)=>list.map(({value,label})=>
  `<option value="${value}"${value===key?' selected':''}>${optionCards(label)}</option>`).join('');
const pick=(field,list,current,label)=>`<label>${label}<select data-turn-${field}>${options(list,current)}</select></label>`;
const button=(key,value,current,label)=>`<button type="button" data-turn-${key}="${value}" aria-pressed="${value===current}">${label}</button>`;
const hands=['all',...classes].map(value=>({value,label:value==='all'?'全範圍':value}));
const physical=cards=>inlineCards(boardText(cards));

function controls(v){
  const {current:r,axis}=v;
  const {ip,oop}=r.spot;
  return `<div class="turn-context">
    <div>${pick('spot',v.spots,r.spot.id,'對戰與碼量')}${pick('flop',v.flops,r.flop,'翻牌')}${pick('turn',v.turns,r.turn,'轉牌')}</div>
    <div class="turn-tabs">${button('role','oop',r.role,oop+' 先行')}${button('role','ip',r.role,oop+' 過牌，'+ip+' 行動')}</div>
  </div>
  <div class="turn-filters"><div class="turn-tabs">
    ${button('axis','line',axis,'換翻牌行動')}${button('axis','card',axis,'換轉牌')}
  </div>${pick('hand',hands,v.hand,'追蹤手牌')}</div>
  ${v.combos.length?`<div class="turn-combos">${button('combo','',v.combo,'全部花色')}${v.combos.map(c=>button('combo',c,v.combo,physical(c))).join('')}</div>`:''}`;
}

function alternative(v){
  const rows=v.rows.filter(r=>r!==v.current&&r.id);
  if(!v.current.id||rows.length<2&&!v.against)return '';
  const options=[{value:'',label:'自動選下注頻率差最多的'}];
  for(const row of rows)options.push({value:row.rootId,label:rowLabel(row,v.axis)});
  return pick('against',options,v.against,v.axis==='line'?'對照路線':'對照轉牌');
}

function bars(row){
  const jam=row.actions.filter(a=>a.jam).reduce((s,a)=>s+a.freq,0);
  function track(label,value,mode){
    const purple=mode==='bet'?Math.min(value,jam):0;
    const size=Math.max(0,value-purple)*100;
    const tint=mode==='bet'?actionColors.raise:'var(--mint)';
    const marks=value==null?'':`<i style="width:${size}%;background:${tint}"></i>${purple?`<i style="width:${100*purple}%;background:${actionColors.jam}"></i>`:''}`;
    return `<span class="turn-measure"><span>${label}</span><span class="turn-bar">${marks}</span><b>${rate(value)}</b></span>`;
  }
  return track('勝率',row.equity,'equity')+track('下注',row.bet,'bet');
}

function lane(v,row){
  const title=v.axis==='line'?row.label:faceCards(row.turn);
  const sub=[row.pot!=null?'底池 '+money(row.pot):null,row.spr!=null?'SPR '+multiple(row.spr):null,
    row.detail?.mass!=null?massText(row.detail.mass):null].filter(Boolean).join(' · ');
  const status=row.status==='ready'?'':`<small>${missingTurn[row.status]}</small>`;
  const head=`<span class="turn-caption"><strong>${title}</strong>${sub?`<small>${sub}</small>`:''}${status}</span>`;
  const view=`<span>${bars(row)}</span>`;
  if(!row.rootId)return `<div class="turn-row turn-gap">${head}${view}</div>`;
  return `<button type="button" class="turn-row" data-turn-row="${row.rootId}"${v.against===row.rootId?' data-pinned':''} aria-pressed="${row===v.current}">${head}${view}</button>`;
}

function prices(r){
  if(!r.actions.length)return `<p>${missingTurn[r.status]}</p>`;
  const hasEV=!!r.detail;
  const next=hasEV&&r.detail.mass-r.detail.strategyMass>1e-8?
    `<p>共 ${massText(r.detail.mass)}，其中 ${massText(r.detail.strategyMass)} 有行動明細。</p>`:'';
  return `${next}<div class="turn-prices ${hasEV?'with-ev':''}">
    <small>行動</small><small>使用頻率</small>${hasEV?'<small>EV（bb）</small>':''}
    ${r.actions.map(a=>{
      const label=a.jam?'全下 '+money(a.bb):a.label;
      const wide=a.bb?`<small>${pct(a.ratio)} 底池</small>`:'';
      return `<span>${label}${wide}</span>
      <span class="turn-volume"><span class="turn-bar"><i style="background:${actionColor(a,nodes[r.id])};width:${100*a.freq}%"></i></span>${rate(a.freq)}</span>
      ${hasEV?`<span>${Number.isFinite(a.ev)?a.ev.toFixed(4):'—'}</span>`:''}`;
    }).join('')}
  </div>`;
}

function focus(v){
  const r=v.current,chart=spectrumLink(v);
  const first=r.steps.map(step=>`<li>${step.label}<span>${pct(step.freq)}</span></li>`).join('');
  const check=r.priorCheck!=null?`<li>${r.spot.oop} 轉牌過牌<span>${pct(r.priorCheck)}</span></li>`:'';
  const replay=r.id?`<details class="turn-replay"><summary>看牌桌與行動重播</summary><div></div></details>`:'';
  const links=r.id?`<nav><a href="/study/spot/${r.id}">完整決策 ↗</a>${chart?`<a href="/study/${chart}">權益分布 ↗</a>`:''}
    <a href="${nodes[r.id].url}" target="_blank" rel="noopener noreferrer">GTO Wizard 原解 ↗</a></nav>`:'';
  return `<section class="turn-detail"><div>
    <h3>哪些牌會走到這裡？</h3><ol>${first}${check}</ol>
    <p>每一步都看當下輪到的玩家，比例的分母是他此時還持有的整段範圍。</p>${replay}
    </div><div><h3>${r.actor} · ${inlineCards(handName(v))} 怎麼打？</h3>${prices(r)}${links}</div>
  </section>`;
}

function markup(v){
  const r=v.current,{title,body,pair}=turnInsight(v);
  const lock=v.axis==='line'?'固定四張公共牌，先看兩條路線留下的牌有何不同。':'固定翻牌行動　'+r.history;
  return `<style>${turnStyle}${turnShapeStyle}${flowStyle}</style>
    <section class="turn-explorer">
      <div class="turn-heading"><div><span class="eyebrow">Chip EV · 單挑</span><h1>轉牌對照</h1></div>
        <div class="turn-board">${faceCards(r.flop)}<span aria-hidden="true">→</span>${faceCards(r.turn)}</div>
      </div>
      ${controls(v)}
      <div class="turn-compare"><p>${lock}</p>
        <div class="turn-lanes">${v.rows.map(row=>lane(v,row)).join('')}</div>
        <small>長條從 0% 到 100%。下注包含<span>全下</span>，選一列可看這一步的下注尺寸。</small>
        ${alternative(v)}
      </div>
      <section class="turn-insight" aria-live="polite">
        <h2>${inlineCards(title)}</h2>${body.map(p=>`<p>${inlineCards(p)}</p>`).join('')}
      </section>
      ${pair?turnShapeHTML(...pair):''}
      ${focus(v)}
      <details class="turn-notes"><summary>數字怎麼讀</summary><p>${method}</p><p>${precision}</p></details>
      ${share(turnPath(v))}
    </section>`;
}

export function turnExplorer(el,parts){
  function load(path,anchor){
    const state=turnView(path);
    if(!state){
      el.innerHTML='<p>沒有這組轉牌對照。<a href="/study/turns">看同花面的例子</a></p>';
      return;
    }
    return withDecisions(el,turnIds(path),()=>{
      const v=measureTurns(state);
      el.innerHTML=markup(v);
      enableTurnFlow(el.querySelector('.turn-flow'));
      const panel=el.querySelector('.turn-replay');
      if(panel)panel.addEventListener('toggle',()=>{
        if(panel.open&&!panel.querySelector('.replay'))table(panel.querySelector('div'),[nodes[v.current.id]]);
      });
      function navigate(target){
        const key=Object.keys(target.dataset).find(k=>k.startsWith('turn'));
        if(!key)return;
        const patch={},field=key.slice(4).toLowerCase();
        const value=target.tagName==='SELECT'?target.value:target.dataset[key];
        if(field==='hand')Object.assign(patch,{hand:value,combo:''});
        else if(['axis','combo','against'].includes(field))patch[field]=value;
        else if(field==='role')patch.current={...v.current,role:value};
        else {
          const id=field==='row'?value:v[field+'s'].find(opt=>opt.value===value)?.id;
          if(!id)return;
          patch.current=turnCompare(id,v.current.role).current;
        }
        // Keep the same two rows when switching hands. Picking the
        // reference as the main row swaps them. Other boards have other lines.
        if(field==='row'&&value===v.against)patch.against=v.current.rootId;
        if(['axis','spot','flop','turn'].includes(field))patch.against='';
        const changed={...v,...patch};
        let next=turnPath(changed).split('/');
        if(changed.against&&!turnView(next))next=turnPath({...changed,against:''}).split('/');
        const selector='[data-turn-'+field+(target.tagName==='SELECT'?'':'="'+value+'"')+']';
        return load(next,selector);
      }
      el.onclick=e=>{
        const button=e.target.closest('.turn-explorer button');
        if(button)navigate(button);
      };
      el.onchange=e=>{if(e.target.matches('.turn-explorer select'))navigate(e.target);};
      if(anchor)el.querySelector(anchor)?.focus({preventScroll:true});
    });
  }
  return load(parts);
}
