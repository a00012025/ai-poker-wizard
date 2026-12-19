# Ledger 與週訓練驗收

先確認 bot 已部署、owner 已[同步 GTOW session](GTOW_TOKEN_SYNC_DEPLOY.md)。排程以台北時間執行，由 `OWNER_CHAT_ID` 指定 owner。Telegram `/ingest` 另核對 `ADMIN_CHAT_ID`。

## 攝取與對數

- Telegram `/ingest`、Extension 按鈕與每日 05:00 排程共用 `gtow_ingest_requests`。同一使用者已有任務就沿用。從進度訊息確認增量攝取、spot 分類、決賽桌 ICM 重評、session 重建及對數均成功（`src/ledger/worker_ingest.py`）。
- 對數不符會自動全量補齊。若 24 小時內已全量仍不符，會略過重掃並警告。檢查 GTOW 端刪除或帳本起算日前的牌。如需手動全量，使用 `/fullingest` 並確認。
- 例行部署不回填歷史資料。需從 archive 補齊手牌分類與深度時，依[歷史資料維護](PRODUCTION.md#歷史資料維護) 執行 `scripts/backfill_spots.py`。可重跑，`--full` 留給 taxonomy 改版。若合格資料仍不完整，先排除回填失敗再產生週計畫。

以下 CLI 會讀 DB，前兩項會呼叫 GTOW。先備妥專案 Python 環境及 `.env`。

```bash
uv run python scripts/ledger_ingest.py --verify
mkdir -p data/scorecards
uv run python scripts/ledger_fidelity_check.py
uv run python scripts/spot_leaderboard.py --min-n 50 --top 5
uv run python scripts/scorecard.py --preview
```

`--verify` 對比 API 與 DB 手牌總數，不符回傳 2。第二項從有損失的線上手牌隨機抽最多 20 手，比較每手決策 EV loss 加總。確認實際比對筆數大於零、無差異。自建分析器另見[逐決策驗證](analysis-fidelity-runbook.md)。

## 診斷與回讀

1. 向 bot 詢問近三個月 3bet pot 的 EV 損失，核對來源、期間與樣本數。線上 chipEV 榜限 `source='online'`、`strategy_context='chipev'`、`confidence >= 0.8`，排除 `excluded` 與 `discarded`。按 EV 損失排名，drill 用實際評分深度 `solver_depth_bb`。線下證據分開呈現。
2. `--preview` 在 `data/scorecards/` 輸出全歷史預覽。正式 `--weekly` 使用本週資料，更新 `scorecards`、`coach_focus` 及訓練佇列，會處理達標 drill。CLI 本身不推播。
3. 週日 21:00 由 `src/ledger/worker_weekly.py` 產生並推播計畫。用 `/plan` 重看、`/queue` 檢查未結項目。點開 Trainer，核對雙方位置、動作與深度。下期回讀只看處方後的同類決策，連同樣本數解讀 EV loss / 100。
