# GTOW 瀏覽器 session 同步部署

Chrome Extension v3 連 `https://api.ai-poker-wizard.app`。v2.3 仍連 Supabase Edge Function `gtow-sync`。兩者共用 [handler](../supabase/functions/gtow-sync/handler.ts)，舊版使用者完成升級前需保留 Function。Telegram 私訊 `/pair` 提供一次性配對碼。配對後，`/token` 以裝置憑證驗證，由 `sync_gtow_session_bundle` 原子更新 `users.gto_*`。只傳 refresh token 會回 400。同步時不向 GTOW 換發 access token。

Telegram 私訊 `/settoken <refresh_token>` 可手動綁定本人的 GTOW 帳號，不需配對裝置。指令會經過 Telegram，Bot 會嘗試刪除原訊息。Worker 在缺少有效 access 時向 GTOW 換發，成功後才儲存。現有 access 仍有效時，重貼同一組會沿用，其他組須等到期後再送。這項操作不會替排程開啟自動換發。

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
2. 以本人帳號驗證 solver 查詢。同步回 409 表示 session 過舊或衝突，請從最新登入的瀏覽器重新同步。Worker 需要有效的 GTOW access。到期後可透過 Extension 同步或私訊 `/settoken` 重新綁定。有效期間收到 401 不得強制 refresh。
3. 共用 handler 變更須依 [deploy-production](../.claude/skills/deploy-production/SKILL.md) 發布到兩個入口，兩邊驗收成功後才依 [release-extension](../.claude/skills/release-extension/SKILL.md) 發布套件。
4. 事故時私訊 `/revoke 裝置ID`，或以 `/logout` 清除帳號憑證及撤銷全部裝置。回滾至相容的 Worker 與 Function 版本，保留資料表。
