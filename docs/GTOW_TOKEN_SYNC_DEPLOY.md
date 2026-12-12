# GTOW 瀏覽器 session 同步部署

Chrome Extension 以 HTTPS 連 Supabase Edge Function `gtow-sync`，Docker host 無須對外開埠。Telegram 私訊 `/pair` 提供一次性配對碼。配對後，`/token` 以裝置憑證驗證，由 `sync_gtow_session_bundle` 原子更新 `users.gto_*`。只傳 refresh token 會回 400。同步時不向 GTOW 換發 access token。

## 部署與輪替

- Docker host 的私有 `.env` 需有 bot 設定、`SUPABASE_CONN`、`SUPABASE_ACCESS_TOKEN` 與至少 32 字元的 `GTOW_SYNC_PEPPER`。首次可用 `openssl rand -base64 48` 生成。勿提交或記錄密鑰、配對碼及原始 session。
- 確認 Supabase CLI 已連結到 Extension 指向的專案，並核對 `SUPABASE_PROJECT_REF`（預設值見 `scripts/deploy.sh`）。首次連結可用 `supabase link --project-ref <project-ref>`，依提示提供資料庫密碼。
- 正常部署執行 `bash scripts/deploy.sh`。腳本會執行 `supabase db push`、資料升級、同步 pepper、部署 Function、檢查 `/health` 並重建容器。`--no-verify-jwt` 由 Function 自行驗證配對碼或裝置憑證。
- Bot 與 Function 共用同一個 pepper，配對碼和裝置憑證分別計算 HMAC。輪替會使既有憑證失效。先通知使用者，在維護時段更新 host 設定並重新部署，再要求重新配對。

## 驗收與回滾

1. 查看 `docker compose logs --tail=80 bot`。私訊 `/pair`，於 Extension popup 配對，登入 GTOW，確認同步成功及 `/devices` 顯示最後同步時間。
2. 透過 bot 做一次 solver 查詢。同步回 409 表示 session 過舊或衝突，請從最新登入的瀏覽器重新同步。未過期的 access 收到 401 不得強制 refresh，詳見 `scripts/gto_credentials.py`。
3. Function 驗收成功後才依 [release-extension](../.claude/skills/release-extension/SKILL.md) 發布套件。
4. 事故時私訊 `/revoke 裝置ID`，或以 `/logout` 清除帳號憑證及撤銷全部裝置。回滾至相容的 Function 與 bot 版本，保留資料表。手動備援 `/settoken` 僅限私訊，會覆寫既有憑證。
