import {initialAssets} from './study/first-assets.js';
export {solutionLinks} from './study/solution-links.js';
export {turnShapes} from './study/turn-shapes.js';
export {studySources} from './study/data.js';
import {studyText} from './study/documents.js';
import {frame} from './study/navigation.js';
import {topicData,searchData} from './study/browse.js';
import {courseMap,syllabus} from './study/course-map.js';
import {documentContent,documentPage} from './study/document-page.js';
import {readingPage,readerData} from './study/reader.js';
import {library,neighbors,chapters} from './study/catalog.js';
import {tableStyle} from './study/table-style.js';
import {readingStyle} from './study/reading-style.js';
import {figureStyle} from './study/figure-style.js';
import {layout} from './study/layout.js';

const preload=initialAssets(STUDY_PATHS,STUDY_DATA);

export const bookStyle=layout+tableStyle+readingStyle+figureStyle;
export const readerMenu={aliases:library.map(l=>l.id),defaults:preload.reader().defaults};

// Each lesson owns one source. Generate its accessible HTML, reader state
// and Markdown in a single pass over the verified solver snapshot.
export function* publication(sheet){
  yield [sheet,'text/css',bookStyle];
  yield ['/study/topics.json','application/json',JSON.stringify(topicData(STUDY_COVERAGE))];
  yield ['/study/search.json','application/json',JSON.stringify(searchData())];
  for(const lesson of [null,...library]){
    const path=lesson?'/study/lesson/'+lesson.id:'/study';
    const doc=studyText(path);
    const {html,title}=documentContent(doc);
    const state=lesson?readerData(lesson):{chapters:chapters.map((_,i)=>syllabus(i))};
    const json=JSON.stringify({...state,doc,preload:{panels:preload.reader(state).panels}}).replaceAll('<','\\u003c');
    const reader='<script type="application/json" id="reader-data">'+json+'</script>';
    const view=lesson?readingPage(lesson,neighbors(lesson)):courseMap();
    const summary=lesson?'圖表數值與解庫來源':'全部課程文字索引';
    const reference='<details class="policy"><summary>'+summary+'</summary><article class="document">'+html+'</article></details>';
    const page=frame(!lesson||lesson.topic?'map':'advanced',view+reference).replace(/<(button|input|select)\b/g,'<$1 inert data-pending');
    yield [path,'text/html',documentPage({path,title,page,sheet:lesson?sheet:null,reader})];
    yield [path+'.md','text/markdown',doc];
  }
}
