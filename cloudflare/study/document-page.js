import {layout} from './layout.js';
import {themeColor} from '../theme.js';

export function documentContent(doc){
  const escaped=doc.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
  const html=escaped.replace(/^### (.+)$/gm,'<h3>$1</h3>').replace(/^## (.+)$/gm,'<h2>$1</h2>')
    .replace(/^# (.+)$/gm,'<h1>$1</h1>').replace(/\[([^\]\n]+)\]\((https:\/\/[^\s)]+)\)/g,'<a href="$2">$1</a>');
  return {title:escaped.split('\n')[0].slice(2),html};
}

export function documentPage({title,path,page,sheet,reader='',hints=''}){
  // Script-driven controls wait for reader hydration. Native hand choices
  // update their panels in CSS and work even if the script never arrives.
  if(reader)page=page.replace(/<(button|select|input(?![^>]*\sdata-native\b))\b/g,'<$1 inert data-pending');
  return `<!doctype html><html lang="zh-Hant"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="theme-color" content="${themeColor}"><link rel="icon" href="/logo.png">
<title>${title} · AI Poker Wizard</title>
<link rel="alternate" type="text/markdown" href="${path}.md">
<link rel="canonical" href="https://ai-poker-wizard.app${path}">
<meta name="description" content="依序學習 MTT 等碼開池、非對稱碼量、ICM、翻牌攻防與轉牌決策，對照 GTO Wizard 的範圍與行動。">
${sheet?`<link id="reader-style" rel="stylesheet" href="${sheet}">`:`<style id="reader-style">${layout}</style>`}
<style id="paper">.support{display:none}[data-pending]{opacity:.6}</style>
${hints}
<script type="module" src="/study.js${reader?'?reader=2':''}"></script></head>
<body><div id="app">${page}</div>${reader}</body></html>`;
}
