# 手牌結構驗證

`scripts/hand_validator.py` 的 `validate_hand()` 純函式檢查牌張、座位與翻後下注順序。只有 hard issue 會令 `Report.ok` 為假。解析端可用 `to_parser_feedback()` 重試，籌碼表長度、下注超過推估籌碼等 soft issue 僅供提示。

## 3c. 參與者判定

依實體桌人數取座位順序。先用分析器的 `_reconcile_preflop_with_streets()` 處理多人池錯位，再從首輪動作取棄牌者。若 Hero 翻後確實行動，即使有續加注碼也排除其翻前棄牌標記（H3511、H2823）。此例外只限 Hero，否則會掩蓋其他座位標錯（H2838、H2630）。翻後棄牌狀態跨街保留。

離線回歸見 `scripts/regression_tests/test_validation.py`。線上新增案例由 `uv run python scripts/validation_report.py --worklist` 另行分流。
