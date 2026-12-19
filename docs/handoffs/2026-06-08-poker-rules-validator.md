# 手牌結構驗證

`src/hands/validator.py` 的 `validate_hand()` 純函式檢查牌張、座位與翻後下注順序。只有 hard issue 會令 `Report.ok` 為假。解析端可用 `to_parser_feedback()` 重試，籌碼表長度、下注超過推估籌碼等 soft issue 僅供提示。

## 參與者判定

依實體桌人數取座位順序。先用 `src/hands/multiway.py` 的 `_reconcile_preflop_with_streets()` 處理多人池錯位，再從首輪動作取棄牌者。若 Hero 翻後確實行動，即使有續加注碼也排除其翻前棄牌標記（H3511、H2823）。此例外只限 Hero，否則會掩蓋其他座位標錯（H2838、H2630）。翻後棄牌狀態跨街保留。

## 2026-11-01 線上快照發現

H3985 驗收時有三筆尚未複核的解析。離線回歸使用固定快照，無法判定這些資料的現況。依 [triage-hand-validation](../../.claude/skills/triage-hand-validation/SKILL.md) 查最新清單，核對原圖或原文後再決定修正方式。

- H3962 的 Hero `Ts9s` 與翻牌 `KsTs9s` 重複兩張牌。
- H3963 的 Hero `Tc9c` 與翻牌 `KdTh9c` 重複 `9c`，八人桌只有七個翻前動作。兩手都來自 GTOW 截圖，需核對花色與桌型。
- H3971 是法文現金桌假設題，六人桌只記五個動作，停在 BB 待決策。需確認驗證器是否應接受這種未完結的提問。
