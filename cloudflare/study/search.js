import {modeLabel} from './notation.js';
import {matchCourse} from './learning.js';
import {articleLink,icon} from './navigation.js';
import {spotPriority,spotQuery} from './spot-search.js';

const preview=24;
function lessonRows(list){
  return list.map(l=>articleLink(l,`<span><b>${l.title}</b><small>${l.aim||l.tags.slice(0,4).join('　')}</small></span>${icon('next',16)}`)).join('');
}

// A lesson opens in its own document. Keep filters with this history entry
// so returning works even when the browser has discarded the search page.
let filters={};
function select(key,title,values){
  return `<select aria-label="${title}" name="${key}" data-key="${key}"><option value="">${title}</option>
    ${values.map(v=>`<option value="${v}" ${String(v)===filters[key]?'selected':''}>${modeLabel(v)}${key==='depth'?'bb':''}</option>`).join('')}</select>`;
}
export function search(el,index){
  const {lessons,nodes,positions,depths}=index;
  const selectLessons=matchCourse(index);
  filters=history.state?.studySearch||filters;
  const expanded=new Set(history.state?.studyExpanded);
  const store=()=>history.replaceState({...history.state,studySearch:filters,studyExpanded:[...expanded]},'');
  el.innerHTML=`<section class="hub small-hub"><h1>搜尋課程 <output class="eyebrow"></output></h1>
    <div class="filters search-filters"><input type="search" name="query" autocomplete="off" aria-label="搜尋課程" placeholder="試試 30bb CO vs SB、A5s 或 765">
    ${select('position','位置',positions)}${select('depth','碼量',depths)}${select('mode','賽制',['ChipEV','ICM','PKO'])}</div>
    <div id="results"></div></section>`;
  const input=el.querySelector('input');
  input.value=filters.query||'';
  const out=el.querySelector('#results');
  function group(core,items){
    if(!items.length)return;
    const section=document.createElement('section');
    const title=core==='case'?'相關牌例':core?'基礎課程':'進階專題';
    const limit=expanded.has(core)?items.length:preview;
    section.innerHTML=`<h2>${title} <small>${items.length}</small></h2>${lessonRows(items.slice(0,limit))}`;
    out.append(section);
    if(items.length<=limit)return;
    const more=document.createElement('button');
    more.className='secondary';
    more.textContent='顯示其餘 '+(items.length-limit)+(core==='case'?' 則':core?' 堂':' 篇')+title;
    more.onclick=()=>{
      const last=more.previousElementSibling;
      more.insertAdjacentHTML('beforebegin',lessonRows(items.slice(limit)));
      more.remove();
      last.nextElementSibling.focus();
      expanded.add(core);
      store();
    };
    section.append(more);
  }
  function refresh(){
    const spot=spotQuery(filters);
    const matches=Object.values(filters).some(Boolean)?selectLessons(filters,spot):lessons.filter(l=>!l.example);
    if(spot){
      // Keep syllabus order within each group. A direct replay comes
      // before a chapter using this confrontation as a later comparison.
      const primary=l=>l.nodeIds?.length?spotPriority(nodes[l.nodeIds[0]],spot):2;
      matches.sort((a,b)=>primary(b)-primary(a));
    }
    const cases=matches.filter(l=>l.example);
    const lessonsFound=matches.length-cases.length;
    el.querySelector('output').textContent=cases.length?
      lessonsFound+' 篇課程 · '+cases.length+' 則牌例':'共 '+lessonsFound+' 篇課程';
    out.replaceChildren();
    if(matches.length){
      for(const core of [true,false])group(core,matches.filter(l=>!l.example&&l.core===core));
      group('case',cases);
      return;
    }
    out.innerHTML='<p class="quiet">沒有符合的課程。可試著換一個位置或移除碼量限制。</p><button class="secondary">清除條件</button>';
    out.querySelector('button').onclick=()=>{filters={};store();search(el,index)};
  }
  const update=()=>{
    expanded.clear();
    store();
    refresh();
  };
  input.oninput=()=>{filters.query=input.value;update()};
  el.querySelectorAll('select').forEach(s=>s.onchange=()=>{filters[s.dataset.key]=s.value;update()});
  refresh();
}
