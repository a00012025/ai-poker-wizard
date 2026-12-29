import {classes} from './study/hand-classes.js';
import {equitySegments,validSelection} from './study/equity-route.js';
import {arcanaStyles} from "./arcana-styles.js";
import {crystalStyles} from "./crystal-styles.js";
import {orbitStyles} from "./orbit-styles.js";
import {portalStyles} from "./portal-styles.js";
import pairing from "./pairing.webp";
import { compassStyles } from "./compass-styles.js";
import logo from '../chrome-extension/icons/icon128.png';
import icon48 from '../chrome-extension/icons/icon48.png';
import {version} from "../chrome-extension/manifest.json";
import { styles } from "./site-styles.js";
import { homeThemeColor } from "./theme.js";
import { SITE_ORIGIN, escapeHtml, seoHead } from "./seo.js";

const chromeStore = "https://chromewebstore.google.com/detail/ai-poker-wizard/aacckacipmcdnfnoejembkeneabeaeof";
const issues = "https://github.com/a00012025/ai-poker-wizard/issues";
const bot = "https://t.me/ai_poker_wizard_bot";

import poster from "./conjurer.webp";
import deck from "./deck.webp";
import abilities from "./abilities.webp";
import example from "./study-example.webp";
import training from "./training.webp";
import cinzel from "./fonts/cinzel.woff2";
import ming from "./fonts/ming.woff2";

const assets=new Map([
  ["/pairing.webp",[pairing,"image/webp"]],
  ["/abilities.webp",[abilities,"image/webp"]],["/study-example.webp",[example,"image/webp"]],
  ["/training.webp",[training,"image/webp"]],
  ["/conjurer.webp",[poster,"image/webp"]],["/deck.webp",[deck,"image/webp"]],
  ["/cinzel.woff2",[cinzel,"font/woff2"]],["/ming.woff2",[ming,"font/woff2"]],
]);

const home = `
<section class="flight">
  <div class="lens">
    <div class="conjurer"><img src="/conjurer.webp" alt="" fetchpriority="high"></div>
    <canvas aria-hidden="true"></canvas>
    <div class="rift" aria-hidden="true"></div>
    <div class="hero">
      <h1>最懂你的<span>個人化撲克成長系統</span></h1>
      <p>跟 AI 教練學策略，從自己的牌局找出下一步該練什麼。</p>
      <div class="actions"><a class="cta" href="/study">開始學習 ↗</a><a href="#tools">探索功能 ↓</a></div>
    </div>
    <a class="scroll" href="#start">使用指南　↓</a>
  </div>
</section>
<nav class="compass" aria-label="頁面章節" hidden>
  <a href="#tools">功能</a><a href="#coach">教練</a><a href="#training">訓練</a><a href="#start">開始</a><a href="#mcp">MCP</a><a href="#install">安裝</a>
</nav>
<dialog class="preview" aria-label="圖片檢視"><button type="button" aria-label="關閉圖片">×</button><img alt=""></dialog>
<script src="/deal.js?v=arcane" defer></script>
<section class="paths" id="tools">
  <div class="feature">
    <div>
      <small>THE DECK</small>
      <h2>一套完整的<br>撲克成長系統</h2>
      <p>第一次打多桌錦標賽（MTT），可以從起手牌讀起。已經打了幾萬手？帶著你的牌譜來，看看哪些打法最值得花時間調整。</p>
    </div>
    <img src="/deck.webp" alt="" width="990" height="660">
  </div>
  <div class="arcana">
    <a href="/study"><small>I · LEARN</small><strong>建立策略觀念</strong>
      <span>從翻牌前範圍到決賽桌，讀完一個觀念，換個位置或籌碼深度，看看策略怎麼變。</span><b>進入 MTT 學堂 ↗</b></a>
    <a href="#mcp"><small>II · EXPLORE</small><strong>查解庫，比打法</strong>
      <span>用自己的 GTO Wizard 解庫查詢求解器（Solver）策略，比較跟注、加注的頻率與期望值（EV）。</span><b>設定 MCP ↓</b></a>
    <a href="#install"><small>III · TRAIN</small><strong>練出牌感</strong>
      <span>想練大盲防守？挑一手牌裡的決策點，在 GTO Wizard 反覆練習同類情境，熟悉範圍的邊界。</span><b>安裝訓練側欄 ↓</b></a>
    <a href="#coach"><small>IV · REVIEW</small><strong>拆解每一手牌</strong>
      <span>賽後把手牌截圖傳給 AI 教練，逐街檢討。遇到看不懂的建議，接著問它背後的理由。</span><b>看教練怎麼解釋 ↓</b></a>
    <a href="#diagnosis"><small>V · ANALYZE</small><strong>找出打法漏洞</strong>
      <span>把線上實戰按行動路線分組，對照樣本數與 EV 損失，找出長期最傷籌碼的打法。</span><b>看實戰分析 ↓</b></a>
    <a href="#training"><small>VI · PLAN</small><strong>排出專屬課表</strong>
      <span>把需要補強的情境帶進每週計畫。每天打開側欄，從翻牌前、翻牌後各一組練習開始。</span><b>看訓練計畫 ↓</b></a>
  </div>
</section>
<section id="coach" class="guide story">
  <div>
    <div class="crystal" aria-hidden="true">
      <div class="astrolabe"><i></i><i></i><i></i></div>
      <div class="sphere"><i></i></div>
    </div>
    <small>AI COACH</small>
    <h2>教練，為什麼<br>這手可以加注？</h2>
    <p>把你對這手牌的推理告訴教練，讓它陪你查數據、拆假設。連上自己的 GTO Wizard，還能追問某一街換個下注尺度會怎樣。</p>
    <a class="cta" href="${bot}">在 Telegram 問教練 ↗</a>
    <p><a href="#mcp">在 ChatGPT 或 Claude 研究策略 ↓</a></p>
  </div>
  <div class="reading">
    <small>學堂問答示例 · 千人錦標賽</small>
    <blockquote>八人桌，每人 30 個大盲。從剩 180 人打到剩 160 人，按鈕位率先加注的頻率從 43.41% 升到 46.29%。是大盲更常棄牌了嗎？</blockquote>
    <p><b>AI 教練</b>剛好相反。按鈕位加注到 2 個大盲、小盲棄牌後，大盲的棄牌率從 26.21% 降到 19.14%。再看他怎麼繼續打。</p>
    <img src="/study-example.webp" width="1380" height="738" loading="lazy" alt="剩 180 人到 160 人，大盲平跟率從 59.62% 升到 70.18%，全下率從 3.72% 降到 0.8%。">
    <p>大盲更常平跟，也更少全下。對按鈕位來說，這代表更多機會用原來的價格看翻牌，而且翻牌後還能後手行動。</p>
    <a href="/study/lesson/approach-open-button">依學堂解庫改寫 · 查看完整牌例 ↗</a>
  </div>
</section>
<section id="training" class="orbit story">
  <div id="diagnosis"></div>
  <div class="orbit-stage">
    <div class="orbit-intro">
      <small>PERSONAL TRAINING</small>
      <h2>你的牌局，<br>決定下週練什麼。</h2>
      <a class="cta" href="${bot}">開啟 Telegram，輸入 /plan ↗</a>
    </div>
    <div class="orbit-wheel" role="group" aria-live="polite" aria-label="每週訓練流程">
      <div data-stage="實戰">
        <h3>匯入線上手牌</h3>
        <p>配對後上傳牌譜到 GTO Wizard Analyze，再用 Telegram 的 <code>/ingest</code> 匯入。</p>
      </div>
      <div data-stage="分析">
        <h3>找出最大損失</h3>
        <p>按行動路線比較 EV 損失。大盲位的問題出在翻前跟太多，還是翻牌後守不住？</p>
      </div>
      <div data-stage="排課">
        <h3>排出本週重點</h3>
        <p>用 <code>/plan</code> 找重點，<code>/today</code> 看今日課表。每輪 21 個主課日，另穿插弱項複習。</p>
      </div>
      <div data-stage="練習">
        <h3>每天練 100 手</h3>
        <p>從 Chrome 側欄練翻前、翻後各 50 手。更新成績後，用 <code>/training</code> 查進度。</p>
      </div>
      <div data-stage="驗證">
        <h3>實戰有進步嗎？</h3>
        <p>用週報對照同類情境每百次決策的 EV 損失和樣本數。只計合格線上手牌。</p>
      </div>
    </div>
    <figure><img src="/training.webp" width="840" height="1204" loading="lazy" alt="Chrome 側欄的今日課表，包含大盲防守與翻牌後單次加注底池練習。"><figcaption>Chrome 訓練側欄 · 練習進度為示意資料</figcaption></figure>
  </div>
</section>
<section id="start" class="guide">
  <div>
    <small>GET STARTED</small>
    <h2>從哪裡開始？</h2>
    <p>想先讀課、問一手牌，或排一週訓練，選一個你現在用得上的入口。所有策略查詢與教練服務僅供賽後使用。</p>
  </div>
  <div>
    <details name="portal" open><summary><span aria-hidden="true"><svg viewBox="0 0 40 40"><path d="M4 11Q12 10 20 15Q28 10 36 11V29Q28 28 20 33Q12 28 4 29Z M20 15V33 M7 15L16 18 M7 20L16 23 M33 15L24 18 M33 20L24 23 M20 2L21 6L25 7L21 8L20 12L19 8L15 7L19 6Z"/></svg></span>網頁 · MTT 學堂</summary>
      <div><p>先讀 ${STUDY_COUNTS.core} 堂主課，從翻前範圍一路學到轉牌。全站共 ${STUDY_COUNTS.guides.toLocaleString("en-US")} 篇教學，另有 ${STUDY_COUNTS.cases.toLocaleString("en-US")} 則牌例可查。免費閱讀，免登入。</p><a href="/study">進入學堂 ↗</a></div>
    </details>
    <details name="portal"><summary><span aria-hidden="true"><svg viewBox="0 0 40 40"><path d="M20 3L32 15L20 36L8 15Z M8 15H32 M20 3L15 15L20 36L25 15Z"/><ellipse cx="20" cy="21" rx="18" ry="5" transform="rotate(-21 20 21)"/></svg></span>Telegram · 個人教練</summary>
      <div><p>私訊傳送賽後手牌截圖，或用 <code>/review</code> 回顧最近一場線上對局的關鍵決策。查詢解庫與同步訓練需先配對本人 GTO Wizard 帳號。</p><a href="${bot}">私訊教練 ↗</a></div>
    </details>
    <details name="portal"><summary><span aria-hidden="true"><svg viewBox="0 0 40 40"><path d="M21 32H4V7H36V18 M4 13H36 M8 10H9 M12 10H13 M25 16V24 M10 18H21 M10 22H18 M28 21L37 29L33 30L31 35Z"/></svg></span>Chrome · 訓練側欄</summary>
      <div><p>在電腦安裝擴充功能，用 Telegram 配對，即可從每日課表或自己的手牌建立練習。</p><a href="#install">查看安裝指南 ↓</a></div>
    </details>
    <details name="portal"><summary><span aria-hidden="true"><svg viewBox="0 0 40 40"><ellipse cx="20" cy="20" rx="12" ry="17"/><ellipse cx="20" cy="20" rx="8" ry="14"/><path d="M20 11L21 18L26 20L21 22L20 29L19 22L14 20L19 18Z M4 18V22 M36 18V22 M5 20H9 M31 20H35"/></svg></span>ChatGPT 與 Claude · MCP</summary>
      <div><p>透過唯讀 MCP 連接教練服務。用 Telegram 授權就能搜尋教材，另行配對後可查解庫。個人實戰統計與課表請在 Telegram 查看。</p><a href="#mcp">設定 MCP ↓</a></div>
    </details>
  </div>
</section>
<section id="mcp" class="guide">
  <div>
    <h2>設定 MCP</h2>
    <p>MCP（Model Context Protocol）讓你的聊天助手呼叫唯讀工具。用本人 Telegram 登入就能搜尋策略文章，查解庫另需<a href="#install">配對並同步 GTO Wizard</a>。</p>
  </div>
  <div>
    <details open><summary>選擇你的助手</summary>
      <div class="assistant">
        <input id="gpt" name="client" type="radio" checked><label for="gpt">ChatGPT</label>
        <input id="claude" name="client" type="radio"><label for="claude">Claude</label>
        <p>開啟 Plugins → ＋ → Add custom MCP server。填入下方連線資料，描述可填「唯讀撲克賽後研究」。閱讀風險提示後按 Create as a plugin，確認工具並安裝。新對話輸入 <code>@</code> 選取 AI Poker Wizard。<a href="https://developers.openai.com/plugins/deploy/connect-chatgpt">官方說明 ↗</a></p>
        <p>開啟 Connectors → ＋ Add → Add custom connector。填入下方連線資料，選 OAuth → Claude’s OAuth client (CIMD)，新增後按 Connect。在對話的 ＋ → Connectors 啟用。<a href="https://support.claude.com/en/articles/11175166-get-started-with-custom-connectors-using-remote-mcp">官方說明 ↗</a></p>
      </div>
    </details>
    <details open><summary>填入連線資料</summary>
      <div>
        <dl>
          <dt>名稱</dt><dd><code>AI Poker Wizard</code><button hidden>複製名稱</button></dd>
          <dt>網址</dt><dd><code>https://mcp.ai-poker-wizard.app/mcp</code><button hidden>複製網址</button></dd>
          <dt>授權</dt><dd>OAuth，若詢問註冊方式選 CIMD 自動設定，免填 Client ID 和 Client Secret。</dd>
        </dl>
        <p>依提示用本人 Telegram 登入並授權。找不到新增選項時，請檢查帳號方案與工作區權限。</p>
      </div>
    </details>
    <details open><summary>傳這句話測試連線</summary>
      <div>
        <p>查單手牌時先用解庫。想學原理時可直接搜尋影片，遇到不熟的流程再用 <code>get_coaching_guide</code> 查該項說明。</p>
        <blockquote>請用 AI Poker Wizard 的 search_strategy_videos 找一個適合的例子，教我賽後怎麼判斷擠壓全下的阻擋牌。先說明怎麼用、哪些條件下不適用，最後才附原片時間。</blockquote><button hidden>複製提問</button>
        <a href="/support">連線疑難排解 →</a>
      </div>
    </details>
  </div>
</section>
<section id="install" class="guide">
  <div>
    <h2>安裝訓練側欄</h2>
    <p>需要桌面版 Chrome 116 以上、Telegram 和本人 GTO Wizard 帳號。配對後會自動同步登入憑證至後端，以你的帳號查詢與建立練習。請先閱讀<a href="/privacy">隱私權政策</a>。</p>
    <a class="cta" href="${chromeStore}">前往 Chrome 商店安裝 v${version} ↗</a>
  </div>
  <div class="steps">
    <details open><summary>安裝與固定</summary>
      <p>前往 <a href="${chromeStore}">Chrome 線上應用程式商店</a>安裝 AI Poker Wizard，並將圖示固定到工具列。</p></details>
    <details><summary>配對這台瀏覽器</summary>
      <p>私訊 <a href="${bot}">@ai_poker_wizard_bot</a>，輸入 <code>/pair</code>。五分鐘內點開擴充功能，貼上 12 碼配對碼，選「配對並自動同步」。每台瀏覽器都要使用新的配對碼。首次同步成功後會自動開啟每日匯入、訓練同步與週報，可用 <code>/schedule off</code> 停用。</p>
      <img src="/pairing.webp" alt="Chrome 擴充功能尚未配對時的 Telegram 設定畫面" width="720" height="1352" loading="lazy"></details>
    <details><summary>開啟側欄</summary>
      <p>登入自己的 <a href="https://app.gtowizard.com/">GTO Wizard</a>，再點「開啟訓練與查詢側欄」。建立今日兩組練習，或帶入本人的分享手牌，選擇想練的決策點。可用題目依訂閱與解庫涵蓋範圍而定。</p></details>
    <p>用「收藏」記下手牌或練習連結，在「進度」查看各組成績。<a href="/support">配對與使用疑難排解 →</a></p>
  </div>
</section>`;
const privacy = `
<article>
  <div class="kicker">PRIVACY　 /　 2026-12-21</div>
  <h1>隱私權政策</h1>
  <p>本政策說明 AI Poker Wizard 團隊如何透過 Chrome 擴充功能、配對服務與賽後教練後端處理資料。閱讀本網站無須登入。請只配對自己的帳號，不要提交其他玩家的真名、聯絡方式或未經同意的私人資料。</p>
  <h2>ChatGPT 與 Claude 賽後查詢</h2>
  <p>連結 ChatGPT 或 Claude 時，Auth0 處理登入與授權。服務以已驗證的 Telegram ID 識別帳號，並以 <code>review:read</code> 權限提供唯讀查詢。解庫查詢僅使用該帳號自己的 GTO Wizard 授權。</p>
  <p>聊天助手會將工具需要的手牌、牌面、籌碼及行動等參數傳給後端，並接收查詢結果。需要解庫時，後端以你本人的 GTOW 授權查詢對應情境。GTOW 權杖不會回傳給聊天助手。可在對應平台中斷連結，已保存的對話請在該平台管理。中斷連結不會清除後端的 GTOW 授權。</p>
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
  <p>初次使用請先看<a href="/#install">安裝與配對指南</a>。AI Poker Wizard 僅供德州撲克賽後訓練與 AI 教練，請勿在對局進行中查詢策略。</p>
  <h2>ChatGPT 或 Claude 無法連線或查詢</h2>
  <p>先看<a href="/#mcp">MCP 設定指南</a>。所有使用者都能用自己的 Telegram 帳號完成 Auth0 登入，使用賽後研究功能。可先用模擬手牌測試牌型辨識。若只有解庫查詢失敗，請確認同一帳號已配對，並在擴充功能重新同步自己的 GTOW 授權。請勿在聊天中貼上任何權杖。</p>
  <h2>沒有側欄，或配對碼失效</h2>
  <p>請使用桌面版 Chrome 116 以上。在 <code>chrome://extensions</code> 確認 AI Poker Wizard 已啟用並更新至最新版本。</p>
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
  ["/", [
    "AI 德州撲克教練｜MTT 策略學堂與 GTO 復盤系統",
    `德州撲克 MTT 賽後 AI 教練系統，從 ${STUDY_COUNTS.core} 堂主課學習 GTO 策略。收錄 ${STUDY_COUNTS.guides.toLocaleString("en-US")} 篇教學，提供實戰牌譜分析、個人化訓練與 ChatGPT 和 Claude 的 MCP 查詢工具。`,
    home,
  ]],
  ["/privacy", ["隱私權政策", "了解 AI Poker Wizard 如何處理 Telegram 配對、GTO Wizard 授權同步、手牌分析與資料保存刪除方式。", privacy]],
  ["/support", ["使用支援", "AI Poker Wizard 安裝配對、GTO Wizard 同步、MCP 連線與常見問題疑難排解。", support]],
]);

const HSTS = "max-age=31536000";

function html(path, title, description, content, found = true) {
  const links = [["/", "產品"], ["/study", "MTT 學堂"], ["/support", "支援"], ["/privacy", "隱私權政策"]]
    .map(([url, name]) => `<a href="${url}"${path === url ? ' aria-current="page"' : ""}>${name}</a>`).join("");
  const jsonLd = path === "/"
    ? [{"@context": "https://schema.org", "@type": "WebSite", name: "AI Poker Wizard", url: SITE_ORIGIN + "/"}]
    : [];
  const head = seoHead({
    path: found ? path : null,
    title,
    description,
    robots: found ? undefined : "noindex",
    jsonLd,
  });
  return `<!doctype html><html lang="zh-Hant"><head>
    <meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
    <meta name="theme-color" content="${homeThemeColor}"><title>${escapeHtml(title)} · AI Poker Wizard</title>
    ${head}
    <style>${styles}${path === "/" ? arcanaStyles+crystalStyles+orbitStyles+portalStyles+compassStyles : ""}</style></head><body class="${path === "/" ? "home" : "document"}">
    <header><a class="brand" href="/"><img src="/logo.png" alt="" width="42" height="42">AI Poker Wizard</a><nav aria-label="主選單">${path === "/" ? '<a href="#tools">產品功能</a><a href="/study">MTT 學堂</a><a href="#coach">AI 教練</a><a href="#training">訓練系統</a><a href="#mcp">MCP 設定</a><a href="#start">開始使用</a>' : links}</nav></header>
    <main>${content}</main>
    <footer><span><b>AI Poker Wizard</b> · 僅供賽後使用</span><nav aria-label="頁尾">${links}</nav></footer></body></html>`;
}

// Workers consume the bytes before the native write resolves. This keeps
// each download to one 64 KiB buffer, even with several slow readers.
// Standard TransformStream (offline Node) queues references and needs copies.
function studyScript(parts){
  const native=typeof IdentityTransformStream==='function';
  const stream=native?new IdentityTransformStream():new TransformStream();
  const writer=stream.writable.getWriter();
  void writeProgram(parts,writer,native);
  return stream.readable;
}

async function writeProgram(parts,writer,native){
  const encoder=new TextEncoder();
  const bytes=new Uint8Array(65536);
  try{
    for(const text of parts){
      let offset=0;
      while(offset<text.length){
        // Include the low surrogate when a pair starts at the slice boundary.
        const {read,written}=encoder.encodeInto(text.slice(offset,offset+bytes.length+1),bytes);
        await writer.write(native?bytes.subarray(0,written):bytes.slice(0,written));
        offset+=read;
      }
    }
    await writer.close();
  }catch(error){
    // A disconnected reader may have already aborted the writable side.
    await writer.abort(error).catch(()=>{});
  }
}

function currentScript(request,etag){
  const tags=request.headers.get('If-None-Match');
  if(!tags)return false;
  return tags==='*'||tags.split(',').some(tag=>tag.trim().replace(/^W\//,'')===etag.slice(2));
}

function edgeCache(){
  return typeof caches!=='undefined'?caches.default:null;
}

function storeInCache(cache,ctx,key,response){
  if(!cache||!key||response.status!==200)return;
  const task=cache.put(key,response).catch(()=>{});
  if(ctx?.waitUntil)ctx.waitUntil(task);
}

function cachedResponse(hit,head){
  const headers=new Headers(hit.headers);
  headers.set('X-Cache','HIT');
  return new Response(head?null:hit.body,{status:hit.status,headers});
}

function studyResponse(body,type,status=200,etag,immutable=false,extraHeaders={},cacheControl){
  const cc=status>=400?"no-store":cacheControl||(immutable?"public, max-age=31536000, immutable":"public, max-age=300, s-maxage=604800");
  return new Response(body, {
    status,
    headers: {
      ...(etag?{ETag:etag}:{}),
      "Content-Type":type+"; charset=utf-8",
      "Cache-Control":cc,
      "Content-Security-Policy":"default-src 'none'; connect-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; font-src 'self'; img-src 'self'; base-uri 'none'; frame-ancestors 'none'; form-action 'none'",
      "Referrer-Policy":"no-referrer","X-Content-Type-Options":"nosniff",
      "Strict-Transport-Security":HSTS,
      ...extraHeaders,
    },
  });
}

function canonicalLink(htmlPath){
  return `<${SITE_ORIGIN}${htmlPath}>; rel="canonical"`;
}

const toolCacheControl="public, max-age=3600, s-maxage=604800";

function equityPage(path,head,markdown){
  const args=path.split('/').slice(3);
  const [id,key,cut,mode,side,combo,price]=args;
  const {scenes,assets,combos,html}=EQUITY_INDEX;
  const missing=()=>sitePage(path,head);
  if(!equitySegments(args)||!Object.hasOwn(scenes,id)||!validSelection(key,cut,mode,side,combo))return missing();
  const scene=scenes[id];
  if(combo){
    const slot=combos[combo];
    if(slot===undefined||!(atob(scene.mask).charCodeAt(slot>>3)&(1<<(slot&7))))return missing();
  }
  if(price&&!scene.prices[side].includes(price))return missing();
  if(markdown){
    if(!head)return null;
    return studyResponse(null,'text/markdown',200,undefined,false,
      {'X-Robots-Tag':'noindex',Link:canonicalLink(path)},toolCacheControl);
  }
  if(head)return studyResponse(null,'text/html');
  const hints=scene.files.map(i=>`<link rel="preload" as="fetch" href="${assets[i]}" crossorigin>`).join('');
  return studyResponse(html.replaceAll('EQUITY_PATH',path).replace('EQUITY_DATA',hints),'text/html');
}

async function fetchPage(request,env,ctx){
  if(!["GET","HEAD"].includes(request.method)){
    return new Response(null,{status:405,headers:{Allow:"GET, HEAD"}});
  }
  const url=new URL(request.url);
  const local=url.hostname==="localhost"||url.hostname==="127.0.0.1";
  const path=url.pathname.replace(/\/+$/,"")||"/";
  if((!local&&url.protocol==="http:")||(url.pathname.length>1&&url.pathname.endsWith("/"))){
    const scheme=local?url.protocol:"https:";
    return new Response(null,{
      status:301,
      headers:{Location:`${scheme}//${url.host}${path}${url.search}`,"Cache-Control":"public, max-age=86400"},
    });
  }
  const head=request.method==="HEAD";
  const cache=edgeCache();
  if(assets.has(path)){
    const [body,type]=assets.get(path);
    return new Response(head?null:body,{headers:{"Content-Type":type,"Cache-Control":"public, max-age=86400, s-maxage=604800","Strict-Transport-Security":HSTS}});
  }
  if(path==="/deal.js")return new Response(head?null:DEAL_SCRIPT,{headers:{
    "Content-Type":"text/javascript; charset=utf-8","Cache-Control":"public, max-age=300, s-maxage=86400","Strict-Transport-Security":HSTS,
  }});
  try{
    if(path.startsWith('/study/assets/')){
      if(!Object.hasOwn(STUDY_ASSETS,path))return studyResponse(null,'text/plain',404);
      const [start,end,etag]=STUDY_ASSETS[path];
      const cached=currentScript(request,etag);
      if(head||cached)return studyResponse(null,'text/plain',cached?304:200,etag,true,{"X-Robots-Tag":"noindex"});
      const key=cache?new Request(`${url.origin}/__apw_cache/${encodeURIComponent(etag)}`):null;
      const hit=key?await cache.match(key):null;
      if(hit)return cachedResponse(hit,false);
      const raw=(await import('./study-program.js')).slice(start,end);
      const extra=cache?{"X-Robots-Tag":"noindex","X-Cache":"MISS"}:{"X-Robots-Tag":"noindex"};
      storeInCache(cache,ctx,key,studyResponse(raw,'text/plain',200,etag,true,{"X-Robots-Tag":"noindex"}));
      return studyResponse(studyScript([raw]),'text/plain',200,etag,true,extra);
    }
    if(path.startsWith('/study/code/')){
      if(!Object.hasOwn(STUDY_CODE,path))return studyResponse(null,'text/plain',404);
      const etag=STUDY_CODE[path];
      const cached=currentScript(request,etag);
      if(head||cached)return studyResponse(null,'text/javascript',cached?304:200,etag,true,{"X-Robots-Tag":"noindex"});
      const key=cache?new Request(`${url.origin}/__apw_cache/${encodeURIComponent(etag)}`):null;
      const hit=key?await cache.match(key):null;
      if(hit)return cachedResponse(hit,false);
      const raw=(await import('./study-program.js')).code[path];
      const extra=cache?{"X-Robots-Tag":"noindex","X-Cache":"MISS"}:{"X-Robots-Tag":"noindex"};
      storeInCache(cache,ctx,key,studyResponse(raw,'text/javascript',200,etag,true,{"X-Robots-Tag":"noindex"}));
      return studyResponse(studyScript([raw]),'text/javascript',200,etag,true,extra);
    }
    if(path==='/study.js'){
      const reader=['1','2','3','4'].includes(url.searchParams.get('reader'));
      const etag=reader?STUDY_READER.etag:STUDY_ETAG;
      const cached=currentScript(request,etag);
      const cc="public, max-age=3600, s-maxage=604800";
      // Both imports are cached by the module loader. Never initialize the
      // article catalog for a script download or the program for a cache hit.
      if(head||cached)return studyResponse(null,'text/javascript',cached?304:200,etag,false,{"X-Robots-Tag":"noindex"},cc);
      const key=cache?new Request(`${url.origin}/__apw_cache/${encodeURIComponent(etag)}`):null;
      const hit=key?await cache.match(key):null;
      if(hit)return cachedResponse(hit,false);
      const parts=reader?null:(await import('./study-program.js')).default;
      const body=reader?STUDY_READER.code:studyScript(parts);
      const raw=reader?STUDY_READER.code:parts[0];
      const extra=cache?{"X-Robots-Tag":"noindex","X-Cache":"MISS"}:{"X-Robots-Tag":"noindex"};
      storeInCache(cache,ctx,key,studyResponse(raw,'text/javascript',200,etag,false,{"X-Robots-Tag":"noindex"},cc));
      return studyResponse(body,'text/javascript',200,etag,false,extra,cc);
    }
    const textIndex=path==='/llms.txt'||path==='/study/llms.txt';
    const key=textIndex?'/study.md':path;
    if(Object.hasOwn(STUDY_INDEX,key)){
      const {etag,type}=STUDY_INDEX[key];
      const cached=currentScript(request,etag);
      const contentType=textIndex?'text/plain':type;
      const immutable=type==='text/css';
      const extra=textIndex||key.endsWith('.md')
        ?{"X-Robots-Tag":"noindex","Link":canonicalLink(key==='/study.md'?'/study':key.slice(0,-3))}
        :type==='application/json'?{"X-Robots-Tag":"noindex"}:{};
      if(head||cached)return studyResponse(null,contentType,cached?304:200,etag,immutable,extra);
      // Only build-approved names reach this binding. The stream keeps
      // the response independent of the solver modules and their memory.
      const file=key+(type==='text/html'?'.html':'');
      const asset=await env.STUDY_PUBLIC.fetch(new URL(file,url.origin).href);
      if(asset.status!==200)throw new Error('Missing publication');
      return studyResponse(asset.body,contentType,200,etag,immutable,extra);
    }
    if(path.startsWith('/study/')){
      const markdown=path.endsWith('.md');
      const route=markdown?path.slice(0,-3):path;
      const [kind,id,hand,...extra]=route.slice(7).split('/');
      if(kind==='lesson'||kind==='styles')return studyResponse(null,'text/plain',404);
      if(!TOOL_ROUTES.includes(kind)||(kind==='spot'&&(!id||extra.length||hand&&!classes.includes(hand))))
        return sitePage(path,head);
      if(kind==='equity'){
        const response=equityPage(route,head,markdown);
        if(response)return response;
      }
      const cacheKey=cache?new Request(`${url.origin}/__apw_cache/${CACHE_VERSION}${path}`):null;
      const hit=cacheKey?await cache.match(cacheKey):null;
      if(hit)return cachedResponse(hit,head);
      const {renderStudy}=await import('./study-pages.js');
      const page=renderStudy(path,head);
      if(page){
        const baseExtra=page.type==='text/markdown'
          ?{"X-Robots-Tag":"noindex","Link":canonicalLink(path.slice(0,-3))}
          :{};
        const extra=cache?{...baseExtra,"X-Cache":"MISS"}:baseExtra;
        const cc=toolCacheControl;
        const res=studyResponse(page.body,page.type,200,undefined,false,extra,cc);
        if(!head&&cache)storeInCache(cache,ctx,cacheKey,studyResponse(page.body,page.type,200,undefined,false,baseExtra,cc));
        return res;
      }
    }
  }catch{
    return studyResponse(head?null:'學習資料暫時無法載入，請稍後重試。','text/plain',503);
  }
  if (path === "/logo.png" || path === "/favicon-48.png") {
    return new Response(request.method === "HEAD" ? null : path === "/logo.png" ? logo : icon48, {
      headers: {"Content-Type": "image/png", "Cache-Control": "public, max-age=86400, s-maxage=604800", "Strict-Transport-Security": HSTS},
    });
  }
  return sitePage(path,head);
}

function sitePage(path,head){
  const page = pages.get(path);
  const [title, description, content] = page || ["找不到頁面", "", '<article><h1>找不到頁面</h1><a href="/">回到首頁</a></article>'];
  return new Response(head ? null : html(path, title, description, content, !!page), {
    status: page ? 200 : 404,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": page ? "public, max-age=300, s-maxage=86400" : "no-store",
      "Content-Security-Policy": `default-src 'none'; ${path === "/" ? "script-src 'self'; " : ""}font-src 'self'; img-src 'self'; style-src 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'`,
      "Referrer-Policy": "no-referrer",
      "X-Content-Type-Options": "nosniff",
      "Strict-Transport-Security": HSTS,
    },
  });
}
export default {fetch:fetchPage};
