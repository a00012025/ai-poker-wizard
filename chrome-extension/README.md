# AI Poker Wizard 3.0

在桌面版 Chrome 116 以上使用側欄，搭配自己的 GTO Wizard（GTOW）帳號和訂閱。僅供賽後復盤與練習。

## 安裝

1. 到最新 GitHub Release 下載 `ai-poker-wizard-gtow-sync-v3.0.0.zip`。
2. 解壓縮下載檔案。
3. 開啟 `chrome://extensions`，啟用右上角「開發人員模式」。
4. 點擊「載入未封裝項目」，選擇剛才解壓縮的資料夾。
5. 將 **AI Poker Wizard** 固定在 Chrome 工具列。

## 第一次配對

1. 私訊 [@ai_poker_wizard_bot](https://t.me/ai_poker_wizard_bot)，輸入 `/pair`。
2. 五分鐘內將 12 碼配對碼貼到 Extension popup，閱讀並勾選同步說明。
3. 正常開啟並登入 GTO Wizard。

按「開啟訓練與查詢側欄」即可開始使用。工具列的「帳號與同步」會顯示最後成功同步時間。需要重試時可按「立即同步目前 GTOW token」。

## 使用側欄

- **訓練**　點「建立今日兩組練習」後才會在本人 GTOW 帳號建立或沿用練習。每組各 50 手，未開始的組別可換題。練完點「更新成績」，未完成的課表隔天仍可續練。自選主題也可以獨立建立練習。
- **從手牌建立練習**　在「訓練」選擇帶入目前 GTOW shared-hand 分頁，或貼上本人的分享連結或 UUID。選擇決策點後開啟 Trainer。僅支援可精確建立的情境。
- **查詢**　描述已結束的手牌，包含人數、位置、深度、行動及已知牌面，填寫自己的判斷或理由，再查詢各動作頻率與 EV。可針對原手牌追問，重做查詢時會重新分析。請保留解庫覆蓋與近似限制。
- **收藏**　可儲存原始手牌文字或練習連結，撰寫筆記、標記完成及重新作答。
- **進度**　檢視課表及依有效手數加權的 GTOW 練習成績。此分數無法單獨證明實戰進步。

查詢會把你輸入的內容送至 AI Poker Wizard 後端，並依需要使用 OpenAI 和自己的 GTOW 帳號進行分析。收藏與課表儲存在伺服器，解除裝置配對會中止該裝置的存取。

## 手動 `/settoken` 備援

若自動同步服務暫時失敗，先切到已登入的 GTO Wizard 分頁，打開 Extension popup，
點「複製 `/settoken` 指令」，再直接貼到 Telegram bot。Extension 只會在點擊當下
讀取 token 並把完整指令寫入系統剪貼簿，不會顯示或保存 token；貼上後建議複製
其他文字覆蓋剪貼簿內容。

## 匯入 Ledger（僅管理員）

在 GTOW 上傳手牌後，開啟 Extension popup 並點「帳號與同步」中的「同步手牌到 DB」：Extension
會先把當前 session bundle 同步上去，再排入攝取佇列；bot 幾秒內接手，優先沿用
瀏覽器 access token 跑 incremental ingest（對數不符時自動全量補齊）。若 access
token 已實際過期，後端才會用同一組持久化 signing keypair refresh 一次。進度顯示在 popup，
結果同時發到 Telegram。
若剛上傳完顯示「沒有新手牌」，是 GTOW 還在處理檔案，稍後再點一次即可。
Telegram `/devices` 可查看已配對瀏覽器；`/revoke <裝置ID>` 可撤銷單一裝置；
`/logout` 會移除 GTOW token 並撤銷所有已配對裝置。

同一個帳號可以配對多台 Desktop Chrome。請在每台 Chrome 依序取得新的 `/pair`
配對碼；每台裝置各自登入 GTOW 後都會自動同步到 Bot。Extension 不會把 A 電腦的
token 注入 B 電腦，因此不會替另一台瀏覽器自動登入。

## 隱私與安全

- Extension 只在 `app.gtowizard.com` 觀察頁面自己送出的 GTOW API authorization、
  `GWCLIENTID`，以及 `localStorage.user_refresh`。
- Extension 不會顯示、記錄，或將原始 GTOW token 寫入 Chrome storage；session bundle
  只保留在記憶體並透過已配對的 HTTPS device-auth 通道同步。只有使用者
  主動點擊手動備援按鈕時，才會把 `/settoken` 指令寫入系統剪貼簿。
- Chrome storage 只保存可撤銷的 AI Poker Wizard device credential、token fingerprint
  與同步時間。
- 同步全程使用 HTTPS，初次連結必須使用 Telegram 產生的一次性配對碼。
- 同步服務以 access JWT 的 `iat` 防止舊裝置覆蓋較新的瀏覽器 session。
- GTOW 回傳 401 但 access JWT 尚未過期時，服務不會自行 refresh；會保留原始錯誤，
  等 Extension 捕捉瀏覽器的新 session。
- 若「解除這台裝置」遇到網路錯誤，Extension 會保留 credential 並提示重試，
  不會假裝已解除。
- `/settoken` 仍保留為手動備援方式。

## 開發檢查

```bash
node --check chrome-extension/background.js
node --check chrome-extension/content.js
node --check chrome-extension/page_session.js
node --check chrome-extension/popup.js
node --check chrome-extension/companion.js
node --check chrome-extension/panel.js
node --test chrome-extension/tests/*.test.js
bash scripts/package_extension.sh
```

API URL 位於 `config.js`。如果更換對外 API 網域，打包前必須同時修改
`config.js` 與 `manifest.json` 的 host permissions。
