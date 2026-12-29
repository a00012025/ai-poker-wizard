import {articleById,chapters,readingTracks,routeByKey,seriesByKey,topicURL,aliases} from './course/library.js';
import {census,coverage} from './coverage.js';
import {bookDepths} from './opening-book.js';
import {articleLink,icon} from './navigation.js';
import nodes from './data.js';
import {approachPath,stepName,stageLabel} from './approach-model.js';
import {pathStyle} from './path-style.js';
import {pad} from './content/core/index.js';
import {lessonSequence,searchTags} from './learning.js';
import {searchNode} from './spot-search.js';

const routes=[...routeByKey.values()];

function stageLinks({track,spot,hand,metric}){
  const sequence=['chip','250','180','160','152'];
  const links=sequence.map((step,i)=>{
    const ref=sequence[i?i-1:1];
    const path=approachPath({track,spot,step,hand,metric,ref});
    return `<a href="/study/${path}" aria-label="${stageLabel(step)}，比較 ${stageLabel(ref)}">${stepName(step)}</a>`;
  });
  return `<div class="path-clock">${links.join('')}</div>`;
}

function continueReading(key){
  const last=chapters.findLastIndex(c=>c.route===key);
  const next=last>=0&&chapters[last+1];
  if(!next)return '';
  return articleLink(next.list[0],'<span><small>下一章 · '+next.name+'</small>'+next.list[0].title+'</span>'+icon('forward',22),'next-read');
}

function routePage(current){
  const first=current.topics[0].list[0];
  const menu=routes.map(r=>
    `<a href="#advanced/${r.key}" ${current===r?'aria-current="page"':''}>${icon(r.art,21)}
      <span><b>${r.label}</b><small>${r.hint}</small></span></a>`).join('');
  return `<section class="course-layout study-paths">
    <aside><h1>進階專題</h1>
      <div role="navigation" aria-label="專題分類" class="path-menu">${menu}</div>
    </aside>
    <div>
      <div class="path-start"><h2>${current.title}</h2><p>${current.intro}</p>
        ${current.clock?stageLinks(current.clock):''}
        ${articleLink(first,'<span>第一篇</span><b>'+first.title+'</b>'+icon('forward',20),'path-first')}
      </div>
      ${hubSeries(current,false)}
      ${continueReading(current.key)}
    </div>
  </section>`;
}

export function advanced(key){
  const target=aliases[key]??key;
  const track=seriesByKey.get(target);
  if(!track)return routePage(routeByKey.get(target)||routes[0]);
  const parent=routeByKey.get(track.route);
  const returnTo=parent?['#advanced/'+parent.key,'回到 '+parent.label+' 專題']:['#advanced','回到進階專題'];
  return `<section class="hub small-hub" data-return-track="${key}">
    <a class="back" href="${returnTo[0]}">← ${returnTo[1]}</a>
    <h1>${track.name}</h1><p>${track.summary}</p>
    ${track.primer?articleLink(track.primer,'<span><small>先讀主課</small><b>'+track.primer.title+'</b></span>'+icon('next',16)):''}
    ${topicEntries(track)}
  </section>`;
}

function topicEntries(track){
  const starts=new Map(track.groups.map(g=>[g.first,g.title]));
  return track.list.map((lesson,i)=>(starts.has(lesson.id)?`<h2 class="group-title">${starts.get(lesson.id)}</h2>`:'')+articleLink(lesson,
      `<span class="lesson-no">${pad(i+1)}</span><b>${lesson.title}</b>${icon('next',16)}`)).join('');
}

// Search covers the same visible courses and filters as the full program.
// A node must keep actor, depth and mode together to support joint filters.
export function searchData(){
  const lessons=[...articleById.values()].filter(e=>e.kind!=='history').map(({lesson:l,kind})=>({
    id:l.id,title:l.title,aim:l.aim,intro:l.intro,question:l.question,rule:l.rule,
    tags:searchTags(l),nodeIds:lessonSequence(l),core:kind==='core',example:kind==='case'||undefined,
    matchup:l.matchup&&{opener:l.matchup.opener,defender:l.matchup.defender,depth:l.matchup.depth,pot:l.matchup.pot,
      board:l.flopLead?.board},
    family:!!l.family,pressurePreset:!!l.pressurePreset
  }));
  const ids=new Set(lessons.flatMap(l=>l.nodeIds||[]));
  const all=Object.values(nodes);
  return {
    lessons,positions:all[0].positions,depths:[...new Set(all.map(n=>n.depth))].sort((a,b)=>a-b),
    // Only the lookup table is sorted. Adjacent branches compress together
    // while each lesson's nodeIds keep the original order of play.
    nodes:Object.fromEntries([...ids].sort().map(id=>[id,searchNode(nodes[id])]))
  };
}

export function topicLinksStrip(){
  const cards=routes.map(r=>{
    const count=r.topics.reduce((n,t)=>n+t.list.length,0);
    return `<a class="topic-hub-card" href="/study/topic/${r.key}">${icon(r.art,20)}<span><b>${r.label}專題</b><small>${r.hint} · ${count} 篇</small></span>${icon('next',16)}</a>`;
  }).join('');
  return `<section class="topic-hubs" aria-label="進階專題分類"><h2>進階專題分類</h2><div class="topic-hub-grid">${cards}</div></section>`;
}

function hubSeries({topics,start,key},standalone){
  const shortcuts=[];
  const grouped=topics.some(t=>t.heading);
  const path=standalone?'#':'#advanced/'+key+'/';
  const title=standalone?'h2':'h3';
  const sections=topics.map((t,i)=>{
    const label=t.heading||(!i&&grouped&&(start||'學習順序'));
    const id='series-'+t.key;
    if(label)shortcuts.push(`<a href="${path}${id}">${label}</a>`);
    const heading=label?`<div class="hub-heading" id="${id}" tabindex="-1">
      <${title}>${label}</${title}><a href="${path}jump">回目錄 ↑</a>
    </div>`:'';
    if(!standalone)return `${heading}
      <a href="${topicURL(t)}"><span class="lesson-no">${pad(i+1)}</span>
        <span><b>${t.name}</b><small class="topic-aim">${t.summary}</small></span><small>${t.list.length} 篇</small>${icon('next',16)}</a>`;
    const items=topicEntries(t);
    return `${heading}<details class="hub-series"${i===0?' open':''}>
      <summary><span>${pad(i+1)}</span><b>${t.name}</b><small>${t.list.length} 篇</small>${icon('next',16)}</summary>
      ${t.summary?`<p>${t.summary}</p>`:''}<div class="topic-rows">${items}</div>
    </details>`;
  }).join('');
  const nav=grouped?`<details class="hub-jump" id="jump">
    <summary>${icon('book',18)}<b>依主題找課</b><small>${shortcuts.length} 個主題</small>${icon('next',16)}</summary>
    <nav aria-label="跳到主題">${shortcuts.join('')}</nav>
  </details>`:'';
  const list=standalone?sections:`<div class="topic-rows">${sections}</div>`;
  return `<div class="hub-index">${nav}${list}</div>`;
}

export function topicHubPage(current){
  const first=current.topics[0].list[0];
  const menu=routes.map(r=>
    `<a href="/study/topic/${r.key}" ${current===r?'aria-current="page"':''}>${icon(r.art,21)}
      <span><b>${r.label}</b><small>${r.hint}</small></span></a>`).join('');
  return `<section class="course-layout study-paths">
    <aside><h2>專題分類</h2>
      <div role="navigation" aria-label="專題分類" class="path-menu">${menu}</div>
    </aside>
    <div>
      <div class="path-start"><h1>${current.label}：${current.title}</h1><p>${current.intro}</p>
        ${current.clock?stageLinks(current.clock):''}
        ${articleLink(first,'<span>第一篇</span><b>'+first.title+'</b>'+icon('forward',20),'path-first')}
      </div>
      ${hubSeries(current,true)}
    </div>
  </section>`;
}

export function topicData(report){
  const keys=[...routeByKey.keys(),...readingTracks.map(t=>t.key)];
  const topics=Object.fromEntries(keys.map(key=>[key,advanced(key)]));
  return {pathStyle,aliases,advanced:topics[routes[0].key],topics,about:about(report)};
}

export function about(report=census(Object.values(nodes))){
  return `<section class="hub small-hub"><h1>資料說明</h1>
    <h2>解庫設定</h2>
    <p>非盲位未開池時採 no limp，先學棄牌、加注與全下。小盲對大盲保留 limp。有人開池後，仍會討論平跟和再加注。</p>
    <p>翻前涵蓋 Chip EV、ICM 與 PKO，翻後只分析 Chip EV 單挑。每個解都限定位置、碼量和可用尺寸。教學用的例子取自 GTO Wizard，對決策原因的解釋是依據數據做的推論。</p>
    ${coverage(report,bookDepths)}
    <h2>怎麼讀圖表</h2><p>內文的圖表經過四捨五入。打開各課的解庫資料，可以對照行動頻率和 EV。同一手牌有幾種打法時，最常用的選項偶爾會比其他選項少一點 EV，可能是 solver 的收斂誤差。</p>
    <h2>把圖表帶給 AI</h2>
    <p>把文章網址貼給 AI，就能接著討論。若 AI 讀不到網頁，按頁首的「複製文章」，再貼上含圖表數值與來源的全文。網站不會自行傳送內容。</p>
    <a class="back" href="/llms.txt">AI 閱讀索引</a>　<a class="back" href="/study.md">課程文字目錄</a></section>`;
}
