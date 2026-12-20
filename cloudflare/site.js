import logo from '../chrome-extension/icons/icon128.png';
import {version} from "../chrome-extension/manifest.json";

const release = `https://github.com/a00012025/ai-poker-wizard/releases/tag/ext-v${version}`;
const issues = "https://github.com/a00012025/ai-poker-wizard/issues";
const bot = "https://t.me/ai_poker_wizard_bot";

const styles = `
:root{color-scheme:dark;--gold:#f3ca64;--cyan:#58ebef;--text:#f5f7ff;--dim:#bcc9dd;--line:#293c5e}
*{box-sizing:border-box;min-width:0}
body{margin:0;color:var(--text);background:radial-gradient(ellipse at 85% 0%,#123557,transparent 42rem),#080f27;font:16px/1.85 system-ui,"PingFang TC","Microsoft JhengHei",sans-serif;overflow-wrap:anywhere}
header,main,footer{margin:auto;width:min(1100px,90%)}
header,footer,nav,.line,.actions,.brand{display:flex;align-items:center;gap:1.4rem;flex-wrap:wrap}
header,footer,.line{justify-content:space-between}
header{padding:23px 0;border-bottom:1px solid var(--line)}
footer{margin-top:64px;padding:25px 0 45px;border-top:1px solid var(--line);font-size:14px;color:var(--dim)}
a{color:var(--gold);text-underline-offset:.23em}
nav a,.brand,.cta{text-decoration:none}
nav a{color:var(--dim);font-size:15px}
a:hover,nav [aria-current]{color:white;text-decoration:underline}
a:focus-visible{outline:3px solid var(--gold);outline-offset:5px}
.brand{color:white;gap:.65rem;font-size:18px;font-weight:750}
.brand img{border-radius:50%}
.hero{display:grid;grid-template-columns:1.2fr 1fr;gap:6%;padding:clamp(54px,8vw,105px) 0;align-items:center}
h1,h2,h3,p,figure{margin:0}
h1{font-size:clamp(34px,5vw,59px);line-height:1.28;margin:14px 0 23px;letter-spacing:-.025em}
em{color:var(--cyan);font-style:normal}
.kicker{color:var(--gold);font-style:normal}
.kicker,figcaption{font:650 12px/1.6 ui-monospace,monospace;letter-spacing:.13em}
p,li{color:var(--dim)}
p strong,li strong{color:var(--text)}
.actions{margin:30px 0 18px}
.cta{background:var(--gold);color:#091530;padding:11px 20px;border-radius:10px;font-weight:750}
.cta:hover{background:#ffe19a;color:#091530;text-decoration:none}
small,figcaption{color:var(--dim)}
figure{border-radius:24px;border:1px solid #345474;background:linear-gradient(145deg,#123457,#0e1a36 62%);padding:clamp(20px,3vw,36px);box-shadow:0 25px 70px #0004}
figure h2{font-size:24px}
figure h2 span{color:var(--gold);margin-right:7px}
figure b{font-variant-numeric:tabular-nums}
figure .line{margin-top:26px;font-size:15px;gap:.4rem}
figure .line b{color:var(--gold)}
figure small{margin-top:22px;display:block;border-top:1px solid #ffffff24;padding-top:18px}
meter{display:block;width:100%;height:9px;margin-top:11px;border:none;appearance:none;background:#304666;border-radius:6px}
meter::-webkit-meter-bar{background:#304666;border:none;height:9px}
meter::-webkit-meter-optimum-value{background:var(--cyan);border-radius:6px}
meter::-moz-meter-bar{background:var(--cyan)}
h2{line-height:1.5;font-size:26px;margin:10px 0 18px}
h3{font-size:18px;margin:11px 0 7px}
.steps{display:grid;grid-template-columns:repeat(3,1fr);gap:18px;margin:25px 0 16px}
.steps section{padding:23px;background:#101e39;border-radius:17px;border:1px solid var(--line)}
code{padding:.12em .35em;background:#203753;color:#b4f8fa;border-radius:5px;font-size:.93em}
article{margin:60px auto;max-width:780px}
article h1{font-size:clamp(32px,5vw,48px)}
article h2{font-size:22px;margin:32px 0 10px;padding-top:24px;border-top:1px solid var(--line)}
article p+p,li+li{margin-top:12px}
ul{padding-left:1.25rem}
li::marker{color:var(--gold)}
@media(max-width:780px){.hero,.steps{grid-template-columns:1fr;gap:24px}header,footer{gap:14px}nav{gap:16px}article{margin:35px auto}.hero h1{font-size:clamp(32px,8vw,50px)}}
`;

const home = `
<section class="hero">
  <div>
    <div class="kicker">CHROME EXTENSION　 /　 V3.0</div>
    <h1>把賽後的疑問<br><em>變成明天的練習</em></h1>
    <p>在 Chrome 側欄重看一手牌，先寫下當時的判斷，再比較各動作的期望值。選出想重練的決策，在自己的 GTO Wizard 開始練習。</p>
    <div class="actions"><a class="cta" href="${release}">下載擴充功能 ↗</a><a href="#install">安裝指南 ↓</a></div>
    <small>桌面版 Chrome 116 以上 · 需 Telegram 配對與本人 GTO Wizard 帳號</small>
  </div>
  <figure>
    <figcaption>側欄示意　 /　 DAILY TRAINING</figcaption>
    <h2><span>♠</span> 今日訓練</h2>
    <div class="line"><strong>翻前 · BB Defense</strong><b>50 / 50</b></div>
    <meter value="50" max="50" aria-label="翻前練習完成手數">50 / 50</meter>
    <div class="line"><strong>翻後 · SRP IP vs Blinds</strong><b>12 / 50</b></div>
    <meter value="12" max="50" aria-label="翻後練習完成手數">12 / 50</meter>
    <small>練完按「更新成績」，未完成的課表下次可以接著練。</small>
  </figure>
</section>
<section id="install">
  <div class="kicker">GET STARTED</div>
  <h2>第一次使用</h2>
  <p>配對後會自動同步 GTO Wizard 登入憑證至後端，讓服務以你的帳號查詢與建立練習。請先閱讀<a href="/privacy">隱私權政策</a>。</p>
  <div class="steps">
    <section><div class="kicker">01 / INSTALL</div><h3>安裝與固定</h3>
      <p>從<a href="${release}">發行頁</a>下載 <code>ai-poker-wizard-gtow-sync-v${version}.zip</code> 並解壓縮。開啟 <code>chrome://extensions</code>，啟用開發人員模式，選「載入未封裝項目」並選取解壓後的資料夾。將圖示固定到工具列。</p></section>
    <section><div class="kicker">02 / PAIR</div><h3>配對這台瀏覽器</h3>
      <p>私訊 <a href="${bot}">@ai_poker_wizard_bot</a>，輸入 <code>/pair</code>。五分鐘內點開擴充功能，貼上 12 碼配對碼，選「配對並自動同步」。每台瀏覽器都要使用新的配對碼。首次同步成功後會自動開啟每日匯入、訓練同步與週報，可用 <code>/schedule off</code> 停用。</p></section>
    <section><div class="kicker">03 / TRAIN</div><h3>開啟側欄</h3>
      <p>登入自己的 <a href="https://app.gtowizard.com/">GTO Wizard</a>，再點「開啟訓練與查詢側欄」。建立今日兩組練習，或帶入本人的分享手牌，選擇想練的決策點。可用題目依訂閱與解庫涵蓋範圍而定。</p></section>
  </div>
  <p>用「收藏」記下手牌或練習連結，在「進度」查看各組成績。<a href="/support">配對與使用疑難排解 →</a></p>
</section>`;

const privacy = `
<article>
  <div class="kicker">PRIVACY　 /　 2026-12-19</div>
  <h1>隱私權政策</h1>
  <p>本政策說明 AI Poker Wizard 團隊如何透過 Chrome 擴充功能、配對服務與賽後教練後端處理資料。閱讀本網站無須登入。請只配對自己的帳號，不要提交其他玩家的真名、聯絡方式或未經同意的私人資料。</p>
  <h2>ChatGPT 賽後查詢</h2>
  <p>連結 ChatGPT 時，Auth0 處理登入與授權。服務以已驗證的 Telegram ID 識別帳號，並以 <code>review:read</code> 權限提供唯讀查詢。解庫查詢僅使用該帳號自己的 GTO Wizard 授權。</p>
  <p>ChatGPT 會將工具需要的手牌、牌面、籌碼及行動等參數傳給後端，並接收查詢結果。需要解庫時，後端以你本人的 GTOW 授權查詢對應情境。GTOW 權杖不會回傳給 ChatGPT。可在 ChatGPT 中中斷連結，已保存的對話請在 ChatGPT 中管理。中斷連結不會清除後端的 GTOW 授權。</p>
  <h2>配對與登入授權</h2>
  <p>Telegram Bot 會取得你的 Telegram 使用者 ID、名稱及使用者名稱，用來辨識帳號和產生一次性配對碼。配對服務保存裝置識別碼、名稱、憑證雜湊及同步時間，讓你管理各台裝置。</p>
  <p>擴充功能會在 <code>app.gtowizard.com</code> 讀取頁面的 GTO Wizard（GTOW）登入授權資料。配對後，會透過 HTTPS 自動傳送<strong>存取權杖、更新權杖、GTOW 用戶端識別碼與到期時間</strong>給後端。這些資料讓後端能代表你使用 GTOW、更新已到期的授權、查詢手牌、建立練習及同步成績。請只在信任的裝置上配對。</p>
  <p>Chrome 本機儲存可撤銷的裝置憑證、帳號與裝置標籤、同步狀態、時間及權杖指紋。擴充功能不把原始 GTOW 權杖寫入 Chrome 擴充功能儲存區。若主動使用手動備援，含權杖的 <code>/settoken</code> 指令會寫入系統剪貼簿，送出後也會經過 Telegram。請勿轉傳，使用後請覆蓋剪貼簿。</p>
  <h2>手牌、訓練與服務提供者</h2>
  <ul>
    <li><strong>Cloudflare</strong> 提供網站與 API 入口，處理請求、網路位址及必要的連線資訊，再將相關資料交由服務後端或資料庫處理。</li>
    <li><strong>Supabase</strong> 提供後端資料庫，保存帳號、GTOW 登入憑證、裝置與同步紀錄、課表、成績、收藏的手牌文字、練習連結、筆記及完成狀態。</li>
    <li><strong>GTO Wizard</strong> 提供手牌明細、策略資料、練習與成績。使用「帶入目前分頁」時，擴充功能會辨識目前分頁的 GTOW 分享連結，建立練習時會使用手牌識別碼。</li>
    <li><strong>OpenAI</strong> 協助手牌解析與教練解說。查詢時，手牌描述、你的判斷、追問與相關分析內容會依需要送交模型處理。後端記錄用量及處理時間。請勿把密碼、權杖或配對碼寫入手牌或提問。</li>
    <li>手動匯入會保存本人的實戰手牌與決策紀錄，並透過 Telegram 通知結果。首次同步 GTOW 授權成功後會自動開啟每日手牌匯入、訓練同步和 Telegram 個人週報。私訊 Bot 輸入 <code>/schedule off</code> 可停用並保留資料。後續同步不會重啟排程，可用 <code>/schedule on</code> 恢復。</li>
  </ul>
  <p>上述資料用於提供、維護及保護這些功能。AI Poker Wizard 不出售使用者資料，也不用於個人化廣告。外部服務另依各自的政策處理與保存資料。</p>
  <h2>資料保存與刪除</h2>
  <p>配對碼五分鐘內有效。服務清理同步紀錄時，會移除建立超過 7 天的配對紀錄和超過 180 天的同步事件。裝置、訓練、用量及收藏等帳號資料目前沒有統一的自動到期日。單純移除擴充功能不會刪除伺服器資料。</p>
  <ul>
    <li>在側欄「收藏」按「刪除」，可刪除該筆伺服器收藏。另存於 GTOW 的練習需在 GTOW 管理。</li>
    <li>按「解除這台裝置」可撤銷這台瀏覽器的存取並清除本機配對資料。也能私訊 Bot，以 <code>/devices</code> 列出裝置，再用 <code>/revoke 裝置ID</code> 撤銷指定裝置。</li>
    <li>私訊 Bot 輸入 <code>/logout</code>，可清除後端儲存的 GTOW 登入憑證並撤銷所有配對裝置。課表、收藏、歷史紀錄與外部服務資料仍會保留。</li>
  </ul>
  <h2>聯絡與帳號資料請求</h2>
  <p>如需查閱、更正或刪除其他資料，請在 <a href="${issues}">GitHub Issues</a> 提出不含個資的聯絡請求，請維護者安排私下確認身分與處理範圍。<strong>請勿公開帳號 ID、配對碼、權杖、手牌或截圖。</strong></p>
</article>`;

const support = `
<article>
  <div class="kicker">SUPPORT</div>
  <h1>使用支援</h1>
  <p>初次使用請先看<a href="/#install">安裝與配對指南</a>。AI Poker Wizard 僅供賽後復盤與訓練，請勿在對局進行中查詢策略。</p>
  <h2>ChatGPT 無法連線或查詢</h2>
  <p>所有使用者都能用自己的 Telegram 帳號完成 Auth0 登入，使用賽後研究功能。可先用模擬手牌測試牌型辨識。若只有解庫查詢失敗，請確認同一帳號已配對，並在擴充功能重新同步自己的 GTOW 授權。請勿在聊天中貼上任何權杖。</p>
  <h2>沒有側欄，或配對碼失效</h2>
  <p>請使用桌面版 Chrome 116 以上。在 <code>chrome://extensions</code> 確認 AI Poker Wizard 已啟用。手動安裝版更新時，請用新版檔案覆蓋舊資料夾後重新載入擴充功能。</p>
  <p>私訊 <a href="${bot}">Telegram Bot</a> 輸入 <code>/pair</code>，五分鐘內在工具列貼上新配對碼。若換了瀏覽器或使用者設定檔，需要重新配對。</p>
  <h2>GTOW 未連線，或成績沒有更新</h2>
  <p>在同一個 Chrome 設定檔登入 <a href="https://app.gtowizard.com/">GTO Wizard</a>，重新整理 GTOW 分頁。點工具列圖示，展開「帳號與同步」，確認最後同步時間。必要時使用「立即同步目前 GTOW token」。</p>
  <p>從今日課表的連結進入對應練習，練完回到「訓練」按「更新成績」。自行開啟的其他練習不一定計入今日兩組。練習分數僅反映練習表現。</p>
  <h2>找不到決策點或無法分析</h2>
  <p>請使用自己帳號能開啟的 GTOW Analyze 分享手牌。若無法建立精確練習，改選其他決策點或自選主題。文字查詢請提供人數、位置、籌碼、花色、各街動作及你的判斷，並留意解庫限制與近似提示。</p>
  <h2>遺失裝置或停止使用</h2>
  <p>私訊 Bot 輸入 <code>/devices</code>，再用 <code>/revoke 裝置ID</code> 撤銷單一裝置。若要清除後端 GTOW 憑證並撤銷全部裝置，請用 <code>/logout</code>。其他紀錄的處理方式請見<a href="/privacy">隱私權政策</a>。</p>
  <h2>回報問題</h2>
  <p>請到 <a href="${issues}">GitHub Issues ↗</a> 提供 Chrome 與擴充功能版本、重現步驟及已去識別化的錯誤訊息。這是公開討論區，請勿附上帳號、權杖、配對碼、手牌連結、私人截圖或完整日誌。</p>
</article>`;

const pages = new Map([
  ["/", ["賽後復盤與訓練", home]],
  ["/privacy", ["隱私權政策", privacy]],
  ["/support", ["使用支援", support]],
]);

function html(path, title, content) {
  const links = [["/", "產品"], ["/study", "MTT 學堂"], ["/support", "支援"], ["/privacy", "隱私權政策"]]
    .map(([url, name]) => `<a href="${url}"${path === url ? ' aria-current="page"' : ""}>${name}</a>`).join("");
  return `<!doctype html><html lang="zh-Hant"><head>
    <meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
    <link rel="icon" href="/logo.png"><meta name="theme-color" content="#080f27"><title>${title} · AI Poker Wizard</title>
    <style>${styles}</style></head><body>
    <header><a class="brand" href="/"><img src="/logo.png" alt="" width="42" height="42">AI Poker Wizard</a><nav aria-label="主選單">${links}</nav></header>
    <main>${content}</main>
    <footer><span>AI Poker Wizard · 僅供賽後使用</span><nav aria-label="頁尾">${links}</nav></footer></body></html>`;
}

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

// Encode only what the reader has requested. A cancelled download leaves no
// full-size byte copy on the isolate. encodeInto never splits a UTF-8 character.
function studyScript(){
  const encoder=new TextEncoder();
  const {prefix,data,suffix}=STUDY_SCRIPT,parts=[prefix,data,suffix];
  let index=0,offset=0;
  return new ReadableStream({
    pull(controller){
      const text=parts[index];
      const bytes=new Uint8Array(Math.min(65536,3*(text.length-offset)));
      // Limit the input as well. One extra code unit keeps the low surrogate
      // available if a pair begins at the boundary.
      const {read,written}=encoder.encodeInto(text.slice(offset,offset+bytes.length+1),bytes);
      controller.enqueue(bytes.subarray(0,written));
      offset+=read;
      if(offset===text.length){
        offset=0;
        if(++index===parts.length)controller.close();
      }
    },
  });
}

function currentScript(request,etag){
  const tags=request.headers.get('If-None-Match');
  if(!tags)return false;
  return tags==='*'||tags.split(',').some(tag=>tag.trim().replace(/^W\//,'')===etag.slice(2));
}

const directories=new Map([
  ['/study/topics.json',()=>topicData(STUDY_COVERAGE)],
  ['/study/search.json',searchData],
]);

// Lesson construction reads some hands during module evaluation. Drop those
// too. Rendering is synchronous and the script stream only reads packed text.
STUDY_MEMO.clear();
function fetchPage(request){
  try{
    if (!["GET", "HEAD"].includes(request.method)) {
      return new Response(null, {status:405, headers:{Allow:"GET, HEAD"}});
    }
    const url=new URL(request.url);
    const path = url.pathname.replace(/\/$/, "") || "/";
    if (path === "/study" || path.startsWith("/study/") || ["/llms.txt","/study.md","/study.js"].includes(path)) {
      const js = path==='/study.js';
      const directory=directories.get(path);
      const reader=js&&url.searchParams.get('reader')==='1';
      const etag=reader?STUDY_READER.etag:STUDY_SCRIPT.etag;
      const index=path==='/llms.txt'||path==='/study/llms.txt';
      const key=index?'/study':path.replace(/\.md$/,'');
      const doc=js||directory?null:studyText(key);
      const type=index?'plain':js?'javascript':path.endsWith('.md')?'markdown':'html';
      const cached=js&&currentScript(request,etag);
      let body=null;
      if(request.method!=='HEAD'&&!cached){
        if(directory)body=JSON.stringify(directory());
        else if(js)body=reader?STUDY_READER.code:studyScript();
        else if(doc)body=type==='html'?studyPage(key,doc):doc;
      }
      if(doc||js||directory)return new Response(body, {
        status:cached?304:200,
        headers: {
          ...(js?{ETag:etag}:{}),
          "Content-Type": (directory?"application/json":"text/"+type)+"; charset=utf-8",
          "Cache-Control": "public, max-age=60",
          "Content-Security-Policy": "default-src 'none'; connect-src 'self'; script-src 'self'; style-src 'unsafe-inline'; img-src 'self'; base-uri 'none'; frame-ancestors 'none'; form-action 'none'",
          "Referrer-Policy": "no-referrer", "X-Content-Type-Options": "nosniff",
        },
      });
    }
    if (path === "/logo.png") {
      return new Response(request.method === "HEAD" ? null : logo, {
        headers: {"Content-Type": "image/png", "Cache-Control": "public, max-age=86400"},
      });
    }
    const page = pages.get(path);
    const [title, content] = page || ["找不到頁面", '<article><h1>找不到頁面</h1><a href="/">回到首頁</a></article>'];
    return new Response(request.method === "HEAD" ? null : html(path, title, content), {
      status: page ? 200 : 404,
      headers: {
        "Content-Type": "text/html; charset=utf-8",
        "Cache-Control": "public, max-age=300",
        "Content-Security-Policy": "default-src 'none'; img-src 'self'; style-src 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'",
        "Referrer-Policy": "no-referrer",
        "X-Content-Type-Options": "nosniff",
      },
    });
  }finally{
    STUDY_MEMO.clear();
  }
}
export default {fetch:fetchPage};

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
    const json=JSON.stringify({...state,doc,aliases:library.map(l=>l.id)}).replaceAll('<','\\u003c');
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
<script type="module" src="/study.js${light?'?reader=1':''}"></script></head>
<body><div id="app">${page}</div>${payload}</body></html>`;
}
