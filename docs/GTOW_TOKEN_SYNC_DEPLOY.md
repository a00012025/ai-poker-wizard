# GTOW 瀏覽器 session 同步部署

Chrome Extension v3 連 `https://api.ai-poker-wizard.app`。v2.3 仍連 Supabase Edge Function `gtow-sync`。兩者共用 [handler](../supabase/functions/gtow-sync/handler.ts)，舊版使用者完成升級前需保留 Function。Telegram 私訊 `/pair` 提供一次性配對碼。配對後，`/token` 以裝置憑證驗證，由 `sync_gtow_session_bundle` 原子更新 `users.gto_*`。只傳 refresh token 會回 400。同步時不向 GTOW 換發 access token。

Telegram 私訊 `/settoken <refresh_token>` 可手動綁定本人的 GTOW 帳號，不需配對裝置。指令會經過 Telegram，Bot 會嘗試刪除原訊息。Worker 在缺少有效 access 時向 GTOW 換發，成功後才儲存。現有 access 仍有效時，重貼同一組會沿用，其他組須等到期後再送。這項操作不會替排程開啟自動換發。

## GTOW 授權入口盤點

Telegram 私訊第一次需要 GTOW 時才檢查授權。access 仍有效就沿用，收到 401 也不提前換發。到期或缺少 access 時，Worker 在本人交易鎖內重讀資料。若其他請求已換發，就直接沿用最新授權。否則用本人已儲存的 refresh token 與持久化金鑰換發，成功後繼續原請求。換發不會重新綁定或變更排程。未綁定或無法換發時才需要重新同步或私訊 `/settoken`。

| 入口 | 授權行為與程式位置 |
|---|---|
| 一般文字、多輪討論、圖片 | [快速路徑](../cloudflare/telegram_chat.ts) 遇已綁定但授權到期，交給 [完整 Bot](../src/worker_telegram.py) 續期。未綁定才直接顯示配對指引 |
| 手牌編號、圖片文件、TXT、ZIP、`/live` 批次與更正、追問和切換解按鈕 | [共用登入檢查](../src/telegram_bot/bot.py) 取得本人授權，換發成功後沿用同一對話和教練工具 |
| `/today`、更換課表、建立練習、`/drill`、分享連結、批次 Drill、復盤決策點 | [每日訓練](../src/telegram_bot/daily.py) 與 [Drill](../src/telegram_bot/drills.py) 在需要讀寫 GTOW 時取用授權 |
| 復盤、週報與佇列按鈕 | [線下教練](../src/telegram_bot/live.py)、[週報練習](../src/telegram_bot/weekly_live.py)、[佇列](../src/telegram_bot/queue.py) 在需要求解、取得明細或建立練習時取用授權 |
| `/ingest`、`/fullingest` 確認 | [入列前](../src/telegram_bot/uploads.py) 驗證，按使用者與 Telegram 來源在 [Queue 消費及續批](../cloudflare/events.js) 再檢查。換發失敗沿用延後機制 |
| 執行途中到期 | [Solver、Practice、Range 派送](../src/gtow/worker.py) 及 [Analyze](../src/worker_io.py) 送出下個請求前再檢查。已送出的寫入不會因授權問題重送 |
| 無需自動換發 | 帳號管理、說明、清除、排程設定、管理報表、純帳本瀏覽、課表地圖、選單與取消操作。`/settoken` 使用明確提供的 refresh token，`/logout` 清除授權 |

### 其他入口

- [Extension 操作](../cloudflare/hands.ts)、[進度同步](../cloudflare/training_sync.ts)、[外部 MCP](../cloudflare/mcp.ts) 使用現有 access。Bot 內建教練工具使用本次 Bot 授權。
- [排程](../cloudflare/cron.ts) 的每日匯入、訓練同步與週報，以及 Extension 發起的匯入，仍按原本規則檢查或延後。已延後的工作由瀏覽器同步喚醒。舊版 Supabase Function 與新版 Worker 的 `/token` 都只接收瀏覽器授權。
- [本機 CLI](../src/gtow/credentials.py) 依原有規則在到期後換發，與 Worker 和 Extension 同步共用每人交易鎖。私有 Range Worker 只接收該批次的 access。

## 部署與輪替

- 依[維運步驟](PRODUCTION.md#維運) 準備私有設定。`GTOW_SYNC_PEPPER` 至少 32 字元，首次可用 `openssl rand -base64 48` 生成。勿提交或記錄密鑰、配對碼及原始 session。
- 確認 Supabase CLI 已連結至正式專案。`SUPABASE_PROJECT_REF` 若有設定須與已連結的專案相符。首次連結可用 `supabase link --project-ref <project-ref>`，依提示提供資料庫密碼。
- 執行 `bash scripts/deploy.sh`。腳本會驗證 Hyperdrive、執行 `supabase db push`、同步 pepper、以 `--use-api` 部署 Function、檢查 `/health`，並發布 Workers 與排程。`--no-verify-jwt` 由 Function 自行驗證配對碼或裝置憑證。
- Worker 與 Function 共用 pepper，配對碼和裝置憑證分別計算 HMAC。輪替會使既有憑證失效。先通知使用者，在維護時段更新設定並部署。首次綁定或需要重建 Worker 綁定時，在完成資料庫與 Function 部署後執行下列命令，驗收後要求重新配對。

```bash
uv run --no-project --python 3.12 --with-requirements requirements-dev.txt python -m dotenv run -- python -m scripts.deploy_worker --bootstrap
```

## 驗收與回滾

1. 私訊 `/pair`，於 Extension popup 配對，登入 GTOW，確認同步成功及 `/devices` 顯示最後同步時間。
2. 以本人帳號驗證 solver 查詢。同步回 409 表示 session 過舊或衝突，請從最新登入的瀏覽器重新同步。Worker 需要有效的 GTOW access。Bot 無法自動換發時可透過 Extension 同步或私訊 `/settoken` 重新綁定。有效期間收到 401 不得強制 refresh。
3. 共用 handler 變更須依 [deploy-production](../.claude/skills/deploy-production/SKILL.md) 發布到兩個入口，兩邊驗收成功後才依 [release-extension](../.claude/skills/release-extension/SKILL.md) 發布套件。
4. 事故時私訊 `/revoke 裝置ID`，或以 `/logout` 清除帳號憑證及撤銷全部裝置。回滾至相容的 Worker 與 Function 版本，保留資料表。
