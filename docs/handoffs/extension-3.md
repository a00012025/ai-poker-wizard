# Extension 3.0 與 Cloudflare

Chrome 116 以上的安裝與操作見 [Extension README](../../chrome-extension/README.md)。新人先由 Telegram 私訊配對一次。側欄日常操作只連 api.ai-poker-wizard.app 與 GTO Wizard。每人使用自己的訂閱，線上 Ledger 匯入、實戰弱點與週報仍限 owner。

## 部署邊界

Compose 只啟動一個 `bot` 容器。`scripts/run_bot_and_mcp.py` 管理以下程序，任一程序退出會讓整組重啟。HTTP 程序只接收各自需要的環境變數，仍共用容器檔案系統。主機連接埠只綁定 127.0.0.1。

| 容器內程序 | 職責 | 對外路徑 |
|---|---|---|
| `src.main` | Telegram 輪詢、GPU OCR、匯入與排程執行 | 主動連線 |
| 舊 MCP | 原 Auth0 audience | 專用 Tailscale Funnel 到 8078 → 8000 |
| `companion` | 側欄 API、長查詢票與排程入列 | API Worker 經 Cloudflare Tunnel 到 8079 → 8001 |
| `review` | 新網址的賽後 MCP，獨立驗證 Auth0 授權 | Cloudflare Tunnel 直接到 8080 → 8002 |

- Cloudflare Worker `apw-api` 直接處理配對、同步、狀態、匯入請求和解除裝置。v2.3 仍透過 Supabase Edge Function 使用同一份 handler。確認所有舊裝置已更新再考慮停用該函式及移除 scripts/deploy.sh 對它的部署與健康檢查。
- Worker 轉送側欄操作與排程請求到 origin.ai-poker-wizard.app。來源金鑰與裝置授權分開驗證，身分取自仍有效的裝置。個人手牌與筆記存放 Supabase。單次查詢使用隔離的 solver 快取。長請求每 12 秒交回續取票，單程序重啟會清掉暫存結果。建立練習中斷時先更新成績再重試。
- Bot、OpenAI 與 GTOW 整合、OCR、排程實際運算仍需主機在線。Worker 以 cloudflare/jobs.json 的 UTC 時間觸發三項排程，主機每分鐘取件，三分鐘後若未入列會補發。相同工作與排程時間共用唯一鍵。失敗或逾時請查 scheduled_jobs 與 bot 日誌，確認副作用再人工重試。原本每五秒的匯入檢查繼續由 bot 執行。
- Cloudflare Tunnel `apw-production` 只轉送 origin 的 /v1/ 到本機 8079，mcp.ai-poker-wizard.app 的 /mcp 與 /.well-known/oauth-protected-resource/mcp 到 8080。其他路徑回 404。systemd 使用者服務 apw-cloudflared 讀取 ~/.config/ai-poker-wizard/tunnel.token。勿在指令列或日誌列出憑證。
- MCP 使用獨立 Auth0 API，Identifier 與 APW_MCP_RESOURCE 同為 https://mcp.ai-poker-wizard.app/mcp，維持 RS256、RFC 9068、review:read 與個別 client 的 user grant。新舊共用既有 Telegram ID claim。舊站由原本 8078 保留至客戶端重新授權驗收。MCP 仍限本人。

## 維運

1. 主機 ~/.config/ai-poker-wizard 目錄限本人。deploy.env 放 CLOUDFLARE_API_TOKEN、CLOUDFLARE_ACCOUNT_ID、CLOUDFLARE_ZONE_ID、CLOUDFLARE_DOMAIN。origin.env 放隨機 APW_ORIGIN_KEY，至少 32 字元。設定檔權限 600。日常無須 Auth0 管理 Token。
2. 正式 .env 設 COMPOSE_PROFILES=cloudflare 與 APW_CRON_ENABLED=1。兩個 MCP 共讀 `.env.mcp`，新站由程序管理器覆寫 resource。安裝 Node 24 和 uv。
3. 合併後依[部署技能](../../.claude/skills/deploy/SKILL.md) 執行 `bash scripts/deploy.sh`。一次完成 Worker 測試、設定預檢、資料庫更新、舊版相容服務、單容器更新、兩個 Worker 與排程發布及公開入口驗收。Tunnel 和 Auth0 另外管理。首次建立或輪替金鑰才另外執行 `uv run --with httpx --with python-dotenv python scripts/deploy_worker.py --bootstrap`，會從已連結的 Supabase 專案讀取服務金鑰，與 GTOW_SYNC_PEPPER、APW_ORIGIN_KEY 一併寫入 Worker secret bindings。
4. 確認 /health 回 200，未配對的 /status 與 POST /v1/training 回 401。MCP 驗收見 [賽後 MCP](../POST_SESSION_MCP.md)。用已配對瀏覽器確認訓練、查詢、收藏、進度。回退時先停用 Worker 排程，再關閉 APW_CRON_ENABLED 並重建 bot（回退期間避免執行會重設 Worker 排程的完整部署），避免跨排程時段切換。

## 公開入口驗收

```bash
docker compose ps
systemctl --user is-active apw-cloudflared
curl -fsS https://ai-poker-wizard.app/ -o /dev/null
api=https://api.ai-poker-wizard.app
curl -fsS "$api/health"
curl -sS -o /dev/null -w '%{http_code}\n' "$api/status"
curl -sS -o /dev/null -w '%{http_code}\n' --json '{}' "$api/v1/training"
```

`/health` 只檢查 Worker 同步入口。最後兩項預期皆為 401，訓練請求須帶 JSON，空 body 可能先回 400。另在 Cloudflare 核對觸發時間與 `cloudflare/jobs.json` 一致，並於排程後確認 `scheduled_jobs` 與 bot 執行結果。僅看到工作完成無法排除主機補發。

## 舊 MCP 退役條件

舊網址使用獨立節點，直接查主機預設的 Tailscale 狀態會漏掉它。

```bash
systemctl --user is-active apw-mcp-tailscale
tailscale --socket="$HOME/.local/share/apw-mcp-tailscale/tailscaled.sock" funnel status
```

逐一將 MCP 客戶端改為 `https://mcp.ai-poker-wizard.app/mcp`，重新授權並完成[實際工具查詢](../POST_SESSION_MCP.md#驗收)。確認不再需要舊網址回退後，才停用專用 Funnel 與 `apw-mcp-tailscale`，保留主機的 `tailscaled` 及 `apw-cloudflared`。停用 Funnel 不會關閉 bot 內的 MCP。後續移除 bot 的舊 MCP 啟動與 8078 映射時，保留新 MCP 所需的 `.env.mcp`，並核對舊 Auth0 API 與授權已無使用者再清理。
