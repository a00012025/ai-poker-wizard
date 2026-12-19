import {explore} from './pressure.js';
import {renderSpectrum} from './spectrum.js';
import nodes from './data.js';
import {focusHand} from './learning.js';
import {matchups} from './matchups.js';
import {experiments,experiment} from './experiments.js';
import {renderFlops} from './flops.js';
import {renderEvidence} from './evidence.js';
import {share} from './share.js';
import {chapters,core,pad} from './curriculum.js';
import {articleLink,icon} from './navigation.js';
import {topicURL} from './browse.js';
import {table,tableMarkup} from './table.js';
import {openingExample,openingMap,enableOpening} from './opening.js';
import {figure,enableTrends} from './figures.js';

function passage(l){
  return l.sections.map(({title,paragraphs,chart},i)=>
    `<section class="passage"><h2>${title}</h2>
      ${paragraphs.map((p,j)=>`<p>${p}</p>${chart&&j===(chart.after??0)?figure(l,chart):''}${l.topic==='rfi'&&i===1&&j===0?openingMap(l):''}`).join('')}
      ${experiments[l.id]&&i===0?'<div class="lab"></div>':''}</section>`
  ).join('');
}

function sidebar(l,{chapter}){
  const items=chapter.list;
  const start=items.length>7?Math.max(0,Math.min(items.length-5,items.indexOf(l)-2)):0;
  const nearby=items.length>7?items.slice(start,start+5):items;
  const parent=l.topic?'#chapter/'+(chapters.indexOf(chapter)+1):l.source?'#advanced':topicURL(chapter);
  const back=`<a href="${parent}" class="back">${icon('order',18)} ${l.topic?'第 '+(chapters.indexOf(chapter)+1)+' 章　':''}${l.source?'進階專題':chapter.name}${!l.source&&items.length>7?' · 共 '+items.length+' 篇':''}</a>`;
  const list=l.source?'':`<ol>${nearby.map((a,i)=>{
    const no=pad(l.topic?core.indexOf(a)+1:start+i+1);
    const text=`<span>${no}</span>${a.title}`;
    return `<li>${l===a?`<span aria-current="page">${text}</span>`:articleLink(a,text,'chapter-link')}</li>`;
  }).join('')}</ol>`;
  return `<aside class="lesson-nav">${back}${list}</aside>`;
}

function onward(l,{previous,next,chapter,related}){
  const back=l.topic?'#chapter/'+(chapters.indexOf(chapter)+1):l.source?'#advanced':topicURL(chapter);
  return `<section class="onward">
    ${next?articleLink(next,`<span><small>${l.topic?'下一課':'下一篇'}</small>${next.title}</span>${icon('forward',22)}`,'next-read'):
      `<a href="#advanced" class="next-read">${l.topic?'學完基礎，探索進階專題':'回到進階專題'} ${icon('forward',22)}</a>`}
    <div class="return-row">${previous&&!l.source?articleLink(previous,'回到上一'+(l.topic?'課':'篇'),'back'):''}
      <a href="${back}" class="back">${l.topic?'本章目錄':'返回目錄'}</a></div>
    ${related.length?`<details><summary>延伸閱讀</summary>${related.map(a=>articleLink(a,a.title,'see-also')).join('')}</details>`:''}
  </section>`;
}

function references(l){
  const tools=[];
  if(l.nodeIds)tools.push(['hands','逐手比較範圍與 EV']);
  if(l.spectrum)tools.push(['equity','看不同花色的權益分布']);
  if(l.matchup||l.family)tools.push(['report','對照完整翻牌報表']);
  if(l.pressurePreset)tools.push(['pressure','比較各位置的獎金壓力']);
  if(!tools.length)return '';
  return `<section id="data">${tools.map(([id,name])=>`<details class="support" data-material="${id}"><summary>${icon('labs',18)}${name}${icon('down',18)}</summary><div></div></details>`).join('')}</section>`;
}
function renderReference(el,type,l){
  if(type==='hands')renderEvidence(el,l.nodeIds,focusHand(l,nodes[l.nodeIds[0]].hands));
  if(type==='equity')renderSpectrum(el,l.spectrum,l.focus);
  if(type==='pressure')explore(el,false,l.pressurePreset);
  if(type==='report'){
    if(l.matchup)matchups(el,l.matchup);
    else renderFlops(el,l.family);
  }
}

export function readingPage(l,context){
  const {number}=context;
  return `<article class="reader">
    ${sidebar(l,context)}
    <div class="reading-column">
      <div class="reading-title">
        <div class="reading-index">${l.topic?'第 '+number+' 課　／　共 '+core.length+' 課':l.source?'歷史復盤':'進階專題'}</div>
        <h1>${l.title}</h1>
        <p>${l.intro}</p>
      </div>
      ${l.nodeIds?.length?'<div class="example-table">'+tableMarkup(l.nodeIds.map(id=>nodes[id]),openingExample(l))+'</div>':''}
      <section class="lead-in"><h2>${l.question}</h2><p>${l.feedback}</p></section>
      ${passage(l)}
      <section class="transfer"><h2>${l.transfer}</h2><p>${l.resolution}</p></section>
      <section class="takeaway"><h2>帶回牌桌</h2><p>${l.rule}</p></section>
      <div class="lesson-origin">
        ${l.source?`<a href="${l.source}" target="_blank" rel="noreferrer">查看 Threads 原文</a>`:
          '資料來自 GTO Wizard。圖表呈現指定解，策略原因是根據數據的推論。'}
        ${share('lesson/'+l.id)}
      </div>
    </div>
    ${references(l)}
    ${onward(l,context)}
  </article>`;
}

export function readLesson(el,l,context){
  el.innerHTML=readingPage(l,context);
  enableTrends(el);
  if(l.nodeIds?.length){
    const opening=openingExample(l);
    const show=table(el.querySelector('.example-table'),l.nodeIds.map(id=>nodes[id]),opening);
    if(opening)enableOpening(el,l,opening,show);
  }
  if(experiments[l.id])experiment(el.querySelector('.lab'),l.id);
  el.querySelectorAll('[data-material]').forEach(panel=>{
    panel.ontoggle=()=>{
      if(!panel.open||panel.querySelector('div').childElementCount)return;
      renderReference(panel.querySelector('div'),panel.dataset.material,l);
    };
  });
}
