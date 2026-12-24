import {initialAssets} from './study/first-assets.js';
import {preloadCode} from './study/tool-assets.js';
import {toolText} from './study/tool-documents.js';
import {documentContent,documentPage} from './study/document-page.js';
import {frame} from './study/navigation.js';
import {summarize} from './seo.js';

const preload=initialAssets(STUDY_PATHS,STUDY_DATA);
STUDY_MEMO.clear();

// User-selected hands and comparisons have open-ended URLs. Only this
// renderer runs in a Worker, with a fresh set of decoded hands per request.
export function renderStudy(path,head){
  try{
    const key=path.replace(/\.md$/,'');
    const doc=toolText(key);
    if(!doc)return null;
    const type=path.endsWith('.md')?'text/markdown':'text/html';
    if(head||type==='text/markdown')return {type,body:head?null:doc};
    const {title,html}=documentContent(doc,{htmlLinks:true});
    const detail=doc.split('\n').slice(1).find(line=>line.trim()&&!line.startsWith('#'))??'';
    const description=summarize(title+'。'+detail);
    const page=frame('', '<article class="document">'+html+'</article>');
    const scripts=preloadCode(STUDY_PROGRAMS,key.split('/')[2]).map(href=>`<link rel="modulepreload" href="${href}">`);
    const data=preload.direct(key).map(href=>`<link rel="preload" as="fetch" href="${href}" crossorigin>`);
    const hints=scripts.join('')+'\n'+data.join('');
    return {type,body:documentPage({title,path:key,page,hints,description,robots:'noindex,nofollow'})};
  }finally{
    STUDY_MEMO.clear();
  }
}
