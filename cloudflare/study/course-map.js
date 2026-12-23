import {sectionsOf} from './lesson-sections.js';
import {chapters,core,pad} from './content/core/index.js';
import {neighbors,openingTrack} from './catalog.js';
import {illustration} from './illustration.js';
import {articleLink,icon} from './navigation.js';

export function chapterLinks(current){
  return `<ol class="steps">${chapters.map((c,i)=>`<li><a href="#chapter/${c.key}" data-chapter="${c.key}" ${current===i?'aria-current="step"':''}>
    <span class="step-no">${i+1}</span><span>${c.name}<small>${c.subtitle}</small></span>
    ${icon('next',16)}</a></li>`).join('')}</ol>`;
}

export function courseMap(i=0){
  const first=core[0];
  return `<section class="opening">
    <div><h1>從翻前學到轉牌</h1>
      <p>從一手牌開始，換位置、換碼量，再跟著兩家的範圍走到轉牌。基礎課共 ${chapters.length} 章，${core.length} 課。</p>
      ${articleLink(first,`從第 1 課開始 ${icon('forward',21)}`,'primary')}</div>
    ${illustration()}
  </section>
  <div id="path" class="course-layout" data-link="/study">
    <aside><h2>學習順序</h2>${chapterLinks(i)}
      <a class="after-core" href="#advanced">${icon('layers')} 進階專題 ${icon('next',16)}</a>
    </aside>
    <section class="syllabus" id="syllabus">
      ${syllabus(i)}
    </section>
  </div>`;
}

function unitLink(i,u){
  return '#chapter/'+chapters[i].key+'/'+u.key;
}

function decisionPath(unit,parts,route){
  if(parts.length<2)return '';
  return `<nav class="unit-path" aria-label="${unit.name} 分段閱讀">${parts.map(p=>{
    const number=i=>pad(neighbors(p.list.at(i)).number);
    return `<a href="${route}/${p.key}"><span>${number(0)}–${number(-1)}</span>${p.label}</a>`;
  }).join('')}</nav>`;
}

function branch({key,title,list}){
  const heading=key?`<h4 tabindex="-1" data-start="${key}">${title}</h4>`:'';
  return `${heading}<ol start="${neighbors(list[0]).number}">${list.map(l=>`<li>${articleLink(l,`<span class="lesson-no">${pad(neighbors(l).number)}</span>
    <span><b>${l.title}</b><small>${l.aim}</small></span>${icon('next',18)}`)}</li>`).join('')}</ol>`;
}

function lessons(i,u,j){
  const parts=sectionsOf(u);
  const next=chapters[i].units[j+1],later=chapters[i+1];
  const href=next?unitLink(i,next):later?'#chapter/'+later.key:'#advanced';
  const onward=next?'下一單元　'+next.name:later?'下一章　'+later.name:'學完基礎，挑選進階專題';
  const bonus=u.topic==='rfi'?articleLink(openingTrack.list[0],`<span><b>進階選讀 · 開池深度</b><small>從 2 到 100bb，逐段看七個位置的分界</small></span>${icon('next',18)}`,'lesson bonus-track'):'';
  return `<section class="unit-lessons" data-unit-lessons="${u.key}" ${j?'hidden':''}>
    <h3>${u.name}<small>單元 ${j+1} ／ 共 ${u.list.length} 課</small></h3>
    ${decisionPath(u,parts,unitLink(i,u))}
    ${parts.map(branch).join('')}
    <a class="advance" href="${href}">${onward} ${icon('forward')}</a>
    ${bonus}
  </section>`;
}

export function syllabus(i){
  const c=chapters[i];
  return `<div class="chapter-heading"><span>第 ${i+1} 章</span><h2>${c.name}</h2></div>
    <p>${c.description}</p>
    <nav class="unit-links" aria-label="第 ${i+1} 章單元">${c.units.map((u,j)=>
      `<a data-unit="${u.key}" href="${unitLink(i,u)}" ${j?'':'aria-current="location"'}>${u.name}</a>`
    ).join('')}</nav>
    ${c.units.map((u,j)=>lessons(i,u,j)).join('')}`;
}
