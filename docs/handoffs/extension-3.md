# Extension 3.0 與 Cloudflare

Chrome 116 以上的安裝與操作見 [Extension README](../../chrome-extension/README.md)。新人先由 Telegram 私訊配對一次。側欄日常操作只連 api.ai-poker-wizard.app 與 GTO Wizard。每人使用自己的訂閱，線上 Ledger 匯入、實戰弱點與週報仍限 owner。

## 部署邊界

| 入口 | 執行位置與持久化 |
|---|---|
| `ai-poker-wizard.app` | `apw-site` 提供官網、隱私及支援頁 |
| `api.ai-poker-wizard.app` | `apw-api` 直接用 supabase-js 處理裝置配對、同步、匯入入列、收藏與查詢票取件。舊版 Extension 的 `gtow-sync` 仍共用同步 handler |
| `/telegram` | 驗證 Telegram secret 後交付 `apw-events`。手動設定憑證的訊息直接送受保護的來源站。每個 chat 互斥，依 update_id 去重 7 天，依 chat/user 還原 Supabase 對話 |
| Extension 訓練與分析 | 經 Tunnel `apw-production` 轉到 `origin.ai-poker-wizard.app/v1/` → 127.0.0.1:8079。寫入 `companion_operations`，Queue 只攜帶票號。訓練進度直接查詢 |
| 排程、匯入 | Worker 用 `cloudflare/jobs.json` 的 UTC 時間觸發，Queue 消費者呼叫 `/v1/events`。按任務和時段去重。Telegram 與 Extension 手動匯入也送出事件 |
| `mcp.ai-poker-wizard.app/mcp` | 同一 Tunnel 到 127.0.0.1:8080，僅公開 MCP 和 discovery。Auth0 Identifier 與 resource 相同，限 owner |

Python 仍在 CPU 主機執行。每個事件處理完成才回 OK。程序退出時未完成的 Queue 訊息可能重送，外部服務已送出但尚未記帳時仍有重複副作用的風險。Cloudflare Queue 消費者每次最多執行 15 分鐘，長匯入中斷後先核對狀態。舊 Telegram polling、五秒匯入輪詢、每分鐘工作輪詢及本機排程均已移除。不可另啟舊 bot。

## 維運

1. 安裝 Node 24、uv、Supabase CLI、Docker Compose，使用 [部署技能](../../.claude/skills/deploy/SKILL.md) 在已合併的 main 執行 `bash scripts/deploy.sh`。
2. 私有 `~/.config/ai-poker-wizard/` 目錄 700，檔案 600。`deploy.env` 提供 CLOUDFLARE_API_TOKEN、CLOUDFLARE_ACCOUNT_ID、CLOUDFLARE_ZONE_ID、CLOUDFLARE_DOMAIN，`origin.env` 提供至少 32 字元的隨機 APW_ORIGIN_KEY。使用者服務 apw-cloudflared 讀取 tunnel.token。勿輸出金鑰。MCP 另見[設定與驗收](../POST_SESSION_MCP.md#部署)。
3. 首次轉移舊 archive，套用 migrations 後執行 `uv run --with-requirements requirements-dev.txt python scripts/seed_ledger_archive.py`。既有雲端資料優先。正式環境 APW_STATELESS=1，使用 ledger_archive 保存壓縮原始紀錄，solver 本機快取可丟棄。
4. Worker secret 與來源金鑰同步輪替，Webhook secret 由來源金鑰分用途衍生。一般發布保留現有 Supabase bindings。註冊 Webhook 前檢查網站、API、排程和 MCP。驗收 `getWebhookInfo`、Queue consumer 和未配對請求回 401。手動確認已配對的訓練、收藏和進度。
5. 發生錯誤查 `scheduled_jobs`、`gtow_ingest_requests`、`companion_operations`、`telegram_updates` 與 Cloudflare Queues。避免重做已成功的匯入、建立練習或推送。切回舊版 09bc2fe 時先停用新事件派發、處理佇列，透過 Telegram deleteWebhook 保留待收訊息，再恢復配套 Worker 與舊映像。保留資料表，舊版本需要 NVIDIA runtime。

截圖改用 Vision。有效截圖先取完整結構，再獨立確認底牌與位置。無法通過驗證會要求重新提供資料。離線比較可用 [ocr-benchmark](../../.claude/skills/ocr-benchmark/SKILL.md)。歷史 40 張抽樣是設計實驗，並未評估最終雙次讀圖版本。
