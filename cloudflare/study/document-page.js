import {layout} from './layout.js';
import {themeColor} from '../theme.js';
import {escapeHtml,seoHead} from '../seo.js';

const DEFAULT_STUDY_DESCRIPTION='依序學習 MTT 對稱碼量開池、非對稱碼量、ICM、翻牌攻防與轉牌決策，對照 GTO Wizard 的範圍與行動。';

export function documentContent(doc,{demoteHeadings=false,htmlLinks=false}={}){
  const source=htmlLinks
    ?doc.replace(/\(https:\/\/ai-poker-wizard\.app(\/study(?:\/[^\s)]*)?)\.md\)/g,'(https://ai-poker-wizard.app$1)')
    :doc;
  const escaped=escapeHtml(source);
  const shift=demoteHeadings?1:0;
  const html=escaped.replace(/^(#{1,4}) (.+)$/gm,(_,hashes,text)=>{
    const level=Math.min(6,hashes.length+shift);
    return `<h${level}>${text}</h${level}>`;
  }).replace(/\[([^\]\n]+)\]\((https:\/\/[^\s)]+)\)/g,'<a href="$2">$1</a>');
  return {title:source.split('\n')[0].slice(2),html};
}

export function documentPage({title,path,page,sheet,reader='',hints='',description=DEFAULT_STUDY_DESCRIPTION,robots,ogType='website',jsonLd=[],script=true,extraStyle='',alternateMarkdown=true}){
  // Script-driven controls wait for reader hydration. Native hand choices
  // update their panels in CSS and work even if the script never arrives.
  if(reader)page=page.replace(/<(button|select|input(?![^>]*\sdata-native\b))\b/g,'<$1 inert data-pending');
  return `<!doctype html><html lang="zh-Hant"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="theme-color" content="${themeColor}">
<title>${escapeHtml(title)} · AI Poker Wizard</title>
${alternateMarkdown?`<link rel="alternate" type="text/markdown" href="${escapeHtml(path)}.md">`:''}
${seoHead({path,title,description,type:ogType,robots,jsonLd})}
${sheet?`<link id="reader-style" rel="stylesheet" href="${sheet}">`:`<style id="reader-style">${layout}${extraStyle}</style>`}
<style id="paper">.support{display:none}[data-pending]{opacity:.6}</style>
${hints}
${script?`<script type="module" src="/study.js${reader?'?reader=2':''}"></script>`:''}</head>
<body><div id="app">${page}</div>${reader}</body></html>`;
}
