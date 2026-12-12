# 逐決策比對 GTOW Analyze 與自建分析器

[analysis_fidelity_check.py](../scripts/analysis_fidelity_check.py) 從已取得 detail 的線上帳本分層抽樣，優先選罕見情境與高損失手牌。帳本缺完整下注線，重建時先讀本機 archive，缺件再取 GTOW API。以 GTOW 已評分的決策檢驗 `analyze_hand_full()`。

## 執行

使用專案 Python 環境、`SUPABASE_CONN` 及已同步的 GTOW session。`--dry-run` 仍讀 DB，但不查 solver。

```bash
uv run --no-project python scripts/analysis_fidelity_check.py --sample-size 30 --dry-run
uv run --no-project python scripts/analysis_fidelity_check.py --sample-size 300 --seed 20260714
uv run --no-project python scripts/regression_test.py scripts/regression_tests/test_ledger.py -k fidelity -q
```

可重複傳入 `--hand-id` 固定手牌。預設在 `data/analysis_fidelity/` 續寫 `results.jsonl`，`report.md` 彙總整份檔案。不同版本或樣本應分開指定 `--output-dir`，`--no-resume` 會刪除原檔重跑。不要提交原始牌局。退出碼 0 仍可能有 mismatch，請檢查報告中的樣本數、手牌錯誤和各項差異。

## 判讀

- 排除四種不可比決策，均不算命中。GTOW 無解或未評分為 `skipped_gtow_unknown`、`skipped_gtow_ungraded`。前序動作頻率為零導致後續組合不可達為 `skipped_own_offtree_continuation`。歷史與現行下注樹的數字加注和全下語義不同為 `skipped_solver_tree_semantic_drift`。
- 先檢查遺漏或多出的決策、解、實際動作、精確花色組合可達性、節點與最佳動作。數字加注碼以較大值為分母容許 15% 差距。不可一律把歷史數字加注改成全下。
- 同節點才比較雙方原始「最佳 EV 減實際動作 EV」。GTOW 顯示的 `ev_loss` 可能因產品門檻歸零。EV 差超過 0.05bb 或可比頻率差超過 5 個百分點會標記 mismatch，缺少 EV 則為 `ev_unavailable`。
- 按 EV 影響追查差異，保留可重現案例。2026-07-14 歷史樣本（seed 20260714，300 手）共 633 個決策，排除上列四類各 179、6、5、4 個後命中 402/439。抽樣母體和 solver 樹會變，該數字僅供歷史對照。
