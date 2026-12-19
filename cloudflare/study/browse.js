import {tracks,collections,library,core,familyTrack} from './catalog.js';
import {matching} from './learning.js';
import {coverage} from './coverage.js';
import {articleLink,icon} from './navigation.js';
import nodes from './data.js';

const trackKey=t=>t.list[0].id;
export const topicURL=t=>t===familyTrack?'#families':'#advanced/'+trackKey(t);
function rows(list){
  return list.map(l=>articleLink(l,`<span><b>${l.title}</b><small>${l.aim||l.tags.slice(0,4).join('　')}</small></span>${icon('next',16)}`)).join('');
}

export function advanced(key){
  const track=tracks.find(t=>trackKey(t)===key&&!t.list[0].source);
  if(track)return `<section class="hub small-hub"><a class="back" href="#advanced">返回進階專題</a><h1>${track.name}</h1>
    <p>${track.summary}</p>${rows(track.list)}</section>`;
  return `<section class="hub"><h1>進階專題</h1><p>挑一個想弄懂的問題，逐篇比較不同位置、碼量和手牌。</p>
    ${collections.map(({title,topics})=>`<section><h2>${title}</h2><div class="topic-rows">${topics.map(t=>
      `<a href="${topicURL(t)}"><b>${t.name}</b><small>${t.list.length} 篇</small>${icon('next',16)}</a>`).join('')}</div></section>`).join('')}</section>`;
}
const filters={};
function select(key,title,values){
  return `<select aria-label="${title}" name="${key}" data-key="${key}"><option value="">${title}</option>
    ${values.map(v=>`<option value="${v}" ${String(v)===filters[key]?'selected':''}>${v}${key==='depth'?'bb':''}</option>`).join('')}</select>`;
}
export function search(el){
  const all=Object.values(nodes);
  const depths=[...new Set(all.map(n=>n.depth))].sort((a,b)=>a-b);
  el.innerHTML=`<section class="hub small-hub"><h1>搜尋課程</h1>
    <div class="filters search-filters"><input type="search" name="query" autocomplete="off" aria-label="搜尋課程" placeholder="搜尋手牌、牌面或主題，例如 A5s、765、泡沫…">
    ${select('position','位置',all[0].positions)}${select('depth','碼量',depths)}${select('mode','賽制',['ChipEV','ICM','PKO'])}</div>
    <div id="results" aria-live="polite"></div></section>`;
  const input=el.querySelector('input');
  input.value=filters.query||'';
  const refresh=()=>{
    const out=el.querySelector('#results');
    const matches=library.filter(l=>!l.source&&matching(l,nodes,filters));
    const group=(title,items)=>items.length?`<section><h2>${title} <small>${items.length}</small></h2>${rows(items)}</section>`:'';
    out.innerHTML=matches.length?group('基礎課程',matches.filter(l=>core.includes(l)))+group('進階專題',matches.filter(l=>!core.includes(l))):
      '<p class="quiet">沒有符合的課程。可試著換一個位置或移除碼量限制。</p><button class="secondary">清除條件</button>';
    const clear=out.querySelector('button');
    if(clear)clear.onclick=()=>{for(const k in filters)delete filters[k];search(el)};
  };
  input.oninput=()=>{filters.query=input.value;refresh()};
  el.querySelectorAll('select').forEach(s=>s.onchange=()=>{filters[s.dataset.key]=s.value;refresh()});
  refresh();
}
export function about(){
  return `<section class="hub small-hub"><h1>資料說明</h1>
    <h2>解庫設定</h2>
    <p>非盲位未開池時採 no limp，先學棄牌、加注與全下。小盲對大盲保留補盲。有人開池後，仍會討論平跟和再加注。</p>
    <p>翻前涵蓋 ChipEV、ICM 與 PKO，翻後只分析 ChipEV 單挑。每個解都限定位置、碼量和可用尺寸。教學用的例子取自 GTO Wizard，對決策原因的解釋是依據數據做的推論。</p>
    ${coverage(Object.values(nodes))}
    <h2>怎麼讀圖表</h2><p>內文的圖表經過四捨五入。打開各課的解庫資料，可以對照行動頻率和期望值（EV）。混合策略中，最高頻行動偶爾會比最高 EV 略低，可能來自求解收斂誤差。</p>
    <h2>把圖表帶給 AI</h2>
    <p>用「複製連結」保留當前設定。遇到讀不到網頁的 AI，改用「複製給 AI」貼上包含圖表數字、來源和限制的文字。網站不會自行傳送內容。</p>
    <a class="back" href="/llms.txt">AI 閱讀索引</a>　<a class="back" href="/study.md">Markdown 全目錄</a></section>`;
}
