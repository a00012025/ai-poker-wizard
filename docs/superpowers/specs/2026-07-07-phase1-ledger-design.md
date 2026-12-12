# 線上決策帳本

`scripts/ledger_ingest.py` 攝取 GTOW Analyze，`scripts/ledger_distill.py` 萃取逐決策資料。實戰統計限 `source='online'`，保留信心、近似與樣本數。操作見[攝取與訓練流程](../../phase1-loop-runbook.md)。

## 3. Analyze API 探測結果

- `scripts/gtow_analyze_api.py` 以 Bearer access 加 `GWCLIENTID` 呼叫。憑證生命週期由 `scripts/gto_credentials.py` 管理。
- `POST /v4/hand-history/hands/` 以 `played_at__range` 和 `TOURNAMENT` 過濾，按 `limit/offset` 分頁讀取 `items` 與 `total`。2026-07-07 探測支援按 `-total_ev_loss` 排序，`total_ev_loss__range` 則回 422。
- `GET /v4/hand-history/hands/{id}/` 的 `game_analysis.game_points[]` 包含各家動作。Hero 的 `analysis_solved.available_actions[]` 中 `selected` 標示實選動作，`ev_loss` 單位為 bb。無法取得 detail 時保留重試機會，缺資料不能推論為零損失。
