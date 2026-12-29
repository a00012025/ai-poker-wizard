import {rangeEVPath} from './range-links.js';
import {handCoverage,rangeCoverage} from './range-portions.js';
import {classes,handClass} from '../hand-classes.js';
import {nextCell,rangeMix} from '../hand-matrix.js';
import {boardText,inlineCards,pct,precisePct} from '../notation.js';

function mix(spot,f,format=pct,visual=false){
  const values=f.flatMap((v,i)=>{
    if(!v)return [];
    const {label,ink}=spot.actions[i];
    return [visual?`<span style="--chip:${ink}">${label} <b>${format(v)}</b></span>`:label+' '+format(v)];
  });
  return visual?`<span class="dc-mix">${values.join(' ')}</span>`:values.join('、');
}
const bar=(spot,f)=>`<span class="dc-bar" aria-hidden="true">${f.map((x,i)=>x?
  `<i style="background:${spot.actions[i].ink};flex:${x}"></i>`:'').join('')}</span>`;

function totals(s){
  return `<div class="dc-header"><small>${inlineCards(s.summary)}</small>
    ${bar(s,s.actions.map(a=>a.freq))}
    <div class="dc-legend">${s.actions.map(a=>a.freq?
      `<span style="--chip:${a.ink}">${a.label} <b>${pct(a.freq)}</b></span>`:'').join('')}</div>
    ${s.limited?.shown<.99?`<small class="dc-coverage">${rangeCoverage(s)}</small>`:''}</div>`;
}

function grid(s,hand){
  const colors=s.actions.map(a=>a.ink);
  return classes.map(key=>{
    const f=s.hands[key];
    const i=f?f.indexOf(Math.max(...f)):-1;
    const missing=i===-1;
    const info=missing?'未收錄或未到達':(s.approx?.includes(key)?'約 ':'')+mix(s,f);
    const flags=missing?'class="ev-missing"':`style="--ink:${colors[i]}"${s.actions[i].fold?' data-fold':''}`;
    return `<button type="button" data-hand="${key}" ${flags} aria-label="${key}　${info}" title="${key}　${info}"
       aria-pressed="${hand===key}" tabindex="${hand===key?0:-1}">${key}${rangeMix(f,colors)}</button>`;
  }).join('');
}

function detail(model,index,hand){
  const rows=model.spots.map((s,i)=>{
    const f=s.hands[hand];
    const format=s.approx?.includes(hand)?v=>'約'+precisePct(v):precisePct;
    const value=f?mix(s,f,format,true):'未收錄或未到達';
    return `<div class="dc-row"${i===index?' data-current':''}>
      <span>${inlineCards(s.label)}</span><div>${f?bar(s,f):''}${value}</div></div>`;
  });
  const active=model.spots[index];
  const note=hand===active.example?'這張圖沒有列出 '+model.hand+'，先看 '+hand:
    model.spots.length===1?'點選牌格查看頻率':'點選牌格比較同一手牌';
  const path=rangeEVPath(active,hand);
  const link=path?`<a href="${path}" target="_blank" rel="noopener"
    aria-label="另開 ${active.label}，${active.actor} 拿 ${hand} 的行動 EV">看 ${active.actor} 的 EV ↗</a>`:'';
  return `<div class="dc-status"><b>${hand}</b> <span>${note}</span>${link}</div>${rows.join('')}`;
}

const bucket=(q)=>Math.min(9,Math.floor(q*10));
const interval=i=>i*10+'–'+(i+1)*10+'%';
function bandTotals(players,i){
  return `<b>equity ${interval(i)}</b>${players.map(p=>`<span>${p.pos}　${pct(p.bands[i])}</span>`).join('')}`;
}

// Aligned bars keep the scale constant between seats and across boards.
// Selecting a column locates the physical suits inside a hand class.
function profile(model,index){
  const {players}=model.spots[index];
  if(!players)return '';
  const max=Math.max(...model.spots.flatMap(s=>s.players?.flatMap(p=>p.bands)??[]));
  const keys=players.map(p=>`<b>${p.pos} <span>${pct(p.equity)}</span></b>`).join('');
  const bars=players[0].bands.map((_,i)=>
    `<button type="button" data-bucket="${i}" aria-pressed="false" aria-label="權益 ${interval(i)} ${players.map(p=>p.pos+' '+pct(p.bands[i])).join('，')}">
       ${players.map(p=>`<i style="height:${100*p.bands[i]/max}%"></i>`).join('')}</button>`
  ).join('');
  return `<div class="dc-eq-head"><span>雙方平均 equity</span>${keys}</div>
    <div class="dc-hist">${bars}</div><div class="dc-axis"><span>0%</span><span>50%</span><span>100%</span></div>
    <div class="dc-distribution" aria-live="polite">點選直條，在範圍圖找出落在這段 equity 的牌。</div>`;
}

// Compare a single action down the column. A default with meaningful
// variation makes a suit effect visible without changing the selected hand.
function suits(s,hand,requested){
  if(!s.combos)return '';
  const coverage=handCoverage(s,hand);
  const warning=coverage?'<small class="dc-coverage">'+coverage+'</small>':'';
  if(!s.hands[hand])return warning;
  const portions=[];
  const combos=s.combos.filter(([c],i)=>{
    if(handClass(c)!==hand)return false;
    if(s.portions)portions.push(s.portions[i]);
    return true;
  });
  if(!combos.length)return warning;
  const scores=s.actions.map((a,i)=>{
    const values=combos.map(c=>c[i+2]);
    return {i,...a,score:Math.max(...values)-Math.min(...values),top:Math.max(...values)};
  });
  const relevant=scores.filter(a=>a.top>0);
  const selected=relevant.find(a=>a.i===requested)??relevant.reduce((a,b)=>
    a.score===b.score?a.top>b.top?a:b:a.score>b.score?a:b);
  const options=relevant.map(a=>'<option value="'+a.i+'" '+(a===selected?'selected':'')+'>'+a.label+'</option>');
  const heading='<div class="dc-suit-title"><span>底牌</span>'+(s.portions?'<span>占比</span>':'')+'<span>equity</span>'+
    '<label>'+(s.portions?'':'比較')+'<select data-compare-action aria-label="按花色比較行動頻率">'+options.join('')+'</select></label></div>';
  const rows=combos.map(([c,q,...raw],i)=>{
    const f=raw.map(v=>v/100000),v=f[selected.i];
    return '<button type="button" data-combo="'+c+'" data-band="'+bucket(q)+'" aria-pressed="false" title="'+mix(s,f,precisePct)+'">'+
      '<span>'+inlineCards(boardText(c))+'</span>'+(s.portions?'<span class="dc-portion">'+portions[i]+'</span>':'')+
      '<b>'+precisePct(q)+'</b>'+
      '<span class="dc-gauge"><i style="width:'+(100*v)+'%;background:'+selected.ink+'"></i></span>'+
      '<span>'+pct(v)+'</span></button>';
  });
  const explanation=s.portions?hand+'　'+selected.label+' '+precisePct(s.hands[hand][selected.i])+
    '。各組按占比加權。點底牌看其他行動。':'選底牌查看其他動作的頻率。';
  return warning+'<div class="dc-suits"'+(s.portions?' data-portions':'')+'>'+heading+rows.join('')+'</div>'+
    '<div class="dc-suit-result" aria-live="polite">'+explanation+'</div>';
}

export function rangeFigure(model){
  const {spots,index,hand,label}=model;
  const s=spots[index];
  const choices=spots.length===1?'':`<div class="dc-filters" role="group" aria-label="比較情境">${spots.map((v,i)=>
    `<button type="button" data-spot="${i}" aria-pressed="${i===index}">${inlineCards(v.label)}</button>`).join('')}</div>`;
  const clipped=spots.find(a=>a.limited?.shown>=.99);
  const tip=[clipped?'權重低於 '+clipped.limited.min+' 組的花色不列入牌格。':'',spots.some(a=>a.approx?.length)?'標示「約」的牌以 5% 為一格。':'',
    spots.some(a=>Object.keys(a.hands).length<169)?'斜線格未收錄或未到達。':''].join('');
  return `<figure class="decision-range" data-decision-range><figcaption>${inlineCards(label)}</figcaption>
    ${choices}
    <div class="dc-context">${spots.map((v,i)=>`<div aria-hidden="${i!==index}">${totals(v)}</div>`).join('')}</div>
    ${model.mark?`<div class="dc-filters"><button type="button" data-dc-mark aria-pressed="false">${model.mark.label}（${model.mark.keys.length} 種）</button></div>`:''}
    <div class="dc-profile">${profile(model,index)}</div>
    <div class="hand-matrix range-actions" role="group" aria-label="${label} · 13×13">${grid(s,hand)}</div>
    <div class="dc-details" aria-live="polite">${detail(model,index,hand)}</div>
    <div class="dc-breakdown">${suits(s,hand)}</div>${tip?'<small>'+tip+'</small>':''}
    </figure>`;
}

function enableRange(el,model){
  const {spots}=model;
  let {index,hand}=model;
  let pinned=false;
  const matrix=el.querySelector('.hand-matrix');
  const display=el.querySelector('.dc-profile');
  const breakdown=el.querySelector('.dc-breakdown');
  const mark=el.querySelector('[data-dc-mark]');
  function dim(active,kept){
    for(const b of matrix.children)b.classList.toggle('dc-muted',active&&!kept.has(b.dataset.hand));
  }
  function highlight(){
    dim(mark.getAttribute('aria-pressed')==='true',new Set(model.mark.keys));
  }
  function focusBand(i){
    const s=spots[index];
    display.querySelectorAll('[data-bucket]').forEach((b,j)=>b.setAttribute('aria-pressed',j===i));
    display.querySelector('.dc-distribution').innerHTML=i>=0?bandTotals(s.players,i):'點選直條，在範圍圖找出落在這段 equity 的牌。';
    const kept=new Set(s.combos.filter(([,q])=>bucket(q)===i).map(([c])=>handClass(c)));
    dim(i>=0,kept);
    for(const row of breakdown.querySelectorAll('[data-band]'))row.classList.toggle('dc-muted',i>=0&&+row.dataset.band!==i);
  }
  function showDetails(requested){
    el.querySelector('.dc-details').innerHTML=detail(model,index,hand);
    breakdown.innerHTML=suits(spots[index],hand,requested);
    const active=display.querySelector('[aria-pressed=true]');
    if(active)focusBand(+active.dataset.bucket);
  }
  function select(button){
    const old=matrix.children[classes.indexOf(hand)];
    old.tabIndex=-1;
    old.setAttribute('aria-pressed',false);
    button.setAttribute('aria-pressed',true);
    button.tabIndex=0;
    hand=button.dataset.hand;
    pinned=true;
    showDetails();
  }
  breakdown.addEventListener('change',e=>{
    if(!e.target.hasAttribute('data-compare-action'))return;
    showDetails(+e.target.value);
    breakdown.querySelector('select').focus({preventScroll:true});
  });
  el.addEventListener('click',e=>{
    const button=e.target.closest('button');
    if(!button)return;
    const d=button.dataset;
    if(button===mark){
      mark.setAttribute('aria-pressed',mark.getAttribute('aria-pressed')!=='true');
      highlight();
    }
    if(d.hand)select(button);
    if(d.combo){
      const spot=spots[index];
      const details=spot.combos.find(row=>row[0]===d.combo).slice(2).map(n=>n/100000);
      breakdown.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b===button));
      breakdown.querySelector('.dc-suit-result').innerHTML=inlineCards(boardText(d.combo))+'　'+mix(spot,details,precisePct,true);
    }
    if(d.bucket!==undefined)focusBand(button.getAttribute('aria-pressed')==='true'?-1:+d.bucket);
    if(d.spot!==undefined){
      index=+d.spot;
      if(!pinned)hand=spots[index].example??model.hand;
      el.querySelectorAll('[data-spot]').forEach((b,i)=>b.setAttribute('aria-pressed',i===index));
      el.querySelectorAll('.dc-context>div').forEach((d,i)=>d.setAttribute('aria-hidden',i!==index));
      display.innerHTML=profile(model,index);
      matrix.innerHTML=grid(spots[index],hand);
      if(mark)highlight();
      showDetails();
    }
  });
  matrix.addEventListener('keydown',e=>{
    const target=nextCell(e);
    if(target){select(target);target.focus({preventScroll:true})}
  });
}

export function enableDecisionRanges(view,models){
  const figures=view.querySelectorAll('[data-decision-range]');
  figures.forEach((el,i)=>enableRange(el,models[i]));
}
