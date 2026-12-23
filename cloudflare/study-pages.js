import {blindFiles} from './study/blind-trees.js';
import {initialAssets} from './study/first-assets.js';
export {solutionLinks} from './study/solution-links.js';
export {turnShapes} from './study/turn-shapes.js';
export {studySources} from './study/data.js';
import {studyText,articleText} from './study/documents.js';
import {lessonStudy} from './study/lesson-study.js';
import {frame} from './study/navigation.js';
import {topicData,searchData} from './study/browse.js';
import {courseMap,syllabus} from './study/course-map.js';
import {documentContent,documentPage} from './study/document-page.js';
import {readingPage,readerData} from './study/reader.js';
import {articleById,chapters} from './study/catalog.js';
import {tableStyle} from './study/table-style.js';
import {readingStyle} from './study/reading-style.js';
import {figureStyle} from './study/figure-style.js';
import {layout} from './study/layout.js';
import {SITE_ORIGIN,breadcrumbLd,escapeHtml,summarize} from './seo.js';

const preload=initialAssets(STUDY_PATHS,STUDY_DATA);

export const bookStyle=layout+tableStyle+readingStyle+figureStyle;
export const readerMenu={aliases:[...articleById.keys()],defaults:preload.reader().defaults};

function summaryFromDoc(doc){
  return summarize(doc.split('\n').slice(1).find(line=>line.trim()&&!line.startsWith('#'))??'');
}

// Each lesson owns one source. Generate its accessible HTML, reader state
// and Markdown in a single pass over the verified solver snapshot.
export function* publication(sheet){
  yield* blindFiles();
  yield [sheet,'text/css',bookStyle];
  yield ['/study/topics.json','application/json',JSON.stringify(topicData(STUDY_COVERAGE))];
  yield ['/study/search.json','application/json',JSON.stringify(searchData())];
  // Finding reachable examples across the full ICM catalogue needs every
  // participating hand grid. Do that once at build time, outside the Worker.
  const index='/study/index/approach';
  const directory=studyText(index);
  // Web links open the interactive decision. The companion .md page keeps
  // its plain-text destinations for readers and assistants.
  const content=documentContent(directory,{htmlLinks:true});
  const body=frame('', '<article class="document">'+content.html+'</article>');
  yield [index,'text/html',documentPage({
    path:index,title:content.title,page:body,
    description:summaryFromDoc(directory),
    jsonLd:[breadcrumbLd([['首頁','/'],['MTT 學堂','/study'],[content.title,index]])],
  })];
  yield [index+'.md','text/markdown',directory];
  const sitemapUrls=['/','/study','/support','/privacy',index];
  for(const entry of [null,...articleById.values()]){
    const lesson=entry?.lesson;
    const study=lesson&&lessonStudy(lesson);
    const path=lesson?'/study/lesson/'+lesson.id:'/study';
    if(lesson)sitemapUrls.push(path);
    const doc=lesson?articleText(entry,study):studyText(path);
    const {html,title}=documentContent(doc,{demoteHeadings:true,htmlLinks:true});
    const state=lesson?readerData(lesson,study):{chapters:chapters.map((_,i)=>syllabus(i))};
    if(lesson)state.doc=doc;
    const json=JSON.stringify({...state,preload:{panels:preload.reader(state,study?.report).panels}}).replaceAll('<','\\u003c');
    const reader='<script type="application/json" id="reader-data">'+json+'</script>';
    const view=lesson?readingPage(lesson,entry,study):courseMap();
    const summary=lesson?'圖表數值與解庫來源':'全部課程文字索引';
    const reference='<details class="policy"><summary>'+summary+'</summary><article class="document">'+html+'</article></details>';
    const page=frame(!entry||entry.kind==='core'?'map':'advanced',view+reference);
    const description=lesson
      ?summarize(lesson.aim||lesson.intro||summaryFromDoc(doc))
      :`依序學習 ${chapters.length} 章 MTT 核心課程與進階專題，共 ${articleById.size} 篇文章，對照 GTO Wizard 範圍與行動。`;
    const jsonLd=lesson
      ?[
        {
          '@context':'https://schema.org',
          '@type':'Article',
          headline:title,
          description,
          url:SITE_ORIGIN+path,
          inLanguage:'zh-Hant',
          publisher:{'@type':'Organization',name:'AI Poker Wizard'},
        },
        breadcrumbLd([['首頁','/'],['MTT 學堂','/study'],[title,path]]),
      ]
      :[
        {
          '@context':'https://schema.org',
          '@type':'CollectionPage',
          name:title,
          description,
          url:SITE_ORIGIN+path,
          inLanguage:'zh-Hant',
        },
        breadcrumbLd([['首頁','/'],['MTT 學堂','/study']]),
      ];
    yield [path,'text/html',documentPage({
      path,title,page,sheet:lesson?sheet:null,reader,description,
      ogType:lesson?'article':'website',jsonLd,
    })];
    yield [path+'.md','text/markdown',doc];
  }
  const sitemap='<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+
    sitemapUrls.map(p=>`  <url><loc>${escapeHtml(SITE_ORIGIN+p)}</loc></url>`).join('\n')+'\n</urlset>\n';
  yield ['/sitemap.xml','application/xml',sitemap];
  yield ['/robots.txt','text/plain',`User-agent: *\nAllow: /\n\nSitemap: ${SITE_ORIGIN}/sitemap.xml\n`];
}
