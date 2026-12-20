import {chapters,core,pad} from './content/core/index.js';
import {neighbors,openingTrack} from './catalog.js';
import {illustration} from './illustration.js';
import {articleLink,icon} from './navigation.js';

export function chapterLinks(current){
  return `<ol class="steps">${chapters.map((c,i)=>`<li><a href="#chapter/${i+1}" data-chapter="${i+1}" ${current===i?'aria-current="step"':''}>
    <span class="step-no">${i+1}</span><span>${c.name}<small>${c.subtitle}</small></span>
    ${icon('next',16)}</a></li>`).join('')}</ol>`;
}

export function courseMap(i=0){
  const first=core[0];
  return `<section class="opening">
    <div><h1>從翻前學到轉牌</h1>
      <p>用 ${core.length} 堂課讀懂一手牌。從哪些牌值得開池，到翻牌後兩家的範圍怎麼變。</p>
      ${articleLink(first,`從第 1 課開始 ${icon('forward',21)}`,'primary')}</div>
    ${illustration()}
  </section>
  <div id="path" class="course-layout">
    <aside><h2>學習順序</h2>${chapterLinks(i)}
      <a class="after-core" href="#advanced">${icon('layers')} 進階專題 ${icon('next',16)}</a>
    </aside>
    <section class="syllabus" id="syllabus">
      ${syllabus(i)}
    </section>
  </div>`;
}

export function syllabus(i){
  const c=chapters[i];
  return `<div class="chapter-heading"><span>第 ${i+1} 章</span><h2>${c.name}</h2></div>
      <p>${c.description}</p>
      <ol>${c.list.map(l=>`<li>${articleLink(l,`<span class="lesson-no">${pad(neighbors(l).number)}</span>
        <span><b>${l.title}</b><small>${l.aim}</small></span>${icon('next',18)}`)}</li>`).join('')}</ol>
      ${i===0?articleLink(openingTrack.list[0],`<span><b>開池深讀 · ${openingTrack.list.length} 篇</b><small>從 2 到 100bb，逐段看七個位置的分界</small></span>${icon('next',18)}`,'lesson bonus-track'):''}
      <a class="advance" href="${i+1===chapters.length?'#advanced':'#chapter/'+(i+2)}">${i+1===chapters.length?'學完基礎，挑選進階專題':'下一章　'+chapters[i+1].name} ${icon('forward')}</a>`;
}
