# 週計畫如何避免重複處方

`scripts/plan_scheduler.py` 按 `ledger_hands.source` 判斷實戰來源。`drill_queue.source` 表示加入方式，僅在沒有帳本證據時回退使用。線上、線下各有保留席次，混合案例只計所屬來源的 EV 損失。

新項目、復發項目按 EV 排序，積壓項目輪替。主題冷卻期滿後仍需足量新決策，且處方後每百決策 EV 損失不低於全局平均才可回歸。綁定的 GTOW 練習須同時達到手數和分數目標才算通過。這只能確認練習達標，實戰改善需另以線上資料衡量。

政策與邊界案例見 `scripts/regression_tests/test_plan_scheduler.py`。
