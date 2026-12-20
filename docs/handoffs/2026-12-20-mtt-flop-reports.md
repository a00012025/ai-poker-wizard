# MTT 單挑翻牌報表交接

2026 年 12 月 20 日，台灣時間（UTC+8）。依站主指示暫停 GTO Wizard 整批翻牌報表查詢與依賴這批新資料的文章，留給站主手動處理。已停止暫時性的 `apw-study-report-fill.service`，沒有排定後續重試。保留現有網站與本機進度。

## 為什麼停在這裡

`aggregated-report` 回傳 HTTP 429。背景工作停在 80bb、UTG+1 對 CO 的 4bet 底池。最後手動查的是翻牌由 UTG+1 先行的報表，底池 44.3bb。

| 時間 | 動作 | 結果 |
|---|---|---|
| 02:40 左右 | 啟動續抓工作 | 429，等待 21,600 秒 |
| 08:40:06 | 重試原查詢 | 429，再等 21,600 秒。未完成任何新對局報表 |
| 09:40:12 | 停掉背景工作後手動查一筆 | 429，`Retry-After` 為 37,672 秒，換算最早 20:08:04 |
| 21:05:45 | 站主指定單次複查，暫停其他查詢，無重試 | HTTP 200，UTG+1 先行的 1,755 類翻牌與 13 個家族通過檢查 |

20:08:04 是 09:40:12 那次回覆推算的最早時間。當時沒有安排到點自動執行，服務也沒有保證到時恢復。現有紀錄無法推斷是每日額度、滾動視窗、帳號共用上限或其他限制。逐一查詢特定牌面的 `spot-solution` 曾在同一時段成功。不能用這點判斷報表限額已解除。

21:05 的單次成功沒有提供剩餘可查筆數。整批工作與相關文章仍暫停。已把同一條 80bb、UTG+1 對 CO、4bet 底池 44.3bb 的第一個決策保存在本機 `~/ai-poker-wizard-report-fill/.gto_cache/study-report-80-utg1-co-4bet-oop-20261220.json`，檔案權限 0600。尚未併入網站。下次接續時，先離線用 `src.study.matchups.collect` 重播並核對參數，重用已驗證的第一個決策，這一局只缺 UTG+1 過牌後 CO 的報表。預設批次工具不會自動讀這份單筆回應。

## 離線盤點

以 `9fe37f5` 的 `cloudflare/study/matchups.json` 為準。既有 **199 條翻前行動線、390 份可讀報表**，含 199 份無位置方先行（OOP）與 191 份過牌後有位置方行動（IP）。`flops-data.json` 的 BB 基準報表有重疊，勿重複加總。

另有 **62 條未完成的對局**。一條行動線通常要查先手和過牌後兩個決策，已保存的同樹報表可重用。下表按最初開池者列出另一個位置，保留原清單順序。

| 等碼 | 底池 | 行動線 | 開池者 → 對手 |
|---|---|---:|---|
| 80bb | 4bet | 8 | UTG+1 → CO、BTN ｜ LJ → HJ、CO、BTN ｜ HJ → CO、BTN ｜ CO → BTN |
| 20bb | 3bet | 23 | UTG → UTG+1、LJ、HJ、CO、BTN、SB、BB ｜ UTG+1 → LJ、HJ、CO、BTN、SB、BB ｜ LJ → HJ、CO、BTN、SB、BB ｜ HJ → CO、BTN、SB、BB ｜ BTN → BB |
| 20bb | SRP | 17 | UTG → CO、BTN、SB ｜ UTG+1 → HJ、CO、BTN、SB ｜ LJ → HJ、CO、BTN、SB ｜ HJ → CO、BTN、SB ｜ CO → BTN、SB ｜ BTN → SB |
| 80bb | SRP | 7 | UTG+1 → BTN ｜ LJ → HJ、CO、BTN ｜ HJ → CO、BTN ｜ CO → BTN |
| 80bb | 3bet | 7 | UTG+1 → BTN ｜ LJ → HJ、CO、BTN ｜ HJ → CO、BTN ｜ CO → BTN |

既有行動線內另有 **8 份 50bb IP 報表**標為 `incomplete`。這些已寫入記錄，`--pending` 會跳過，需獨立核對。

- 3bet 底池有 5 份，LJ 對 SB、BB，HJ 對 SB、BB，以及 CO 對 SB。
- 4bet 底池有 3 份，UTG 對 LJ、HJ，以及 UTG+1 對 BTN。

## 手動續作清單

- [ ] 先從最新 main 的獨立 worktree 比對現有清單和已發佈的摘要。本機 `~/ai-poker-wizard-report-fill/.gto_cache/study-pending.json` 保留精確尺寸和行動線。下列指令只列出缺口，不呼叫 GTO Wizard。

```sh
uv run --no-project --python 3.12 --with-requirements requirements-dev.txt \
  python -m scripts.study_matchups \
  "$HOME/ai-poker-wizard-report-fill/.gto_cache/study-pending.json" --pending
```

- [ ] 要自行恢復抓取時，先確認帳號有報表額度，僅查一個決策。建議成功後每次相隔至少兩分鐘，避免和其他 solver 工作併發。收到 429 就停止當批並以新回覆為準。這是較慢的操作建議，並非服務保證的安全頻率。
- [ ] 留意目前 `scripts.study_matchups` 移除 `--pending` 就會逐條續跑。預設 `paced` 間隔為 3 秒，會自動重試。單條 `matchup()` 也可能發出兩筆查詢。要只查一次，可在本機用 `src.study.matchups.collect` 選定單一角色，或先在匯出入口加入單次限制及較長間隔。保留成功的單側結果，避免失敗時又重抓已完成的先手。
- [ ] 每份只收 ChipEV 單挑解。核對解樹、位置、先前尺寸、有效碼量、底池和過牌順序。要求 1,755 類不重複翻牌、依等價花色組合加權合計 22,100，並核對 13 個互斥家族。單張代表牌不能補成家族平均，缺資料保持空白。
- [ ] 分開檢視前述 8 份不完整回應，保留已核對的 OOP 報表。不得用整批重建覆蓋原有結果。原始回應與憑證留在本人私有環境。
- [ ] 等資料補齊後再寫跨碼量的文章。先固定相同位置和底池，比較 20bb、30bb、50bb、80bb 的下注率與尺寸，再從家族中找偏離平均的牌面。把可驗證的手牌、花色、有效後手、SPR 和 EV 佐證放在對應段落。對照 IP 與 OOP 時，標明 IP 已經過先手過牌的篩選。
- [ ] 跑 `tests/test_study_matchups.py`、`tests/test_study_flops.py`、`tests/test_study_report_pacing.py` 和學堂前端測試。逐頁檢查手機及桌面截圖、互動、文章與 Markdown 數值，通過後再走正常 PR 與部署流程。
