import {initialAssets} from './study/first-assets.js';
import {preloadCode} from './study/tool-assets.js';
export {solutionLinks} from './study/solution-links.js';
export {turnShapes} from './study/turn-shapes.js';
export {studySources} from './study/data.js';
import {studyText} from './study/documents.js';
import {frame} from './study/navigation.js';
import {topicData,searchData} from './study/browse.js';
import {courseMap,syllabus} from './study/course-map.js';
import {layout} from './study/layout.js';
import {readingPage,readerData} from './study/reader.js';
import {library,neighbors,chapters} from './study/catalog.js';
import {tableStyle} from './study/table-style.js';
import {readingStyle} from './study/reading-style.js';
import {figureStyle} from './study/figure-style.js';

const preload=initialAssets(STUDY_PATHS,STUDY_DATA);
const directories=new Map([
  ['/study/topics.json',()=>topicData(STUDY_COVERAGE)],
  ['/study/search.json',searchData],
]);

// Lesson construction reads some hands during module evaluation. Release
// those and keep all subsequent solver reads within one synchronous render.
STUDY_MEMO.clear();
export function renderStudy(path,head){
  try{
    const directory=directories.get(path);
    if(directory)return {type:'application/json',body:head?null:JSON.stringify(directory())};
    const index=path==='/llms.txt'||path==='/study/llms.txt';
    const key=index?'/study':path.replace(/\.md$/,'');
    const doc=studyText(key);
    if(!doc)return null;
    const type=index?'text/plain':path.endsWith('.md')?'text/markdown':'text/html';
    return {type,body:head?null:type==='text/html'?studyPage(key,doc):doc};
  }finally{
    STUDY_MEMO.clear();
  }
}

function initialView(path,html,lesson){
  if(lesson)return frame(lesson.topic?'map':'advanced',readingPage(lesson,neighbors(lesson))+
    '<details class="policy"><summary>圖表數值與解庫來源</summary><article class="document">'+html+'</article></details>');
  if(path==='/study')return frame('map',courseMap()+
    '<details class="policy"><summary>全部課程文字索引</summary><article class="document">'+html+'</article></details>');
  return frame('', '<article class="document">'+html+'</article>');
}

function studyPage(path,doc){
  const lesson=path.startsWith('/study/lesson/')&&library.find(l=>l.id===path.slice(14));
  const light=lesson||path==='/study';
  const escaped=doc.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
  const html=escaped.replace(/^### (.+)$/gm,'<h3>$1</h3>').replace(/^## (.+)$/gm,'<h2>$1</h2>')
    .replace(/^# (.+)$/gm,'<h1>$1</h1>').replace(/\[([^\]\n]+)\]\((https:\/\/[^\s)]+)\)/g,'<a href="$2">$1</a>');
  let page=initialView(path,html,lesson),payload='';
  if(light){
    // The document remains readable without JS. Native links still work
    // before the interactive controls have their handlers.
    page=page.replace(/<(button|input|select)\b/g,'<$1 inert data-pending');
    const state=lesson?readerData(lesson):{chapters:chapters.map((_,i)=>syllabus(i))};
    const json=JSON.stringify({...state,doc,preload:preload.reader(state),aliases:library.map(l=>l.id)}).replaceAll('<','\\u003c');
    payload='<script type="application/json" id="reader-data">'+json+'</script>';
  }
  return `<!doctype html><html lang="zh-Hant"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="theme-color" content="#0b1019"><link rel="icon" href="/logo.png">
<title>${escaped.split('\n')[0].slice(2)} · AI Poker Wizard</title>
<link rel="alternate" type="text/markdown" href="${path}.md">
<link rel="canonical" href="https://ai-poker-wizard.app${path}">
<meta name="description" content="依序學習 MTT 等碼開池、非對稱碼量、ICM、翻牌攻防與轉牌決策，對照 GTO Wizard 的範圍與行動。">
<style id="reader-style">${layout}${lesson?tableStyle+readingStyle+figureStyle:''}</style>
<style id="paper">.support{display:none}[data-pending]{opacity:.6}</style>
${light?'':preloadCode(STUDY_PROGRAMS,path.split('/')[2]).map(href=>`<link rel="modulepreload" href="${href}">`).join('')}
${light?'':preload.direct(path).map(href=>`<link rel="preload" as="fetch" href="${href}" crossorigin>`).join('')}
<script type="module" src="/study.js${light?'?reader=1':''}"></script></head>
<body><div id="app">${page}</div>${payload}</body></html>`;
}
