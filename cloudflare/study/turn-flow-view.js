import {withDecisions} from './on-demand.js';
import {actionColors} from './action-colors.js';
import {classes} from './hand-classes.js';
import {nextCell} from './hand-matrix.js';
import {boardText,inlineCards} from './notation.js';
import {turnFlow,highlight,example,baseNote,flowSentence,flowShare,holding,explainHand} from './turn-flow.js';

const cards=combo=>inlineCards(boardText(combo));
const shade=i=>'var(--band'+i+')';

// Use the same scale for both columns and for every selected origin.
// Lay ribbons next to one another at each end, painting the active one last.
function ribbons({origins,targets},cell){
  const n=targets.length;
  const unit=760/(n*Math.max(...origins.map(o=>o.p),...targets.map(t=>t.p)));
  const ends=targets.map((t,i)=>(i+.5)*1000/n-t.p*unit/2);
  const back=[],live=[];
  let selected='';
  for(const [from,o] of origins.entries()){
    let start=(from+.5)*250-o.p*unit/2;
    for(const [i,{to}] of targets.entries()){
      const {p}=o.cells[to];
      if(!p)continue;
      const h=p*unit,end=ends[i];
      const curve=(y,z)=>`M0 ${y} C430 ${y} 570 ${z} 1000 ${z}`;
      const d=curve(start,end)+` V${end+h} C570 ${end+h} 430 ${start+h} 0 ${start+h} Z`;
      if(from!==cell.from)back.push(`<path d="${d}" fill="${shade(from)}" opacity=".14"/>`);
      else {
        const id='tf-to-'+to;
        const path=`<linearGradient id="${id}"><stop stop-color="${shade(from)}"/><stop offset="1" stop-color="${shade(to)}"/></linearGradient>
          <path data-target="${to}" d="${d}" fill="url(#${id})" opacity="${to===cell.to?1:.62}"/>`;
        if(to!==cell.to)live.push(path);
        else selected=path+`<path class="tf-trace" d="${curve(start+h/2,end+h/2)}" fill="none" vector-effect="non-scaling-stroke"/>`;
      }
      start+=h;
      ends[i]+=h;
    }
  }
  return `<svg data-flow-chart aria-hidden="true" viewBox="0 0 1000 1000" preserveAspectRatio="none">${back.join('')}${live.join('')}${selected}</svg>`;
}

function diagram(model,cell){
  const {origins,targets}=model;
  function button(side,i,label,p,active){
    return `<button data-${side}="${i}" type="button" aria-pressed="${i===active}" style="--band:${shade(i)}"${p?'':' disabled'}>
      <span>${label}</span><strong>${p?flowShare(p):'—'}</strong></button>`;
  }
  return `<div class="tf-caption"><span>A 起點</span>占 A 全範圍<span>B 去向</span></div>
    <div class="tf-chart" style="--rows:${targets.length}">
      <div role="group" aria-label="選 A 的起始勝率">${origins.map((o,i)=>button('origin',i,o.label,o.p,cell.from)).join('')}</div>
      ${ribbons(model,cell)}
      <div role="group" aria-label="選這批牌在 B 的去向">${targets.map(d=>button('target',d.to,d.label,origins[cell.from].cells[d.to].p,cell.to)).join('')}</div>
    </div>
    <p aria-live="polite">${inlineCards(flowSentence(model,cell))}</p>`;
}

function sample(model,cell,hand){
  const values=[hand.a,hand.b].map((h,i)=>holding(model.rows[i],h));
  const side=(s,tag)=>{
    if(!s)return `<div><b>${tag}</b><strong>${cell.label}</strong></div>`;
    const {bet,jam,strategy,equity,category,link}=s;
    return `<a href="/study/${link}"><b>${tag} · ${category}</b><strong>${equity}</strong>
      ${bet==null?'':`<span class="turn-bar"><i style="width:${(bet-jam)*100}%;background:${actionColors.raise}"></i>
        <i style="width:${jam*100}%;background:${actionColors.jam}"></i></span>`}
      <small>${strategy}</small><span>看這手牌 ↗</span></a>`;
  };
  return `<div class="tf-pick"><strong>${cards(hand.a.combo)}</strong><small>${model.actor} · 同一手牌</small></div>
    <div class="tf-pair">${side(values[0],'A')}${side(values[1],'B')}</div>
    <p>${inlineCards(explainHand(model,hand,values))}</p>`;
}

function matrix(cell,key){
  const keys=new Set(cell.hands.map(h=>h.a.key));
  return `<div class="hand-matrix" role="group" aria-label="這條線上的手牌" style="--band:${shade(cell.to)}">${classes.map(k=>
    keys.has(k)?`<button type="button" data-flow-hand="${k}" tabindex="${key===k?0:-1}" aria-pressed="${key===k}">${k}</button>`:
      `<span data-absent>${k}</span>`).join('')}</div>`;
}

function play(el,model){
  const {labels,origins}=model;
  const part=s=>el.querySelector(s);
  el.innerHTML=`<div class="ts-routes"><span><b>A</b>${inlineCards(labels[0])}</span><span><b>B</b>${inlineCards(labels[1])}</span></div>
    <p>點左邊選起點，點右邊看哪些牌走到這裡。線越寬，占 A 全範圍的比例越高。</p>
    <div class="tf-layout"><div class="tf-map"></div><div class="tf-sample"></div></div>
    <details class="tf-hands"><summary></summary><div></div></details>
    <p>${baseNote}</p>`;
  let cell,hand;
  const details=part('.tf-hands');
  function showHand(next){
    hand=next;
    part('.tf-sample').innerHTML=sample(model,cell,hand);
    if(!details.open)return;
    const choices=cell.hands.filter(h=>h.a.key===hand.a.key);
    part('.tf-hands>div').innerHTML=matrix(cell,hand.a.key)+`<div><div class="turn-combos">${choices.map(h=>
      `<button type="button" data-flow-combo="${h.a.combo}" aria-pressed="${hand===h}">${cards(h.a.combo)}</button>`).join('')}</div>
      <button type="button" data-show-sample>看這手的勝率與行動 ↑</button></div>`;
  }
  function show(next){
    cell=next;
    part('.tf-map').innerHTML=diagram(model,cell);
    details.querySelector('summary').textContent='展開這條線上的 '+cell.hands.length+' 種花色組合';
    showHand(example(cell.hands));
  }
  show(highlight(origins.flatMap(o=>o.cells)));
  details.ontoggle=()=>{if(details.open)showHand(hand)};
  el.onkeydown=e=>{nextCell(e)?.click()};
  el.onclick=e=>{
    const button=e.target.closest('button,path[data-target]');
    if(!button)return;
    const {origin,target,flowHand,flowCombo,showSample}=button.dataset;
    if(showSample!==undefined){
      part('.tf-pick').scrollIntoView({block:'center'});
      part('.tf-sample a').focus({preventScroll:true});
      return;
    }
    if(origin)show(highlight(origins[origin].cells));
    if(target)show(origins[cell.from].cells[target]);
    if(flowHand)showHand(example(cell.hands.filter(h=>h.a.key===flowHand)));
    if(flowCombo)showHand(cell.hands.find(h=>h.a.combo===flowCombo));
    const key=origin?'origin':target?'target':flowHand?'flow-hand':'flow-combo';
    part(`button[data-${key}="${origin||target||flowHand||flowCombo}"]`)?.focus({preventScroll:true});
  };
}

export function enableTurnFlow(panel){
  if(!panel)return;
  panel.addEventListener('toggle',()=>{
    if(!panel.open)return;
    const el=panel.querySelector('div');
    if(el.childElementCount)return;
    const {flowA:a,flowB:b}=panel.dataset;
    withDecisions(el,[a,b],()=>{
      const model=turnFlow(a,b);
      if(model)play(el,model);
      else el.textContent='缺少完整配牌資料，無法逐手對照。';
    },[],'deal');
  });
}
