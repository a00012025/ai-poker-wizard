# Extension 3.0 與 Cloudflare

Chrome 116 以上的安裝與操作見 [Extension README](../../chrome-extension/README.md)。新人先由 Telegram 私訊配對一次。側欄日常操作只連 api.ai-poker-wizard.app 與 GTO Wizard。每人使用自己的訂閱，線上 Ledger 匯入、實戰弱點與週報仍限 owner。

## 部署邊界

| 入口 | 執行位置與持久化 |
|---|---|
| `ai-poker-wizard.app` | `apw-site` 提供官網、隱私及支援頁 |
| `api.ai-poker-wizard.app` | `apw-api` 直接用 supabase-js 處理裝置配對、同步、匯入入列、收藏與查詢票取件。舊版 Extension 的 `gtow-sync` 仍共用同步 handler |
| `/telegram` | 驗證 Telegram secret 後交付 `apw-events`。基本私訊指令（含 `/clear`）、未綁定帳號的一般私訊引導與授權有效的一般使用者文字、照片由 Worker 處理。手動設定憑證的訊息直接送受保護的來源站。每個 chat 互斥，依 update_id 去重 7 天，依 chat/user 還原 Supabase 對話 |
| Extension 訓練與分析 | `apw-api` 直接讀取訓練進度，用 Supabase RPC 驗證裝置與任務配額。Queue 僅攜帶票號。有效 GTOW 授權下同步進度由 TypeScript 執行，開課、換題、練習及一般復盤使用私有 `apw-hands` |
| `apw-hands` | 只接受經內部金鑰驗證的 service binding 請求。Python Worker 沿用手牌規則、教練和訓練模組，逐筆解壓需要的 ICM 目錄。使用者身分和暫存只對當次請求有效 |
| `apw-transactions` | Hyperdrive 直連 Supabase PostgreSQL 5432，停用快取。部署用暫時 Worker 以隨機測試 ID 驗證交易互斥、不同 ID 並行及回滾釋放。正式 API 和 MCP 仍使用 Supabase HTTP，過期授權仍由原服務處理 |
| `origin.ai-poker-wizard.app/v1/events` | 經 Tunnel `apw-production` 到 127.0.0.1:8079。負責過期授權、需 MCP 工具的 owner 復盤、多深度翻前 Drill、特殊訊息、回呼、匯入與週報 |
| 排程、匯入 | Worker 用 `cloudflare/jobs.json` 的 UTC 時間觸發，Queue 消費者呼叫 `/v1/events`。每日匯入入列與訓練同步先由 Worker 處理，實際匯入與週報保留來源站。按任務和時段去重。Telegram 與 Extension 手動匯入也送出事件 |
| `mcp.ai-poker-wizard.app/mcp` | 由 apw-mcp 驗證並處理探索、指南、手牌工具及支援的節點查詢，其餘經同一 Tunnel 到 127.0.0.1:8080。Auth0 Identifier 與 resource 相同，限 owner |

Python 仍在 CPU 主機執行。每個事件處理完成才回 OK。程序退出時未完成的 Queue 訊息可能重送，外部服務已送出但尚未記帳時仍有重複副作用的風險。Cloudflare Queue 消費者每次最多執行 15 分鐘，長匯入中斷後先核對狀態。舊 Telegram polling、五秒匯入輪詢、每分鐘工作輪詢及本機排程均已移除。不可另啟舊 bot。

## 維運

在這個過渡版本中，`bash scripts/deploy.sh --edge-only` 更新 Supabase、Workers、排程與 Webhook，不重建本機服務。確認來源站仍支援事件協定並保持 Tunnel 運作。回退時同步還原 `apw-api` 、`apw-hands`、`apw-mcp` 和 `apw-nodes`，保留資料庫新增函式直至 Queue 清空。

Worker 不接收 Cloudflare 部署憑證或資料庫連線字串。私有服務需要 OpenAI、Telegram 和 Supabase 服務端金鑰，不配置公開網域。不要把 access、refresh、對話、截圖或 HTTP 請求內容寫到日誌。

1. 安裝 Node 24、uv、Supabase CLI、Docker Compose，使用 [部署技能](../../.claude/skills/deploy/SKILL.md) 在已合併的 main 執行 `bash scripts/deploy.sh`。
2. 私有 `~/.config/ai-poker-wizard/` 目錄 700，檔案 600。`deploy.env` 提供 CLOUDFLARE_API_TOKEN、CLOUDFLARE_ACCOUNT_ID、CLOUDFLARE_ZONE_ID、CLOUDFLARE_DOMAIN，`origin.env` 提供至少 32 字元的隨機 APW_ORIGIN_KEY。使用者服務 apw-cloudflared 讀取 tunnel.token。勿輸出金鑰。MCP 另見[設定與驗收](../POST_SESSION_MCP.md#部署)。
3. 首次轉移舊 archive，套用 migrations 後執行 `uv run --with-requirements requirements-dev.txt python scripts/seed_ledger_archive.py`。既有雲端資料優先。正式環境 APW_STATELESS=1，使用 ledger_archive 保存壓縮原始紀錄，solver 本機快取可丟棄。
4. Worker secret 與來源金鑰同步輪替，Webhook secret 由來源金鑰分用途衍生。一般發布保留現有 Supabase bindings。註冊 Webhook 前檢查網站、API、排程和 MCP。驗收 `getWebhookInfo`、Queue consumer 和未配對請求回 401。手動確認已配對的訓練、收藏和進度。
5. 發生錯誤查 `scheduled_jobs`、`gtow_ingest_requests`、`companion_operations`、`telegram_updates` 與 Cloudflare Queues。避免重做已成功的匯入、建立練習或推送。切回舊版 09bc2fe 時先停用新事件派發、處理佇列，透過 Telegram deleteWebhook 保留待收訊息，再恢復配套 Worker 與舊映像。保留資料表，舊版本需要 NVIDIA runtime。

截圖改用 Vision。有效截圖先取完整結構，再獨立確認底牌與位置。無法通過驗證會要求重新提供資料。離線比較可用 [ocr-benchmark](../../.claude/skills/ocr-benchmark/SKILL.md)。歷史 40 張抽樣是設計實驗，並未評估最終雙次讀圖版本。
