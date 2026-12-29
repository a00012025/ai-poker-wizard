import {decisionRangeStyle} from './study/course/range-style.js';
import {toolRoutes} from './study/tool-documents.js';
export {toolRoutes};
import {directoryKeys} from './study/directory.js';
import {orderedPlayers} from './study/equity-lines.js';
import {replyLines} from './study/reply-sizes.js';
import {blindFiles} from './study/blind-trees.js';
import {initialAssets} from './study/first-assets.js';
export {solutionLinks} from './study/solution-links.js';
export {turnShapes} from './study/turn-shapes.js';
export {studySources} from './study/data.js';
import {studyText,articleText} from './study/documents.js';
import {lessonStudy} from './study/lesson-study.js';
import {frame} from './study/navigation.js';
import {topicData,searchData,topicHubPage,topicLinksStrip} from './study/browse.js';
import {courseMap,syllabus,chapterLinksByPath} from './study/course-map.js';
import {documentContent,documentPage} from './study/document-page.js';
import {readingPage,readerData} from './study/reader.js';
import {articleById,chapters,core,routeByKey,seriesByKey} from './study/course/library.js';
import {encodeAliases} from './study/lesson-aliases.js';
import {tableStyle} from './study/table-style.js';
import {readingStyle} from './study/reading-style.js';
import {figureStyle} from './study/figure-style.js';
import {layout} from './study/layout.js';
import {pathStyle} from './study/path-style.js';
import {
  SITE_ORIGIN,TOPIC_SEO,breadcrumbLd,breadcrumbNav,escapeHtml,
  lessonSeoDescription,lessonSeoTitle,summarize,
} from './seo.js';

const preload=initialAssets(STUDY_PATHS,STUDY_DATA);

const textLinksStyle=`
@media (scripting:none){
  .top nav,.top-actions,footer a[href="#about"],.reader a[href^="#chapter/"],.reader a[href^="#advanced"]{display:none}
}
.text-links{display:flex;flex-wrap:wrap;gap:0 20px;color:var(--mint);font-size:14px;font-weight:600;border-bottom:1px solid var(--line)}
.text-links a{display:flex;align-items:center;min-height:44px}
.text-links a:hover{text-decoration:underline}
`;
export const bookStyle=layout+tableStyle+readingStyle+figureStyle+decisionRangeStyle+textLinksStyle;
const guides=[...articleById.values()].filter(e=>e.kind!=='case').length;
export const courseCounts={core:core.length,guides,cases:articleById.size-guides};
export const readerMenu={aliases:encodeAliases(articleById.keys()),defaults:preload.reader().defaults};

function summaryFromDoc(doc){
  return summarize(doc.split('\n').slice(1).find(line=>line.trim()&&!line.startsWith('#'))??'');
}

function textLinks(path,{kind,previous}){
  return `<noscript><nav class="text-links" aria-label="文字版與課程目錄">
    <a href="${escapeHtml(path)}.md">全文與圖表數據</a>
    <a href="/study">課程目錄</a>
    <a href="/study.md">完整文字索引</a>
    ${kind==='history'&&previous?`<a href="/study/lesson/${escapeHtml(previous.id)}" title="${escapeHtml(previous.title)}">上一篇復盤</a>`:''}
  </nav></noscript>`;
}

// Each lesson owns one source. Generate its accessible HTML, reader state
// and Markdown in a single pass over the verified solver snapshot.
export function* publication(sheet,programs){
  yield* blindFiles();
  yield [sheet,'text/css',bookStyle];
  yield ['/study/topics.json','application/json',JSON.stringify(topicData(STUDY_COVERAGE))];
  yield ['/study/search.json','application/json',JSON.stringify(searchData())];
  // Directory URLs are finite. Build both formats from the same ordered
  // catalogue, even for the larger preflop and equity listings.
  const hints=programs.root.map(href=>`<link rel="modulepreload" href="${href}">`).join('');
  for(const key of directoryKeys){
    const path='/study/index/'+key;
    const doc=studyText(path);
    const {title,html}=documentContent(doc,{htmlLinks:true});
    const page=frame('', '<article class="document">'+html+'</article>');
    const seo=key==='approach'
      ?{jsonLd:[breadcrumbLd([['首頁','/'],['MTT 學堂','/study'],[title,path]])]}
      :{robots:'noindex,nofollow'};
    yield [path,'text/html',documentPage({path,title,page,hints,description:summaryFromDoc(doc),...seo})];
    yield [path+'.md','text/markdown',doc];
  }
  const sitemapUrls=['/','/study','/support','/privacy','/study/index/approach'];
  for(const route of routeByKey.values()){
    const seo=TOPIC_SEO[route.key];
    const hubPath='/study/topic/'+route.key;
    sitemapUrls.push(hubPath);
    const crumbItems=[['首頁','/'],['MTT 學堂','/study'],[route.label,hubPath]];
    const body=frame('advanced',topicHubPage(route),breadcrumbNav(crumbItems),{standalone:true});
    const jsonLd=[
      {
        '@context':'https://schema.org',
        '@type':'CollectionPage',
        name:seo.title,
        description:seo.description,
        url:SITE_ORIGIN+hubPath,
        inLanguage:'zh-Hant',
      },
      breadcrumbLd(crumbItems),
    ];
    yield [hubPath,'text/html',documentPage({
      path:hubPath,title:seo.title,page:body,description:seo.description,
      jsonLd,script:false,extraStyle:pathStyle,alternateMarkdown:false,
    })];
  }
  for(const entry of [null,...articleById.values()]){
    const lesson=entry?.lesson;
    const study=lesson&&lessonStudy(lesson);
    const path=lesson?'/study/lesson/'+lesson.id:'/study';
    if(lesson)sitemapUrls.push(path);
    const doc=lesson?articleText(entry,study):studyText(path);
    // The reader and Markdown share the same evidence. Do not mount a second copy of the lesson.
    const title=lesson?.title??'MTT 學堂';
    const state=lesson?readerData(lesson,study):{chapters:chapters.map((_,i)=>syllabus(i)),bookmarks:chapterLinksByPath};
    if(lesson)state.doc=doc;
    const json=JSON.stringify({...state,preload:{panels:preload.reader(state,study?.report).panels}}).replaceAll('<','\\u003c');
    const reader='<script type="application/json" id="reader-data">'+json+'</script>';
    const view=lesson?textLinks(path,entry)+readingPage(lesson,entry,study):courseMap()+topicLinksStrip();
    const reference=lesson?'':`<noscript><nav aria-label="完整主課目錄">
      ${chapters.map(c=>`<h2>${c.name}</h2><ol>${c.list.map(l=>`<li><a href="/study/lesson/${l.id}">${escapeHtml(l.title)}</a></li>`).join('')}</ol>`).join('')}
      <h2>歷史牌局復盤</h2><ol>${seriesByKey.get('reviews').list.map(l=>`<li><a href="${SITE_ORIGIN}/study/lesson/${l.id}">${escapeHtml(l.title)}</a></li>`).join('')}</ol>
      </nav></noscript><a class="back" href="/study.md">全部課程文字索引</a>　<a class="back" href="${SITE_ORIGIN}/study/index/flops">翻牌報表目錄</a>`;
    const routeKey=entry&&['advanced','case'].includes(entry.kind)?entry.chapter?.route:null;
    const route=routeKey?routeByKey.get(routeKey):null;
    const crumbItems=lesson
      ?[
        ['首頁','/'],
        ['MTT 學堂','/study'],
        ...(route?[[route.label,'/study/topic/'+route.key]]:[]),
        [title,path],
      ]
      :[['首頁','/'],['MTT 學堂','/study']];
    const page=frame(!entry||entry.kind==='core'?'map':'advanced',view+reference,lesson?breadcrumbNav(crumbItems):'');
    const pageTitle=lesson
      ?lessonSeoTitle(title,{kind:entry.kind,route:routeKey,tags:lesson.tags})
      :'MTT 德州撲克學堂：翻前、翻牌、轉牌與 ICM 策略教材';
    const description=lesson
      ?lessonSeoDescription(lesson,{kind:entry.kind,route:routeKey,fallback:summaryFromDoc(doc)})
      :`免費閱讀 ${chapters.length} 章德州撲克 MTT 核心課程與 7 大進階專題（翻前、翻牌、轉牌、ICM、決賽桌、PKO、反例），從 ${core.length} 堂主課開始，再依位置和碼量查閱 GTO Wizard 牌例。`;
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
        breadcrumbLd(crumbItems),
      ]
      :[
        {
          '@context':'https://schema.org',
          '@type':'CollectionPage',
          name:pageTitle,
          description,
          url:SITE_ORIGIN+path,
          inLanguage:'zh-Hant',
        },
        breadcrumbLd(crumbItems),
      ];
    yield [path,'text/html',documentPage({
      path,title:pageTitle,page,sheet:lesson?sheet:null,reader,description,
      ogType:lesson?'article':'website',jsonLd,
    })];
    yield [path+'.md','text/markdown',doc];
  }
  const sitemap='<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+
    sitemapUrls.map(p=>`  <url><loc>${escapeHtml(SITE_ORIGIN+p)}</loc></url>`).join('\n')+'\n</urlset>\n';
  yield ['/sitemap.xml','application/xml',sitemap];
  const rules=toolRoutes.map(route=>'Disallow: /study/'+route+'/').join('\n');
  yield ['/robots.txt','text/plain',`User-agent: *\nAllow: /\n${rules}\n\nSitemap: ${SITE_ORIGIN}/sitemap.xml\n`];
}

// Publish membership only. A direct chart request never needs to unpack
// strategy rows or calculate a distribution to validate a pinned hand.
export function equityIndex(programs){
  const combos={},scenes={},assets=[];
  let next=0;
  const lookup=new Map();
  function assetIndex(url){
    if(!lookup.has(url))lookup.set(url,assets.push(url)-1);
    return lookup.get(url);
  }
  for(const [id,scene] of Object.entries(STUDY_DATA['equity.json'])){
    const mask=[];
    function add(combo){
      const slot=combos[combo]??=next++;
      mask[slot>>3]|=1<<(slot&7);
    }
    for(const player of Object.values(scene.players))for(const [combo] of player.rows)add(combo);
    for(const player of Object.values(STUDY_DATA['deals.json'][id]?.players??{})){
      for(const [combo] of JSON.parse(player.rows))add(combo);
    }
    const prices=orderedPlayers(scene).map(([seat])=>replyLines(id,seat).flatMap(line=>[line.id,line.code]));
    scenes[id]={mask:Buffer.from(mask).toString('base64'),prices,
      files:preload.direct('/study/equity/'+id).map(assetIndex)};
  }
  const page=frame('tools','<p role="status">正在載入勝率圖…</p><a href="EQUITY_PATH.md">閱讀文字版</a>');
  const hints=['/study.js',...programs.equity].map(href=>`<link rel="modulepreload" href="${href}">`).join('');
  const html=documentPage({title:'勝率分布',description:'比較兩家手牌的勝率、到達權重和不同門檻下的範圍占比。',path:'EQUITY_PATH',page,hints:hints+'EQUITY_DATA',robots:'noindex,nofollow'});
  return {html,scenes,combos,assets};
}
