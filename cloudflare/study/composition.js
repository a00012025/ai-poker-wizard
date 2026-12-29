import {actionColor} from './action-colors.js';
import {actionLabel,approximate,matrixCells} from './evidence.js';
import {frequencyText as pct} from './notation.js';

import {ranks,handFrequency,weightNote,excessWeight,rangeEstimateNote} from './hand-classes.js';
const labels={
  top:'QQ+',
  middle:'77–JJ',
  small:'22–66',
  aceHigh:'ATs+',
  aceMid:'A6s–A9s',
  wheel:'A2s–A5s',
  aceStrongOff:'ATo+',
  aceOff:'A2o–A9o',
  broadSuited:'KQ、KJ、KT、QJ、QT、JT 同花',
  broadOff:'KQ、KJ、KT、QJ、QT、JT 不同花',
  connect:'T9s–32s',
  gap:'J9s–42s 隔一張',
  highSuited:'其餘 K、Q、J high 同花',
  highOff:'K、Q、J 配 9 以下不同花',
  lowSuited:'其餘 T high 以下同花',
  lowOff:'T high 以下不同花'
};

export function familyOf([a,b,s]){
  const i=ranks.indexOf(a),j=ranks.indexOf(b);
  if(i===j)return i<=2?'top':i<=7?'middle':'small';
  if(i===0){
    if(s==='o')return j<=4?'aceStrongOff':'aceOff';
    return j<=4?'aceHigh':j<=8?'aceMid':'wheel';
  }
  if(j<=4)return s==='s'?'broadSuited':'broadOff';
  if(s==='o')return i<=3?'highOff':'lowOff';
  if(j===i+1)return 'connect';
  if(j===i+2)return 'gap';
  return i<=3?'highSuited':'lowSuited';
}

export function compose(n){
  if(n.board||!n.grid||n.mass?.length!==169||excessWeight(n))return null;
  const groups=new Map();
  const actionMass=n.actions.map(()=>0);
  let total=0,approx=false;
  matrixCells(n).forEach(({name},i)=>{
    const hand=n.hands[name],mass=hand?.reach??n.mass[i]/100;
    if(!(mass>0))return;
    const exact=handFrequency(name,hand),freq=exact||approximate(n,name);
    if(!freq)return;
    if(!exact)approx=true;
    const id=familyOf(name);
    if(!groups.has(id))groups.set(id,{id,mass:0,hands:[],actionMass:n.actions.map(()=>0)});
    const group=groups.get(id);
    group.hands.push({name,mass,freq,approx:!exact});
    total+=mass;
    group.mass+=mass;
    freq.forEach((v,index)=>{
      const amount=v*mass;
      actionMass[index]+=amount;
      group.actionMass[index]+=amount;
    });
  });
  return total?{total,actionMass,groups:[...groups.values()],approx}:null;
}

const count=n=>n>0&&n<.005?'＜0.005':+n.toFixed(2);
const cached=new WeakMap();
const bar=x=>`<span style="--width:${100*(x??0)}%">${x==null?'—':pct(x)}</span>`;

function examples(g,i,key){
  const sorted=[...g.hands].sort((a,b)=>b.freq[i]-a.freq[i]);
  const first=sorted[0],last=sorted.at(-1);
  const range=first.freq[i]-last.freq[i];
  const text=range>.0005?
    `從 ${first.name} 換成 ${last.name}，頻率相差 ${(range*100).toFixed(1)}%。`:
    sorted.length===1?'在這個範圍裡，這類牌只有這一手。':'這組各手牌的頻率相近。';
  return `<div class="combo-picks">${sorted.map(h=>
    `<button data-pick="${h.name}" aria-pressed="${h.name===key}">${h.name}　${h.approx?'約 ':''}${pct(h.freq[i])}</button>`).join('')}</div>
    <p>${text}點選手牌可查看行動明細。</p>`;
}

function summary(family,stats,index,action){
  const size=stats.actionMass[index],amount=family.actionMass[index],group=labels[family.id];
  return `<h3>${group} · ${action}</h3>
    <p>這類牌共約 ${count(family.mass)} 組，其中 ${count(amount)} 組會${action}。${size?
      `整個範圍中，共有 ${count(size)} 組會${action}。`:
      '目前的範圍裡沒有牌選這個行動。'}</p>
    <div class="combo-counts">
      <div>這類牌採取該行動的頻率<strong>${pct(amount/family.mass)}</strong></div>
      <div>這類牌占該行動範圍的比例<strong>${size?pct(amount/size):'—'}</strong></div>
    </div>`;
}

function table(stats,family,index){
  const size=stats.actionMass[index];
  const sorted=[...stats.groups].sort((a,b)=>b.actionMass[index]-a.actionMass[index]);
  return `<details class="combo-chart"><summary>比較其他牌型</summary>
    <div class="combo-row"><b>牌型</b><b>組內頻率</b><b>行動占比</b></div>
    ${sorted.map(g=>`<button class="combo-row" data-group="${g.id}" aria-pressed="${g===family}">
      <strong>${labels[g.id]}</strong>${bar(g.actionMass[index]/g.mass)}${bar(size?g.actionMass[index]/size:null)}
    </button>`).join('')}</details>`;
}

export function renderComposition(el,node,key,onPick){
  const stats=compose(node);
  const current=stats?.groups.find(g=>g.hands.some(h=>h.name===key));
  if(!current){el.replaceChildren();return;}
  const previous=cached.get(el);
  let family=current;
  const {freq}=current.hands.find(h=>h.name===key);
  let index=previous?.node===node?previous.index:freq.indexOf(Math.max(...freq));
  function draw(){
    const action=actionLabel(node.actions[index],node);
    el.innerHTML=`<section class="combo-lens">
      <div class="combo-picks">${node.actions.map((a,i)=>`<button data-act="${i}" aria-pressed="${index===i}">
        <i style="--ink:${actionColor(a,node)}"></i>${actionLabel(a,node)}</button>`).join('')}</div>
      ${summary(family,stats,index,action)}
      ${examples(family,index,key)}
      ${table(stats,family,index)}
      <small>${weightNote(node,key)}按到達權重換算，共約 ${count(stats.total)} 組。${stats.approx?rangeEstimateNote:''}</small>
    </section>`;
  }
  el.onclick=e=>{
    const b=e.target.closest('button');
    if(!b)return;
    e.stopPropagation();
    if(b.dataset.pick){onPick(b.dataset.pick);return;}
    if(b.dataset.group)family=stats.groups.find(g=>g.id===b.dataset.group);
    if(b.dataset.act!==undefined){
      index=+b.dataset.act;
      cached.set(el,{node,index});
    }
    draw();
    const active=el.querySelector('[data-act][aria-pressed=true]');
    active.focus({preventScroll:true});
    if(b.dataset.group)el.scrollIntoView({block:'start'});
  };
  draw();
}
