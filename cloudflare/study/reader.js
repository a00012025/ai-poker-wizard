import {explore} from './pressure.js';
import {renderSpectrum} from "./spectrum.js";
import nodes from './data.js';
import {focusHand} from './learning.js';
import {matchups} from "./matchups.js";
import {experiments,experiment} from './experiments.js';
import {renderFlops} from './flops.js';
import {renderEvidence} from './evidence.js';

function bars({label,unit,rows}){
  const min=Math.min(0,...rows.map(r=>r[1]));
  const max=Math.max(unit==='%'?100:0,...rows.map(r=>r[1]));
  const scale=100/(max-min||1);
  return `<figure class="chart"><figcaption>${label}</figcaption>${rows.map(([name,x])=>
    `<div><span>${name}</span><span class="track"><i style="left:${-min*scale}%"></i>
    <b style="left:${(Math.min(x,0)-min)*scale}%;width:${Math.abs(x)*scale}%;background:var(--${x<0?'coral':'mint'})"></b></span>
    <strong>${x>0&&min<0?'+':''}${+x.toFixed(4)}${unit}</strong></div>`).join('')}</figure>`;
}


function checkpoint(el,lesson){
  el.innerHTML=`<div class="eyebrow">再換一個條件</div><h3>${lesson.transfer}</h3>

    <button class="secondary">想好了，對照思路 ↓</button><p hidden></p>`;
  const button=el.querySelector('button');

  button.onclick=()=>{
    const text=el.querySelector('p');
    text.textContent=lesson.resolution;
    text.hidden=false;
    button.remove();
  };
}

function material(lesson){
  return lesson.sections.map(({title,paragraphs,chart},i)=>
    `<section class="passage"><div class="eyebrow">0${i+1}</div><h2>${title}</h2>
      ${paragraphs.map(p=>`<p>${p}</p>`).join('')}${chart?bars(chart):''}
      ${experiments[lesson.id]&&i===0?'<div class="lab"></div>':''}</section>`
  ).join('');
}

import {share} from './share.js';
function explain(el,l,{next},choice){
  const correct = choice===l.answer;
  el.innerHTML=`<div class="narrow"><section class="reaction">
    <div class="eyebrow">${choice===undefined?'推導起點':correct?'判斷一致':'再檢查一下'}　/　${l.options[l.answer]}</div>
    <p>${l.feedback}</p>
    ${(l.nodeIds||l.family||l.matchup||l.spectrum||l.pressurePreset)?'<a href="#data" id="skip">先對照 solver 數據 ↓</a>':''}</section>
    ${material(l)}</div>
    ${(l.nodeIds||l.family||l.matchup||l.spectrum||l.pressurePreset)?'<div id="data"></div>':''}
    <div class="narrow"><div class="lab transfer"></div>
    <section class="takeaway"><div class="eyebrow">帶回實戰</div><h3>${l.rule}</h3></section>
    ${l.tags.some(t=>t==='ICM'||t==='PKO')?'<a href="#payout">固定同一手牌，比較六組賽制 →</a>':''}
    <div class="line onward">${l.family?'<a href="#families">← 翻牌家族</a>':'<a href="#path">← 課程地圖</a>'}
    ${next?`<a href="#${next.id}">下一篇　${next.title} →</a>`:'<a href="#flops">比較翻牌報表 →</a>'}</div></div>`;
  if(experiments[l.id])experiment(el.querySelector(".lab"),l.id);
  if(l.nodeIds||l.family||l.matchup||l.spectrum||l.pressurePreset){
    if(l.pressurePreset) explore(el.querySelector("#data"),false,l.pressurePreset);
    else if(l.matchup) matchups(el.querySelector("#data"),l.matchup);
    else if(l.family) {
      const report=document.createElement('div');
      el.querySelector('#data').append(report);
      renderFlops(report,l.family);
    }
    if(l.nodeIds){
      const panel=document.createElement('div');
      el.querySelector('#data').append(panel);
      renderEvidence(panel,l.nodeIds,focusHand(l,nodes[l.nodeIds[0]]?.hands||{}));
    }
    if(l.spectrum){
      const chart=document.createElement("div");
      el.querySelector("#data").prepend(chart);
      renderSpectrum(chart,l.spectrum,l.focus);
      if(l.family)chart.insertAdjacentHTML('afterbegin',`<h2>把 ${l.focus} 放進這一組的其中一張面</h2>
        <p>先看 BB 還沒行動前，兩家各自帶了什麼進來。試著點同一手牌的不同花色，再換一張面追白圈。下方報表可以換位置，比較 BB 過牌後 BTN 怎麼打。</p>`);
    }
    el.querySelector('#skip').onclick=e=>{
      e.preventDefault();
      el.querySelector('#data').scrollIntoView();
    };
  }
  checkpoint(el.querySelector('.transfer'),l);

}

export function readLesson(el,l,context){
  const {number}=context;
  el.innerHTML=`<article class="reader">
    <div class="narrow">
      <div class="line crumb">${l.family?'<a href="#families">← 翻牌家族</a>':'<a href="#path">← 課程地圖</a>'}<span>LESSON　${number}</span></div>
      <div class="eyebrow">${l.tags.join('　·　')}</div>
      <h1>${l.title}</h1><p>${l.intro}</p>
      ${share('lesson/'+l.id)}
      <small>${l.source?`歷史復盤 · 依當時的解與紀錄　<a href="${l.source}" target="_blank" rel="noreferrer">Threads 原文 ↗</a>`:
        l.pressurePreset?"GTO Wizard · 1,000 人賽事 · 雙向風險溢價":l.matchup?"GTO Wizard · 單挑翻牌報表 · 牌面組合加權":l.family?'GTO Wizard · 8 人等碼 · ChipEV · SRP': 'GTO Wizard · '+l.nodeIds.length+' 個教學節點　｜　數據取自指定解，動機是推論'}</small>
      <section class="challenge"><div class="eyebrow">先想一下</div>
        <h2>${l.question}</h2>
        <div class="choices">${l.options.map((o,i)=>`<button aria-pressed="false"><span>${'ABCD'[i]}</span>${o}</button>`).join('')}</div>
        <div class="commit">
          <button class="skip-quiz">直接閱讀全文</button>
          <button class="primary" disabled>看推導 ↓</button></div>
      </section>
    </div>
    <div id="explanation" tabindex="-1"></div></article>`;
  const options=el.querySelectorAll('.choices button');
  const commit=el.querySelector('.commit .primary');
  let choice;
  options.forEach((b,i)=>b.onclick=()=>{
    choice=i;
    options.forEach(btn=>btn.setAttribute('aria-pressed',String(btn===b)));
    commit.disabled=false;
  });
  function reveal(selection,scroll=true){
    const out=el.querySelector('#explanation');
    explain(out,l,context,selection);
    if(selection!==undefined){
      options.forEach(b=>b.disabled=true);
      el.querySelector('.commit').remove();
    }else{
      el.querySelector('.skip-quiz').remove();
      commit.textContent='對照我的選擇 ↓';
    }
    if(scroll){
      out.focus({preventScroll:true});
      out.scrollIntoView({block:'start'});
    }
  }
  commit.onclick=()=>reveal(choice);
  el.querySelector('.skip-quiz').onclick=()=>reveal();
  if(context.direct)reveal(undefined,false);
}
