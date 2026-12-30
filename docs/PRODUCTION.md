# 正式環境部署與維運

Chrome 116 以上的安裝與操作見 [Extension README](../chrome-extension/README.md)。新人先由 Telegram 私訊配對一次。側欄日常操作只連 api.ai-poker-wizard.app 與 GTO Wizard。每人使用自己的訂閱與獨立帳本。私訊 Bot 用 `/schedule` 查詢設定，`/schedule on` 啟用每日匯入、訓練同步與週報，`/schedule off` 停用。首次透過擴充功能或 `/settoken` 成功綁定 GTOW 授權時自動開啟。手動停用後，重新同步或綁定也會維持停用。

## 部署邊界

| 入口 | 執行位置與狀態 |
|---|---|
| `ai-poker-wizard.app` | `apw-site` 提供官網、隱私及支援頁 |
| `api.ai-poker-wizard.app` | `apw-api` 處理裝置配對、同步、匯入入列、訓練進度、收藏與查詢票取件。舊版 Extension 的 Supabase Edge Function `gtow-sync` 仍共用同步 handler |
| `/telegram` | 驗證 Telegram secret 後由 TypeScript 分派。一般私訊的指令和選單直接透過 [webhook 回覆](https://core.telegram.org/bots/faq#how-can-i-make-requests-in-response-to-updates)，Telegram 不提供送達確認。配對、撤銷和需要訊息 ID 的按鈕使用 Bot API。查詢失敗入列後重試，耗時分析先回傳處理提示，含 settoken 的更新禁止入列。Supabase 保存對話、每個 chat 的互斥狀態與 update_id 去重紀錄 |
| `apw-events` | Cloudflare Queue 交由 `apw-api` 消費。Extension 的耗時查詢只傳票號，憑證留在服務端 |
| `apw-hands` | 私有 Python Worker 透過 [Placement Hint](https://developers.cloudflare.com/workers/configuration/placement/) 靠近 Supabase 所在的 AWS 首爾區域。若主資料庫遷移，需同步更新 `scripts/deploy_nodes.py` 的區域設定。此 Worker 執行手牌分析、Vision、教練、訓練、Telegram、MCP 工具、匯入與週報。每次請求只綁定該使用者的 GTOW 授權，資料庫操作走會員範圍的 SQL binding，不配置 Supabase service role 金鑰 |
| `apw-ranges` | 私有服務分批查詢訓練手牌範圍，透過 service binding 供排程與 Telegram 呼叫 |
| `apw-db` | 私有服務透過內部 RPC 提供 PostgreSQL 操作及解題模式目錄。公開入口透過私有 TelegramDB binding 呼叫固定的 Telegram 函式和單人帳號查詢。Hyperdrive `apw-transactions` 連至 Supabase，停用查詢快取以維持交易語意 |
| `mcp.ai-poker-wizard.app/mcp` | `apw-mcp` 使用 zone route。驗證 Auth0 權杖、使用者與 scope，提供探索、教練指南、資源、策略文章搜尋與工具分派。開放所有已驗證的 Telegram 帳號 |

正式流量無需本機常駐程序、Docker、Cloudflare Tunnel 或 Tailscale。MCP 的 zone route 仍需該主機名稱的 Cloudflare 代理 DNS 記錄，清理 Tunnel 時保留可用的代理記錄。三個私有 Worker 只允許 service binding，勿開啟公開網域或 workers.dev。

## 維運

1. 準備 Node 24、uv、Supabase CLI、已連結的正式專案、`.game_modes_cache.json` 與私有設定。`.env` 包含 Telegram、OpenAI、`OWNER_CHAT_ID`、`ADMIN_CHAT_ID`、`SUPABASE_CONN`、`SUPABASE_ACCESS_TOKEN`、`GTOW_SYNC_PEPPER` 等值。MCP 另見[設定與驗收](POST_SESSION_MCP.md#部署)。
2. `~/.config/ai-poker-wizard/` 權限 700，私有檔案 600。`deploy.env` 提供 CLOUDFLARE_API_TOKEN、CLOUDFLARE_ACCOUNT_ID、CLOUDFLARE_ZONE_ID、CLOUDFLARE_DOMAIN。`origin.env` 的 APW_ORIGIN_KEY 至少 32 字元，供衍生服務驗證金鑰與 webhook secret。勿上傳整份設定，勿在日誌記錄權杖、請求內容或截圖。
3. 合併後依[部署技能](../.claude/skills/deploy-production/SKILL.md) 從乾淨 main 執行 `bash scripts/deploy.sh`。資料庫先由 Hyperdrive 測試交易，再用 `supabase db push` 套用 migration。舊版同步 Function 用 `--use-api` 在服務端打包。部署 Workers、Queue、Cron 和 Telegram webhook 後檢查網站、API、MCP、消費者及排程。初次設定或輪替另見[同步與復原](GTOW_TOKEN_SYNC_DEPLOY.md)。
4. `cloudflare/jobs.json` 以 UTC 設定排程，對應台北時間每日 05:00 匯入、23:55 同步訓練、週日 21:00 發布週報。用 Telegram getWebhookInfo 檢查網址及待處理數。確認未配對請求回 401，再以自己的已配對裝置驗收訓練、收藏及同步。
5. **授權限制**。依賴 GTOW 的 Worker 查詢需本人尚未到期的授權。Bot 會在需要時自動換發。若換發失敗，可透過 Extension 同步，或私訊 `/settoken <refresh_token>` 重新綁定。排程遇到授權到期可能無法完成，重新同步後先檢查該次狀態。有效期間遇到 401 不得提早換發。

PR 的 `Deployment tests` 工作流程並行執行 Python 回歸與 Cloudflare 測試。學堂變更會加跑專項測試，也可手動觸發完整工作流程。確認 CI 通過且版本相符後再部署，部署機不重跑測試。若 Hyperdrive 臨時檢查網址回 404，腳本會等候 Cloudflare 路由生效，最多重試約兩分鐘。只有交易隔離與回滾檢查通過才會繼續套用 migration。

## 本機 GTOW 授權診斷

執行 `uv run --no-project --python 3.12 --with-requirements requirements-dev.txt python scripts/refresh_owner_access.py --verify`。腳本只使用 `OWNER_CHAT_ID`，有效授權直接沿用。到期後由既有憑證管理程式在每人交易鎖內換發、寫回並回讀比對。加入 `--verify` 會額外查詢一頁最多一手的 Analyze 清單，只顯示驗證結果。失敗時回傳非零狀態，請重新同步。勿把任何憑證放在命令列或日誌。

## 歷史資料維護

例行部署不進行歷史重算。首次轉移本機封存時，套用 migrations 後才執行 `uv run --no-project --python 3.12 --with-requirements requirements-dev.txt python scripts/seed_ledger_archive.py`。既有雲端資料優先。

需要修復資料時在專案目錄選擇對應命令。以下 CLI 以 `APW_STATELESS=1` 使用 Supabase 的 `ledger_archive`。重評、下載遺漏手牌及修復練習需要 owner 本人的有效 GTOW session。先看掃描與稽核輸出，再決定是否寫入。

```bash
export APW_STATELESS=1
uv run --no-project --python 3.12 --with-requirements requirements-dev.txt python scripts/archive_icm_regrade.py --scan-only
uv run --no-project --python 3.12 --with-requirements requirements-dev.txt python scripts/audit_queue_granularity.py
```

以下三項會寫入資料庫，分別回填缺少的情境分類、下載缺漏資料並重評決賽桌、修復練習佇列。

```bash
export APW_STATELESS=1
uv run --no-project --python 3.12 --with-requirements requirements-dev.txt python scripts/backfill_spots.py
uv run --no-project --python 3.12 --with-requirements requirements-dev.txt python scripts/archive_icm_regrade.py --fetch-missing
uv run --no-project --python 3.12 --with-requirements requirements-dev.txt python scripts/audit_queue_granularity.py --fix
```

## 故障與回退

先查 Cloudflare Queues、`scheduled_jobs`、`gtow_ingest_requests`、`companion_operations` 和 `telegram_updates`。長匯入可能遇到資源限制。外部服務已完成但資料庫尚未記帳時，重送可能造成重複操作。核對手牌、練習或推送結果後再處理。

回退時選擇與現有事件及資料庫相容的整組 Worker 版本，先還原私有服務，再還原公開入口並重新核對排程與 webhook。保留待處理事件及資料庫欄位。舊版依賴來源站，直接回退公開入口可能中斷服務。勿啟動舊的 Telegram polling。

## 個人帳本遷移與驗收

- 遷移前確認成功的匯入與線下場次都指向同一個既有帳號，並確認沒有進行中的舊版匯入。資料庫從這兩項證據決定歷史資料歸屬。有歧義時遷移會停止。保留原始手牌、決策、封存、場次、練習佇列、週報和排程紀錄，既有逐人歸屬的資料不重分配。
- 私有 Worker 與維運 CLI 在每筆交易內使用 `apw_member` 角色與 `apw.user_id`。PostgreSQL 列級安全性（RLS）只允許存取該帳號的資料。由 CLI 維護特定帳號時設定 `GTOW_USER_ID`，未指定時使用 `OWNER_CHAT_ID`。直接以資料庫管理員身分查詢會略過 RLS，必須明確指定使用者並以複合鍵連接各表。
- 每個排程以使用者、任務與時間共同去重。只有啟用且已綁定的帳號會排入。停用時清除待執行的自動任務，保留手動匯入。GTOW 授權過期時需先重新同步。手動匯入與配對都不會自動開啟排程。
- 切換後比對各表總數、歷史歸屬、啟用排程人數、私訊選單與管理員選單。舊版 SQL 使用單欄衝突鍵，無法在新帳本安全執行。發現問題先暫停消費並向前修復，勿回退到單人版 Worker。

## Telegram 回應時間

開啟 Cloudflare [Workers Logs 的 Query Builder](https://developers.cloudflare.com/workers/observability/query-builder/)，篩選 `$metadata.service = apw-api` 與 `event = telegram_latency`，按 `route` 和 `source` 分組。先看樣本數、首次回覆中位數及第 95 百分位數，再選慢請求的 `trace_id` 查看 webhook 和同次佇列工作。每次投遞一筆，重試及五手並行會共用追蹤 ID，不可把投遞次數當作使用者請求數。

- `message_age_ms` 用訊息的整秒時間估算抵達 webhook 前的延遲，誤差可接近一秒。按鈕沒有點擊時間。
- `duration_ms` 是這次投遞的耗時，`elapsed_ms` 從原 webhook 開始，`queue_ms` 從該次排入佇列開始。重試包含之前的等待。
- `first_reply_attempt_ms` 取首次發送、編輯或帶文字的按鈕彈窗（`alert`）請求結束的時間，直接回傳選單時取 webhook 準備回應的時間。一般點擊確認（`ack`）不計入。每日訓練按功能區分，例如 `button:daily:map`、`button:daily:stats`，不記錄題目或頁碼。Python 依回傳時刻和執行期間反推起點，含跨服務傳輸誤差。這項數字包含發送嘗試，無法證明使用者手機已顯示內容。
- `spans` 和 `python_spans` 每筆依序是步驟名、相對該 Worker 入口的起始毫秒數、耗時毫秒數。並行和巢狀區間不可直接加總。比較 `dispatch` 或 `chat` 與 Python `total` 的差距，並分開看資料庫、Telegram、GTOW、OpenAI。最多留 64 個入口步驟和 40 個 Python 步驟。
- 只記固定類別和時間。勿開自動 HTTP 追蹤，Telegram 網址含憑證。勿將訊息原文、按鈕參數、手牌、使用者身分或供應商例外加入記錄。

私訊的 `/live` 提示、場次列表、固定選單、排程查詢與切換、課表瀏覽及練習佇列由 TypeScript 處理。直接回覆時，去重、讀取或修改資料及完成紀錄合併為一次 SQL 往返。`/live` 只設定 `telegram_sessions.live_pending`，下一則一般文字成功處理後消耗此旗標。只有多手批次會進入線下評分，單手走教練模式。單手入帳需將 `/live` 和手牌放在同一則訊息。`/clear` 需讀取並清除壓縮的對話，保留待匯入或重傳的狀態。佇列重試會等 Bot API 傳送成功，再寫入待匯入旗標或排程設定。

新增導覽選單時，將指令、按鈕和佇列重試放在 `cloudflare/telegram.ts` 與 `telegram_menus.ts`。部署會以 `getMe` 確認 Bot 名稱，公開入口和私有 Worker 共用 `BOT_USERNAME`。改名後需重新部署。只有需要 Python 的更新才建立該次專用的處理器。跨訊息的手牌、等待狀態和聊天室互斥均依賴資料庫。

佇列完成、來源牌局和加練選單由 TypeScript 處理。點擊時取得資料及租約，並行發送選單和點擊確認。選單送達後即可釋放聊天室租約，確認延遲不影響下一次操作。實際加入練習、產生 Study 連結和更新 GTOW 成績仍走個人授權的 Python Worker。

線下報告與週計畫在寫入時產生個人資料列內的 `telegram_menu`。讀取、翻頁和查看原因均走 TypeScript。報告缺漏或格式不符時顯示提示並記錄 `telegram_menu_unavailable`。首次切換前或變更報告格式後執行 `uv run python -m scripts.backfill_telegram_menus` 預覽，再加 `--apply` 回填。此命令只更新衍生選單，按資料列版本避免覆寫同時發生的修正。再次預覽，確認 `pending`、`invalid`、`conflict` 均為 0。
