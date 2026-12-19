import catalogue from './solutions.json' with {type:'json'};
import nodes from './data.js';
import {actionShares,lineKey,lineName} from './strategy-panel.js';
import {actionColors} from './action-colors.js';
import {selectControl,seats} from './pair-grid.js';
import {events,historyText} from './notation.js';
import {matrixCells,approximate,pct,actionLabel,renderEvidence} from './evidence.js';
import {share} from './share.js';

const base='https://ai-poker-wizard.app/study/';
const defaultSpot={id:'k11969-BTN',metric:'enter'};
export const bountyPath=({id,hand,metric})=>['bounty',id,hand||'all',metric].join('/');
const hands=Object.fromEntries(matrixCells(nodes[defaultSpot.id]).map(c=>[c.name,c.name]));
const labels={enter:'進池',raise:'非全下加注',jam:'全下',call:'跟注',fold:'棄牌'};
const formats={regular:'一般賽',knockout:'PKO'};
const types={ASYMMETRIC_NEAR:'非等碼 · 碼量相近',ASYMMETRIC_FAR:'非等碼 · 碼量分散'};
const unit=n=>n.field+' 人賽 · '+(n.left===n.field?'開賽':n.left===8?'決賽桌 8 人':'剩 '+n.left+' 人');
const exact=(n,type=n.gametype)=>type+'/'+n.stacks+'/'+n.line[0]+'/'+n.actor;

// A category (e.g. BTN facing a non-all-in 3bet) determines the timeline.
// Only an identical action history qualifies for the control in a given row.
function catalogueIndex(){
  const groups=new Map(),regular=new Map(),byId=new Map();
  for(const [id,n] of Object.entries(nodes)){
    if(!n.board&&n.mode==='ICM')regular.set(exact(n),id);
  }
  for(const {gametype,mode,field,remaining:left,solutions} of catalogue){
    if(mode!=='PKO')continue;
    for(const {shape,stacks} of solutions){
      const key=field+'/'+stacks;
      const name=field+' 人賽 · '+(types[shape]||'等碼 '+stacks[0]+'bb');
      if(!groups.has(key))groups.set(key,{name,slots:new Map(),lines:new Set()});
      const group=groups.get(key);
      group.slots.set(gametype,{field,left,lines:new Map()});
    }
  }
  for(const [id,n] of Object.entries(nodes)){
    if(n.mode!=='PKO'||n.board)continue;
    const line=lineKey(n);
    if(!line)continue;
    const group=groups.get((n.gametype.includes('8m200PT')?200:1000)+'/'+n.stacks);
    const slot=group.slots.get(n.gametype);
    const pair=regular.get(exact(n,n.gametype.replace('ICMPKO','ICM')));
    const record={id,line,pair,left:slot.left,group};
    slot.lines.set(line,record);
    group.lines.add(line);
    byId.set(id,record);
  }
  const choices=[...groups.values()].filter(g=>g.lines.size);
  for(const g of choices){
    g.slots=[...g.slots.values()].filter(t=>t.lines.size)
      .sort((a,b)=>b.left-a.left);
    g.lines=[...g.lines].sort((a,b)=>a.includes('-')-b.includes('-')||
      seats.indexOf(a.split('-')[1]||a)-seats.indexOf(b.split('-')[1]||b));
  }
  return {choices:choices.sort((a,b)=>b.slots.length-a.slots.length),byId};
}
let cache;
const index=()=>cache??=catalogueIndex();
const kind=a=>a.code==='F'?'fold':a.code==='C'||a.code==='X'?'call':a.jam?'jam':'raise';
function metrics(line){
  if(line.endsWith('-jam'))return {call:labels.call,fold:labels.fold};
  const opening=!line.includes('-');
  const call=line==='SB'?'補盲':line==='BB-limp'?'過牌':'跟注';
  const result={...labels,call};
  if(!opening)delete result.enter;
  if(opening&&line!=='SB')delete result.call;
  if(line==='BB-limp')delete result.fold;
  return result;
}

function sample(id,hand,metric){
  if(!id)return null;
  const n=nodes[id],parts=actionShares(n,hand);
  const available=metric==='enter'||n.actions.some(a=>kind(a)===metric);
  const approx=!!hand&&!!parts&&!n.hands[hand];
  const value=!parts||!available?null:metric==='enter'?1-parts.fold:Math.min(1,parts[metric]);
  const label=value==null?(available?'無樣本':'無此行動'):(approx?'約 ':'')+pct(value);
  return {id,n,parts,value,approx,label};
}

export function bountyView(parts){
  if(parts.length!==4||parts[0]!=='bounty')return null;
  const [,id,key,metric]=parts,record=index().byId.get(id);
  if(!record||!Object.hasOwn(metrics(record.line),metric)||key!=='all'&&!Object.hasOwn(hands,key))return null;
  const hand=key==='all'?'':key;
  const {group,line}=record;
  const series=group.slots.map(({field,left,lines})=>{
    const r=lines.get(line);
    return {field,left,knockout:sample(r?.id,hand,metric),regular:sample(r?.pair,hand,metric)};
  });
  const current=series.find(row=>row.knockout?.id===id);
  return {line,id,group,metric,hand,series,current,action:metrics(line)[metric],n:nodes[id]};
}

const reminder='每組對照都固定賽事人數、剩餘人數、八家起始碼量和已發生的下注尺寸。兩邊走到這裡的範圍、可選尺寸和場外籌碼可能不同，差距不能全歸因於賞金。';
const notes='跟全下歸入跟注。「約」代表手牌頻率以 5 個百分點為一格估算。缺少同一路線、手牌未到達或解中無此行動時留空。EV 只在各自的決策內比較。';
const diff=(a,b)=>Math.abs(a-b)*100;
function observation({current,hand,action,metric,n}){
  const {knockout:k,regular:r}=current;
  const who=n.actor+(hand?' 拿 '+hand:'');
  if(!r)return '一般賽未收錄相同尺寸的行動線，這裡只列出 PKO 的策略。';
  if(!k.parts||!r.parts)return '這手牌在其中一邊沒有到達這裡的樣本。先回到前一步，看看它是否已經換了打法。';
  if(k.value==null||r.value==null)return '至少一邊沒有提供這個行動。可以從下方的尺寸分配，查看這個解允許哪些選擇。';
  const gap=diff(k.value,r.value);
  if(gap===100&&hand&&!k.approx&&!r.approx){
    const usual=s=>s.parts.fold===1?'蓋牌':s.parts.call===1?(n.actor==='SB'&&!n.line[0].includes('R')?'補盲':n.line[0].includes('R')?'跟注':'過牌'):s.parts.jam===1?'全下':s.parts.raise===1?'加注':'混合多種打法';
    const last=events(n).filter(e=>e.jam).at(-1);
    const note=last&&n.stacks[seats.indexOf(last.seat)]>n.depth&&metric==='call'?
      '即使贏了，'+n.actor+' 也無法淘汰 '+last.seat+'。可以先往前看，對手全下的範圍改變了哪些牌。':'';
    return who+'，在一般賽會'+usual(r)+'，換成 PKO 就會'+usual(k)+'。'+note;
  }
  const delta=gap<.05?'兩者相差不到 0.05 個百分點':'PKO 比一般賽'+(k.value>r.value?'高':'低')+'約 '+Number(gap.toFixed(1))+' 個百分點';
  const main=who+' 的'+action+'頻率，'+delta+'。';
  const shifts=Object.keys(k.parts).filter(key=>key!==metric&&!(metric==='enter'&&key==='fold'))
    .map(key=>[key,k.parts[key]-r.parts[key]]).sort((a,b)=>Math.abs(b[1])-Math.abs(a[1]));
  const [key,x]=shifts[0];
  if(Math.abs(x)<.01||k.n.actions.length<3&&r.n.actions.length<3)return main;
  const label=metrics(lineKey(n))[key]||labels[key];
  return main+'把其他行動拆開看，變化最大的是'+label+'，從一般賽的 '+pct(r.parts[key])+' 變成 PKO 的 '+pct(k.parts[key])+'。';
}

function amounts(s,hand){
  if(!s?.parts)return [];
  const {n}=s;
  const freq=hand&&(n.hands[hand]?.freq||approximate(n,hand));
  return n.actions.map((a,i)=>({
    name:actionLabel(a,n),key:kind(a),mix:hand?freq[i]:a.freq,ev:n.hands[hand]?.ev[i]
  }));
}
const summary=v=>v.n.actor+' '+v.n.depth+'bb · '+(v.hand||'全範圍')+' · '+v.action;
const stacks=v=>seats.map((seat,i)=>seat+' '+v.n.stacks[i]+'bb').join('、');
const caption=(row,fmt)=>row[fmt]?.label||'—';
const fixed=v=>v.n.line[0].includes('R')?'每個階段取對應的行動類型。換階段時，請先確認前面的加注尺寸。':'';

export function bountyText(parts){
  const v=bountyView(parts);
  if(!v)return null;
  const {current,series,hand}=v;
  const doc=['# PKO 和一般賽的翻前範圍 · '+summary(v),unit(current),stacks(v),historyText(v.n),
    observation(v),'## 各個階段的'+v.action+'頻率',fixed(v),
    ...series.map(r=>'- '+unit(r)+'　一般賽 '+caption(r,'regular')+'　PKO '+caption(r,'knockout')+(r.knockout?'　'+historyText(r.knockout.n):''))];
  for(const [key,title] of Object.entries(formats)){
    const s=current[key];
    if(!s)continue;
    doc.push('## '+title+' · '+(hand||'全範圍')+(s.approx?'（近似）':''),
      ...amounts(s,hand).map(a=>'- '+a.name+'　'+pct(a.mix)+(a.ev==null?'':'　EV '+a.ev+' '+s.n.unit)),
      '[查看完整決策]('+base+'spot/'+s.id+(hand?'/'+hand:'')+'.md)');
  }
  doc.push(reminder,notes,'[互動圖表]('+base+bountyPath(v)+')');
  return doc.filter(Boolean).join('\n\n');
}

function race(v){
  if(v.series.length<2)return '';
  const {series,current}=v;
  const high=Math.max(0,...series.flatMap(r=>[r.regular?.value||0,r.knockout?.value||0]));
  const cap=Math.max(.1,Math.ceil(high*10)/10);
  const level=value=>100*(1-value/cap);
  const line=key=>series.map((r,i)=>{
    const val=r[key]?.value;
    if(val==null)return '';
    const move=series[i-1]?.[key]?.value==null?'M':'L';
    return move+(i+.5)*100/series.length+' '+level(val);
  }).join(' ');
  const dot=(r,key)=>r[key]?.value==null?'':`<i class="${key}" style="top:${level(r[key].value)}%"></i>`;
  return `<div class="ko-timeline">
    <div class="ko-head">剩餘人數<span class="regular">一般賽</span><span class="knockout">PKO</span></div>
    <div class="ko-plot"><small>${pct(cap)}</small><small>0%</small>
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        <path class="regular" d="${line('regular')}"/><path class="knockout" d="${line('knockout')}"/>
      </svg>
      ${series.map(r=>{
        const label=unit(r)+'，一般賽 '+caption(r,'regular')+'，PKO '+caption(r,'knockout');
        return `<button data-ko-stage="${r.knockout?.id||''}" ${r.knockout?'':'disabled'} aria-label="${label}" title="${label}" aria-pressed="${r===current}">
          ${dot(r,'regular')}${dot(r,'knockout')}<b>${r.left}</b></button>`;
      }).join('')}
    </div>
    <small>點人數換階段。每格是一組解，斷線處缺少同條件的數值。${fixed(v)}</small>
  </div>`;
}

function split(v,key){
  const sample=v.current[key];
  const amountsHere=amounts(sample,v.hand);
  return `<section class="ko-half ${key}">
    <div><b>${formats[key]}</b><strong>${caption(v.current,key)}</strong></div>
    ${amountsHere.length?`<div class="ko-distribution" aria-hidden="true">${amountsHere.map(a=>`<i style="background:${actionColors[a.key]};flex:${a.mix}"></i>`).join('')}</div>
    ${amountsHere.map(a=>`<p><i style="background:${actionColors[a.key]}"></i>${a.name}<b>${pct(a.mix)}</b></p>`).join('')}`:
      `<p>${sample?'這手牌沒有到達這裡的樣本。':'沒有同尺寸的對照解。'}</p>`}
    ${sample?.approx?'<small>這手的頻率為近似值。</small>':''}
  </section>`;
}

function settings(v){
  const state={...v,group:index().choices.indexOf(v.group)};
  const choices=Object.fromEntries(index().choices.map((g,i)=>[i,g.name]));
  const lines=Object.fromEntries(v.group.lines.map(k=>[k,lineName(k)]));
  return `<div class="ko-filters filters controls">
    ${selectControl(state,'group','賽事與籌碼',choices)}
    ${selectControl(state,'line','輪到誰做什麼決定',lines)}
    ${selectControl(state,'hand','手牌',{'':'全範圍',...hands})}
    ${selectControl(state,'metric','比較行動',metrics(v.line))}
  </div>`;
}

// Follow a specific confrontation across distributions. A different field or
// missing phase must always leave the new stage visible to the reader.
function switchSpot(v,key,value){
  if(key==='stage')return {...v,id:value};
  if(key==='hand'||key==='metric')return {...v,[key]:value};
  const group=key==='group'?index().choices[+value]:v.group;
  const line=key==='line'?value:group.lines.includes(v.line)?v.line:group.lines.includes('BTN')?'BTN':group.lines[0];
  const choices=group.slots.flatMap(t=>t.lines.has(line)?[t.lines.get(line)]:[]);
  const selected=choices.find(t=>t.left===v.current.left)||choices.find(t=>t.left===152)||choices[0];
  const actions=metrics(line);
  const metric=Object.hasOwn(actions,v.metric)?v.metric:line.endsWith('-jam')?'call':'raise';
  return {...v,id:selected.id,metric};
}

export function bountyLab(el,parts){
  let v=bountyView(parts?.length>1?parts:bountyPath(defaultSpot).split('/'));
  function draw(){
    const {current,hand,n}=v;
    const open=el.querySelector('details')?.open;
    const data=[current.knockout,current.regular].filter(Boolean);
    el.innerHTML=`<section class="ko-lab atlas">
      <div class="eyebrow">翻前對照　／　ICM 與 PKO</div>
      <h1>加上賞金，<span>哪些牌換了打法？</span></h1>
      ${settings(v)}
      ${share(bountyPath(v))}
      <div class="ko-seats">${seats.map((seat,i)=>`<span class="${seat===n.actor?'ko-actor':''}">${seat}<b>${n.stacks[i]}bb</b></span>`).join('')}</div>
      <div class="ko-result" aria-live="polite">
        <div class="eyebrow">${unit(current)}　／　${historyText(n)}</div>
        <h2>${summary(v)}</h2>
        <p>${observation(v)}</p>
      </div>
      <div class="ko-grid">
        ${race(v)}
        <div class="ko-split">${split(v,'regular')}${split(v,'knockout')}</div>
      </div>
      <details><summary>逐手比較範圍與 EV</summary><div></div></details>
      <div class="ko-foot"><p>${reminder}</p><p>${notes}</p></div>
    </section>`;
    const panel=el.querySelector('details');
    panel.ontoggle=()=>{
      const body=panel.querySelector('div');
      if(panel.open&&!body.childElementCount)renderEvidence(body,data.map(s=>s.id),hand);
    };
    panel.open=!!open;
  }
  function change(key,value){
    v=bountyView(bountyPath(switchSpot(v,key,value)).split('/'));
    draw();
    el.querySelector(key==='stage'?'[data-ko-stage][aria-pressed=true]':`.ko-filters [data-filter="${key}"]`)?.focus({preventScroll:true});
  }
  el.onchange=e=>{
    if(e.target.closest('.ko-filters'))change(e.target.dataset.filter,e.target.value);
  };
  el.onclick=e=>{
    const button=e.target.closest('[data-ko-stage]');
    if(button?.dataset.koStage)change('stage',button.dataset.koStage);
  };
  draw();
}
