# GTOW 瀏覽器 session 同步部署

Chrome Extension v3 連 `https://api.ai-poker-wizard.app`。v2.3 仍連 Supabase Edge Function `gtow-sync`。兩者共用 [handler](../supabase/functions/gtow-sync/handler.ts)，Docker host 無須對外開埠。Telegram 私訊 `/pair` 提供一次性配對碼。配對後，`/token` 以裝置憑證驗證，由 `sync_gtow_session_bundle` 原子更新 `users.gto_*`。只傳 refresh token 會回 400。同步時不向 GTOW 換發 access token。

## 部署與輪替

- Docker host 的私有 `.env` 需有 bot 設定、`SUPABASE_CONN`、`SUPABASE_ACCESS_TOKEN` 與至少 32 字元的 `GTOW_SYNC_PEPPER`。首次可用 `openssl rand -base64 48` 生成。勿提交或記錄密鑰、配對碼及原始 session。
- 確認 Supabase CLI 已連結到正式環境的專案，並核對 `SUPABASE_PROJECT_REF`（預設值見 `scripts/deploy.sh`）。首次連結可用 `supabase link --project-ref <project-ref>`，依提示提供資料庫密碼。
- 主機與 Supabase 部署執行 `bash scripts/deploy.sh`。腳本會執行 `supabase db push`、資料升級、同步 pepper、部署 Function、檢查 `/health`、重建容器，接著自動發布 Worker 與排程。`--no-verify-jwt` 由 Function 自行驗證配對碼或裝置憑證。
- Bot、Worker 與 Function 共用同一個 pepper，配對碼和裝置憑證分別計算 HMAC。輪替會使既有憑證失效。先通知使用者，在維護時段更新 host 設定並部署主機與 Function，再依[維運步驟](handoffs/extension-3.md#維運) 用 `--bootstrap` 更新 Worker 綁定，驗收後要求重新配對。

## 驗收與回滾

1. 查看 `docker compose logs --tail=80 bot`。私訊 `/pair`，於 Extension popup 配對，登入 GTOW，確認同步成功及 `/devices` 顯示最後同步時間。
2. 透過 bot 做一次 solver 查詢。同步回 409 表示 session 過舊或衝突，請從最新登入的瀏覽器重新同步。未過期的 access 收到 401 不得強制 refresh，詳見 `src/gtow/credentials.py`。
3. 共用 handler 變更須依 [deploy](../.claude/skills/deploy/SKILL.md) 發布到兩個入口，兩邊驗收成功後才依 [release-extension](../.claude/skills/release-extension/SKILL.md) 發布套件。
4. 事故時私訊 `/revoke 裝置ID`，或以 `/logout` 清除帳號憑證及撤銷全部裝置。回滾至相容的 Worker、Function 與 bot 版本，保留資料表。手動備援 `/settoken` 僅限私訊，會覆寫既有憑證。
