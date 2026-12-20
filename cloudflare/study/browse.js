import {tracks,collections,library,core,familyTrack} from './catalog.js';
import {lessonRows} from './search.js';
import {census,coverage} from './coverage.js';
import {bookDepths} from './opening-book.js';
import {icon} from './navigation.js';
import nodes from './data.js';

const trackKey=t=>t.list[0].id;
const publicTracks=tracks.filter(t=>!t.list[0].source);
export const topicURL=t=>t===familyTrack?'#families':'#advanced/'+trackKey(t);
export function advanced(key){
  const track=publicTracks.find(t=>trackKey(t)===key);
  if(track)return `<section class="hub small-hub"><a class="back" href="#advanced">返回進階專題</a><h1>${track.name}</h1>
    <p>${track.summary}</p>${lessonRows(track.list)}</section>`;
  return `<section class="hub"><h1>進階專題</h1><p>挑一個想弄懂的問題，逐篇比較不同位置、碼量和手牌。</p>
    ${collections.map(({title,topics})=>`<section><h2>${title}</h2><div class="topic-rows">${topics.map(t=>
      `<a href="${topicURL(t)}"><b>${t.name}</b><small>${t.list.length} 篇</small>${icon('next',16)}</a>`).join('')}</div></section>`).join('')}</section>`;
}
// Search covers the same visible courses and filters as the full program.
// A node must keep actor, depth and mode together to support joint filters.
export function searchData(){
  const lessons=library.filter(l=>!l.source).map(l=>({
    id:l.id,title:l.title,aim:l.aim,intro:l.intro,question:l.question,rule:l.rule,
    tags:l.tags,nodeIds:l.nodeIds,core:core.includes(l),
    matchup:l.matchup&&{opener:l.matchup.opener,defender:l.matchup.defender},
    family:!!l.family,pressurePreset:!!l.pressurePreset
  }));
  const ids=new Set(lessons.flatMap(l=>l.nodeIds||[]));
  const all=Object.values(nodes);
  return {
    lessons,positions:all[0].positions,depths:[...new Set(all.map(n=>n.depth))].sort((a,b)=>a-b),
    nodes:Object.fromEntries([...ids].map(id=>{
      const {actor,board,depth,mode}=nodes[id];
      return [id,{actor,board,depth,mode}];
    }))
  };
}

export function topicData(report){
  const topics=publicTracks.map(trackKey);
  return {advanced:advanced(),topics:Object.fromEntries(topics.map(key=>[key,advanced(key)])),about:about(report)};
}

export function about(report=census(Object.values(nodes))){
  return `<section class="hub small-hub"><h1>資料說明</h1>
    <h2>解庫設定</h2>
    <p>非盲位未開池時採 no limp，先學棄牌、加注與全下。小盲對大盲保留補盲。有人開池後，仍會討論平跟和再加注。</p>
    <p>翻前涵蓋 ChipEV、ICM 與 PKO，翻後只分析 ChipEV 單挑。每個解都限定位置、碼量和可用尺寸。教學用的例子取自 GTO Wizard，對決策原因的解釋是依據數據做的推論。</p>
    ${coverage(report,bookDepths)}
    <h2>怎麼讀圖表</h2><p>內文的圖表經過四捨五入。打開各課的解庫資料，可以對照行動頻率和期望值（EV）。混合策略中，最高頻行動偶爾會比最高 EV 略低，可能來自求解收斂誤差。</p>
    <h2>把圖表帶給 AI</h2>
    <p>把文章網址貼給 AI，就能接著討論。若 AI 讀不到網頁，按頁首的「複製文章」，再貼上含圖表數值與來源的全文。網站不會自行傳送內容。</p>
    <a class="back" href="/llms.txt">AI 閱讀索引</a>　<a class="back" href="/study.md">課程文字目錄</a></section>`;
}
