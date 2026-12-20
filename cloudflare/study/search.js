import {matching} from './learning.js';
import {articleLink,icon} from './navigation.js';

export function lessonRows(list){
  return list.map(l=>articleLink(l,`<span><b>${l.title}</b><small>${l.aim||l.tags.slice(0,4).join('　')}</small></span>${icon('next',16)}`)).join('');
}

// A lesson opens in its own document. Keep filters with this history entry
// so returning works even when the browser has discarded the search page.
let filters={};
function select(key,title,values){
  return `<select aria-label="${title}" name="${key}" data-key="${key}"><option value="">${title}</option>
    ${values.map(v=>`<option value="${v}" ${String(v)===filters[key]?'selected':''}>${v}${key==='depth'?'bb':''}</option>`).join('')}</select>`;
}
export function search(el,index){
  const {lessons,nodes,positions,depths}=index;
  filters=history.state?.studySearch||filters;
  const store=()=>history.replaceState({...history.state,studySearch:filters},'');
  el.innerHTML=`<section class="hub small-hub"><h1>搜尋課程</h1>
    <div class="filters search-filters"><input type="search" name="query" autocomplete="off" aria-label="搜尋課程" placeholder="搜尋手牌、牌面或主題，例如 A5s、765、泡沫…">
    ${select('position','位置',positions)}${select('depth','碼量',depths)}${select('mode','賽制',['ChipEV','ICM','PKO'])}</div>
    <div id="results" aria-live="polite"></div></section>`;
  const input=el.querySelector('input');
  input.value=filters.query||'';
  const refresh=()=>{
    const out=el.querySelector('#results');
    const matches=lessons.filter(l=>matching(l,nodes,filters));
    const group=(title,items)=>items.length?`<section><h2>${title} <small>${items.length}</small></h2>${lessonRows(items)}</section>`:'';
    out.innerHTML=matches.length?group('基礎課程',matches.filter(l=>l.core))+group('進階專題',matches.filter(l=>!l.core)):
      '<p class="quiet">沒有符合的課程。可試著換一個位置或移除碼量限制。</p><button class="secondary">清除條件</button>';
    const clear=out.querySelector('button');
    if(clear)clear.onclick=()=>{filters={};store();search(el,index)};
  };
  input.oninput=()=>{filters.query=input.value;store();refresh()};
  el.querySelectorAll('select').forEach(s=>s.onchange=()=>{filters[s.dataset.key]=s.value;store();refresh()});
  refresh();
}
