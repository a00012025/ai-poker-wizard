import {chapters,core,neighbors} from './course/library.js';
import {pad,chapters as original} from './content/core/index.js';
import {sectionsOf} from './lesson-sections.js';
import {illustration} from './illustration.js';
import {articleLink,icon} from './navigation.js';

// Old links can target an exercise within a unit. Keep those bookmarks
// attached to the hand a reader originally saved.
export const chapterLinksByPath=Object.fromEntries(original.flatMap(chapter=>chapter.units.flatMap(unit=>
  sectionsOf(unit).filter(s=>s.key).map(s=>[
    ['chapter',chapter.key,unit.key,s.key].join('/'),s.list[0].id,
  ]))));

export function chapterLinks(current){
  return `<ol class="steps">${chapters.map((c,i)=>`<li><a href="#chapter/${c.key}" data-chapter="${c.key}" ${current===i?'aria-current="step"':''}>
    <span class="step-no">${i+1}</span><span>${c.name}<small>${c.subtitle}</small></span>
    ${icon('next',16)}</a></li>`).join('')}</ol>`;
}

export function courseMap(i=0){
  return `<section class="opening">
    <div><h1>從翻前學到轉牌</h1>
      <p>${chapters.length} 章，${core.length} 課。先學會怎麼選牌，再看同一手牌換了位置、碼量和牌面，為什麼會換打法。</p>
      ${articleLink(core[0],`從第 1 課開始 ${icon('forward',21)}`,'primary')}</div>
    ${illustration()}
  </section>
  <div id="path" class="course-layout" data-link="/study">
    <aside><h2>學習順序</h2>${chapterLinks(i)}
      <a class="after-core" href="#advanced">${icon('layers')} 進階專題 ${icon('next',16)}</a>
    </aside>
    <section class="syllabus" id="syllabus">${syllabus(i)}</section>
  </div>`;
}

function decision({key,list:[l]}){
  const entry=neighbors(l);
  return `<li data-unit="${key}">${articleLink(l,`<span class="lesson-no">${pad(entry.number)}</span>
    <span><b>${l.title}</b><small>${l.aim}</small></span>${icon('next',18)}`)}</li>`;
}

export function syllabus(i){
  const c=chapters[i],next=chapters[i+1];
  const href=next?'#chapter/'+next.key:'#advanced';
  const onward=next?'下一章　'+next.name:'接著讀進階專題';
  return `<div class="chapter-heading"><span>第 ${i+1} 章</span><h2>${c.name}</h2></div>
    <p>${c.description}</p>
    <ol class="decision-list" aria-label="${c.name} 主課">${c.units.map(decision).join('')}</ol>
    <a class="advance" href="${href}">${onward} ${icon('forward')}</a>`;
}
