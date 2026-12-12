# OCR 校準實驗（2026-05-23）

`scripts/ocr_precision.py` 將規則門檻（`--enable-gate`）與隨機森林校準（`--use-calibrator`）分開啟用，便於和[原始信心門檻](2026-05-23-three-day-99-audit.md)比較。

當時僅在 test 內五折交叉驗證的模型未達 99% 精確率與 70% 覆蓋率的雙目標。改用 train 樣本與 val 共 2,164 手訓練，在 0.905 門檻放行 508/718 手，其中 503 手完全正確。此門檻選擇參考過 test 結果，評估泛化能力仍需獨立樣本。現行模型與門檻請依 OCR benchmark skill 重測。
