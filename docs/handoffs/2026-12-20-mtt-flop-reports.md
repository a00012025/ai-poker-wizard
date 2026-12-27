# MTT 單挑翻牌報表交接

> 以下是 12 月 20 日的限流紀錄與當時的工作清單。下一輪先讀[12 月 27 日報表查核結果](2026-12-27-mtt-scope.md#報表查核結果)，避免重抓已查核的報表。

**2026 年 12 月 20 日 23:11（台灣時間）按站主要求停止。** 等[審閱版](2026-12-20-mtt-review.md)看完並確認繼續後再處理。第 62 份於 23:10:12 保存。60 份通過驗證，55、56 回傳 HTTP 204，63 至 132 共 70 份未查。第 63 份為 20bb UTG 對 CO 單次加注底池，UTG 先行。沒有排程或自動重試。

21:07 曾按站主要求恢復，每兩分鐘一份，遇到 429 停止。舊的 `apw-study-report-fill.service` 保持停用。下文記錄當時的限流原因、收集前基準和供日後使用的離線驗證方法。

## 先前遇到的限流

`aggregated-report` 回傳 HTTP 429。背景工作停在 80bb、UTG+1 對 CO 的 4bet 底池。最後手動查的是翻牌由 UTG+1 先行的報表，底池 44.3bb。

| 時間 | 動作 | 結果 |
|---|---|---|
| 02:40 左右 | 啟動續抓工作 | 429，等待 21,600 秒 |
| 08:40:06 | 重試原查詢 | 429，再等 21,600 秒。未完成任何新對局報表 |
| 09:40:12 | 停掉背景工作後手動查一筆 | 429，`Retry-After` 為 37,672 秒，換算最早 20:08:04 |
| 21:05:45 | 站主指定單次複查，暫停其他查詢，無重試 | HTTP 200，UTG+1 先行的 1,755 類翻牌與 13 個家族通過檢查 |
| 21:08:03 | 恢復整批，從 UTG+1 過牌後輪到 CO 開始 | HTTP 200，1,755 類翻牌與 13 個家族通過檢查 |

舊版本在解析 `Retry-After` 時會將 37,672 秒截到 21,600 秒。這個行為可以離線重現，無法據此還原前兩次回覆的實際標頭。現在報表批次直接顯示伺服器指定的秒數，或將有效的 HTTP 日期換算成剩餘秒數。

20:08:04 是 09:40:12 那次回覆推算的最早時間。當時沒有安排到點自動執行，服務也沒有保證到時恢復。現有紀錄無法推斷是每日額度、滾動視窗、帳號共用上限或其他限制。逐一查詢特定牌面的 `spot-solution` 曾在同一時段成功。不能用這點判斷報表限額已解除。

21:05 的單次成功沒有提供剩餘可查筆數。已把同一條 80bb、UTG+1 對 CO、4bet 底池 44.3bb 的第一個決策保存在本機 `~/ai-poker-wizard-report-fill/.gto_cache/study-report-80-utg1-co-4bet-oop-20261220.json`，檔案權限 0600。已離線用 `src.study.matchups.collect` 重播，與初次摘要一致。兩個決策已納入同目錄的 `.manual-reports-20261220/`。依 `worklist.json` 順序，001 至 124 為下列待補的 62 條行動線，125 至 132 單獨複查原先 8 份不完整的 IP 回應。原始回應不進版本庫。

## 恢復前的離線盤點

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

## 從本機原解重建

工作清單的第 1 到 124 份是新行動線，第 125 到 132 份只補原有行動線的 IP 報表。第 1 份是 21:05 的檢查，因此恢復後另外查 123 份，再處理 8 份。重播過程不連線。基準固定為收集前的 199 條行動線，避免新資料改動後面的編號。

```sh
batch="$HOME/ai-poker-wizard-report-fill/.gto_cache/.manual-reports-20261220"
preview=$(mktemp -d)
git show 9fe37f5:cloudflare/study/matchups.json > "$preview/base.json"
replay_study_reports() {
  uv run --no-project --python 3.12 --with-requirements requirements-dev.txt \
    python -m scripts.study_matchup_replay --replay-dir "$batch" \
    --base "$preview/base.json" --output "$preview/matchups.json" \
    --spread-output "$preview/report-spread.json" "$@"
}
replay_study_reports
replay_study_reports --verify
```

- 先看尚缺的編號和原因。兩次 HJ 對 BTN 20bb、再加注到 5bb 的回應分別於 22:56 和 22:58 回傳 HTTP 204。第 55 和 56 份列作無解，不能當成過牌或棄牌。只有每一份都具備完整資料時才會通過 `--require-complete`。
- 新對局必須同時有 OOP 和 IP 的完整報表才能加入摘要。原本只有 OOP 的 8 組對局保留原始報表，逐份補 IP。分布只跟著可讀的對局發布。
- 核對兩個預覽檔和差異後才一起更新 `cloudflare/study/` 的同名檔案。若有新原解進入，先重播再驗證。預覽路徑不可直接指向公開資料，避免一次未完成的匯出覆蓋舊版。
- 每次驗證用的工作清單和編號原解保留在私人目錄，禁止打包。課文可用 `matchup.spread` 指定只換一張牌、區間端點或接近平均值的例子。網頁和 Markdown 都應保留家族、行動方、指標及所選的牌面。

## 日後獲得確認再繼續

- [x] 先從最新 main 的獨立 worktree 比對現有清單和已發佈的摘要。本機 `~/ai-poker-wizard-report-fill/.gto_cache/study-pending.json` 保留精確尺寸和行動線。下列指令只列出缺口，不呼叫 GTO Wizard。

```sh
uv run --no-project --python 3.12 --with-requirements requirements-dev.txt \
  python -m scripts.study_matchups \
  "$HOME/ai-poker-wizard-report-fill/.gto_cache/study-pending.json" --pending
```

- [x] 先試一個決策。恢復後每次相隔至少兩分鐘，與其他 solver 工作共用同一把鎖。收到 429 就停止當批並以新回覆為準。服務不保證特定頻率下的額度。
- [x] `scripts.study_matchups --pending` 僅列出缺口。正式查詢和 `scripts.study_flops` 均在一輪 `src.study.access.report_session()` 裡執行。第一筆立即查，後續每份報表從上一份完成後等 120 秒，換角色和換對局都共用同一個間隔。遇到 429、驗證失敗或逾時立即停。間隔不跨程序，勿平行執行，重啟前核對上一筆時間。
- [x] `scripts.study_matchups` 每完成一整條行動線才寫回。若需按角色單獨保存，在同一個 `with report_session() as (owner, source)` 中依序呼叫 `collect(source, owner, line, checked, actor)`，每次將驗證成功的單側結果寫入私人重播目錄，再處理下一份。
- [ ] 每份只收 ChipEV 單挑解。核對解樹、位置、先前尺寸、有效碼量、底池和過牌順序。要求 1,755 類不重複翻牌、依等價花色組合加權合計 22,100，並核對 13 個互斥家族。單張代表牌不能補成家族平均，缺資料保持空白。
- [ ] 分開檢視前述 8 份不完整回應，保留已核對的 OOP 報表。不得用整批重建覆蓋原有結果。原始回應與憑證留在本人私有環境。
- [ ] 等資料補齊後再寫跨碼量的文章。先固定相同位置和底池，比較 20bb、30bb、50bb、80bb 的下注率與尺寸，再從家族中找偏離平均的牌面。把可驗證的手牌、花色、有效後手、SPR 和 EV 佐證放在對應段落。對照 IP 與 OOP 時，標明 IP 已經過先手過牌的篩選。
- [ ] 跑 `tests/test_study_matchups.py`、`tests/test_study_flops.py`、`tests/test_study_report_pacing.py` 和學堂前端測試。逐頁檢查手機及桌面截圖、互動、文章與 Markdown 數值，通過後再走正常 PR 與部署流程。
